/**
 * Minimal in-process host API for moltori.com's Rungent runtime:
 * - `/api/openapi.json`: OpenAPI 3.1 catalog with `x-rungent`
 * - `/api/me`: anonymous visitor identity (role: identity), verifying Rungent assertions
 */
import { Hono } from "hono";
import {
  ASSERTION_HEADER,
  AssertionError,
  checkCall,
  type VerificationKeys,
  verifyAssertion,
} from "rungent/delegation";
import type { SqlDriver } from "rungent/sql";
import { migrateSite } from "./db";
import { requestToken, visitorId } from "./visitor";

export interface HostOptions {
  readonly driver: SqlDriver;
  readonly visitorSecret: string;
  readonly keys: VerificationKeys;
  readonly origin: string;
}

export const openapi = {
  openapi: "3.1.0",
  info: {
    title: "Moltori Website",
    version: "0.1.8",
    description:
      "Documentation, empirical benchmark reports (Booster T2, RoboTwin, YAM VLA/WAM), and local-first architecture reference for Moltori v0.1.8 (https://moltori.com).",
  },
  paths: {
    "/api/me": {
      get: {
        summary: "Current visitor",
        responses: {
          200: {
            description: "OK",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    subject: { type: "string" },
                    name: { type: "string" },
                  },
                },
              },
            },
          },
        },
        "x-rungent": { name: "whoami", role: "identity" },
      },
    },
  },
};

export function createHost(options: HostOptions) {
  const app = new Hono();

  app.get("/api/openapi.json", (c) => c.json(openapi));

  app.get("/api/me", async (c) => {
    const id = await visitorId(options.visitorSecret, requestToken(c.req.raw));
    if (!id) return c.json({ error: "Missing visitor session" }, 401);
    const subject = `visitor:${id}`;

    const assertion = c.req.header(ASSERTION_HEADER);
    if (assertion) {
      await migrateSite(options.driver);
      try {
        const claims = await verifyAssertion(assertion, {
          keys: options.keys,
          audience: options.origin,
          request: { method: c.req.method, url: c.req.url, body: "" },
          remember: async (jti, exp) => {
            await options.driver.query("DELETE FROM site_jti WHERE until < $1", [
              Math.floor(Date.now() / 1000),
            ]);
            const rows = await options.driver.query<{ jti: string }>(
              "INSERT INTO site_jti (jti, until) VALUES ($1, $2) ON CONFLICT (jti) DO NOTHING RETURNING jti",
              [jti, exp],
            );
            return rows.length === 1;
          },
        });
        checkCall(claims, { subject, op: "whoami", approval: "never" });
      } catch (err) {
        const code = err instanceof AssertionError ? err.code : "malformed";
        return c.json({ detail: "rungent_assertion_invalid", code }, 401);
      }
    }

    return c.json({ subject, name: "Visitor" });
  });

  return app;
}

/**
 * Cloudflare Worker entrypoint for https://moltori.com.
 * Serves static assets from dist/ via ASSETS, redirects www.moltori.com / *.workers.dev
 * to https://moltori.com, and runs the embedded Rungent assistant in per-visitor Durable Objects.
 */
import { DurableObject } from "cloudflare:workers";
import type { SiteEnv } from "./server/env";
import { limitRun } from "./server/limits";
import { siteFor } from "./server/rungent";
import {
  newVisitorToken,
  requestToken,
  setVisitorCookie,
  VISITOR_COOKIE,
  visitorId,
} from "./server/visitor";

const RUNGENT_PATHS =
  /^\/(rungent\/|mcp$|\.well-known\/(rungent-keys\.json|oauth-protected-resource))/;
const RUNS = /^\/rungent\/v0\/threads\/[^/]+\/runs$/;

function isLocalHost(hostname: string): boolean {
  return hostname === "localhost" || hostname === "127.0.0.1" || hostname === "[::1]";
}

async function withVisitor(
  request: Request,
  env: SiteEnv,
  secure: boolean,
): Promise<{ request: Request; token: string; id: string; cookie?: string }> {
  const given = requestToken(request);
  const id = await visitorId(env.VISITOR_SECRET, given);
  if (given && id) return { request, token: given, id };
  const token = await newVisitorToken(env.VISITOR_SECRET);
  const headers = new Headers(request.headers);
  const others = (headers.get("cookie") ?? "")
    .split(";")
    .map((p) => p.trim())
    .filter((p) => p && !p.startsWith(`${VISITOR_COOKIE}=`));
  headers.set("cookie", [...others, `${VISITOR_COOKIE}=${token}`].join("; "));
  if (headers.get("authorization")?.toLowerCase().startsWith("bearer "))
    headers.delete("authorization");
  return {
    request: new Request(request, { headers }),
    token,
    id: (await visitorId(env.VISITOR_SECRET, token)) as string,
    cookie: setVisitorCookie(token, secure),
  };
}

function withCookie(response: Response, cookie: string | undefined): Response {
  if (!cookie) return response;
  const copy = new Response(response.body, response);
  copy.headers.append("set-cookie", cookie);
  return copy;
}

export default {
  async fetch(request: Request, env: SiteEnv, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    const canonical = new URL(env.SITE_URL);
    if (!isLocalHost(url.hostname) && url.hostname !== canonical.hostname) {
      const target = new URL(`${url.pathname}${url.search}`, canonical);
      const status = request.method === "GET" || request.method === "HEAD" ? 301 : 308;
      return Response.redirect(target.toString(), status);
    }

    const secure = url.protocol === "https:";
    const path = url.pathname;

    if (path === "/api/session") {
      const visitor = await withVisitor(request, env, secure);
      return withCookie(
        Response.json(
          { subject: `visitor:${visitor.id}`, token: visitor.token },
          { headers: { "cache-control": "no-store" } },
        ),
        visitor.cookie,
      );
    }

    if (path.startsWith("/api/")) {
      const site = await siteFor(env);
      return site.host.fetch(request, env, ctx);
    }

    if (path.startsWith("/rungent/") || path === "/mcp") {
      const browser = path.startsWith("/rungent/");
      const visitor = browser ? await withVisitor(request, env, secure) : undefined;
      if (visitor && request.method === "POST" && RUNS.test(path)) {
        const site = await siteFor(env);
        const ip = request.headers.get("cf-connecting-ip") ?? "unknown";
        const limited = await limitRun(site.driver, `visitor:${visitor.id}`, ip);
        if (limited) return withCookie(limited, visitor.cookie);
      }
      const key = visitor?.id ?? (await visitorId(env.VISITOR_SECRET, requestToken(request)));
      const stub = env.RUNGENT.get(env.RUNGENT.idFromName(key ?? "anonymous"));
      return withCookie(await stub.fetch(visitor?.request ?? request), visitor?.cookie);
    }

    if (RUNGENT_PATHS.test(path)) {
      const site = await siteFor(env);
      return site.rungent.fetch(request, ctx);
    }

    if (path === "/healthz") return new Response("ok");
    return env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<SiteEnv>;

export class RungentHost extends DurableObject<SiteEnv> {
  override async fetch(request: Request): Promise<Response> {
    const site = await siteFor(this.env);
    return site.rungent.fetch(request, this.ctx);
  }
}

/** Per-visitor, per-IP, and site-wide run limits for the public Moltori assistant. */
import type { SqlDriver } from "rungent/sql";

const HOUR = 3600;
const LIMITS = [
  { scope: "visitor", limit: 60, seconds: HOUR },
  { scope: "ip", limit: 120, seconds: HOUR },
  { scope: "site", limit: 5000, seconds: 24 * HOUR },
] as const;

async function count(driver: SqlDriver, key: string, seconds: number): Promise<number> {
  const now = Math.floor(Date.now() / 1000);
  const rows = await driver.query<{ count: number }>(
    `INSERT INTO site_usage (key, count, until) VALUES ($1, 1, $2)
     ON CONFLICT (key) DO UPDATE SET
       count = CASE WHEN site_usage.until < $3 THEN 1 ELSE site_usage.count + 1 END,
       until = CASE WHEN site_usage.until < $3 THEN $2 ELSE site_usage.until END
     RETURNING count`,
    [key, now + seconds, now],
  );
  return Number(rows[0]?.count ?? 0);
}

export async function limitRun(
  driver: SqlDriver,
  subject: string,
  ip: string,
): Promise<Response | undefined> {
  const keys = { visitor: `run:v:${subject}`, ip: `run:ip:${ip}`, site: "run:site" };
  for (const { scope, limit, seconds } of LIMITS) {
    if ((await count(driver, keys[scope], seconds)) > limit) {
      const message =
        scope === "site"
          ? "The public Moltori assistant has reached today's usage limit. Run Moltori locally with `molt up` or try again tomorrow."
          : "You have reached the hourly assistant limit. Please try again later.";
      return Response.json(
        { error: { code: "rate_limited", message } },
        { status: 429, headers: { "retry-after": String(seconds) } },
      );
    }
  }
  return undefined;
}

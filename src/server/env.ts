/** Worker bindings (wrangler.jsonc) and secrets for moltori.com. */
export interface SiteEnv {
  readonly DB: D1Database;
  readonly ASSETS: Fetcher;
  /** One Durable Object per visitor runs their Rungent assistant and MCP sessions. */
  readonly RUNGENT: DurableObjectNamespace;
  readonly SITE_URL: string;
  /** Ed25519 private JWK with `kid` (`npx rungent keys generate --kid moltori-site-1`). */
  readonly RUNGENT_SIGNING_KEY: string;
  /** 32+ random bytes; seals stored Rungent model settings. */
  readonly RUNGENT_SECRET: string;
  /** Alibaba Cloud DashScope API key for the primary model chain. */
  readonly DASHSCOPE_API_KEY: string;
  /** HMAC key signing anonymous visitor session cookies. */
  readonly VISITOR_SECRET: string;
}

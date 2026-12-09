/**
 * Anonymous visitor tokens (`v1.<id>.<mac>`) stored in `moltori_visitor` cookie
 * or passed as `Authorization: Bearer` by CLI / MCP clients.
 */
import { base64url } from "rungent/delegation";

export const VISITOR_COOKIE = "moltori_visitor";
const MAX_AGE = 60 * 60 * 24 * 30;
const encoder = new TextEncoder();

const keys = new Map<string, CryptoKey>();
async function hmacKey(secret: string): Promise<CryptoKey> {
  let key = keys.get(secret);
  if (!key) {
    key = await crypto.subtle.importKey(
      "raw",
      encoder.encode(secret),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"],
    );
    keys.set(secret, key);
  }
  return key;
}

async function mac(secret: string, id: string): Promise<string> {
  const signature = await crypto.subtle.sign(
    "HMAC",
    await hmacKey(secret),
    encoder.encode(`v1.${id}`),
  );
  return base64url(new Uint8Array(signature));
}

export async function newVisitorToken(secret: string): Promise<string> {
  const id = base64url(crypto.getRandomValues(new Uint8Array(12)));
  return `v1.${id}.${await mac(secret, id)}`;
}

export async function visitorId(
  secret: string,
  token: string | undefined,
): Promise<string | undefined> {
  const match = token?.trim().match(/^v1\.([A-Za-z0-9_-]{16})\.([A-Za-z0-9_-]{43})$/);
  if (!match) return undefined;
  const [, id, given] = match as unknown as [string, string, string];
  const expected = await mac(secret, id);
  let diff = 0;
  for (let i = 0; i < expected.length; i++) diff |= expected.charCodeAt(i) ^ given.charCodeAt(i);
  return diff === 0 ? id : undefined;
}

export function cookieValue(header: string | null, name: string): string | undefined {
  for (const part of header?.split(";") ?? []) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return rest.join("=");
  }
  return undefined;
}

export function requestToken(request: Request): string | undefined {
  const authorization = request.headers.get("authorization");
  if (authorization?.toLowerCase().startsWith("bearer ")) return authorization.slice(7).trim();
  return cookieValue(request.headers.get("cookie"), VISITOR_COOKIE);
}

export function setVisitorCookie(token: string, secure: boolean): string {
  return `${VISITOR_COOKIE}=${token}; Path=/; Max-Age=${MAX_AGE}; HttpOnly;${secure ? " Secure;" : ""} SameSite=Lax`;
}

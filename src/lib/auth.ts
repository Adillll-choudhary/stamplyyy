import crypto from "crypto";
import { cookies } from "next/headers";

export const SESSION_COOKIE_NAME = "cafe_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

function getSessionSecret(): string {
  return process.env.SESSION_SECRET || "local-demo-cafe-loyalty-hmac-secret-change-in-prod";
}

interface SessionPayload {
  slug: string;
  role: "admin";
  exp: number;
}

function sign(data: string): string {
  return crypto.createHmac("sha256", getSessionSecret()).update(data).digest("base64url");
}

export function createSessionToken(cafeSlug: string): string {
  const payload: SessionPayload = {
    slug: cafeSlug,
    role: "admin",
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  return `${encoded}.${sign(encoded)}`;
}

export function verifySessionToken(token: string | undefined, expectedSlug?: string): SessionPayload | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, signature] = parts;
  const expectedSig = sign(encoded);

  const a = Buffer.from(signature);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

  try {
    const payload = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as SessionPayload;
    if (!payload.exp || payload.exp < Math.floor(Date.now() / 1000)) return null;
    if (expectedSlug && payload.slug !== expectedSlug && payload.slug !== "*") return null;
    return payload;
  } catch {
    return null;
  }
}

export async function isAuthenticatedForCafe(cafeSlug: string): Promise<boolean> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE_NAME)?.value;
  return Boolean(verifySessionToken(token, cafeSlug));
}

export function verifyPasscode(submitted: string, cafePasscode?: string): boolean {
  const envPass = process.env.ADMIN_PASSWORD;
  const validPass = envPass || cafePasscode || "1234";
  const a = Buffer.from(submitted.trim());
  const b = Buffer.from(validPass.trim());
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function isCronAuthorized(authHeader: string | null): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    // Allow unauthenticated cron only in local dev when CRON_SECRET isn't configured
    return process.env.NODE_ENV !== "production";
  }
  const expected = `Bearer ${secret}`;
  if (!authHeader || authHeader.length !== expected.length) return false;
  return crypto.timingSafeEqual(Buffer.from(authHeader), Buffer.from(expected));
}

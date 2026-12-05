// Passwordless sign-in with one-time codes. No database: the pending code and
// the session live in signed, httpOnly cookies.
//
// Needs AUTH_SECRET in production. Codes are sent by email (Resend, see
// lib/notify.ts) or SMS (Twilio: TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_FROM).

import { createHmac, randomBytes, randomInt, timingSafeEqual } from "node:crypto";
import { sendEmail } from "./notify";
import { BRAND } from "@/data/spices";

export const OTP_COOKIE = "mf_otp";
export const SESSION_COOKIE = "mf_session";
export const OTP_TTL_SECONDS = 10 * 60;
export const SESSION_TTL_SECONDS = 30 * 24 * 60 * 60;
const MAX_ATTEMPTS = 5;

export type Channel = "phone" | "email";
export interface SessionUser {
  id: string; // +91XXXXXXXXXX or lower-case email
  channel: Channel;
}

const globalSecret = globalThis as unknown as { __mfDevAuthSecret?: string };

/** The signing secret, or null when sign-in cannot be offered safely. */
export function authSecret(): string | null {
  if (process.env.AUTH_SECRET && process.env.AUTH_SECRET.length >= 32) return process.env.AUTH_SECRET;
  if (process.env.NODE_ENV === "production") return null;
  // Development only: a per-process secret, so sessions reset when the server restarts.
  globalSecret.__mfDevAuthSecret ??= randomBytes(32).toString("hex");
  return globalSecret.__mfDevAuthSecret;
}

export const isProduction = () => process.env.NODE_ENV === "production";

function sign(payload: object, secret: string): string {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const mac = createHmac("sha256", secret).update(body).digest("base64url");
  return `${body}.${mac}`;
}

function unsign<T>(token: string | undefined, secret: string): T | null {
  if (!token) return null;
  const [body, mac] = token.split(".");
  if (!body || !mac) return null;
  const expected = createHmac("sha256", secret).update(body).digest("base64url");
  const a = Buffer.from(mac);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    return JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as T;
  } catch {
    return null;
  }
}

const codeHash = (code: string, id: string, secret: string) => createHmac("sha256", secret).update(`${id}:${code}`).digest("hex");

/** Validate and normalise a phone number or email into a user id. */
export function normaliseId(channel: Channel, value: string): string | null {
  if (channel === "email") {
    const email = value.trim().toLowerCase();
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) && email.length <= 120 ? email : null;
  }
  const digits = value.replace(/\D/g, "");
  const local = digits.length === 12 && digits.startsWith("91") ? digits.slice(2) : digits;
  return /^[6-9]\d{9}$/.test(local) ? `+91${local}` : null;
}

interface Challenge {
  id: string;
  channel: Channel;
  hash: string;
  exp: number;
  tries: number;
}

export function createChallenge(channel: Channel, id: string, secret: string): { code: string; token: string } {
  const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
  const challenge: Challenge = { id, channel, hash: codeHash(code, id, secret), exp: Date.now() + OTP_TTL_SECONDS * 1000, tries: 0 };
  return { code, token: sign(challenge, secret) };
}

export type VerifyResult =
  | { ok: true; user: SessionUser }
  | { ok: false; reason: "expired" | "locked" | "wrong"; retryToken?: string };

export function verifyChallenge(token: string | undefined, code: string, secret: string): VerifyResult {
  const challenge = unsign<Challenge>(token, secret);
  if (!challenge || challenge.exp < Date.now()) return { ok: false, reason: "expired" };
  if (challenge.tries >= MAX_ATTEMPTS) return { ok: false, reason: "locked" };
  const a = Buffer.from(codeHash(code.replace(/\D/g, ""), challenge.id, secret));
  const b = Buffer.from(challenge.hash);
  if (a.length === b.length && timingSafeEqual(a, b)) return { ok: true, user: { id: challenge.id, channel: challenge.channel } };
  return { ok: false, reason: challenge.tries + 1 >= MAX_ATTEMPTS ? "locked" : "wrong", retryToken: sign({ ...challenge, tries: challenge.tries + 1 }, secret) };
}

export function createSession(user: SessionUser, secret: string): string {
  return sign({ ...user, exp: Date.now() + SESSION_TTL_SECONDS * 1000 }, secret);
}

export function readSession(token: string | undefined, secret: string): SessionUser | null {
  const session = unsign<SessionUser & { exp: number }>(token, secret);
  if (!session || session.exp < Date.now()) return null;
  return { id: session.id, channel: session.channel };
}

export function smsConfigured(): boolean {
  return Boolean(process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_FROM);
}

export function emailCodesConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY && process.env.ORDER_EMAIL_FROM);
}

/** Sends the code. Returns false when no provider is configured for the channel. */
export async function deliverCode(channel: Channel, id: string, code: string): Promise<boolean> {
  const message = `${code} is your ${BRAND.name} sign-in code. It expires in 10 minutes. Never share it with anyone.`;
  if (channel === "email") {
    if (!emailCodesConfigured()) return false;
    return sendEmail({ to: id, subject: `${code} is your ${BRAND.name} sign-in code`, text: message });
  }
  if (!smsConfigured()) return false;
  const sid = process.env.TWILIO_ACCOUNT_SID!;
  const response = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${sid}:${process.env.TWILIO_AUTH_TOKEN}`).toString("base64")}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({ To: id, From: process.env.TWILIO_FROM!, Body: message }),
    cache: "no-store",
  });
  if (!response.ok) console.error("SMS failed", response.status, await response.text().catch(() => ""));
  return response.ok;
}

export const cookieOptions = (maxAge: number) => ({
  httpOnly: true,
  sameSite: "lax" as const,
  secure: isProduction(),
  path: "/",
  maxAge,
});

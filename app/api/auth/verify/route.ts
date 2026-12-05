import { cookies } from "next/headers";
import { OTP_COOKIE, OTP_TTL_SECONDS, SESSION_COOKIE, SESSION_TTL_SECONDS, authSecret, cookieOptions, createSession, verifyChallenge } from "@/lib/auth";

export async function POST(request: Request) {
  const secret = authSecret();
  if (!secret) return Response.json({ error: "Sign-in isn't available yet." }, { status: 503 });

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  const store = await cookies();
  const result = verifyChallenge(store.get(OTP_COOKIE)?.value, typeof body.code === "string" ? body.code : "", secret);

  if (!result.ok) {
    if (result.reason === "wrong" && result.retryToken) {
      store.set(OTP_COOKIE, result.retryToken, cookieOptions(OTP_TTL_SECONDS));
      return Response.json({ error: "That code isn't right. Please check and try again." }, { status: 401 });
    }
    store.delete(OTP_COOKIE);
    return Response.json(
      { error: result.reason === "locked" ? "Too many attempts. Please request a new code." : "This code has expired. Please request a new one." },
      { status: 401 },
    );
  }

  store.delete(OTP_COOKIE);
  store.set(SESSION_COOKIE, createSession(result.user, secret), cookieOptions(SESSION_TTL_SECONDS));
  return Response.json({ ok: true, user: result.user });
}

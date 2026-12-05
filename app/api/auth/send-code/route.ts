import { cookies } from "next/headers";
import { OTP_COOKIE, OTP_TTL_SECONDS, authSecret, cookieOptions, createChallenge, deliverCode, isProduction, normaliseId, type Channel } from "@/lib/auth";

export async function POST(request: Request) {
  const secret = authSecret();
  if (!secret) return Response.json({ error: "Sign-in isn't available yet." }, { status: 503 });

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  const channel: Channel = body.channel === "email" ? "email" : "phone";
  const id = normaliseId(channel, typeof body.value === "string" ? body.value : "");
  if (!id) {
    return Response.json({ error: channel === "email" ? "Enter a valid email address." : "Enter a 10-digit Indian mobile number." }, { status: 422 });
  }

  const { code, token } = createChallenge(channel, id, secret);
  const delivered = await deliverCode(channel, id, code).catch(() => false);

  // Without a provider, development shows the code on screen so the flow can be tried.
  if (!delivered && isProduction()) {
    return Response.json(
      { error: channel === "phone" ? "Codes by SMS aren't available yet. Please sign in with your email." : "Codes by email aren't available yet. Please try your mobile number." },
      { status: 503 },
    );
  }

  (await cookies()).set(OTP_COOKIE, token, cookieOptions(OTP_TTL_SECONDS));
  return Response.json({ ok: true, sentTo: id, ...(delivered ? {} : { devCode: code }) });
}

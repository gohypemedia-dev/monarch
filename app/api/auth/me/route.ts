import { cookies } from "next/headers";
import { SESSION_COOKIE, authSecret, emailCodesConfigured, isProduction, readSession, smsConfigured } from "@/lib/auth";

export async function GET() {
  const secret = authSecret();
  const store = await cookies();
  const user = secret ? readSession(store.get(SESSION_COOKIE)?.value, secret) : null;
  const dev = !isProduction();
  return Response.json(
    {
      user,
      available: Boolean(secret),
      channels: { phone: smsConfigured() || dev, email: emailCodesConfigured() || dev },
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}

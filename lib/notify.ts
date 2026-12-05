// Server-side email via Resend (https://resend.com). Orders that are not paid
// online (cash on delivery, bank transfer, export quotations) reach the team
// this way, as do confirmations of online payments and sign-in codes.

export function emailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY && process.env.ORDER_EMAIL_FROM && process.env.ORDER_EMAIL_TO);
}

export function ownerAddress(): string {
  return process.env.ORDER_EMAIL_TO ?? "";
}

const escape = (value: string) =>
  value.replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]!);

/** Plain text, shown as preformatted HTML so line breaks survive every mail client. */
export async function sendEmail(input: { to: string | string[]; subject: string; text: string; replyTo?: string }): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.ORDER_EMAIL_FROM;
  if (!key || !from) return false;
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from,
      to: Array.isArray(input.to) ? input.to : [input.to],
      subject: input.subject,
      text: input.text,
      html: `<pre style="font:14px/1.6 -apple-system,Segoe UI,Roboto,sans-serif;white-space:pre-wrap">${escape(input.text)}</pre>`,
      reply_to: input.replyTo,
    }),
    cache: "no-store",
  });
  if (!response.ok) {
    console.error("Email failed", response.status, await response.text().catch(() => ""));
    return false;
  }
  return true;
}

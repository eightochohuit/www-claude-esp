import { Resend } from "resend";

let resendClient: Resend | null = null;

function getResend(): Resend {
  if (!resendClient) {
    const key = process.env.RESEND_API_KEY;
    if (!key) throw new Error("RESEND_API_KEY is not set in .env");
    resendClient = new Resend(key);
  }
  return resendClient;
}

export function appUrl(): string {
  return (process.env.APP_URL ?? "http://localhost:3000").replace(/\/$/, "");
}

export function fromAddress(): string {
  const email = process.env.FROM_EMAIL;
  if (!email) throw new Error("FROM_EMAIL is not set in .env");
  const name = process.env.FROM_NAME;
  return name ? `${name} <${email}>` : email;
}

// Replace {{first_name}} / {{last_name}} tags; empty values fall back to "there".
export function personalize(
  text: string,
  subscriber: { firstName?: string | null; lastName?: string | null }
): string {
  const first = subscriber.firstName?.trim() || "there";
  const last = subscriber.lastName?.trim() || "there";
  return text
    .replace(/\{\{\s*first_name\s*\}\}/gi, first)
    .replace(/\{\{\s*last_name\s*\}\}/gi, last);
}

// Minimal neutral wrapper with inline styles only (email clients ignore
// stylesheets). Every email gets the sender + unsubscribe footer — there is
// no send path that skips this function.
export function renderEmailHtml(bodyHtml: string, unsubscribeUrl: string): string {
  const senderName = process.env.FROM_NAME ?? "The sender";
  return `<!DOCTYPE html>
<html>
  <body style="margin:0;padding:0;background-color:#f5f5f5;">
    <div style="max-width:600px;margin:0 auto;padding:32px 24px;background-color:#ffffff;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.6;color:#222222;">
      ${bodyHtml}
      <hr style="border:none;border-top:1px solid #dddddd;margin:32px 0 16px;" />
      <p style="font-size:12px;line-height:1.5;color:#888888;margin:0;">
        You're receiving this email from ${senderName}.<br />
        Don't want these emails?
        <a href="${unsubscribeUrl}" style="color:#888888;">Unsubscribe</a>
      </p>
    </div>
  </body>
</html>`;
}

export function unsubscribeUrlFor(token: string): string {
  return `${appUrl()}/unsubscribe?token=${token}`;
}

export async function sendEmail(params: {
  to: string;
  subject: string;
  html: string;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    const { error } = await getResend().emails.send({
      from: fromAddress(),
      to: params.to,
      subject: params.subject,
      html: params.html,
    });
    if (error) return { ok: false, error: `${error.name}: ${error.message}` };
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : String(err) };
  }
}

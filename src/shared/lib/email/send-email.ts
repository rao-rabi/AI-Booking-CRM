import { z } from 'zod';

export type Email = { to: string; subject: string; text: string };
export type EmailResult = { sent: true } | { sent: false; reason: 'not_configured' | 'failed' };

const sentSchema = z.object({ id: z.string() });

/**
 * Until a domain is verified, Resend delivers only to the account owner. EMAIL_SANDBOX_TO
 * catches every email there, and the subject says who it was really for.
 */
export function routeEmail(email: Email, sandboxTo = process.env.EMAIL_SANDBOX_TO): Email {
  if (!sandboxTo) return email;
  return { ...email, to: sandboxTo, subject: `[for ${email.to}] ${email.subject}` };
}

/**
 * Sends plain-text email through Resend's HTTP API. Without a key it reports
 * 'not_configured' so callers can choose a safe alternative instead of failing silently.
 */
export async function sendEmail(
  email: Email,
  apiKey = process.env.RESEND_API_KEY,
): Promise<EmailResult> {
  const from = process.env.EMAIL_FROM;
  if (!apiKey || !from) return { sent: false, reason: 'not_configured' };
  const { to, subject, text } = routeEmail(email);
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      signal: AbortSignal.timeout(10_000),
      headers: { 'content-type': 'application/json', authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({ from, to: [to], subject, text }),
    });
    const sent = response.ok && sentSchema.safeParse(await response.json()).success;
    return sent ? { sent: true } : { sent: false, reason: 'failed' };
  } catch {
    // The booking is still held; the caller tells the patient the email did not go.
    return { sent: false, reason: 'failed' };
  }
}

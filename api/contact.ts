import { Resend } from 'resend';

declare const process: { env: Record<string, string | undefined> };

const resend = new Resend(process.env.RESEND_API_KEY);

const HTML_ESCAPES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escapeHtml = (value: unknown) => String(value).replace(/[&<>"']/g, (c) => HTML_ESCAPES[c]);

// Keep in sync with the maxLength values in src/app/pages/Contact.tsx.
const MAX_LENGTHS = { name: 200, email: 254, company: 200, phone: 50, service: 50, message: 5000 };

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const body = req.body ?? {};
  const { name, email, company, phone, service, message, _honeypot } = body;

  // Bots fill hidden fields; silently discard without revealing the check
  if (_honeypot) {
    return res.status(200).json({ success: true });
  }

  for (const [field, max] of Object.entries(MAX_LENGTHS)) {
    const value = body[field];
    if (value != null && (typeof value !== 'string' || value.length > max)) {
      return res.status(400).json({ error: `The ${field} field is invalid or too long.` });
    }
  }

  if (!name || typeof name !== 'string' || !name.trim()) {
    return res.status(400).json({ error: 'Name is required.' });
  }
  if (!email || !EMAIL_REGEX.test(email)) {
    return res.status(400).json({ error: 'A valid email address is required.' });
  }
  if (!message || typeof message !== 'string' || !message.trim()) {
    return res.status(400).json({ error: 'Message is required.' });
  }

  const rows = [
    ['Name', name.trim()],
    ['Email', email],
    company && ['Company', company],
    phone && ['Phone', phone],
    service && ['Service interest', service],
  ]
    .filter(Boolean)
    .map(([label, value]) => `<tr><td style="padding:4px 16px 4px 0;color:#6b7280;">${label}</td><td>${escapeHtml(value)}</td></tr>`)
    .join('');

  const { error: resendError } = await resend.emails.send({
    from: 'Zentry Website <no-reply@contact.zentrytechnologies.com>',
    to: 'sammullaney@zentrytechnologies.com',
    replyTo: email,
    subject: `New inquiry from ${name.trim()}${service ? ` — ${service}` : ''}`,
    html: `
      <h2 style="margin-bottom:16px;">New contact form submission</h2>
      <table style="border-collapse:collapse;margin-bottom:24px;">${rows}</table>
      <h3 style="margin-bottom:8px;">Message</h3>
      <p style="white-space:pre-wrap;">${escapeHtml(message.trim())}</p>
    `,
  });

  if (resendError) {
    console.error('Resend error:', resendError);
    return res.status(500).json({ error: 'Failed to send email. Please try again.' });
  }

  return res.status(200).json({ success: true });
}

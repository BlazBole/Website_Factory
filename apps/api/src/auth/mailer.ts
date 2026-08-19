import nodemailer, { type Transporter } from 'nodemailer';
import { config } from '../config.js';

let transporter: Transporter | null = null;

function getTransporter(): Transporter {
  if (transporter) return transporter;
  if (config.MAIL_MODE !== 'smtp' || !config.SMTP_HOST || !config.SMTP_FROM_EMAIL) {
    throw new Error('SMTP_NOT_CONFIGURED');
  }

  transporter = nodemailer.createTransport({
    host: config.SMTP_HOST,
    port: config.SMTP_PORT,
    secure: config.SMTP_SECURE,
    requireTLS: config.SMTP_REQUIRE_TLS,
    ...(config.SMTP_USER && config.SMTP_PASSWORD
      ? { auth: { user: config.SMTP_USER, pass: config.SMTP_PASSWORD } }
      : {}),
    tls: { rejectUnauthorized: true },
    connectionTimeout: 15_000,
    greetingTimeout: 15_000,
    socketTimeout: 30_000,
  });
  return transporter;
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>'"]/g, (character) => {
    const entities: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;',
    };
    return entities[character] ?? character;
  });
}

async function deliver(input: {
  to: string;
  subject: string;
  text: string;
  html: string;
  debugLabel: string;
}): Promise<'smtp' | 'console'> {
  if (config.MAIL_MODE === 'console') {
    console.info(`\n========== ${input.debugLabel} ==========`);
    console.info(`TO: ${input.to}`);
    console.info(input.text);
    console.info('==========================================\n');
    return 'console';
  }

  const smtp = getTransporter();
  await smtp.sendMail({
    from: { name: config.SMTP_FROM_NAME, address: config.SMTP_FROM_EMAIL! },
    to: input.to,
    subject: input.subject,
    text: input.text,
    html: input.html,
    headers: {
      'X-Auto-Response-Suppress': 'All',
      'Auto-Submitted': 'auto-generated',
    },
  });
  return 'smtp';
}

export async function sendLoginCode(input: {
  email: string;
  fullName: string;
  code: string;
  expiresMinutes: number;
}): Promise<'smtp' | 'console'> {
  const safeName = escapeHtml(input.fullName);
  const safeCode = escapeHtml(input.code);
  return deliver({
    to: input.email,
    subject: 'Website Factory: potrditvena koda za prijavo',
    debugLabel: 'WEBSITE FACTORY 2FA CODE',
    text: [
      `Pozdravljeni ${input.fullName},`,
      '',
      `vaša potrditvena koda za prijavo v Website Factory je: ${input.code}`,
      '',
      `Koda velja ${input.expiresMinutes} minut in jo lahko uporabite samo enkrat.`,
      'Če prijave niste zahtevali, sporočilo prezrite in obvestite drugega administratorja.',
    ].join('\n'),
    html: `
      <div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#172033">
        <h2>Potrditev prijave</h2>
        <p>Pozdravljeni ${safeName},</p>
        <p>vaša enkratna koda za prijavo v Website Factory je:</p>
        <p style="font-size:30px;font-weight:800;letter-spacing:8px;padding:18px 20px;background:#f1f5f9;border-radius:10px;text-align:center">${safeCode}</p>
        <p>Koda velja ${input.expiresMinutes} minut in jo lahko uporabite samo enkrat.</p>
        <p style="color:#687386">Če prijave niste zahtevali, sporočilo prezrite in obvestite drugega administratorja.</p>
      </div>`,
  });
}

export async function sendAdminInvitation(input: {
  email: string;
  fullName: string;
  activationUrl: string;
  expiresHours: number;
}): Promise<'smtp' | 'console'> {
  const safeName = escapeHtml(input.fullName);
  const safeUrl = escapeHtml(input.activationUrl);
  return deliver({
    to: input.email,
    subject: 'Povabilo v administracijo Website Factory',
    debugLabel: 'WEBSITE FACTORY ADMIN INVITATION',
    text: [
      `Pozdravljeni ${input.fullName},`,
      '',
      'administrator vas je povabil v administracijo Website Factory.',
      `Za aktivacijo računa in nastavitev gesla odprite: ${input.activationUrl}`,
      '',
      `Povezava velja ${input.expiresHours} ur in jo lahko uporabite samo enkrat.`,
    ].join('\n'),
    html: `
      <div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#172033">
        <h2>Povabilo v Website Factory</h2>
        <p>Pozdravljeni ${safeName},</p>
        <p>administrator vas je povabil v administracijo Website Factory.</p>
        <p><a href="${safeUrl}" style="display:inline-block;padding:12px 18px;background:#1d4ed8;color:#fff;text-decoration:none;border-radius:8px;font-weight:700">Aktiviraj račun</a></p>
        <p>Povezava velja ${input.expiresHours} ur in jo lahko uporabite samo enkrat.</p>
        <p style="color:#687386;word-break:break-all">${safeUrl}</p>
      </div>`,
  });
}

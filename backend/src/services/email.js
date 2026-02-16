import nodemailer from 'nodemailer';

let transporter = null;
if (process.env.MAIL_HOST) {
  transporter = nodemailer.createTransport({
    host: process.env.MAIL_HOST,
    port: process.env.MAIL_PORT || 587,
    secure: process.env.MAIL_SECURE === 'true',
    auth: process.env.MAIL_USER
      ? { user: process.env.MAIL_USER, pass: process.env.MAIL_PASS }
      : undefined,
  });
}

export async function sendCode(to, code) {
  if (!transporter) {
    console.log('[DEV] Email kodi:', code, '->', to, '(MAIL sozlang — kod faqat emailga yuboriladi)');
    return;
  }
  await transporter.sendMail({
    from: process.env.MAIL_FROM || process.env.MAIL_USER,
    to,
    subject: 'Uskuna — Email tasdiqlash kodi',
    text: `Tasdiqlash kodi: ${code}. Kod 10 daqiqa amal qiladi.`,
    html: `<p>Tasdiqlash kodi: <strong>${code}</strong></p><p>Kod 10 daqiqa amal qiladi.</p>`,
  });
}

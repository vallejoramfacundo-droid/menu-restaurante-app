import nodemailer from "nodemailer";

const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
const transporter =
  SMTP_HOST && SMTP_USER && SMTP_PASS
    ? nodemailer.createTransport({
        host: SMTP_HOST,
        port: Number(SMTP_PORT) || 2525,
        auth: { user: SMTP_USER, pass: SMTP_PASS },
      })
    : null;

transporter?.verify().catch((e) => console.error("Error SMTP:", e.message));

export const enviarCorreo = async ({ to, subject, html }) => {
  if (!transporter) return { skipped: true };
  return transporter.sendMail({
    from: '"Para compartir y disfrutar" <no-reply@paracompartirydisfrutar.com>',
    to,
    subject,
    html,
  });
};

export default transporter;

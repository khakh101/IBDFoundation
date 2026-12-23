import "server-only";
import nodemailer from "nodemailer";

/** Links in emails go to the public site, whatever address the request came in on. */
export const SITE = `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL ?? "localhost:3000"}`;

export type Letter = { subject: string; lines: string[]; link?: { label: string; path: string }; /** why they get it, where it is not a form */ end?: string };

const escape = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

/** The same letter as plain text and as a simple page. */
export function write({ lines, link, end = "You get this email because this address was entered on our website. If that was not you, please tell us on our contact page." }: Letter) {
  const url = link && SITE + link.path;
  return {
    text: [...lines, ...(link ? [`${link.label}: ${url}`] : []), "IBD Foundation", `${end} ${SITE}/contact`].join("\n\n"),
    html: `<div style="background:#FAF7F5;padding:24px 12px;font:16px/1.6 Arial,sans-serif;color:#2D2D2D"><div style="max-width:560px;margin:0 auto;background:#fff;border-top:5px solid #E86A7A;border-radius:12px;padding:28px"><p style="margin:0 0 18px;font-size:20px;font-weight:bold;color:#1B3A5C">IBD Foundation</p>${lines.map((l) => `<p style="margin:0 0 14px;white-space:pre-line">${escape(l)}</p>`).join("")}${link ? `<p style="margin:22px 0"><a href="${url}" style="background:#1B3A5C;color:#fff;padding:12px 20px;border-radius:10px;text-decoration:none;font-weight:bold">${escape(link.label)}</a></p>` : ""}<p style="margin:24px 0 0;font-size:13px;color:#4A4F55">${end} <a href="${SITE}/contact" style="color:#1B3A5C">Contact us</a></p></div></div>`,
  };
}

export const canMail = () => !!process.env.SMTP_HOST && !!process.env.MAIL_FROM;

/** Sends one email after another over one connection, and says for each whether it went out. */
export async function sendAll(mails: { to: string; subject: string; text: string; html: string; headers?: Record<string, string> }[]) {
  if (!canMail()) return mails.map(() => false);
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, MAIL_FROM } = process.env;
  const port = Number(SMTP_PORT) || 587;
  const post = nodemailer.createTransport({ pool: true, maxConnections: 1, host: SMTP_HOST, port, secure: port === 465, requireTLS: port !== 465, auth: { user: SMTP_USER, pass: SMTP_PASS }, connectionTimeout: 5000, socketTimeout: 8000 });
  const went: boolean[] = [];
  for (const m of mails)
    went.push(
      await post.sendMail({ from: { name: "IBD Foundation", address: MAIL_FROM! }, ...m }).then(
        () => true,
        (e: { code?: string }) => (console.error("email failed", e.code), false),
      ),
    );
  post.close();
  return went;
}

/** Sends a confirmation. False when no sender is set up or it failed: the form itself has still worked. */
export const sendMail = async (to: string, letter: Letter) => (await sendAll([{ to, subject: letter.subject, ...write(letter) }]))[0];

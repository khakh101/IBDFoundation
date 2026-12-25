import "server-only";
import nodemailer from "nodemailer";
import { box, button, escape, footLink, P, shell, type Row, type Shell } from "./email";

/** Links in emails go to the public site, whatever address the request came in on. */
export const SITE = `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL ?? "localhost:3000"}`;

export type Letter = {
  subject: string; /** the heading, if not the subject */ title?: string; art?: Shell["art"]; lines: string[]; link?: { label: string; path: string };
  /** a box with drawings under the button */ box?: { title: string; rows: Row[] }; /** after the box */ after?: string[];
  /** why they get it, where it is not a form */ end?: string;
};

/** The same letter as plain text and as a page. */
export function write({ subject, title = subject, art, lines, link, box: extra, after = [], end = "You get this email because this address was entered on our website. If that was not you, please tell us on our contact page." }: Letter) {
  const url = link && SITE + link.path;
  const says = (l: string) => `<p style="${P};white-space:pre-line">${escape(l)}</p>`;
  return {
    text: [...lines, ...(link ? [`${link.label}: ${url}`] : []), ...(extra ? [extra.title, ...extra.rows.map((r) => `${r.title}: ${r.text}${r.path ? ` ${SITE}${r.path}` : ""}`)] : []), ...after, "IBD Foundation", `${end} ${SITE}/contact`].join("\n\n"),
    html: shell({
      base: SITE, title, art, peek: lines[0], end: `${escape(end)}<br>${footLink(`${SITE}/contact`, "Contact us")}`,
      inner: lines.map(says).join("") + (link ? button(escape(url!), escape(link.label)) : "") + (extra ? box(SITE, extra.title, extra.rows) : "") + after.map(says).join(""),
    }),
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

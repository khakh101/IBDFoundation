import { marked } from "marked";

const escape = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

/** An issue of the newsletter as an email. The text may use Markdown; HTML in it is shown as it was typed. */
export function issueHtml(body: string, stop: string) {
  const text = (marked.parse(escape(body), { async: false }) as string)
    .replace(/ href="(?!https?:|mailto:)[^"]*"/g, "")
    .replaceAll("<h1>", "<h2>").replaceAll("</h1>", "</h2>")
    .replaceAll("<h2>", '<h2 style="margin:26px 0 10px;font-size:20px;color:#1B3A5C">')
    .replaceAll("<p>", '<p style="margin:0 0 14px">')
    .replaceAll("<a ", '<a style="color:#1B3A5C;font-weight:bold" ');
  return `<!doctype html><html lang="en-GB"><body style="margin:0;background:#FAF7F5"><div style="padding:24px 12px;font:16px/1.6 Arial,sans-serif;color:#2D2D2D"><div style="max-width:600px;margin:0 auto;background:#fff;border-top:5px solid #E86A7A;border-radius:12px;padding:28px"><p style="margin:0 0 18px;font-size:20px;font-weight:bold;color:#1B3A5C">IBD Foundation</p>${text}<p style="margin:28px 0 0;padding-top:16px;border-top:1px solid #EBDFDD;font-size:13px;color:#4A4F55">You get this because you signed up to our newsletter. <a href="${escape(stop)}" style="color:#1B3A5C">Stop these emails</a></p></div></div></body></html>`;
}
const plain = (s: string) => s.replace(/^#+ +/gm, "").replaceAll("**", "").replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1 ($2)");
export const issueText = (body: string, stop: string) => `IBD Foundation\n\n${plain(body)}\n\nYou get this because you signed up to our newsletter. To stop these emails: ${stop}`;

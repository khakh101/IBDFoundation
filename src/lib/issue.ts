import { marked } from "marked";
import { A, button, escape, footLink, H2, P, shell } from "./email";

/** An issue of the newsletter as an email. The text may use Markdown; HTML in it is shown as it was typed. */
export function issueHtml(subject: string, body: string, stop: string, base = "") {
  const text = (marked.parse(escape(body).replace(/^&#62; ?/gm, "> "), { async: false }) as string)
    .replace(/<img [^>]*?src="([^"]*)"[^>]*?>/g, (whole, src: string) => (src.startsWith("https://") ? `<img src="${src}" alt="${/alt="([^"]*)"/.exec(whole)?.[1] ?? ""}" width="544" style="display:block;width:100%;height:auto;border:0;border-radius:16px">` : ""))
    .replace(/ href="(?!https?:|mailto:)[^"]*"/g, "")
    .replaceAll("<h1>", "<h2>").replaceAll("</h1>", "</h2>")
    // a link that stands alone in its paragraph is a button
    .replace(/<p><a href="([^"]*)"[^>]*>([^<]*)<\/a><\/p>/g, (_, href: string, label: string) => button(href, label))
    .replaceAll("<blockquote>", '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:24px 0"><tr><td bgcolor="#FDECEF" style="border-radius:18px;padding:20px 22px 4px">').replaceAll("</blockquote>", "</td></tr></table>")
    .replace(/<hr ?\/?>/g, '<div style="width:56px;height:4px;margin:30px auto;border-radius:2px;background:#E86A7A;line-height:4px;font-size:0">&nbsp;</div>')
    .replaceAll("<h2>", `<h2 style="${H2}">`)
    .replaceAll("<h3>", `<h3 style="${H2};font-size:18px">`)
    .replaceAll("<p>", `<p style="${P}">`)
    .replace(/<(ul|ol)>/g, `<$1 style="${P};padding-left:22px">`).replaceAll("<li>", '<li style="margin:0 0 8px">')
    .replace(/<a href="([^"]*)">/g, `<a style="${A}" href="$1">`);
  return shell({
    base, title: subject, art: "news", inner: text,
    end: `You get this because you signed up to our newsletter.<br>${footLink(escape(stop), "Stop these emails")}`,
  });
}
const plain = (s: string) => s.replace(/^#+ +/gm, "").replace(/^> ?/gm, "").replaceAll("**", "").replace(/!\[([^\]]*)\]\([^)]+\)/g, "$1").replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1 ($2)");
export const issueText = (body: string, stop: string) => `IBD Foundation\n\n${plain(body)}\n\nYou get this because you signed up to our newsletter. To stop these emails: ${stop}`;

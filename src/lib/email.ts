// How our emails look. Tables and styles inside the tags, because many mail programs know nothing else.
// No imports of our own, so that the newsletter desk can show the same page as a preview.
// The pictures are made by scripts/build-email-art.mjs. They are the same for everybody: no tracking.
export const escape = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

const NAVY = "#1B3A5C", CORAL = "#E86A7A", BLUSH = "#FDECEF";
const HEAD = "font-family:Nunito,'Trebuchet MS',Arial,sans-serif";
const BODY = "font-family:Inter,Arial,sans-serif";
export const P = `margin:0 0 16px;${BODY};font-size:16px;line-height:1.6;color:#2D2D2D`;
export const H2 = `margin:30px 0 10px;${HEAD};font-size:22px;line-height:1.3;font-weight:800;color:${NAVY}`;
export const A = `color:${NAVY};font-weight:bold;text-decoration:underline`;

/** Drawn as a table cell, so that it stays a button in Outlook. `href` must already be safe. */
export const button = (href: string, label: string) =>
  `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:26px auto"><tr><td align="center" bgcolor="${NAVY}" style="border-radius:14px"><a href="${href}" style="display:inline-block;padding:15px 30px;${HEAD};font-size:18px;font-weight:800;color:#ffffff;text-decoration:none">${label}</a></td></tr></table>`;

export type Row = { art: string; title: string; text: string; path?: string };
const rows = (base: string, list: Row[]) =>
  list
    .map(
      (r) =>
        `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 14px"><tr><td width="72" valign="top"><img src="${base}/brand/email/${r.art}.png" width="56" height="56" alt="" style="display:block;border:0"></td><td valign="top" style="${BODY};font-size:15px;line-height:1.5;color:#2D2D2D"><strong style="${HEAD};font-size:17px;color:${NAVY}">${r.path ? `<a href="${base}${r.path}" style="color:${NAVY};text-decoration:underline">${escape(r.title)}</a>` : escape(r.title)}</strong><br>${escape(r.text)}</td></tr></table>`,
    )
    .join("");

/** A blush box with a heading and a drawing for each line. */
export const box = (base: string, title: string, list: Row[]) =>
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:26px 0"><tr><td bgcolor="${BLUSH}" style="border-radius:18px;padding:22px 22px 8px"><p style="margin:0 0 16px;${HEAD};font-size:20px;font-weight:800;color:${NAVY}">${escape(title)}</p>${rows(base, list)}</td></tr></table>`;

export type Shell = {
  base: string; title: string;
  /** the picture under the title, from public/brand/email */ art?: "welcome" | "renew" | "news";
  /** the first words an inbox shows after the subject */ peek?: string;
  /** safe HTML */ inner: string; /** safe HTML */ end: string;
};

export function shell({ base, title, art, peek = "", inner, end }: Shell) {
  const picture = art ? `<tr><td bgcolor="${BLUSH}" style="line-height:0;font-size:0"><img src="${base}/brand/email/${art}.png" width="600" alt="" style="display:block;width:100%;height:auto;border:0"></td></tr>` : "";
  return `<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="color-scheme" content="light only"><meta name="supported-color-schemes" content="light only"><title>${escape(title)}</title></head><body style="margin:0;padding:0;background:#FAF7F5"><div style="display:none;max-height:0;overflow:hidden">${escape(peek)}</div><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#FAF7F5"><tr><td align="center" style="padding:20px 10px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;border-radius:22px;overflow:hidden;background:#ffffff"><tr><td bgcolor="${BLUSH}" style="line-height:0;font-size:0"><img src="${base}/brand/email/bunting.png" width="600" alt="" style="display:block;width:100%;height:auto;border:0"></td></tr><tr><td align="center" bgcolor="${BLUSH}" style="padding:12px 24px ${art ? 14 : 28}px"><a href="${base}/" style="text-decoration:none;${HEAD};font-size:18px;font-weight:800;color:${NAVY}"><img src="${base}/brand/email/logo.png" width="112" height="58" alt="IBD Foundation" style="display:inline-block;border:0"></a><h1 style="margin:18px 0 0;${HEAD};font-size:30px;line-height:1.2;font-weight:800;color:${NAVY}">${escape(title)}</h1></td></tr>${picture}<tr><td style="height:4px;line-height:4px;font-size:0" bgcolor="${art ? NAVY : CORAL}">&nbsp;</td></tr><tr><td bgcolor="#ffffff" style="padding:30px 28px 18px;${BODY};font-size:16px;line-height:1.6;color:#2D2D2D">${inner}</td></tr><tr><td bgcolor="${NAVY}" align="center" style="padding:24px 28px;${BODY};font-size:13px;line-height:1.6;color:#ffffff"><strong style="${HEAD};font-size:16px">IBD Foundation</strong><br>${end}</td></tr></table></td></tr></table></body></html>`;
}
/** On the dark foot. `href` must already be safe. */
export const footLink = (href: string, label: string) => `<a href="${href}" style="color:#ffffff;text-decoration:underline">${label}</a>`;

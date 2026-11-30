// One look for every email TimeGennie sends (#T1481): the mark and the name, a title, the words, at most one button, and a
// footer that says who we are. Each email is written once, as blocks (lib/email/kinds.ts), and comes out both as HTML
// and as plain text, so the two never say different things.
//
// Written for email clients, not browsers: tables for layout, every style inline, spacing as cell padding (Outlook
// ignores most margins), sizes in px, no web fonts, no pictures from the web. The <style> blocks only add what a
// client that reads them can use: a phone layout, and dark colours for Apple Mail and Outlook.com. They are separate
// blocks because Gmail drops a whole block over one rule it does not know. Gmail's and Outlook's own dark modes
// recolour the light version themselves; the mark survives that because it is a picture on a transparent background.
import { COMPANY, legalUrl } from "../legal";
import { MARK_CID, MARK_PNG_BASE64 } from "./mark";

/** A piece of a line: words, a link, or words in bold. Words are never parsed, so whatever a person typed stays text. */
export type Inline = string | { a: string; href: string } | { b: string };
export type Text = Inline | Inline[];

/** `only` keeps a block out of the other version, e.g. "if the button does not work" has no place in plain text. */
export type Block = (
  | { p: Text }
  | { small: Text }
  | { h: string }
  | { rows: [string, Text][] }
  | { quote: string }
  | { button: string; href: string }
) & { only?: "html" | "text" };

export interface Email {
  kind: string;
  subject: string;
  /** The line an inbox shows after the subject. */
  preheader: string;
  title: string;
  blocks: Block[];
  /** Finishes "You got this email because …". */
  reason?: string;
}

export interface Attachment {
  filename: string;
  content: Buffer;
  contentType: string;
  cid: string;
  contentDisposition: "inline";
}

export interface Rendered {
  kind: string;
  subject: string;
  html: string;
  text: string;
  attachments: Attachment[];
}

// Light is what gets sent; dark is for clients that ask (the app's own colours, globals.css).
const L = { page: "#f3f4f6", card: "#ffffff", line: "#e6e8ec", soft: "#f6f7f9", ink: "#160912", text: "#2b313c", muted: "#5f6773", foot: "#646b76", link: "#1f6fe5" };
const D = { page: "#160912", card: "#12161e", line: "#222834", soft: "#1a1f29", ink: "#f4f5f7", text: "#c9cfd8", muted: "#aab2bd", foot: "#838b97", link: "#7fb8ff" };
// The app's main button: the logo gradient with dark ink. Where gradients are not drawn, the middle colour.
const ACCENT = "#f772bc";
const ACCENT_INK = "#2a0820";
const GRADIENT = "linear-gradient(120deg,#ec3d9c,#f772bc 50%,#ffb3db)";
const FONT = "font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;";
const T = 'role="presentation" cellpadding="0" cellspacing="0" border="0"';

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

/** Only absolute web and mail addresses: an email has no page to be relative to. */
function href(u: string) {
  if (!/^(https?:\/\/|mailto:)/i.test(u)) throw new Error(`An email link must be absolute: ${u}`);
  return esc(u);
}

function inlineHtml(t: Text, linkColor = L.link, linkClass = "link"): string {
  return (Array.isArray(t) ? t : [t])
    .map((x) => {
      if (typeof x === "string") return esc(x);
      if ("b" in x) return `<strong class="ink" style="font-weight:600;color:${L.ink};">${esc(x.b)}</strong>`;
      // A written-out address must be allowed to break, or it widens the email on a phone.
      const long = /^https?:\/\//.test(x.a) ? "word-break:break-all;" : "";
      return `<a class="${linkClass}" href="${href(x.href)}" target="_blank" style="color:${linkColor};text-decoration:underline;${long}">${esc(x.a)}</a>`;
    })
    .join("");
}

function inlineText(t: Text): string {
  return (Array.isArray(t) ? t : [t])
    .map((x) => {
      if (typeof x === "string") return x;
      if ("b" in x) return x.b;
      return x.href === x.a || x.href === `mailto:${x.a}` ? x.a : `${x.a} (${x.href})`;
    })
    .join("");
}

/** One block as one table row: [space above, space below, content]. */
function blockHtml(b: Block): [number, number, string] {
  if ("p" in b) return [0, 16, `<p class="text" style="margin:0;${FONT}font-size:16px;line-height:26px;color:${L.text};">${inlineHtml(b.p)}</p>`];
  if ("small" in b) return [0, 10, `<p class="muted" style="margin:0;${FONT}font-size:13px;line-height:20px;color:${L.muted};">${inlineHtml(b.small)}</p>`];
  if ("h" in b) return [12, 8, `<h2 class="ink" style="margin:0;${FONT}font-size:16px;line-height:24px;font-weight:600;color:${L.ink};">${esc(b.h)}</h2>`];
  if ("quote" in b)
    return [
      0,
      16,
      `<table ${T} width="100%"><tr><td class="soft text" bgcolor="${L.soft}" style="padding:12px 16px;border-left:3px solid ${ACCENT};background:${L.soft};${FONT}font-size:15px;line-height:23px;color:${L.text};">“${esc(b.quote)}”</td></tr></table>`,
    ];
  if ("button" in b)
    return [
      8,
      24,
      `<table ${T} class="btn-table"><tr><td class="btn" align="center" bgcolor="${ACCENT}" style="border-radius:12px;background-color:${ACCENT};background-image:${GRADIENT};">` +
        `<a href="${href(b.href)}" target="_blank" style="display:inline-block;padding:13px 26px;${FONT}font-size:16px;line-height:20px;font-weight:600;color:${ACCENT_INK};text-decoration:none;border-radius:12px;">${esc(b.button)}</a>` +
        `</td></tr></table>`,
    ];
  const rows = b.rows
    .map(([label, value], i, all) => {
      const edge = i < all.length - 1 ? `border-bottom:1px solid ${L.line};` : "";
      return (
        `<tr><td class="muted line" valign="top" width="34%" style="padding:10px 12px 10px 0;${edge}${FONT}font-size:14px;line-height:21px;color:${L.muted};">${esc(label)}</td>` +
        `<td class="ink line" valign="top" style="padding:10px 0;${edge}${FONT}font-size:15px;line-height:22px;color:${L.ink};">${inlineHtml(value)}</td></tr>`
      );
    })
    .join("");
  return [0, 20, `<table ${T} width="100%" class="soft" bgcolor="${L.soft}" style="background:${L.soft};border-radius:12px;"><tr><td style="padding:4px 16px;"><table ${T} width="100%">${rows}</table></td></tr></table>`];
}

function blockText(b: Block): string {
  if ("p" in b) return inlineText(b.p);
  if ("small" in b) return inlineText(b.small);
  if ("h" in b) return b.h;
  if ("quote" in b) return `“${b.quote}”`;
  if ("button" in b) return `${b.button}: ${b.href}`;
  return b.rows.map(([label, value]) => `${label}: ${inlineText(value)}`).join("\n");
}

const STYLE_BASE = `body{margin:0;padding:0;-webkit-text-size-adjust:100%;text-size-adjust:100%;}
table,td{mso-table-lspace:0pt;mso-table-rspace:0pt;}
img{-ms-interpolation-mode:bicubic;}
@media screen and (max-width:600px){
.card{padding:28px 22px !important;border-radius:14px !important;}
.h1{font-size:22px !important;line-height:28px !important;}
.btn-table{width:100% !important;}
.btn a{display:block !important;}
}`;

const STYLE_DARK = `:root{color-scheme:light dark;supported-color-schemes:light dark;}
@media (prefers-color-scheme:dark){
.page{background:${D.page} !important;}
.card{background:${D.card} !important;border-color:${D.line} !important;}
.soft{background:${D.soft} !important;}
.line{border-color:${D.line} !important;}
.ink{color:${D.ink} !important;}
.text{color:${D.text} !important;}
.muted{color:${D.muted} !important;}
.foot,.foot a{color:${D.foot} !important;}
.link{color:${D.link} !important;}
}`;

// Outlook.com marks what its dark mode recoloured; these put our dark colours there instead of its guesses.
const STYLE_OUTLOOK = `[data-ogsb] .page{background:${D.page} !important;}
[data-ogsb] .card{background:${D.card} !important;}
[data-ogsb] .soft{background:${D.soft} !important;}
[data-ogsc] .ink{color:${D.ink} !important;}
[data-ogsc] .text{color:${D.text} !important;}
[data-ogsc] .muted{color:${D.muted} !important;}
[data-ogsc] .foot,[data-ogsc] .foot a{color:${D.foot} !important;}
[data-ogsc] .link{color:${D.link} !important;}`;

// Keeps the inbox preview to the preheader: without filler, clients run on into the first words of the body.
const FILLER = "&#847;&zwnj;&nbsp;".repeat(80);

const ADDRESS = `TimeGennie · ${COMPANY.name} · ${COMPANY.address}`;

export function render(e: Email): Rendered {
  const html = e.blocks.filter((b) => b.only !== "text");
  const body = [
    `<tr><td style="padding:0 0 16px 0;"><h1 class="ink h1" style="margin:0;${FONT}font-size:24px;line-height:30px;font-weight:700;letter-spacing:-0.01em;color:${L.ink};">${esc(e.title)}</h1></td></tr>`,
    ...html.map((b, i) => {
      const [top, bottom, inner] = blockHtml(b);
      return `<tr><td style="padding:${top}px 0 ${i === html.length - 1 ? 0 : bottom}px 0;">${inner}</td></tr>`;
    }),
  ].join("\n");
  const footLink = (label: string, to: string) => inlineHtml({ a: label, href: to }, L.foot, "");
  const footer = [
    e.reason ? `<p style="margin:0 0 8px;">You got this email because ${esc(e.reason)}</p>` : "",
    `<p style="margin:0 0 8px;">${esc(ADDRESS)}</p>`,
    `<p style="margin:0;">${footLink("Terms", legalUrl("terms"))} · ${footLink("Privacy", legalUrl("privacy"))} · ${footLink(COMPANY.email, `mailto:${COMPANY.email}`)}</p>`,
  ].join("");

  const doc = `<!doctype html>
<html lang="en" dir="ltr" xmlns="http://www.w3.org/1999/xhtml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="x-apple-disable-message-reformatting">
<meta name="format-detection" content="telephone=no, date=no, address=no, email=no, url=no">
<meta name="color-scheme" content="light dark">
<meta name="supported-color-schemes" content="light dark">
<title>${esc(e.subject)}</title>
<!--[if mso]><noscript><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml></noscript><![endif]-->
<style>${STYLE_BASE}</style>
<style>${STYLE_DARK}</style>
<style>${STYLE_OUTLOOK}</style>
</head>
<body class="page" bgcolor="${L.page}" style="margin:0;padding:0;background:${L.page};">
<div style="display:none;max-height:0;max-width:0;overflow:hidden;mso-hide:all;font-size:1px;line-height:1px;opacity:0;color:transparent;">${esc(e.preheader)}${FILLER}</div>
<table ${T} width="100%" class="page" bgcolor="${L.page}" style="background:${L.page};"><tr><td align="center" style="padding:0 12px;">
<!--[if mso]><table ${T} align="center" width="560"><tr><td><![endif]-->
<table ${T} align="center" width="100%" style="max-width:560px;margin:0 auto;">
<tr><td style="padding:28px 4px 16px 4px;"><table ${T}><tr>
<td valign="middle" style="padding:0 10px 0 0;"><img src="cid:${MARK_CID}" width="28" height="28" alt="" style="display:block;width:28px;height:28px;border:0;outline:none;text-decoration:none;"></td>
<td valign="middle" class="ink" style="${FONT}font-size:19px;line-height:28px;font-weight:700;letter-spacing:-0.02em;color:${L.ink};">TimeGennie</td>
</tr></table></td></tr>
<tr><td class="card" bgcolor="${L.card}" style="background:${L.card};border:1px solid ${L.line};border-radius:16px;padding:36px 32px;">
<table ${T} width="100%">
${body}
</table>
</td></tr>
<tr><td class="foot" style="padding:20px 4px 36px 4px;${FONT}font-size:12px;line-height:19px;color:${L.foot};">${footer}</td></tr>
</table>
<!--[if mso]></td></tr></table><![endif]-->
</td></tr></table>
</body>
</html>`;

  const text = [
    e.title,
    ...e.blocks.filter((b) => b.only !== "html").map(blockText),
    [
      "—",
      e.reason ? `You got this email because ${e.reason}` : "",
      ADDRESS,
      `Terms: ${legalUrl("terms")}`,
      `Privacy: ${legalUrl("privacy")}`,
      `Questions: ${COMPANY.email}`,
    ]
      .filter(Boolean)
      .join("\n"),
  ].join("\n\n");

  return {
    kind: e.kind,
    subject: e.subject,
    html: doc,
    text: `${text}\n`,
    attachments: [{ filename: "timegennie.png", content: Buffer.from(MARK_PNG_BASE64, "base64"), contentType: "image/png", cid: MARK_CID, contentDisposition: "inline" }],
  };
}

/** For a browser (the admin panel's preview): the mark as a data address instead of the attachment, and dark on request. */
export function previewHtml(r: Rendered, dark = false): string {
  const h = r.html.replaceAll(`cid:${MARK_CID}`, `data:image/png;base64,${MARK_PNG_BASE64}`);
  return dark ? h.replace("@media (prefers-color-scheme:dark)", "@media all") : h;
}

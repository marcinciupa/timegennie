import type { ReactNode } from "react";

// Tiny Markdown renderer for our own legal texts (no dependency, server-only, no HTML passthrough).
// Supports: ## / ### headings (ids from the text, or "## Title {#id}"), paragraphs, "- " and "1. " lists,
// "> " callouts, tables ("| a | b |" + "|---|" separator), **bold**, [link](href) and `code`.

export type Heading = { id: string; text: string };

export function slug(s: string) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function parseHeading(raw: string): Heading {
  const m = raw.match(/^(.*?)\s*\{#([a-z0-9-]+)\}\s*$/);
  const text = (m ? m[1] : raw).trim();
  return { id: m ? m[2] : slug(text.replace(/^\d+\.\s*/, "")), text };
}

export function headings(md: string): Heading[] {
  return md
    .split("\n")
    .filter((l) => l.startsWith("## "))
    .map((l) => parseHeading(l.slice(3)));
}

function inline(text: string, key = 0): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)\s]+)\)|`([^`]+)`/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const k = `${key}-${i++}`;
    if (m[1] !== undefined) out.push(<strong key={k}>{inline(m[1], i)}</strong>);
    else if (m[2] !== undefined) {
      const href = m[3];
      const external = /^https?:\/\//.test(href);
      out.push(
        <a key={k} href={href} {...(external ? { rel: "noopener noreferrer", target: "_blank" } : {})}>
          {inline(m[2], i)}
        </a>,
      );
    } else out.push(<code key={k}>{m[4]}</code>);
    last = re.lastIndex;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

const cells = (row: string) =>
  row
    .trim()
    .replace(/^\||\|$/g, "")
    .split("|")
    .map((c) => c.trim());

export function Markdown({ source }: { source: string }) {
  const lines = source.replace(/\r/g, "").split("\n");
  const blocks: ReactNode[] = [];
  let i = 0;
  let k = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i++;
      continue;
    }
    if (line.startsWith("## ") || line.startsWith("### ")) {
      const h3 = line.startsWith("### ");
      const h = parseHeading(line.slice(h3 ? 4 : 3));
      blocks.push(
        h3 ? (
          <h3 key={k++} id={h.id}>
            {inline(h.text)}
          </h3>
        ) : (
          <h2 key={k++} id={h.id}>
            <a href={`#${h.id}`} className="anchor">
              {inline(h.text)}
            </a>
          </h2>
        ),
      );
      i++;
      continue;
    }
    if (/^(- |\d+\. )/.test(line)) {
      const ordered = /^\d+\. /.test(line);
      const items: string[] = [];
      while (i < lines.length && (ordered ? /^\d+\. /.test(lines[i]) : lines[i].startsWith("- ") || /^ {2,}\S/.test(lines[i]))) {
        if (/^ {2,}\S/.test(lines[i]) && items.length) items[items.length - 1] += " " + lines[i].trim();
        else items.push(lines[i].replace(/^(- |\d+\. )/, ""));
        i++;
      }
      const List = ordered ? "ol" : "ul";
      blocks.push(
        <List key={k++}>
          {items.map((it, j) => (
            <li key={j}>{inline(it, j)}</li>
          ))}
        </List>,
      );
      continue;
    }
    if (line.startsWith("|")) {
      const rows: string[] = [];
      while (i < lines.length && lines[i].startsWith("|")) rows.push(lines[i++]);
      const [head, , ...body] = rows;
      blocks.push(
        <div key={k++} className="table-wrap">
          <table>
            <thead>
              <tr>
                {cells(head).map((c, j) => (
                  <th key={j}>{inline(c, j)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {body.map((r, ri) => (
                <tr key={ri}>
                  {cells(r).map((c, j) => (
                    <td key={j}>{inline(c, j)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>,
      );
      continue;
    }
    if (line.startsWith("> ")) {
      const parts: string[] = [];
      while (i < lines.length && lines[i].startsWith(">")) parts.push(lines[i++].replace(/^>\s?/, ""));
      blocks.push(
        <aside key={k++} className="callout">
          {parts
            .join("\n")
            .split(/\n\s*\n/)
            .map((p, j) => (
              <p key={j}>{inline(p.replace(/\n/g, " "), j)}</p>
            ))}
        </aside>,
      );
      continue;
    }
    const para: string[] = [];
    while (i < lines.length && lines[i].trim() && !/^(#{2,3} |- |\d+\. |\||> )/.test(lines[i])) para.push(lines[i++].trim());
    blocks.push(<p key={k++}>{inline(para.join(" "))}</p>);
  }
  return <div className="legal-prose">{blocks}</div>;
}

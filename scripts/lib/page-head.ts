// PAGE HEAD
// Gives a copy of the built `index.html` with its own title and description. Link previews and search engines read
// these tags from the page source without running the app.

export interface PageHead {
  title: string;
  description: string;
}

export function withHead(template: string, head: PageHead): string {
  const title = escapeHtml(head.title);
  const description = escapeHtml(head.description);
  let html = replaceOnce(template, /<title>[^<]*<\/title>/, `<title>${title}</title>`);
  html = replaceOnce(html, metaTag("name", "description"), metaHtml("name", "description", description));
  html = replaceOnce(html, metaTag("property", "og:title"), metaHtml("property", "og:title", title));
  return replaceOnce(html, metaTag("property", "og:description"), metaHtml("property", "og:description", description));
}

// A tag the template lacks, or holds twice, would leave a page with the wrong text, so it stops the build.
function replaceOnce(html: string, pattern: RegExp, replacement: string): string {
  const matches = html.match(new RegExp(pattern.source, "g")) ?? [];
  if (matches.length !== 1) throw new Error(`index.html must hold ${pattern.source} exactly once`);
  return html.replace(pattern, () => replacement);
}

function metaTag(attribute: string, key: string): RegExp {
  return new RegExp(`<meta ${attribute}="${key}" content="[^"]*"\\s*/?>`);
}

function metaHtml(attribute: string, key: string, content: string): string {
  return `<meta ${attribute}="${key}" content="${content}" />`;
}

const HTML_ESCAPES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (char) => HTML_ESCAPES[char]!);
}

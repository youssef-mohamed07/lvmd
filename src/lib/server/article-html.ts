import "server-only";
import sanitizeHtml from "sanitize-html";

/** Keeps only what the article editor can produce. Runs on every save, so stored content is safe to render. */
export function cleanArticleHtml(html: string): string {
  return sanitizeHtml(html, {
    allowedTags: ["h2", "h3", "p", "strong", "em", "u", "s", "a", "ul", "ol", "li", "blockquote", "img", "hr", "br"],
    allowedAttributes: { a: ["href", "target", "rel"], img: ["src", "alt", "loading"] },
    allowedSchemes: ["https", "http", "mailto", "tel"],
    allowProtocolRelative: false,
    transformTags: {
      a: (tagName, { href = "" }) => {
        const attribs: Record<string, string> = { href };
        if (/^https?:/i.test(href)) Object.assign(attribs, { target: "_blank", rel: "noopener noreferrer" });
        return { tagName, attribs };
      },
      img: (tagName, { src = "", alt = "" }) => ({ tagName, attribs: { src, alt, loading: "lazy" } }),
    },
    /* Images must come from the dashboard upload, never from another site. */
    exclusiveFilter: (frame) => frame.tag === "img" && !/^\/media\/[0-9a-f-]{36}$/.test(frame.attribs.src),
  }).replace(/(?:<p>(?:\s|<br \/>)*<\/p>\s*)+$/, "");
}

/** Start of the article for lists and Google: its first paragraph, never a heading glued to the text. */
export function articleExcerpt(html: string): string {
  const first = [...html.matchAll(/<p>([\s\S]*?)<\/p>/g)].map(([, inner]) => articleText(inner)).find(Boolean) ?? articleText(html);
  return first.length > 160 ? `${first.slice(0, 160).replace(/\s+\S*$/, "")}…` : first;
}

export function articleText(html: string): string {
  return sanitizeHtml(html.replace(/<\/(p|h2|h3|li|blockquote)>/g, " "), { allowedTags: [], allowedAttributes: {} })
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

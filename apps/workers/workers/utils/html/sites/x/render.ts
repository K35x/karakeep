// Renders X posts as simple HTML for the reader view. The caller sanitizes it.
import { encode } from "html-entities";

import type { XArticle, XPost, XQuotedPost, XThread } from "./fxembed";
import { articleMedia } from "./fxembed";

type ArticleBlock = XArticle["content"]["blocks"][number];

const URL_PATTERN = /(https?:\/\/[^\s<>"]*[^\s<>".,;:!?)\]'])/;

const link = (href: string, html: string) =>
  `<a href="${encode(href)}">${html}</a>`;

const image = (src: string, alt = "") =>
  `<img src="${encode(src)}" alt="${encode(alt)}">`;

function renderText(text: string): string {
  return text
    .split(/\n{2,}/)
    .filter((paragraph) => paragraph.trim())
    .map((paragraph) => {
      const html = paragraph
        .split(URL_PATTERN)
        // Splitting on a capturing group puts the URLs at the odd indexes.
        .map((part, i) => (i % 2 ? link(part, encode(part)) : encode(part)))
        .join("")
        .replaceAll("\n", "<br>");
      return `<p>${html}</p>`;
    })
    .join("");
}

/** Videos show their preview image, linked to the video. */
function renderMedia(media: {
  image?: string | null;
  video?: string;
  alt?: string | null;
}): string {
  const preview = media.image
    ? image(media.image, media.alt ?? "")
    : "Watch video";
  if (media.video) {
    return `<p>${link(media.video, preview)}</p>`;
  }
  return media.image ? `<p>${preview}</p>` : "";
}

// ── Articles ────────────────────────────────────────────────────────────────

const STYLE_TAGS: Record<string, string> = {
  Bold: "strong",
  Italic: "em",
  Strikethrough: "s",
};

const BLOCK_TAGS: Record<string, string> = {
  "header-one": "h2",
  "header-two": "h3",
  "header-three": "h4",
  blockquote: "blockquote",
  "unordered-list-item": "li",
  "ordered-list-item": "li",
};

const LIST_TAGS: Record<string, string> = {
  "unordered-list-item": "ul",
  "ordered-list-item": "ol",
};

function getEntity(article: XArticle, key: number) {
  return article.content.entityMap.find((e) => e.key === String(key))?.value;
}

function renderInline(article: XArticle, block: ArticleBlock): string {
  const { text } = block;
  const ranges = [
    ...block.inlineStyleRanges.flatMap(({ offset, length, style }) => {
      const tag = STYLE_TAGS[style];
      return tag
        ? [
            {
              offset,
              length,
              wrap: (html: string) => `<${tag}>${html}</${tag}>`,
            },
          ]
        : [];
    }),
    ...block.entityRanges.flatMap(({ offset, length, key }) => {
      const entity = getEntity(article, key);
      const url = entity?.type === "LINK" ? entity.data.url : undefined;
      return url
        ? [{ offset, length, wrap: (html: string) => link(url, html) }]
        : [];
    }),
  ];
  // Ranges can overlap, so split the text wherever one starts or ends.
  const cuts = [
    ...new Set([
      0,
      text.length,
      ...ranges.flatMap((r) => [r.offset, r.offset + r.length]),
    ]),
  ].sort((a, b) => a - b);
  return cuts
    .slice(1)
    .map((end, i) => {
      const start = cuts[i];
      return ranges
        .filter((r) => r.offset <= start && r.offset + r.length >= end)
        .reduce(
          (html, r) => r.wrap(html),
          encode(text.slice(start, end)).replaceAll("\n", "<br>"),
        );
    })
    .join("");
}

/** Atomic blocks hold media, code and other embeds instead of text. */
function renderAtomicBlock(article: XArticle, block: ArticleBlock): string {
  return block.entityRanges
    .map(({ key }) => {
      const entity = getEntity(article, key);
      switch (entity?.type) {
        case "MEDIA":
          return (entity.data.mediaItems ?? [])
            .map(({ mediaId }) => {
              const media = article.media_entities.find(
                (m) => m.media_id === mediaId,
              );
              return media ? renderMedia(articleMedia(media)) : "";
            })
            .join("");
        case "MARKDOWN": {
          const code = (entity.data.markdown ?? "").replace(
            /^```[^\n]*\n([\s\S]*?)\n?```\s*$/,
            "$1",
          );
          return `<pre><code>${encode(code)}</code></pre>`;
        }
        case "TWEET": {
          const url = `https://x.com/i/status/${entity.data.tweetId}`;
          return `<p>${link(url, url)}</p>`;
        }
        case "DIVIDER":
          return "<hr>";
        default:
          return "";
      }
    })
    .join("");
}

function renderArticle(article: XArticle): string {
  let html = article.cover_media
    ? renderMedia(articleMedia(article.cover_media))
    : "";
  let openList: string | undefined;
  for (const block of article.content.blocks) {
    const list = LIST_TAGS[block.type];
    if (list !== openList) {
      html += (openList ? `</${openList}>` : "") + (list ? `<${list}>` : "");
      openList = list;
    }
    if (block.type === "atomic") {
      html += renderAtomicBlock(article, block);
    } else if (block.text.trim()) {
      const tag = BLOCK_TAGS[block.type] ?? "p";
      html += `<${tag}>${renderInline(article, block)}</${tag}>`;
    }
  }
  return openList ? `${html}</${openList}>` : html;
}

// ── Posts ───────────────────────────────────────────────────────────────────

function renderPost(post: XQuotedPost): string {
  return [
    renderText(post.text),
    post.article ? renderArticle(post.article) : "",
    ...post.media.all.map((media) =>
      renderMedia(
        media.type === "photo"
          ? { image: media.url, alt: media.altText }
          : { image: media.thumbnail_url, video: media.url },
      ),
    ),
  ].join("");
}

function renderArticleTitle({ article }: XQuotedPost): string {
  return article ? `<h2>${encode(article.title)}</h2>` : "";
}

function renderQuote(quote: XQuotedPost): string {
  const author = `${quote.author.name} (@${quote.author.screen_name})`;
  return `<blockquote><p>${link(quote.url, encode(author))}</p>${renderArticleTitle(quote)}${renderPost(quote)}</blockquote>`;
}

export function renderThread({ status, posts }: XThread): string {
  return posts
    .map(
      (post: XPost) =>
        // The bookmarked article's title is already the bookmark's title.
        (post.id === status.id ? "" : renderArticleTitle(post)) +
        renderPost(post) +
        (post.quote ? renderQuote(post.quote) : ""),
    )
    .join("<hr>");
}

import type {
  MetadataPage,
  MetadataRule,
  MetadataRules,
} from "../../extractMetadata";
import type { XPost } from "./fxembed";
import { articleMedia, fetchXThread } from "./fxembed";

const MAX_TITLE_TEXT_LENGTH = 100;

function postTitle(post: XPost): string {
  if (post.article?.title) {
    return post.article.title;
  }
  const text = post.text.replace(/\s+/g, " ").trim();
  if (!text) {
    return `${post.author.name} on X`;
  }
  const chars = [...text];
  const start =
    chars.length > MAX_TITLE_TEXT_LENGTH
      ? `${chars.slice(0, MAX_TITLE_TEXT_LENGTH).join("").trimEnd()}…`
      : text;
  return `${post.author.name} on X: "${start}"`;
}

function postImage(post: XPost): string | undefined {
  if (post.article?.cover_media) {
    return articleMedia(post.article.cover_media)?.image;
  }
  for (const media of post.media.all) {
    const image = media.type === "photo" ? media.url : media.thumbnail_url;
    if (image) {
      return image;
    }
  }
}

/** Reads the post from FxEmbed and, when it isn't available, the page. */
export function getXMetadataRules(bookmarkUrl: string): MetadataRules {
  const fromPost =
    (read: (post: XPost) => string | undefined): MetadataRule =>
    async ({ url }: MetadataPage) => {
      const thread = await fetchXThread(url, bookmarkUrl);
      return thread && read(thread.status);
    };

  return {
    title: [fromPost(postTitle)],
    description: [fromPost((post) => post.article?.preview_text || post.text)],
    author: [fromPost((post) => post.author.name)],
    publisher: [fromPost(() => "X")],
    datePublished: [
      fromPost((post) => new Date(post.created_timestamp * 1000).toISOString()),
    ],
    // The post's own media, as `og:image` is often the author's avatar.
    image: [
      fromPost(postImage),
      ({ $ }) => $("video[poster]").attr("poster"),
      ({ $ }) => $('[data-testid="tweetPhoto"] img').attr("src"),
      ({ $ }) => $('[data-testid="card.layoutLarge.media"] img').attr("src"),
      ({ metaTags }) =>
        metaTags.get("og:image")?.replace(/_200x200\.jpg$/, "_400x400.jpg"),
    ],
  };
}

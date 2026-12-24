// Reads X posts from an FxEmbed server (https://github.com/FxEmbed/FxEmbed), as
// X itself only shows them to logged in browsers.
import { z } from "zod";

import serverConfig from "@karakeep/shared/config";
import logger from "@karakeep/shared/logger";

import { fetchWithProxy } from "../../../../../network";

const FETCH_TIMEOUT_MS = 10_000;
const MAX_RESPONSE_BYTES = 10 * 1024 * 1024;

const mediaSchema = z.object({
  type: z.string(),
  url: z.string().optional(),
  thumbnail_url: z.string().nullish(),
  altText: z.string().nullish(),
});

const articleMediaSchema = z.object({
  media_id: z.string().optional(),
  media_info: z.object({
    // Images
    original_img_url: z.string().optional(),
    // Videos
    preview_image: z.object({ original_img_url: z.string() }).optional(),
    variants: z
      .array(
        z.object({
          bit_rate: z.number().optional(),
          content_type: z.string().optional(),
          url: z.string(),
        }),
      )
      .optional(),
  }),
});

const rangeSchema = z.object({ offset: z.number(), length: z.number() });

/** Articles are in Draft.js' raw format. */
const articleSchema = z.object({
  title: z.string(),
  preview_text: z.string().nullish(),
  cover_media: articleMediaSchema.nullish(),
  media_entities: z.array(articleMediaSchema).default([]),
  content: z.object({
    blocks: z.array(
      z.object({
        type: z.string(),
        text: z.string(),
        inlineStyleRanges: z
          .array(rangeSchema.extend({ style: z.string() }))
          .default([]),
        entityRanges: z
          .array(rangeSchema.extend({ key: z.number() }))
          .default([]),
      }),
    ),
    entityMap: z
      .array(
        z.object({
          key: z.string(),
          value: z.object({
            type: z.string(),
            data: z.object({
              url: z.string().optional(),
              tweetId: z.string().optional(),
              markdown: z.string().optional(),
              mediaItems: z.array(z.object({ mediaId: z.string() })).optional(),
            }),
          }),
        }),
      )
      .default([]),
  }),
});

const basePostSchema = z.object({
  type: z.literal("status"),
  id: z.string(),
  url: z.string(),
  text: z.string(),
  created_timestamp: z.number(),
  author: z.object({ name: z.string(), screen_name: z.string() }),
  media: z
    .object({ all: z.array(mediaSchema).default([]) })
    .default({ all: [] }),
  article: articleSchema.nullish(),
});

const postSchema = basePostSchema.extend({
  // Unavailable quoted posts are placeholders without any content.
  quote: basePostSchema.nullish().catch(null),
});

const responseSchema = z.object({
  status: postSchema,
  // Unavailable posts of the thread are placeholders too.
  thread: z.array(postSchema.nullable().catch(null)).nullish(),
});

export type XArticle = z.infer<typeof articleSchema>;
export type XPost = z.infer<typeof postSchema>;
export type XQuotedPost = z.infer<typeof basePostSchema>;

export interface XThread {
  /** The bookmarked post. */
  status: XPost;
  /** The author's thread in order, including the bookmarked post. */
  posts: XPost[];
}

export function articleMedia({
  media_info: info,
}: z.infer<typeof articleMediaSchema>): { image?: string; video?: string } {
  const [video] = (info.variants ?? [])
    .filter((variant) => variant.content_type === "video/mp4")
    .sort((a, b) => (b.bit_rate ?? 0) - (a.bit_rate ?? 0));
  return {
    image: info.original_img_url ?? info.preview_image?.original_img_url,
    video: video?.url,
  };
}

function getPostId(url: string): string | undefined {
  return /^\/(?:i\/web|\w+)\/status\/(\d+)/.exec(
    URL.parse(url)?.pathname ?? "",
  )?.[1];
}

async function fetchThread(
  apiUrl: string,
  postId: string,
): Promise<XThread | null> {
  try {
    const response = await fetchWithProxy(
      `${apiUrl.replace(/\/+$/, "")}/2/thread/${postId}`,
      {
        // FxEmbed refuses requests without a user agent.
        headers: { accept: "application/json", "User-Agent": "Karakeep" },
        signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
        size: MAX_RESPONSE_BYTES,
      },
    );
    if (!response.ok) {
      logger.warn(
        `[X] FxEmbed returned status ${response.status} for post ${postId}`,
      );
      return null;
    }
    const { status, thread } = responseSchema.parse(await response.json());
    const posts = (thread ?? []).filter(
      (post) => post?.author.screen_name === status.author.screen_name,
    ) as XPost[];
    return {
      status,
      posts: posts.some((post) => post.id === status.id) ? posts : [status],
    };
  } catch (e) {
    logger.warn(`[X] Failed to get post ${postId} from FxEmbed: ${e}`);
    return null;
  }
}

// Every metadata rule and the content need the same post. The parse subprocess
// handles a single page, so entries never get stale.
const threads = new Map<string, Promise<XThread | null>>();

/**
 * The post at `url` or, when X redirected away from it (e.g. to its login
 * page), at `bookmarkUrl`. Null when FxEmbed isn't configured or doesn't have it.
 */
export async function fetchXThread(
  url: string,
  bookmarkUrl: string,
): Promise<XThread | null> {
  const apiUrl = serverConfig.crawler.fxEmbedApiUrl;
  const postId = getPostId(url) ?? getPostId(bookmarkUrl);
  if (!apiUrl || !postId) {
    return null;
  }
  let thread = threads.get(postId);
  if (!thread) {
    thread = fetchThread(apiUrl, postId);
    threads.set(postId, thread);
  }
  return await thread;
}

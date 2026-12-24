import { mkdtemp, rm, writeFile } from "node:fs/promises";
import type { Server } from "node:http";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execa } from "execa";
import { afterAll, beforeAll, describe, expect, test } from "vitest";

import { parseSubprocessIpcOutputSchema } from "../../parseHtmlSubprocessIpc";

// What X serves to logged out visitors.
const EMPTY_X_PAGE = `<html><head><title>X</title></head><body><div id="react-root"></div></body></html>`;

const post = (id: string, text: string, extra: object = {}) => ({
  type: "status",
  id,
  url: `https://x.com/jane/status/${id}`,
  text,
  created_timestamp: 1707303212,
  author: { name: "Jane Doe", screen_name: "jane" },
  media: {},
  ...extra,
});

const photo = {
  type: "photo",
  url: "https://pbs.twimg.com/media/photo.png",
  altText: "A chart",
};
const video = {
  type: "video",
  url: "https://video.twimg.com/video.mp4",
  thumbnail_url: "https://pbs.twimg.com/thumb.jpg",
};
const john = { name: "John", screen_name: "john" };

const article = {
  title: "An article",
  preview_text: "The preview",
  cover_media: {
    media_id: "1",
    media_info: { original_img_url: "https://pbs.twimg.com/cover.jpg" },
  },
  media_entities: [
    {
      media_id: "2",
      media_info: {
        preview_image: { original_img_url: "https://pbs.twimg.com/still.jpg" },
        variants: [
          { content_type: "application/x-mpegURL", url: "https://v/pl.m3u8" },
          { content_type: "video/mp4", bit_rate: 1, url: "https://v/low.mp4" },
          { content_type: "video/mp4", bit_rate: 2, url: "https://v/high.mp4" },
        ],
      },
    },
  ],
  content: {
    blocks: [
      { type: "header-one", text: "Heading" },
      {
        type: "unstyled",
        text: "bold link",
        inlineStyleRanges: [{ offset: 0, length: 7, style: "Bold" }],
        entityRanges: [{ offset: 5, length: 4, key: 0 }],
      },
      { type: "unordered-list-item", text: "one" },
      { type: "unordered-list-item", text: "two" },
      { type: "ordered-list-item", text: "first" },
      { type: "some-new-type", text: "Unknown block" },
      {
        type: "atomic",
        text: " ",
        entityRanges: [
          { offset: 0, length: 1, key: 1 },
          { offset: 0, length: 1, key: 2 },
        ],
      },
    ],
    entityMap: [
      {
        key: "0",
        value: { type: "LINK", data: { url: "https://example.com/" } },
      },
      {
        key: "1",
        value: { type: "MEDIA", data: { mediaItems: [{ mediaId: "2" }] } },
      },
      {
        key: "2",
        value: { type: "MARKDOWN", data: { markdown: "```ts\na < b\n```" } },
      },
    ],
  },
};

const threadPosts = [
  post("10", "First post", { media: { all: [photo] } }),
  { type: "tombstone", reason: "deleted" },
  post("11", "Second post <script>alert(1)</script>", {
    media: { all: [video] },
    quote: post("5", "Quoted text", { author: john, article }),
  }),
  post("12", "Not in the thread", { author: john }),
];

const RESPONSES: Record<string, unknown> = {
  "/2/thread/11": { code: 200, status: threadPosts[2], thread: threadPosts },
  "/2/thread/20": {
    code: 200,
    status: post("20", "", { article }),
    thread: null,
  },
  "/2/thread/30": { code: 200, status: { unexpected: true } },
};

describe("x adapter", () => {
  let server: Server;
  let tmpDir: string;
  const requests: { url?: string; userAgent?: string }[] = [];

  beforeAll(async () => {
    tmpDir = await mkdtemp(path.join(os.tmpdir(), "karakeep-x-test-"));
    await writeFile(path.join(tmpDir, "page.html"), EMPTY_X_PAGE);
    server = createServer((req, res) => {
      requests.push({ url: req.url, userAgent: req.headers["user-agent"] });
      const body = RESPONSES[req.url ?? ""];
      res.writeHead(body ? 200 : 404, { "content-type": "application/json" });
      res.end(JSON.stringify(body ?? { code: 404 }));
    });
    await new Promise<void>((resolve) =>
      server.listen(0, "127.0.0.1", resolve),
    );
  });

  afterAll(async () => {
    await new Promise((resolve) => server.close(resolve));
    await rm(tmpDir, { recursive: true, force: true });
  });

  async function parse(
    bookmarkUrl: string,
    { url = bookmarkUrl, enabled = true } = {},
  ) {
    const { port } = server.address() as AddressInfo;
    const scriptPath = fileURLToPath(
      new URL("../../../../../scripts/parseHtmlSubprocess.ts", import.meta.url),
    );
    const result = await execa(
      process.execPath,
      ["--import", "tsx", scriptPath],
      {
        input: JSON.stringify({
          htmlPath: path.join(tmpDir, "page.html"),
          url,
          bookmarkUrl,
          jobId: "test-x",
        }),
        env: {
          CRAWLER_FXEMBED_API_URL: enabled ? `http://127.0.0.1:${port}/` : "",
          CRAWLER_ALLOWED_INTERNAL_HOSTNAMES: "127.0.0.1",
        },
        reject: false,
        timeout: 25_000,
      },
    );
    expect(result.exitCode, result.stderr).toBe(0);
    return parseSubprocessIpcOutputSchema.parse(JSON.parse(result.stdout));
  }

  test("stores the author's thread, even when X redirects to its login page", async () => {
    requests.length = 0;
    const { metadata, readableContent, contentProvidedByAdapter } = await parse(
      "https://x.com/jane/status/11?s=20",
      { url: "https://x.com/i/flow/login" },
    );

    expect(metadata).toMatchObject({
      title: 'Jane Doe on X: "Second post <script>alert(1)</script>"',
      author: "Jane Doe",
      publisher: "X",
      image: "https://pbs.twimg.com/thumb.jpg",
      datePublished: "2024-02-07T10:53:32.000Z",
    });
    expect(contentProvidedByAdapter).toBe(true);
    const content = readableContent!.content;
    expect(content.indexOf("First post")).toBeLessThan(
      content.indexOf("Second post"),
    );
    expect(content).toContain(
      '<img src="https://pbs.twimg.com/media/photo.png" alt="A chart">',
    );
    expect(content).toContain('<a href="https://video.twimg.com/video.mp4">');
    expect(content).toMatch(/<blockquote>.*@john.*Quoted text.*<\/blockquote>/);
    expect(content).toContain("<h2>An article</h2>");
    expect(content).not.toContain("<script>");
    expect(content).not.toContain("Not in the thread");
    expect(requests).toEqual([{ url: "/2/thread/11", userAgent: "Karakeep" }]);
  }, 30_000);

  test("converts articles", async () => {
    const { metadata, readableContent } = await parse(
      "https://x.com/jane/status/20",
    );

    expect(metadata).toMatchObject({
      title: "An article",
      description: "The preview",
      image: "https://pbs.twimg.com/cover.jpg",
    });
    const content = readableContent!.content;
    // It's already the bookmark's title.
    expect(content).not.toContain("An article");
    expect(content).toContain("<h2>Heading</h2>");
    expect(content).toContain(
      '<p><strong>bold </strong><a href="https://example.com/"><strong>li</strong></a><a href="https://example.com/">nk</a></p>',
    );
    expect(content).toContain(
      "<ul><li>one</li><li>two</li></ul><ol><li>first</li></ol><p>Unknown block</p>",
    );
    expect(content).toContain(
      '<a href="https://v/high.mp4"><img src="https://pbs.twimg.com/still.jpg" alt=""></a>',
    );
    expect(content).toContain("<pre><code>a &lt; b</code></pre>");
  }, 30_000);

  test.each([
    ["the post doesn't exist", "https://x.com/jane/status/404", true],
    ["the response is unexpected", "https://x.com/jane/status/30", true],
    ["the setting is off", "https://x.com/jane/status/11", false],
    ["the page isn't a post", "https://x.com/jane", true],
  ])(
    "falls back to the page when %s",
    async (_, url, enabled) => {
      const result = await parse(url, { enabled });
      expect(result.metadata.title).toBe("X");
      expect(result.contentProvidedByAdapter).toBe(false);
    },
    30_000,
  );
});

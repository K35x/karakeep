import type { SiteAdapter } from "../types";

const X_HOST_PATTERN = /(?:^|\.)(?:twitter\.com|x\.com)$/i;

export const x: SiteAdapter = {
  id: "x",
  matches: (hostname) => X_HOST_PATTERN.test(hostname),

  metadata: async (bookmarkUrl) =>
    (await import("./metadata")).getXMetadataRules(bookmarkUrl),

  provideContent: async (url, bookmarkUrl) => {
    const { fetchXThread } = await import("./fxembed");
    const thread = await fetchXThread(url, bookmarkUrl);
    if (!thread) {
      return null;
    }
    const { renderThread } = await import("./render");
    return renderThread(thread) || null;
  },
};

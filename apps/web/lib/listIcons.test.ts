import { describe, expect, it } from "vitest";

import { getListIcon, LIST_ICONS } from "./listIcons";

describe("getListIcon", () => {
  it.each([
    ["🎮", "gamepad-2"],
    // With and without the variation selector
    ["🗺️", "map"],
    ["🗺", "map"],
    // Skin tone, and several people joined into one emoji
    ["💪🏽", "dumbbell"],
    ["👩🏽‍💻", "code"],
    ["👨‍👩‍👧", "users"],
  ])("maps %s to %s", (emoji, name) => {
    expect(getListIcon(emoji).name).toBe(name);
  });

  it("falls back to a folder", () => {
    expect(getListIcon("🦑").name).toBe("folder");
    expect(getListIcon("").name).toBe("folder");
  });

  it("only colors the icons it knows, except for the plain folder", () => {
    expect(getListIcon("📁").color).toBeNull();
    expect(getListIcon("🦑").color).toBeNull();
    expect(getListIcon("🍜").color).toBe("orange");
  });

  // Only the emoji is stored, so it has to lead back to the picked icon
  it("gets every icon back from the emoji it's stored as", () => {
    for (const { name, emojis } of LIST_ICONS) {
      expect(getListIcon(emojis[0]).name).toBe(name);
    }
  });

  // Without it, other clients show the likes of ❤ as a black and white symbol
  it("stores emojis that show in color", () => {
    for (const { emojis } of LIST_ICONS) {
      expect(emojis[0]).toMatch(/\p{Emoji_Presentation}|\uFE0F/u);
    }
  });
});

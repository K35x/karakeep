export type ListIconColor =
  | "red"
  | "orange"
  | "amber"
  | "green"
  | "teal"
  | "blue"
  | "violet"
  | "pink";

interface ListIconOption {
  name: string;
  /** Shared by the icons of a theme. Null takes the color of the text around it. */
  color: ListIconColor | null;
  /** Emojis drawn as this icon. Picking the icon stores the first one. */
  emojis: readonly [string, ...string[]];
}

export const LIST_ICONS = [
  { name: "folder", color: null, emojis: ["📁", "🗂"] },
  { name: "folder-open", color: "amber", emojis: ["📂"] },
  { name: "inbox", color: "amber", emojis: ["📥", "📨"] },
  { name: "archive", color: "amber", emojis: ["🗄️", "🗃"] },
  { name: "star", color: "amber", emojis: ["⭐", "🌟"] },
  {
    name: "heart",
    color: "red",
    emojis: ["❤️", "😍", "🥰", "💖", "💙", "💚", "💛", "💜", "🧡", "🖤"],
  },
  { name: "bookmark", color: "amber", emojis: ["🔖", "📑"] },
  { name: "tag", color: "amber", emojis: ["🏷️"] },
  { name: "pin", color: "amber", emojis: ["📌"] },
  { name: "flag", color: "amber", emojis: ["🚩", "🏁", "🏳"] },
  { name: "book-open", color: "blue", emojis: ["📖"] },
  { name: "library", color: "blue", emojis: ["📚"] },
  {
    name: "graduation-cap",
    color: "blue",
    emojis: ["🎓", "🏫"],
  },
  { name: "newspaper", color: "blue", emojis: ["📰", "🗞"] },
  {
    name: "file-text",
    color: "blue",
    emojis: ["📄", "📃", "📜"],
  },
  {
    name: "notebook-pen",
    color: "blue",
    emojis: ["📝", "📓", "📔", "📒"],
  },
  {
    name: "pencil",
    color: "blue",
    emojis: ["✏️", "✍", "🖊", "🖋"],
  },
  {
    name: "clipboard-list",
    color: "blue",
    emojis: ["📋"],
  },
  { name: "quote", color: "blue", emojis: ["💬", "🗨"] },
  { name: "lightbulb", color: "amber", emojis: ["💡"] },
  { name: "brain", color: "blue", emojis: ["🧠"] },
  { name: "sparkles", color: "amber", emojis: ["✨", "🪄"] },
  { name: "briefcase", color: "teal", emojis: ["💼"] },
  { name: "building-2", color: "teal", emojis: ["🏢", "🏙"] },
  { name: "landmark", color: "teal", emojis: ["🏛️", "🏦"] },
  { name: "chart-column", color: "teal", emojis: ["📊"] },
  { name: "chart-line", color: "teal", emojis: ["📈", "📉"] },
  { name: "wallet", color: "teal", emojis: ["💰", "👛"] },
  { name: "credit-card", color: "teal", emojis: ["💳"] },
  { name: "receipt", color: "teal", emojis: ["🧾"] },
  { name: "shopping-cart", color: "teal", emojis: ["🛒"] },
  { name: "shopping-bag", color: "teal", emojis: ["🛍️"] },
  { name: "gift", color: "teal", emojis: ["🎁"] },
  { name: "package", color: "teal", emojis: ["📦"] },
  { name: "truck", color: "teal", emojis: ["🚚"] },
  { name: "code", color: "violet", emojis: ["👨‍💻", "👩‍💻", "🧑‍💻"] },
  { name: "bug", color: "violet", emojis: ["🐛", "🐞"] },
  { name: "database", color: "violet", emojis: ["💾", "💽"] },
  { name: "laptop", color: "violet", emojis: ["💻"] },
  { name: "smartphone", color: "violet", emojis: ["📱"] },
  { name: "bot", color: "violet", emojis: ["🤖"] },
  {
    name: "globe",
    color: "violet",
    emojis: ["🌐", "🌍", "🌎", "🌏"],
  },
  { name: "link", color: "violet", emojis: ["🔗"] },
  { name: "rss", color: "violet", emojis: ["📡"] },
  { name: "mail", color: "violet", emojis: ["📧", "✉", "📩"] },
  { name: "phone", color: "violet", emojis: ["📞", "☎"] },
  { name: "user", color: "red", emojis: ["👤", "🧑"] },
  {
    name: "users",
    color: "red",
    emojis: ["👥", "👪", "👨‍👩‍👧", "👨‍👩‍👧‍👦"],
  },
  { name: "baby", color: "red", emojis: ["👶", "🍼"] },
  { name: "paw-print", color: "green", emojis: ["🐾"] },
  { name: "cat", color: "green", emojis: ["🐱", "🐈"] },
  { name: "dog", color: "green", emojis: ["🐶", "🐕"] },
  { name: "leaf", color: "green", emojis: ["🍃", "🌿"] },
  { name: "sprout", color: "green", emojis: ["🌱", "🪴"] },
  { name: "tree-pine", color: "green", emojis: ["🌲", "🌳"] },
  {
    name: "flower-2",
    color: "green",
    emojis: ["🌸", "🌷", "🌹", "🌻"],
  },
  { name: "sun", color: "amber", emojis: ["☀️", "🌞"] },
  { name: "moon", color: "amber", emojis: ["🌙"] },
  { name: "cloud", color: "blue", emojis: ["☁️"] },
  { name: "flame", color: "amber", emojis: ["🔥"] },
  { name: "zap", color: "amber", emojis: ["⚡"] },
  { name: "droplet", color: "blue", emojis: ["💧"] },
  { name: "mountain", color: "green", emojis: ["⛰️", "🏔"] },
  { name: "map", color: "blue", emojis: ["🗺️"] },
  { name: "map-pin", color: "blue", emojis: ["📍"] },
  { name: "plane", color: "blue", emojis: ["✈️", "🛫"] },
  { name: "car", color: "blue", emojis: ["🚗", "🚙"] },
  {
    name: "train-front",
    color: "blue",
    emojis: ["🚆", "🚄"],
  },
  { name: "bike", color: "blue", emojis: ["🚲"] },
  { name: "ship", color: "blue", emojis: ["🚢"] },
  { name: "house", color: "orange", emojis: ["🏠", "🏡"] },
  { name: "bed", color: "orange", emojis: ["🛏️"] },
  {
    name: "utensils",
    color: "orange",
    emojis: ["🍽️", "🍴", "🍜", "🍝", "🍲", "🥗"],
  },
  {
    name: "chef-hat",
    color: "orange",
    emojis: ["🧑‍🍳", "👨‍🍳", "👩‍🍳", "🍳"],
  },
  { name: "pizza", color: "orange", emojis: ["🍕", "🍔"] },
  { name: "coffee", color: "orange", emojis: ["☕", "🍵"] },
  { name: "wine", color: "orange", emojis: ["🍷"] },
  { name: "beer", color: "orange", emojis: ["🍺", "🍻"] },
  { name: "apple", color: "orange", emojis: ["🍎", "🍏"] },
  { name: "cake", color: "orange", emojis: ["🎂", "🍰"] },
  { name: "dumbbell", color: "red", emojis: ["🏋️", "💪"] },
  { name: "trophy", color: "red", emojis: ["🏆", "🥇"] },
  { name: "heart-pulse", color: "red", emojis: ["🏥", "🩺"] },
  { name: "pill", color: "red", emojis: ["💊"] },
  { name: "gamepad-2", color: "pink", emojis: ["🎮", "🕹"] },
  { name: "dices", color: "pink", emojis: ["🎲"] },
  { name: "puzzle", color: "pink", emojis: ["🧩"] },
  { name: "palette", color: "pink", emojis: ["🎨"] },
  { name: "camera", color: "pink", emojis: ["📷", "📸"] },
  { name: "image", color: "pink", emojis: ["🖼️"] },
  { name: "film", color: "pink", emojis: ["🎬", "🎞", "🍿"] },
  { name: "tv", color: "pink", emojis: ["📺"] },
  { name: "music", color: "pink", emojis: ["🎵", "🎶"] },
  { name: "headphones", color: "pink", emojis: ["🎧"] },
  { name: "mic", color: "pink", emojis: ["🎤"] },
  { name: "podcast", color: "pink", emojis: ["🎙️"] },
  { name: "video", color: "pink", emojis: ["🎥", "📹"] },
  { name: "calendar", color: "teal", emojis: ["📅", "📆"] },
  { name: "clock", color: "teal", emojis: ["🕐", "⏳", "⌛"] },
  { name: "alarm-clock", color: "teal", emojis: ["⏰"] },
  {
    name: "circle-check",
    color: "teal",
    emojis: ["✅", "✔"],
  },
  { name: "settings", color: "teal", emojis: ["⚙️"] },
  { name: "wrench", color: "teal", emojis: ["🔧", "🛠"] },
  { name: "hammer", color: "teal", emojis: ["🔨"] },
  { name: "key", color: "teal", emojis: ["🔑"] },
  { name: "lock", color: "teal", emojis: ["🔒", "🔐"] },
  { name: "shield", color: "teal", emojis: ["🛡️"] },
  { name: "search", color: "teal", emojis: ["🔍", "🔎"] },
  { name: "eye", color: "teal", emojis: ["👀", "👁"] },
  { name: "bell", color: "amber", emojis: ["🔔"] },
  { name: "rocket", color: "violet", emojis: ["🚀"] },
  { name: "target", color: "teal", emojis: ["🎯"] },
  { name: "atom", color: "violet", emojis: ["⚛️"] },
  {
    name: "flask-conical",
    color: "violet",
    emojis: ["🧪", "⚗"],
  },
  { name: "microscope", color: "violet", emojis: ["🔬"] },
  { name: "telescope", color: "violet", emojis: ["🔭"] },
  { name: "scale", color: "teal", emojis: ["⚖️"] },
  { name: "shirt", color: "orange", emojis: ["👕", "👗"] },
  { name: "gem", color: "pink", emojis: ["💎"] },
  { name: "crown", color: "pink", emojis: ["👑"] },
  {
    name: "smile",
    color: "pink",
    emojis: ["😀", "😃", "😄", "🙂", "😊"],
  },
  { name: "ghost", color: "pink", emojis: ["👻"] },
  { name: "skull", color: "pink", emojis: ["💀", "☠"] },
  {
    name: "party-popper",
    color: "pink",
    emojis: ["🎉", "🥳"],
  },
  { name: "tent", color: "green", emojis: ["⛺", "🏕"] },
  { name: "anchor", color: "blue", emojis: ["⚓"] },
  { name: "recycle", color: "green", emojis: ["♻️"] },
  {
    name: "circle-help",
    color: "teal",
    emojis: ["❓", "❔"],
  },
  {
    name: "triangle-alert",
    color: "teal",
    emojis: ["⚠️"],
  },
] as const satisfies readonly ListIconOption[];

export type ListIconName = (typeof LIST_ICONS)[number]["name"];

const DEFAULT_LIST_ICON = LIST_ICONS[0];

// The same emoji can come with or without the variation selector or a skin tone
const normalizeEmoji = (emoji: string) =>
  emoji.replace(/\uFE0F|\p{Emoji_Modifier}/gu, "");

const byEmoji = new Map(
  LIST_ICONS.flatMap((option) =>
    option.emojis.map((emoji) => [normalizeEmoji(emoji), option] as const),
  ),
);

/** A list's icon is stored as an emoji. Emojis without an icon get a folder. */
export const getListIcon = (emoji: string) =>
  byEmoji.get(normalizeEmoji(emoji)) ?? DEFAULT_LIST_ICON;

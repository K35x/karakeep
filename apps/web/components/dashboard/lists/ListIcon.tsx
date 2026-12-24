import type { ListIconColor } from "@/lib/listIcons";
import { getListIcon } from "@/lib/listIcons";
import { cn } from "@/lib/utils";

import type { ZBookmarkList } from "@karakeep/shared/types/lists";

// Written out in full, as Tailwind only generates the classes it finds in the source
const COLOR_CLASSES: Record<ListIconColor, string> = {
  red: "text-red-700 dark:text-red-400",
  orange: "text-orange-700 dark:text-orange-400",
  amber: "text-amber-700 dark:text-amber-400",
  green: "text-green-700 dark:text-green-400",
  teal: "text-teal-700 dark:text-teal-400",
  blue: "text-blue-700 dark:text-blue-400",
  violet: "text-violet-700 dark:text-violet-400",
  pink: "text-pink-700 dark:text-pink-400",
};

/** Decorative, as it's always next to the list's name. */
export function ListIcon({
  emoji,
  className,
}: {
  emoji: string;
  className?: string;
}) {
  const { Icon, color } = getListIcon(emoji);
  return (
    <Icon
      aria-hidden
      className={cn(
        "size-4 shrink-0",
        color && COLOR_CLASSES[color],
        className,
      )}
    />
  );
}

export const listPathName = (path: ZBookmarkList[]) =>
  path.map((list) => list.name).join(" / ");

/** A list's icon, then its name after the names of the lists it's nested in. */
export function ListPathLabel({ path }: { path: ZBookmarkList[] }) {
  return (
    <span className="flex min-w-0 items-center gap-2">
      <ListIcon emoji={path[path.length - 1].icon} />
      <span className="truncate">{listPathName(path)}</span>
    </span>
  );
}

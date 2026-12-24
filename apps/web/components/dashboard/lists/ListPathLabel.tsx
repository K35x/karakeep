import type { ZBookmarkList } from "@karakeep/shared/types/lists";
import { ListIcon } from "@karakeep/shared-react/components/ListIcon";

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

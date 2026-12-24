import { useState } from "react";
import { FormControl } from "@/components/ui/form";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useTranslation } from "@/lib/i18n/client";
import { getListIcon, LIST_ICONS } from "@karakeep/shared/utils/listIcons";
import { cn } from "@/lib/utils";

import { ListIcon } from "@karakeep/shared-react/components/ListIcon";

export function ListIconPicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (emoji: string) => void;
}) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const selected = getListIcon(value);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <FormControl>
        <PopoverTrigger
          aria-label={t("lists.choose_icon")}
          className="flex size-10 items-center justify-center rounded-md border border-input max-sm:size-11"
        >
          <ListIcon emoji={value} className="size-5" />
        </PopoverTrigger>
      </FormControl>
      <PopoverContent
        align="start"
        collisionPadding={8}
        className="grid max-h-72 w-auto grid-cols-7 gap-1 overflow-y-auto p-2"
        // The dialog around it would otherwise swallow the scrolling.
        onWheel={(e) => e.stopPropagation()}
      >
        {LIST_ICONS.map(({ name, emojis }) => {
          const label = name.replace(/-\d+$/, "").replaceAll("-", " ");
          return (
            <button
              key={name}
              type="button"
              title={label}
              aria-label={label}
              aria-pressed={name === selected.name}
              className={cn(
                "flex size-9 items-center justify-center rounded-md text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 max-sm:size-11",
                name === selected.name && "bg-accent text-foreground",
              )}
              onClick={() => {
                onChange(emojis[0]);
                setOpen(false);
              }}
            >
              <ListIcon emoji={emojis[0]} className="size-5" />
            </button>
          );
        })}
      </PopoverContent>
    </Popover>
  );
}

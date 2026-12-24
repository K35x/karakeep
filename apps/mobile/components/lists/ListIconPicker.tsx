import { useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  useWindowDimensions,
  View,
} from "react-native";
import * as Haptics from "expo-haptics";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ListIcon } from "@/components/lists/ListIcon";
import { Text } from "@/components/ui/Text";
import { useTranslation } from "@/lib/i18n/hooks";
import { useColorScheme } from "@/lib/useColorScheme";
import { X } from "lucide-react-native";

import { getListIcon, LIST_ICONS } from "@karakeep/shared/utils/listIcons";

const COLUMN_COUNT = 7;
const SHEET_MAX_WIDTH = 520;
const SHEET_PADDING = 12;

const iconLabel = (name: string) =>
  name.replace(/-\d+$/, "").replaceAll("-", " ");

export function ListIconPicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (emoji: string) => void;
}) {
  const [visible, setVisible] = useState(false);
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { colors } = useColorScheme();
  const { t } = useTranslation();
  const selected = getListIcon(value);
  const cellSize = Math.floor(
    (Math.min(width, SHEET_MAX_WIDTH) - SHEET_PADDING * 2) / COLUMN_COUNT,
  );

  const close = () => setVisible(false);

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t("emoji.choose_emoji_for", {
          icon: iconLabel(selected.name),
        })}
        className="h-11 w-14 items-center justify-center active:opacity-60"
        onPress={() => setVisible(true)}
      >
        <ListIcon emoji={value} size={24} />
      </Pressable>

      <Modal
        visible={visible}
        transparent
        animationType="slide"
        onRequestClose={close}
      >
        <View className="flex-1 items-center justify-end">
          <Pressable
            accessibilityLabel={t("emoji.close_picker")}
            className="absolute inset-0 bg-black/40"
            onPress={close}
          />
          <View
            className="w-full overflow-hidden rounded-t-[28px] bg-card pt-3"
            style={{
              maxWidth: SHEET_MAX_WIDTH,
              height: Math.min(height * 0.82, 720),
              borderCurve: "continuous",
            }}
          >
            <View className="h-1 w-10 self-center rounded-full bg-muted" />
            <View className="flex-row items-center justify-between px-5 py-4">
              <Text className="text-xl font-semibold">
                {t("emoji.choose_icon")}
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t("search.close")}
                className="h-9 w-9 items-center justify-center rounded-full bg-background active:opacity-70"
                onPress={close}
              >
                <X size={18} color={colors.foreground} />
              </Pressable>
            </View>

            <ScrollView
              contentContainerStyle={{
                flexDirection: "row",
                flexWrap: "wrap",
                paddingHorizontal: SHEET_PADDING,
                paddingBottom: Math.max(insets.bottom, 12),
              }}
            >
              {LIST_ICONS.map(({ name, emojis }) => (
                <Pressable
                  key={name}
                  accessibilityRole="button"
                  accessibilityLabel={iconLabel(name)}
                  accessibilityState={{ selected: name === selected.name }}
                  className={
                    name === selected.name
                      ? "items-center justify-center rounded-xl bg-primary/15"
                      : "items-center justify-center rounded-xl active:bg-primary/10"
                  }
                  style={{
                    width: cellSize,
                    height: cellSize,
                    borderCurve: "continuous",
                  }}
                  onPress={() => {
                    if (process.env.EXPO_OS === "ios") {
                      void Haptics.selectionAsync();
                    }
                    onChange(emojis[0]);
                    close();
                  }}
                >
                  <ListIcon emoji={emojis[0]} size={26} />
                </Pressable>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </>
  );
}

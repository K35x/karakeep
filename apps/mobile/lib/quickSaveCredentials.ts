import * as FileSystem from "expo-file-system/legacy";
import { Platform } from "react-native";

import type { Settings } from "./settings";

const CREDENTIALS_FILE = "quick-save.json";

export async function syncQuickSaveCredentials(
  settings: Pick<Settings, "address" | "apiKey">,
) {
  if (Platform.OS !== "android") {
    return;
  }
  const path = `${FileSystem.documentDirectory}${CREDENTIALS_FILE}`;
  if (!settings.apiKey || !settings.address) {
    await FileSystem.deleteAsync(path, { idempotent: true });
    return;
  }
  await FileSystem.writeAsStringAsync(
    path,
    JSON.stringify({ address: settings.address, apiKey: settings.apiKey }),
  );
}

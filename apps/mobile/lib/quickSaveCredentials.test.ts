import { beforeEach, describe, expect, test, vi } from "vitest";

import * as FileSystem from "expo-file-system/legacy";
import { Platform } from "react-native";

import { syncQuickSaveCredentials } from "./quickSaveCredentials";

vi.mock("expo-file-system/legacy", () => ({
  documentDirectory: "file:///data/user/0/app/files/",
  writeAsStringAsync: vi.fn(),
  deleteAsync: vi.fn(),
}));

vi.mock("react-native", () => ({ Platform: { OS: "android" } }));

const path = "file:///data/user/0/app/files/quick-save.json";

beforeEach(() => {
  (Platform as unknown as { OS: string }).OS = "android";
  vi.mocked(FileSystem.writeAsStringAsync).mockClear();
  vi.mocked(FileSystem.deleteAsync).mockClear();
});

describe("syncQuickSaveCredentials", () => {
  test("mirrors the server address and key for the native receiver", async () => {
    await syncQuickSaveCredentials({
      address: "https://keep.example.com",
      apiKey: "key",
    });

    expect(FileSystem.writeAsStringAsync).toHaveBeenCalledWith(
      path,
      JSON.stringify({ address: "https://keep.example.com", apiKey: "key" }),
    );
    expect(FileSystem.deleteAsync).not.toHaveBeenCalled();
  });

  test("removes the mirror when signed out", async () => {
    await syncQuickSaveCredentials({ address: "https://keep.example.com" });

    expect(FileSystem.deleteAsync).toHaveBeenCalledWith(path, {
      idempotent: true,
    });
    expect(FileSystem.writeAsStringAsync).not.toHaveBeenCalled();
  });

  test("writes nothing on iOS, where no receiver reads it", async () => {
    (Platform as unknown as { OS: string }).OS = "ios";

    await syncQuickSaveCredentials({
      address: "https://keep.example.com",
      apiKey: "key",
    });

    expect(FileSystem.writeAsStringAsync).not.toHaveBeenCalled();
    expect(FileSystem.deleteAsync).not.toHaveBeenCalled();
  });
});

const {
  withAndroidManifest,
  withDangerousMod,
} = require("expo/config-plugins");
const fs = require("fs");
const path = require("path");

const ACTIVITY = "app.karakeep.quicksave.QuickSaveActivity";
const KOTLIN = fs.readFileSync(
  path.join(__dirname, "QuickSaveActivity.kt"),
  "utf8",
);
const URL_KOTLIN = fs.readFileSync(
  path.join(__dirname, "QuickSaveUrl.kt"),
  "utf8",
);

const STYLES = `<?xml version="1.0" encoding="utf-8"?>
<resources>
  <style name="QuickSaveTheme" parent="@android:style/Theme.Translucent.NoTitleBar">
    <item name="android:windowIsTranslucent">true</item>
    <item name="android:windowBackground">@android:color/transparent</item>
    <item name="android:backgroundDimEnabled">false</item>
    <item name="android:windowAnimationStyle">@null</item>
    <item name="android:windowNoTitle">true</item>
  </style>
</resources>
`;

module.exports = function withQuickSave(config) {
  config = withDangerousMod(config, [
    "android",
    async (config) => {
      const root = config.modRequest.platformProjectRoot;
      const sourceDir = path.join(
        root,
        "app/src/main/java/app/karakeep/quicksave",
      );
      fs.mkdirSync(sourceDir, { recursive: true });
      fs.writeFileSync(path.join(sourceDir, "QuickSaveActivity.kt"), KOTLIN);
      fs.writeFileSync(path.join(sourceDir, "QuickSaveUrl.kt"), URL_KOTLIN);

      const valuesDir = path.join(root, "app/src/main/res/values");
      fs.mkdirSync(valuesDir, { recursive: true });
      fs.writeFileSync(path.join(valuesDir, "quick_save_styles.xml"), STYLES);
      return config;
    },
  ]);

  config = withAndroidManifest(config, (config) => {
    const application = config.modResults.manifest.application?.[0];
    if (!application) {
      return config;
    }
    const activities = application.activity ?? [];
    if (!activities.some((it) => it.$["android:name"] === ACTIVITY)) {
      activities.push({
        $: {
          "android:name": ACTIVITY,
          "android:exported": "true",
          "android:theme": "@style/QuickSaveTheme",
          "android:taskAffinity": "",
          "android:excludeFromRecents": "true",
          "android:noHistory": "true",
        },
        "intent-filter": [
          {
            action: [{ $: { "android:name": "android.intent.action.SEND" } }],
            category: [
              { $: { "android:name": "android.intent.category.DEFAULT" } },
            ],
            data: [{ $: { "android:mimeType": "text/plain" } }],
          },
        ],
      });
      application.activity = activities;
    }
    return config;
  });

  return config;
};

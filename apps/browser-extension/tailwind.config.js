import web from "@karakeep/tailwind-config/web";

const config = {
  darkMode: "selector",
  content: [
    ...web.content,
    "../../packages/shared-react/components/**/*.{ts,tsx}",
  ],
  presets: [web],
};

export default config;

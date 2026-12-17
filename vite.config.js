import { defineConfig } from "vite";
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  base: "/",

  plugins: [
    react({ jsxImportSource: "@scout-i18n" }),
    tailwindcss()
  ],

  resolve: { alias: { "@scout-i18n": fileURLToPath(new URL("./src/i18n", import.meta.url)) } },

  build: {
    outDir: "dist",
    emptyOutDir: true
  }
});

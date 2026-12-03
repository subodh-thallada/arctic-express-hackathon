import { defineConfig } from "vitest/config";

// Some tested modules sit beside the component they serve (the copied dot field), so JSX must parse.
export default defineConfig({ oxc: { jsx: { runtime: "automatic" } }, resolve: { alias: { "@": new URL("./", import.meta.url).pathname } } });

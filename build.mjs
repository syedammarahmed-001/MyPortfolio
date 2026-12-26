// Builds a static, single-page preview of the same components into /dist.
import { build } from "esbuild";
import { execSync } from "node:child_process";
import { readFileSync, writeFileSync, mkdirSync, rmSync, copyFileSync } from "node:fs";
rmSync("dist", { recursive: true, force: true }); mkdirSync("dist");
const common = { entryPoints: ["preview/entry.tsx"], bundle: true, jsx: "automatic", tsconfig: "tsconfig.json", define: { "process.env.NODE_ENV": '"production"' } };
await build({ ...common, minify: true, target: "es2022", format: "esm", splitting: true, entryNames: "app", chunkNames: "[name]-[hash]", outdir: "dist" });
for (const f of ["line-wide.jpg", "line-tall.jpg"]) copyFileSync(`public/${f}`, `dist/${f}`);
await build({ ...common, platform: "node", format: "cjs", external: ["react", "react-dom"], outfile: "node_modules/.cache/ssr.cjs" });
const { createRequire } = await import("node:module");
const require = createRequire(import.meta.url);
const { App } = require("../node_modules/.cache/ssr.cjs");
const { renderToString } = require("react-dom/server");
const { createElement } = require("react");
const html = renderToString(createElement(App));
execSync("npx tailwindcss -i app/globals.css -o node_modules/.cache/tw.css", { stdio: "inherit" });
const css = readFileSync("node_modules/.cache/tw.css", "utf8")
  .replace(/\.\/files\/(geist(-mono)?)-(?=latin|cyr|viet|sym)/g, (_, f) => `../@fontsource-variable/${f}/files/${f}-`);
writeFileSync("node_modules/.cache/tw.css", css);
await build({ entryPoints: ["node_modules/.cache/tw.css"], bundle: true, minify: true, loader: { ".woff2": "file" }, assetNames: "fonts/[name]", outfile: "dist/styles.css" });
writeFileSync("dist/index.html", readFileSync("preview/index.html", "utf8").replace("<!--app-->", () => html));

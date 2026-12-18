// Bundles the React UI into dist/ (the static frontend Tauri embeds). Run after `bb rules` (the rules ESM)
// and `pnpm -C ../osdk run build:sdk` (the generated OSDK client).
import { build } from "esbuild";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const out = process.env.KAISHA_REACT_OUT ?? resolve(here, "../target/react");
await build({
  entryPoints: [resolve(here, "src/main.tsx")],
  outfile: resolve(out, "main.js"),
  bundle: true,
  format: "iife", // one classic script: the page CSP is script-src 'self'
  target: "es2022",
  platform: "browser",
  minify: true,
  sourcemap: false,
  legalComments: "none",
  jsx: "automatic",
  define: { "process.env.NODE_ENV": '"production"' },
  // one copy of the OSDK packages, whichever directory imports them
  external: ["node:*"], // in-process-foundry's Node-only file loader is never called in a WebView
  plugins: [{
    name: "single-osdk",
    setup(b) {
      // The generated SDK in ../osdk resolves @osdk/* from its own node_modules; use this package's copy instead.
      b.onResolve({ filter: /^@osdk\/(api|client)(\/|$)/ }, (args) =>
        args.resolveDir === here ? undefined : b.resolve(args.path, { resolveDir: here, kind: args.kind }));
    },
  }],
  // the canonical Kotoba client runtime that itonami-lib vendors (not an export of the package, so aliased by path)
  alias: { "kotoba-client-runtime": resolve(here, "node_modules/@itonami/series-app/vendor/kotoba-client-runtime.js") },
  loader: { ".css": "empty" },
  logLevel: "info",
});
console.log(`Kaisha React bundle: ${out}/main.js`);

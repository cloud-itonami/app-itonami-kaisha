// Regenerates vendor/yataverse/snapshot-v2.js: the upstream `yataverse.ontology.snapshot/v2`
// private-pack code (per-page AES-256-GCM, CARv2) and its read-only Ontology SQL engine, bundled for
// the WebView from a pinned checkout of network-awai/app-itonami-yataverse (AWAI-4507).
//
//   node react/vendor-yataverse.mts <path to app-itonami-yataverse checkout>
//
// Nothing is rewritten in the upstream sources. Only the Node built-ins they import are replaced at
// bundle time: `node:crypto` (sha256 and timingSafeEqual, through @noble/hashes), `node:zlib` (the
// block compressors of the unencrypted store; the private path never calls them, so they throw) and a
// minimal `Buffer`. Fix upstream first, then re-run this and update vendor/yataverse/PINS.json.
import { build } from "esbuild";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..");
const upstream = resolve(process.argv[2] ?? "");
if (!process.argv[2]) throw new Error("usage: vendor-yataverse.mts <app-itonami-yataverse checkout>");
const revision = execFileSync("git", ["-C", upstream, "rev-parse", "HEAD"], { encoding: "utf8" }).trim();
const dirty = execFileSync("git", ["-C", upstream, "status", "--porcelain", "--untracked-files=no", "--", "src"], { encoding: "utf8" }).trim();
if (dirty) throw new Error("the upstream src/ has uncommitted changes; vendor a committed revision only");

const entry = `
export { sealPrivateSnapshotV2, PRIVATE_PAGE_ENVELOPE_SCHEMA, PRIVATE_PAGE_DIRECTORY_SCHEMA } from ${JSON.stringify(upstream + "/src/snapshot-v2/private-pages.mts")};
export { openPrivateSnapshotV2SqlTables } from ${JSON.stringify(upstream + "/src/snapshot-v2/sql-table-adapter.mts")};
export { executeSql } from ${JSON.stringify(upstream + "/src/ontology-sql.mts")};
export { CidLink, ExactF64, SnapshotV2Error, encodeRawBlock, encodeUtf8 } from ${JSON.stringify(upstream + "/src/snapshot-v2/codec.mts")};
`;

const bufferShim = `
const enc = new TextEncoder(), dec = new TextDecoder();
const hexOf = (b) => Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
export class Buffer extends Uint8Array {
  static isBuffer(x) { return x instanceof Buffer; }
  static alloc(n) { return new Buffer(n); }
  static allocUnsafe(n) { return new Buffer(n); }
  static byteLength(v) { return typeof v === "string" ? enc.encode(v).length : v.byteLength; }
  static from(v, a, b) {
    if (typeof v === "string") {
      if (a === "hex") { const o = new Buffer(v.length >> 1); for (let i = 0; i < o.length; i++) o[i] = parseInt(v.substr(i * 2, 2), 16); return o; }
      if (a === "base64") { const r = atob(v); const o = new Buffer(r.length); for (let i = 0; i < r.length; i++) o[i] = r.charCodeAt(i); return o; }
      const u = enc.encode(v); const o = new Buffer(u.length); o.set(u); return o;
    }
    if (v instanceof ArrayBuffer) { const u = new Uint8Array(v, a ?? 0, b ?? v.byteLength - (a ?? 0)); const o = new Buffer(u.length); o.set(u); return o; }
    const o = new Buffer(v.length); o.set(v); return o;
  }
  static concat(list) { let n = 0; for (const x of list) n += x.length; const o = new Buffer(n); let p = 0; for (const x of list) { o.set(x, p); p += x.length; } return o; }
  static compare(x, y) { const n = Math.min(x.length, y.length); for (let i = 0; i < n; i++) if (x[i] !== y[i]) return x[i] < y[i] ? -1 : 1; return x.length === y.length ? 0 : x.length < y.length ? -1 : 1; }
  equals(o) { return Buffer.compare(this, o) === 0; }
  toString(e) { return e === "hex" ? hexOf(this) : e === "base64" ? btoa(String.fromCharCode(...this)) : dec.decode(this); }
}
`;

const cryptoShim = (noble: string) => `
import { sha256 } from ${JSON.stringify(noble)};
class Hash {
  #parts = [];
  update(b) { this.#parts.push(typeof b === "string" ? new TextEncoder().encode(b) : b); return this; }
  digest(e) {
    let n = 0; for (const p of this.#parts) n += p.length;
    const all = new Uint8Array(n); let o = 0; for (const p of this.#parts) { all.set(p, o); o += p.length; }
    const d = sha256(all);
    return e === "hex" ? Array.from(d, (x) => x.toString(16).padStart(2, "0")).join("") : Buffer.from(d);
  }
}
export const createHash = (alg) => { if (alg !== "sha256") throw new Error("only sha256 is available in the WebView"); return new Hash(); };
export const timingSafeEqual = (a, b) => { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a[i] ^ b[i]; return d === 0; };
export default { createHash, timingSafeEqual };
`;
const zlibShim = `
const no = () => { throw new Error("zlib is not available in the WebView (unencrypted block frames are not read here)"); };
export const deflateRawSync = no, inflateRawSync = no;
export default { deflateRawSync, inflateRawSync };
`;

const noble = resolve(upstream, "node_modules/@noble/hashes/esm/sha2.js");
const out = await build({
  stdin: { contents: entry, resolveDir: upstream, sourcefile: "entry.mts", loader: "ts" },
  bundle: true, format: "esm", platform: "browser", target: "es2022", write: false, minify: true, legalComments: "none",
  inject: ["buffer-shim"],
  define: { "process.env.NODE_ENV": '"production"' },
  plugins: [{
    name: "node-builtins",
    setup(b) {
      b.onResolve({ filter: /^buffer-shim$/ }, () => ({ path: "buffer-shim", namespace: "shim" }));
      b.onResolve({ filter: /^node:crypto$/ }, () => ({ path: "node-crypto", namespace: "shim" }));
      b.onResolve({ filter: /^node:zlib$/ }, () => ({ path: "node-zlib", namespace: "shim" }));
      b.onLoad({ filter: /.*/, namespace: "shim" }, (a) => ({
        resolveDir: upstream, loader: "js",
        contents: a.path === "buffer-shim" ? bufferShim : a.path === "node-crypto" ? `import { Buffer } from "buffer-shim";\n${cryptoShim(noble)}` : zlibShim,
      }));
    },
  }],
  logLevel: "error",
});
const code = out.outputFiles[0]!.text;
if (/node:/.test(code)) throw new Error("a node: import is left in the bundle");
const dir = resolve(root, "vendor/yataverse");
mkdirSync(dir, { recursive: true });
writeFileSync(resolve(dir, "snapshot-v2.js"), code);
const sha256 = createHash("sha256").update(code).digest("hex");
writeFileSync(resolve(dir, "PINS.json"), JSON.stringify({
  schema: "kaisha.vendor.pins.v1",
  source: `https://github.com/network-awai/app-itonami-yataverse/tree/${revision}`,
  revision,
  note: "src/snapshot-v2/{private-pages,sql-table-adapter,codec}.mts と src/ontology-sql.mts を束ねたもの。node:crypto/zlib/Buffer だけ scripts/vendor-yataverse.mts で差し替える。上流を直してから再生成し、revision と sha256 を更新する。",
  files: { "snapshot-v2.js": sha256 },
}, null, 2) + "\n");
console.log(`vendor/yataverse/snapshot-v2.js ${code.length} bytes sha256 ${sha256} @ ${revision}`);

import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import test from "node:test";

const dir = new URL("../../vendor/yataverse/", import.meta.url);

test("vendor/yataverse is the pinned upstream bundle (digest and revision)", () => {
  const pins = JSON.parse(readFileSync(new URL("PINS.json", dir), "utf8"));
  assert.match(pins.revision, /^[0-9a-f]{40}$/);
  assert.ok(pins.source.endsWith(pins.revision));
  for (const [name, expected] of Object.entries(pins.files)) {
    assert.equal(createHash("sha256").update(readFileSync(new URL(name, dir))).digest("hex"), expected, `${name} differs from PINS.json; regenerate with react/vendor-yataverse.mts`);
  }
});

test("the bundle needs no Node built-in (it runs in the WebView)", () => {
  const code = readFileSync(new URL("snapshot-v2.js", dir), "utf8");
  assert.doesNotMatch(code, /node:[a-z]/);
  assert.doesNotMatch(code, /require\(/);
});

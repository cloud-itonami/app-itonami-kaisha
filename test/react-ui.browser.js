import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { after, before, test } from "node:test";
import { chromium } from "playwright-core";

const dist = new URL("../dist/", import.meta.url);
const origin = "http://localhost";

const SLOT = "itonami.kaisha.sqlptr.v1.fixture-kk"; // the pack pointer {v, rev, packId}: no state in it
const CACHE = "itonami.kaisha.sqlpack.v1.fixture-kk"; // the ciphertext copy of the pack
const LEGACY = "itonami.kaisha.state.v2";
const slotOf = (page) => page.evaluate((k) => localStorage.getItem(k), SLOT);
const cacheOf = (page) => page.evaluate((k) => localStorage.getItem(k), CACHE);
const legacyOf = (page) => page.evaluate((k) => localStorage.getItem(k), LEGACY);

let browser;
before(async () => {
  assert.ok(existsSync(new URL("index.html", dist)), "Run pnpm run build before the browser tests");
  assert.ok(existsSync(new URL("main.js", dist)), "Run pnpm run build before the browser tests");
  browser = await chromium.launch(process.env.CHROME_BIN
    ? { executablePath: process.env.CHROME_BIN }
    : { channel: "chrome" });
  console.log(`Headless Chrome ${browser.version()}`);
});
after(async () => { await browser?.close(); });

/** yataverse.com's Drive pack route (worker/src/drive-packs.mts), served locally: PUT checks the id, GET returns the bytes. */
function newPackServer() { return { packs: new Map(), requests: [], mode: "ok" }; }

/** Approves or denies each broker consent dialog the way a person would: one trusted click per displayed operation,
 * after the runtime's arming delay. The dialog text is kept so tests can see what each approval covered. */
function answerConsents(page, state) {
  (async () => {
    while (!page.isClosed()) {
      try {
        const dialog = page.locator("dialog.kotoba-client-consent[open]");
        await dialog.waitFor({ state: "visible", timeout: 400 });
        const text = await dialog.locator("pre").innerText();
        state.consents.push(text.replace(/\s+/g, " "));
        await page.waitForTimeout(800);
        await dialog.getByRole("button", { name: state.consent === "deny" ? "Deny" : "Allow once" }).click();
        // The next operation can reopen the dialog at once, so "hidden" alone may never be seen.
        await page.waitForFunction((shown) => document.querySelector("dialog.kotoba-client-consent[open] pre")?.innerText !== shown, text);
      } catch { /* no dialog yet, or the page is gone */ }
    }
  })();
}

async function openApp(t, { locale = "ja-JP", viewport = { width: 390, height: 844 }, path = "/", initScript, ready = true, consent = "allow", server = newPackServer(), now } = {}) {
  const page = await browser.newPage({ locale, viewport });
  // Only Date moves; the timers stay real.
  if (now) await page.addInitScript((start) => {
    const Real = Date, offset = new Real(start).getTime() - Real.now();
    globalThis.Date = class extends Real {
      constructor(...args) { super(...(args.length ? args : [Real.now() + offset])); }
      static now() { return Real.now() + offset; }
    };
  }, now);
  t.after(() => page.close());

  const outsideRequests = [];
  const pageErrors = [];
  const cspViolations = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  if (initScript) await page.addInitScript(initScript);
  await page.addInitScript(() => {
    window.__cspViolations = [];
    document.addEventListener("securitypolicyviolation", (event) => {
      window.__cspViolations.push(`${event.violatedDirective}: ${event.blockedURI}`);
    });
  });

  const consentState = { consent, consents: [] };
  answerConsents(page, consentState);
  const cors = { "access-control-allow-origin": origin, "access-control-allow-methods": "PUT, GET", "access-control-allow-headers": "content-type" };
  await page.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    if (url.origin === "https://yataverse.com" && url.pathname.startsWith("/awai-drive/v1/packs/")) {
      const req = route.request();
      const id = url.pathname.split("/").pop();
      if (req.method() === "OPTIONS") return route.fulfill({ status: 204, headers: cors });
      const body = req.postDataBuffer();
      server.requests.push({ method: req.method(), id, bytes: body, contentType: req.headers()["content-type"] ?? null });
      if (server.mode === "down") return route.fulfill({ status: 503, headers: cors, body: "{}" });
      if (req.method() === "PUT") {
        if (createHash("sha256").update(body).digest("hex") !== id) return route.fulfill({ status: 400, headers: cors, body: "{}" });
        server.packs.set(id, body);
        return route.fulfill({ status: 200, headers: { ...cors, "content-type": "application/json" }, body: JSON.stringify({ sha256: id, bytes: body.length }) });
      }
      return server.packs.has(id) ? route.fulfill({ status: 200, headers: cors, body: server.packs.get(id) }) : route.fulfill({ status: 404, headers: cors, body: "{}" });
    }
    if (url.origin !== origin) {
      outsideRequests.push(url.href);
      return route.abort();
    }
    const file = url.pathname === "/" ? "index.html" : url.pathname.slice(1);
    if (!/^[a-zA-Z0-9._-]+(?:\/[a-zA-Z0-9._-]+)*\.(?:html|js|mjs|css|json|svg|woff2)$/.test(file) || file.split("/").includes("..")) {
      return route.fulfill({ status: 404 });
    }
    const target = new URL(file, dist);
    if (!existsSync(target)) return route.fulfill({ status: 404 });
    return route.fulfill({ path: fileURLToPath(target) });
  });

  await page.goto(origin + path);
  if (ready) {
    await page.locator(".app-bar h1").waitFor({ state: "visible" });
    await page.locator("nav.tabs").waitFor({ state: "visible" });
  }

  async function collectCspViolations() {
    const violations = await page.evaluate(() => window.__cspViolations ?? []);
    cspViolations.push(...violations);
    return cspViolations;
  }

  return { page, outsideRequests, pageErrors, collectCspViolations, server, consents: consentState.consents, consentState };
}

test("React UI renders seeded company deadlines and officers offline at phone width", async (t) => {
  const { page, outsideRequests, pageErrors, collectCspViolations } = await openApp(t);

  assert.equal(await page.title(), "Kaisha");
  assert.equal((await page.locator(".app-bar h1").textContent()).trim(), "Kaisha");
  assert.equal((await page.locator(".app-bar p").textContent()).trim(), "架空商事株式会社");
  assert.equal(await page.locator("html").getAttribute("lang"), "ja");

  const homeText = await page.locator("main.content").innerText();
  assert.match(homeText, /架空データ/);
  assert.match(homeText, /法令の判定は専門家レビュー前です/);
  assert.match(homeText, /これからの期限/);
  assert.match(homeText, /役員と任期/);

  const deadlineCount = await page.locator("ul.deadlines li.deadline").count();
  assert.ok(deadlineCount >= 3, `Expected at least 3 seeded deadline rows, got ${deadlineCount}`);

  const officerTitles = await page.locator("section.card .card__title").allTextContents();
  assert.deepEqual(officerTitles, ["山田 一郎", "佐藤 花子", "鈴木 次郎", "高橋 三郎"]);
  assert.match(homeText, /代表権は登記事項で未確認/);

  const verifyBtn = page.locator("#home-verify-yamada");
  assert.equal(await verifyBtn.isVisible(), true);
  assert.equal(await verifyBtn.isEnabled(), true);
  assert.equal((await verifyBtn.textContent()).trim(), "登記事項で確認した");

  assert.equal(await page.locator('nav.tabs a.tab[aria-current="page"]').textContent(), "予定");
  assert.equal(await page.locator("nav.tabs a.tab").count(), 5);

  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  assert.ok(overflow <= 0, `Unexpected horizontal overflow at phone width: ${overflow}px`);

  assert.deepEqual(await collectCspViolations(), []);
  assert.deepEqual(pageErrors, []);
  assert.equal(outsideRequests.length, 0, `Unexpected outside requests: ${outsideRequests.join(", ")}`);
});

test("representative authority approval dialog enforces evidence, supports cancel/Escape, and persists on confirm", async (t) => {
  const { page, outsideRequests, pageErrors, collectCspViolations, server, consents } = await openApp(t);

  assert.equal(await slotOf(page), null);
  assert.equal(await legacyOf(page), null);

  const verifyBtn = page.locator("#home-verify-yamada");
  await verifyBtn.click();

  const dialog = page.locator('.dialog[role="alertdialog"][aria-modal="true"]');
  await dialog.waitFor({ state: "visible" });
  assert.equal((await dialog.locator("#approval-title").textContent()).trim(), "代表権の確認");
  const dialogText = await dialog.innerText();
  assert.match(dialogText, /取り消せません/);
  assert.match(dialogText, /人による承認が必要です/);

  const cancelBtn = dialog.locator("[data-approval-cancel]");
  const confirmBtn = dialog.locator("[data-approval-confirm]");
  const evidence = dialog.locator('textarea[name="evidence"]');

  assert.equal(await confirmBtn.isDisabled(), true);
  assert.equal(await cancelBtn.evaluate((el) => document.activeElement === el), true);
  assert.match(await dialog.locator("[data-approval-reason]").textContent(), /証跡を入力してください/);

  await evidence.fill("法務局取得 履歴事項全部証明書");
  assert.equal(await confirmBtn.isEnabled(), true);
  assert.match(await dialog.locator("[data-approval-effects]").textContent(), /法務局取得 履歴事項全部証明書/);
  assert.equal((await dialog.locator("[data-approval-reason]").textContent()).trim(), "");

  // Deny with Cancel: state remains unchanged and focus returns to opener.
  await cancelBtn.click();
  await dialog.waitFor({ state: "hidden" });
  assert.equal(await slotOf(page), null, "Cancel writes nothing");
  assert.equal(await page.locator("#home-verify-yamada").evaluate((el) => document.activeElement === el), true);

  // Reopen and deny with Escape: state still remains unchanged.
  await page.locator("#home-verify-yamada").click();
  await dialog.waitFor({ state: "visible" });
  await page.keyboard.press("Escape");
  await dialog.waitFor({ state: "hidden" });
  assert.equal(await slotOf(page), null, "Escape writes nothing");

  // Reopen, enter evidence, and confirm: persists across reload.
  await page.locator("#home-verify-yamada").click();
  await dialog.waitFor({ state: "visible" });
  await dialog.locator('textarea[name="evidence"]').fill("法務局取得 履歴事項全部証明書 2026-12-08");
  assert.equal(await dialog.locator("[data-approval-confirm]").isEnabled(), true);
  await dialog.locator("[data-approval-confirm]").click();
  await dialog.waitFor({ state: "hidden" });

  assert.equal(await page.locator("#home-verify-yamada").count(), 0);
  assert.match(await page.locator("main.content").innerText(), /代表権を \d{4}-\d{2}-\d{2} に確認/);

  await page.reload();
  await page.locator(".app-bar h1").waitFor({ state: "visible" });
  assert.equal(await page.locator("#home-verify-yamada").count(), 0);
  assert.match(await page.locator("main.content").innerText(), /代表権を \d{4}-\d{2}-\d{2} に確認/);

  const saved = JSON.parse(await slotOf(page));
  assert.deepEqual(Object.keys(saved).sort(), ["packId", "rev", "v"], "the device keeps only a pointer");
  assert.equal(saved.rev, 1);
  const wire = [...server.requests].filter((r) => r.bytes).map((r) => r.bytes.toString("latin1")).join("") + (await cacheOf(page)) + [...server.packs.values()].map((b) => b.toString("latin1")).join("");
  assert.ok(wire.length > 0);
  for (const plain of ["法務局取得", "架空商事", "yamada", "authority-evidence", ":company/name"]) assert.ok(!wire.includes(plain), `plaintext ${plain} on the wire or at rest`);
  assert.deepEqual(server.requests.map((r) => r.method), ["PUT", "GET"], "upload, then the independent read-back");
  assert.equal(server.requests[0].contentType, "application/vnd.ipld.car");
  assert.equal(consents.length, 2, "one approval per operation");
  assert.match(consents[0], /PUT.*\/awai-drive\/v1\/packs\//);
  assert.match(consents[1], /GET.*\/awai-drive\/v1\/packs\//);
  // a new device session (the ciphertext copy gone) reads the state back through the encrypted pack: one approved download
  const before = consents.length;
  await page.evaluate((k) => localStorage.removeItem(k), CACHE);
  await page.reload();
  await page.locator(".app-bar h1").waitFor({ state: "visible" });
  assert.equal(await page.locator("#home-verify-yamada").count(), 0, "the confirmed state came back from the pack");
  assert.equal(consents.length, before + 1);
  assert.match(consents.at(-1), /GET/);
  assert.ok(await cacheOf(page), "the verified ciphertext is kept again");
  assert.equal(await legacyOf(page), null, "no plaintext state is written");

  assert.deepEqual(await collectCspViolations(), []);
  assert.deepEqual(pageErrors, []);
  assert.equal(outsideRequests.length, 0, `Unexpected outside requests: ${outsideRequests.join(", ")}`);
});

test("ringi draft, self-approval guard, approver approval, meetings view, and English toggle work locally", async (t) => {
  const { page, outsideRequests, pageErrors, collectCspViolations } = await openApp(t);

  // Navigate to Ringi tab and draft a request as default actor (伊藤 由紀).
  await page.locator('nav.tabs a.tab[href="#ringi"]').click();
  assert.equal((await page.locator("main.content h2").textContent()).trim(), "稟議");

  await page.locator("details.disclosure > summary").click();
  await page.locator('form input[name="title"]').fill("開発用サーバー購入");
  await page.locator('form input[name="amount"]').fill("300000");
  await page.locator('form button[type="submit"]').click();
  await page.locator("section.card .card__title", { hasText: "開発用サーバー購入" }).waitFor();

  const ringiCard = page.locator("section.card").first();
  await ringiCard.waitFor({ state: "visible" });
  assert.match(await ringiCard.innerText(), /開発用サーバー購入/);
  assert.match(await ringiCard.innerText(), /300,000 円/);
  assert.match(await ringiCard.innerText(), /下書き/);

  // Submit the draft.
  await ringiCard.getByRole("button", { name: "申請する" }).click();
  await ringiCard.getByText("承認待ち").first().waitFor(); // the sealed save is asynchronous
  assert.match(await ringiCard.innerText(), /承認待ち/);

  // Drafter attempting self-approval is blocked in the approval preview dialog.
  await ringiCard.locator('[id^="ringi-approve-"]').click();
  const dialog = page.locator('.dialog[role="alertdialog"][aria-modal="true"]');
  await dialog.waitFor({ state: "visible" });
  assert.match(await dialog.locator("[data-approval-effects]").textContent(), /自己承認: 不可/);
  assert.equal(await dialog.locator("[data-approval-confirm]").isDisabled(), true);
  await dialog.locator("[data-approval-cancel]").click();
  await dialog.waitFor({ state: "hidden" });

  // Switch acting-as in Settings to approver 山田 一郎, then approve (1/2 approvers for 300,000 JPY).
  await page.locator('button[aria-label="設定を開く"]').click();
  assert.equal((await page.locator(".app-bar h1").textContent()).trim(), "設定");
  await page.locator("main.content select").first().selectOption("yamada");
  await page.locator('button[aria-label="戻る"]').click();

  await page.locator('nav.tabs a.tab[href="#ringi"]').click();
  await page.locator('[id^="ringi-approve-"]').first().click();
  await dialog.waitFor({ state: "visible" });
  assert.equal(await dialog.locator("[data-approval-confirm]").isEnabled(), true);
  await dialog.locator("[data-approval-confirm]").click();
  await dialog.waitFor({ state: "hidden" });
  assert.match(await page.locator("section.card").first().innerText(), /承認 1\/2 人（山田 一郎）/);

  // Switch acting-as to second approver 佐藤 花子 and complete approval (2/2 -> approved, signer still unverified).
  await page.locator('button[aria-label="設定を開く"]').click();
  await page.locator("main.content select").first().selectOption("sato");
  await page.locator('button[aria-label="戻る"]').click();

  await page.locator('nav.tabs a.tab[href="#ringi"]').click();
  await page.locator('[id^="ringi-approve-"]').first().click();
  await dialog.waitFor({ state: "visible" });
  assert.equal(await dialog.locator("[data-approval-confirm]").isEnabled(), true);
  await dialog.locator("[data-approval-confirm]").click();
  await dialog.waitFor({ state: "hidden" });
  const approvedText = await page.locator("section.card").first().innerText();
  assert.match(approvedText, /✓ 承認済み/);
  assert.match(approvedText, /締結できる人の代表権が未確認です/);

  // Navigate to Meetings tab and verify seeded meetings render.
  await page.locator('nav.tabs a.tab[href="#meetings"]').click();
  const meetingsText = await page.locator("main.content").innerText();
  assert.match(meetingsText, /12月 定例取締役会/);
  assert.match(meetingsText, /第3期 定時株主総会/);

  // Switch language to English in Settings and verify English UI at phone width.
  await page.locator('button[aria-label="設定を開く"]').click();
  await page.locator("button.segment", { hasText: "English" }).click();
  assert.equal(await page.locator("html").getAttribute("lang"), "en");
  assert.equal((await page.locator(".app-bar h1").textContent()).trim(), "Settings");
  assert.match(await page.locator("main.content").innerText(), /Reset to demo data/);

  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  assert.ok(overflow <= 0, `Unexpected horizontal overflow in English at phone width: ${overflow}px`);

  assert.deepEqual(await collectCspViolations(), []);
  assert.deepEqual(pageErrors, []);
  assert.equal(outsideRequests.length, 0, `Unexpected outside requests: ${outsideRequests.join(", ")}`);
});

test("settings identity disclosure and destructive reset approval card deny cleanly before confirming", async (t) => {
  const { page, outsideRequests, pageErrors, collectCspViolations } = await openApp(t);

  // Make a persisted state change first so we can verify deny keeps it and confirm resets it.
  await page.locator("#home-verify-yamada").click();
  const dialog = page.locator('.dialog[role="alertdialog"][aria-modal="true"]');
  await dialog.waitFor({ state: "visible" });
  await dialog.locator('textarea[name="evidence"]').fill("確認テスト証跡");
  await dialog.locator("[data-approval-confirm]").click();
  await dialog.waitFor({ state: "hidden" });

  // Open Settings -> Identity & e-filing screen and verify no-My-Number / consent disclosures.
  await page.locator('button[aria-label="設定を開く"]').click();
  await page.locator("button.settings-row", { hasText: "本人確認と電子申請" }).click();
  assert.equal((await page.locator(".app-bar h1").textContent()).trim(), "本人確認と電子申請");
  const identityText = await page.locator("main.content").innerText();
  assert.match(identityText, /個人番号（12 桁）は読みません・保存しません/);
  assert.match(identityText, /外部への接続は、共通の同意画面ができてから/);
  await page.locator('button[aria-label="戻る"]').click();

  // Open destructive reset approval dialog, verify focus stays on cancel, and deny first.
  const storageBeforeReset = await slotOf(page);
  assert.ok(storageBeforeReset && !storageBeforeReset.includes("確認テスト証跡"));

  await page.locator("#reset-demo-btn").click();
  await dialog.waitFor({ state: "visible" });
  assert.equal((await dialog.locator("#approval-title").textContent()).trim(), "架空データへの初期化");
  assert.match(await dialog.locator("[data-approval-effects]").textContent(), /失われる件数/);
  assert.equal(await dialog.locator('[data-approval-confirm][data-destructive="true"]').isEnabled(), true);
  assert.equal(await dialog.locator("[data-approval-cancel]").evaluate((el) => document.activeElement === el), true);

  await dialog.locator("[data-approval-cancel]").click();
  await dialog.waitFor({ state: "hidden" });
  assert.equal(await slotOf(page), storageBeforeReset, "Cancel keeps the sealed record");

  // Reopen and confirm reset: restores unverified demo fixture on Home screen.
  await page.locator("#reset-demo-btn").click();
  await dialog.waitFor({ state: "visible" });
  await dialog.locator("[data-approval-confirm]").click();
  await dialog.waitFor({ state: "hidden" });

  assert.equal(await page.locator("#home-verify-yamada").isVisible(), true);
  const storageAfterReset = await slotOf(page);
  assert.ok(storageAfterReset && storageAfterReset !== storageBeforeReset);
  assert.ok(JSON.parse(storageAfterReset).rev > JSON.parse(storageBeforeReset).rev);
  assert.equal(await legacyOf(page), null);

  assert.deepEqual(await collectCspViolations(), []);
  assert.deepEqual(pageErrors, []);
  assert.equal(outsideRequests.length, 0, `Unexpected outside requests: ${outsideRequests.join(", ")}`);
});

// ---------------------------------------------------------------------------------------------------
// React-only: encrypted storage failures, migration, pin through the broker, ontology mirror, screens.

const TB = "科目,区分,金額\n現金,資産,\"1,500,000\"\n売掛金,資産,500000\n買掛金,負債,300000\n資本金,純資産,1000000\n売上高,収益,2000000\n仕入高,費用,1300000\n";

test("no key store: the app is locked, shows a visible reason, and writes nothing in plaintext", async (t) => {
  const { page, pageErrors } = await openApp(t, { ready: false, initScript: () => { Object.defineProperty(window, "indexedDB", { value: undefined }); } });
  await page.locator(".banner--error").waitFor();
  assert.match(await page.locator("main").innerText(), /暗号化された保存先を開けません/);
  assert.match(await page.locator("main").innerText(), /平文では保存しません/);
  assert.equal(await page.locator("nav.tabs").count(), 0, "no data screen is shown");
  assert.equal(await page.locator("#store-offline").count(), 0, "offline-only is not offered without the flag");
  assert.deepEqual(await page.evaluate(() => Object.keys(localStorage)), []);
  assert.deepEqual(pageErrors, []);
});

test("denied key store with the explicit ?offline=1 flag: offline-only banner, nothing is ever written", async (t) => {
  const { page } = await openApp(t, { path: "/?offline=1", ready: false, initScript: () => {
    Object.defineProperty(window, "indexedDB", { value: { open() { throw new Error("denied"); } } });
  } });
  await page.locator("#store-offline").click();
  await page.locator(".app-bar h1").waitFor();
  assert.match(await page.locator("main.content").innerText(), /オフライン専用モード/);
  await page.locator("#home-verify-yamada").click();
  await page.locator('textarea[name="evidence"]').fill("証跡");
  await page.locator("[data-approval-confirm]").click();
  await page.locator(".dialog").waitFor({ state: "hidden" });
  assert.equal(await page.locator("#home-verify-yamada").count(), 0, "the in-memory state changes");
  assert.deepEqual(await page.evaluate(() => Object.keys(localStorage)), [], "but nothing is written anywhere");
});

test("a tampered or replayed pack is refused and the pointer is left untouched", async (t) => {
  const { page, server } = await openApp(t);
  const confirm = async (text) => {
    await page.locator("#home-verify-yamada").click();
    await page.locator('textarea[name="evidence"]').fill(text);
    await page.locator("[data-approval-confirm]").click();
    await page.locator(".dialog").waitFor({ state: "hidden" });
  };
  await confirm("証跡");
  await page.waitForFunction((k) => localStorage.getItem(k) !== null, SLOT);
  const ptr = JSON.parse(await slotOf(page));
  // the server hands back altered bytes under the same id: the digest check refuses them
  const good = server.packs.get(ptr.packId);
  const flipped = Buffer.from(good); flipped[Math.floor(flipped.length * 0.6)] ^= 1;
  server.packs.set(ptr.packId, flipped);
  await page.evaluate((k) => localStorage.removeItem(k), CACHE);
  await page.reload();
  await page.locator(".banner--error").waitFor();
  assert.equal(await page.locator("nav.tabs").count(), 0, "no data screen is shown");
  assert.equal(await slotOf(page), JSON.stringify(ptr), "the pointer is not overwritten");
  // the altered pack is also re-pointed at by its new id: the per-page AEAD refuses it
  const newId = createHash("sha256").update(flipped).digest("hex");
  server.packs.set(newId, flipped);
  await page.evaluate(([k, v]) => localStorage.setItem(k, v), [SLOT, JSON.stringify({ ...ptr, packId: newId })]);
  await page.reload();
  await page.locator(".banner--error").waitFor();
  assert.match(await page.locator("main").innerText(), /改ざん|開けません/);
  // a pointer replayed from before the device's last revision is refused as a rollback
  await page.evaluate(([k, v]) => localStorage.setItem(k, v), [SLOT, JSON.stringify({ ...ptr, rev: 1 })]);
  server.packs.set(ptr.packId, good);
  await page.evaluate((k) => localStorage.setItem("itonami.kaisha.anchor.v1.fixture-kk", "2"), SLOT);
  await page.reload();
  await page.locator(".banner--error").waitFor();
  assert.match(await page.locator("main").innerText(), /古い記録/);
});

test("the remote is down or consent is denied: the save fails closed, nothing changes, nothing is stored locally", async (t) => {
  for (const mode of ["down", "deny"]) {
    const server = newPackServer();
    server.mode = mode === "down" ? "down" : "ok";
    const { page } = await openApp(t, { server, consent: mode === "deny" ? "deny" : "allow" });
    await page.locator("#home-verify-yamada").click();
    await page.locator('textarea[name="evidence"]').fill("証跡");
    await page.locator("[data-approval-confirm]").click();
    const reason = page.locator("[data-approval-reason]");
    await page.waitForFunction(() => /書けませんでした/.test(document.querySelector("[data-approval-reason]")?.textContent ?? ""), null, { timeout: 20000 });
    assert.match(await reason.innerText(), mode === "deny" ? /許可されませんでした/ : /答えませんでした/);
    assert.equal(await page.locator("#home-verify-yamada").count(), 1, `${mode}: the state did not change`);
    assert.equal(await slotOf(page), null, `${mode}: no pointer`);
    assert.equal(await cacheOf(page), null, `${mode}: no local copy, no plaintext fallback`);
    assert.equal(await legacyOf(page), null);
    if (mode === "deny") assert.equal(server.requests.length, 0, "a denied operation sends nothing");
  }
});

test("a plaintext record from the legacy UI is migrated into the encrypted store on request", async (t) => {
  const { page } = await openApp(t, { path: "/legacy.html" });
  await page.locator("#home-verify-yamada").click();
  await page.locator('textarea[name="evidence"]').fill("旧版で確認");
  await page.locator("[data-approval-confirm]").click();
  await page.locator(".dialog").waitFor({ state: "hidden" });
  assert.ok((await legacyOf(page)).includes("旧版で確認"));
  await page.goto(origin + "/");
  await page.locator("#legacy-migrate").waitFor();
  assert.equal(await slotOf(page), null, "nothing is migrated without a click");
  await page.locator("#legacy-migrate").click();
  await page.locator(".app-bar h1").waitFor();
  await page.waitForFunction((k) => localStorage.getItem(k) !== null && localStorage.getItem("itonami.kaisha.state.v2") === null, SLOT);
  assert.equal(await page.locator("#home-verify-yamada").count(), 0, "the verified state came along");
  assert.ok(!(await slotOf(page)).includes("旧版で確認"));
});

test("settings: the encrypted pin goes only through the broker, per operation, ciphertext only", async (t) => {
  const { page, outsideRequests, server, consents } = await openApp(t);
  await page.locator('button[aria-label="設定を開く"]').click();
  assert.match(await page.locator("main.content").innerText(), /Ontology SQL は読み取り専用/);
  assert.match(await page.locator("[data-osdk-records]").innerText(), /法令の判定は専門家レビュー前です/);
  assert.equal(await page.locator("#pin-send").isDisabled(), false, "the app built its broker from its descriptor");
  await page.locator("#pin-send").click();
  await page.waitForFunction(() => document.body.innerText.includes("送りました"), null, { timeout: 20000 });
  assert.equal(consents.length, 2);
  assert.match(consents[0], /PUT/);
  assert.match(consents[1], /GET/);
  const sent = server.requests.filter((r) => r.bytes).map((r) => r.bytes.toString("latin1")).join("");
  assert.ok(sent.length > 0, "a pack was sent");
  for (const plain of ["架空商事", "yamada", "CorporateDecision", "itonami-kaisha", "fixture-kk"]) assert.ok(!sent.includes(plain), `plaintext ${plain} on the wire`);
  assert.equal(outsideRequests.length, 0, "no request goes anywhere but the broker's declared origin");
});

test("settings: a denied operation sends nothing (fail closed)", async (t) => {
  const { page, server } = await openApp(t, { consent: "deny" });
  await page.locator('button[aria-label="設定を開く"]').click();
  await page.locator("#pin-send").click();
  await page.waitForFunction(() => document.querySelector("#pin-send") && !document.querySelector("#pin-send").disabled, null, { timeout: 20000 });
  assert.equal(server.requests.length, 0, "a denied operation reaches nothing");
  assert.doesNotMatch(await page.locator("main.content").innerText(), /送りました/);
});

test("books: missing trial balance blocks the ontology snapshot; a balanced one is recorded only after the card", async (t) => {
  const { page } = await openApp(t);
  await page.locator('nav.tabs a.tab[href="#books"]').click();
  await page.locator("#mirror-open").waitFor();
  assert.equal(await page.locator("#mirror-open").isDisabled(), true, "no ledger, nothing to record");
  await page.locator('textarea[name="csv"]').fill(TB);
  await page.locator('form button[type="submit"]').click();
  await page.locator(".stats-grid").waitFor();
  await page.locator("#mirror-open:not([disabled])").waitFor();
  await page.locator("#mirror-open").click();
  const dialog = page.locator('.dialog[role="alertdialog"]');
  await dialog.waitFor();
  assert.match(await dialog.innerText(), /貸借一致/);
  await dialog.locator("[data-approval-cancel]").click();
  await dialog.waitFor({ state: "hidden" });
  await page.locator("#mirror-open").click();
  await dialog.locator("[data-approval-confirm]").click();
  await page.getByText(/オントロジーへ書いた件数: [1-9]/).waitFor();
});

test("head-office move: candidates change nothing; recording is a separate act; blocked and undetermined look different", async (t) => {
  const { page, server, pageErrors } = await openApp(t);
  const plan = page.locator("[data-plan-status]");
  const status = () => plan.getAttribute("data-plan-status");
  const show = async (confirmed) => {
    await page.getByRole("button", { name: "＋ 本店移転を記録" }).click();
    await page.locator('input[name="moved-on"]').fill("2026-11-20");
    if (confirmed) await page.locator('input[name="confirmed"]').check();
    await page.getByRole("button", { name: "手続きの候補を出す" }).click();
    await plan.waitFor();
  };

  // representative authority not checked: blocked, with the next step
  await show(true);
  assert.equal(await status(), "blocked");
  assert.match(await plan.innerText(), /まだ記録していません/);
  assert.match(await plan.innerText(), /要対応/);
  assert.equal(await page.getByRole("button", { name: "役員の設定を開く" }).count(), 1);
  assert.equal(await page.locator(".banner--error").count(), 1);
  await page.locator("#move-edit").click();
  assert.equal(await page.locator('input[name="moved-on"]').inputValue(), "2026-11-20", "the form keeps what was typed");
  await page.locator("button.app-bar__back").click();
  assert.equal(await slotOf(page), null, "showing candidates writes nothing");
  assert.equal(server.requests.length, 0);

  await page.locator("#home-verify-yamada").click();
  await page.locator('textarea[name="evidence"]').fill("証跡");
  await page.locator("[data-approval-confirm]").click();
  await page.locator(".dialog").waitFor({ state: "hidden" });
  const before = await slotOf(page);

  // the new address is not checked: undetermined, no next step, no error tone
  await show(false);
  assert.equal(await status(), "undetermined");
  assert.match(await plan.innerText(), /判定しない/);
  assert.equal(await page.locator(".banner--error").count(), 0);
  await page.locator("button.app-bar__back").click();

  await show(true);
  assert.equal(await status(), "candidates");
  assert.equal(await page.getByRole("button", { name: "予定に期限を追加" }).count(), 0, "the deadline is offered once the move is recorded");
  await page.locator("button.app-bar__back").click();
  assert.equal(await page.locator("button.settings-row", { hasText: "本店移転 →" }).count(), 0, "three previews, nothing recorded");
  assert.equal(await slotOf(page), before);

  await show(true);
  await page.locator("#move-record").click();
  await page.locator("#move-record").waitFor({ state: "detached" });
  assert.match(await plan.innerText(), /記録済み/);
  assert.equal(JSON.parse(await slotOf(page)).rev, JSON.parse(before).rev + 1, "one save");
  assert.equal(await page.getByRole("button", { name: "予定に期限を追加" }).count(), 1);
  await page.locator("button.app-bar__back").click();
  assert.equal(await page.locator("button.settings-row", { hasText: "本店移転 →" }).count(), 1);
  assert.deepEqual(pageErrors, []);
});

for (const [locale, label] of [["ja-JP", "ja"], ["en-US", "en"]]) {
  test(`phone width ${label}: every tab and settings screen fits without horizontal overflow, with the unreviewed disclosure`, async (t) => {
    const { page, pageErrors, collectCspViolations } = await openApp(t, { locale });
    const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    for (const tab of ["home", "meetings", "ringi", "books", "chat"]) {
      await page.locator(`nav.tabs a.tab[href="#${tab}"]`).click();
      await page.locator("main.content").waitFor();
      assert.ok((await overflow()) <= 0, `${tab} overflows in ${label}`);
    }
    await page.locator('nav.tabs a.tab[href="#chat"]').click();
    assert.ok((await page.locator("button.segment").count()) >= 2, "channels are listed");
    await page.locator("input[name=body]").last().fill("hello");
    await page.locator('form.compose--main button[type="submit"]').click();
    await page.getByText("hello").waitFor();
    await page.locator('button.icon-button:not(.app-bar__back)').click();
    const screens = ["company", "articles", "officers", "members", "address", "identity"];
    for (const [idx, row] of screens.entries()) {
      await page.locator("button.settings-row").nth(idx).click();
      await page.locator("main.content").waitFor();
      assert.ok((await overflow()) <= 0, `${row} overflows in ${label}`);
      await page.locator("button.app-bar__back").click();
    }
    assert.match(await page.locator("main.content").innerText(), label === "ja" ? /専門家レビュー前/ : /not reviewed|professional/i);
    assert.deepEqual(await collectCspViolations(), []);
    assert.deepEqual(pageErrors, []);
  });
}

/** What a finger cannot use: page or element wider than the window, a tap target under 44px, a dialog past the edge. */
const layoutProblems = (page) => page.evaluate(() => {
  const problems = [];
  const over = document.documentElement.scrollWidth - document.documentElement.clientWidth;
  if (over > 0) problems.push(`page is ${over}px too wide`);
  const dialog = document.querySelector(".dialog");
  if (dialog) {
    const r = dialog.getBoundingClientRect();
    if (r.left < 0 || r.top < 0 || r.right > innerWidth || r.bottom > innerHeight) problems.push(`dialog leaves the window: ${JSON.stringify(r)}`);
  }
  const raw = document.body.innerText.match(/(^|\s):[a-z]+\/[a-z-]+/);
  if (raw) problems.push(`a message key is shown instead of text: ${raw[0].trim()}`);
  for (const el of (dialog ?? document).querySelectorAll("a[href], button, summary, input, select, textarea")) {
    // a field is tapped through its box, a check or radio through its label
    const target = el.closest(".field__box, .compose__input, label") ?? el;
    if (!target.checkVisibility({ visibilityProperty: true })) continue;
    const r = target.getBoundingClientRect();
    const name = `${el.tagName.toLowerCase()} "${(target.textContent || el.getAttribute("name") || el.getAttribute("aria-label") || "").trim().slice(0, 30)}"`;
    if (r.width < 43.9 || r.height < 43.9) problems.push(`${name} is ${Math.round(r.width)}x${Math.round(r.height)}`);
    if (r.left < -0.5 || r.right > innerWidth + 0.5) problems.push(`${name} is cut off at the side`);
  }
  return problems;
});

for (const viewport of [{ width: 375, height: 812 }, { width: 1280, height: 800 }]) {
  for (const locale of ["ja-JP", "en-US"]) {
    const size = `${viewport.width}x${viewport.height}`;
    test(`${size} ${locale}: every screen and dialog fits and every tap target is at least 44px`, async (t) => {
      const { page, pageErrors } = await openApp(t, { locale, viewport, now: "2026-11-25T09:00:00+09:00" }); // before both fixture meetings
      const found = [];
      let shot = 0;
      const check = async (name) => {
        await page.evaluate(() => { for (const d of document.querySelectorAll("main details")) d.open = true; });
        for (const problem of await layoutProblems(page)) found.push(`${name}: ${problem}`);
        if (process.env.SHOT_DIR) {
          await page.screenshot({ path: `${process.env.SHOT_DIR}/${size}-${locale}-${String(++shot).padStart(2, "0")}-${name}.png`, fullPage: !name.startsWith("dialog") });
        }
      };
      const back = () => page.locator("button.app-bar__back").click();
      const dialog = async (name, opener) => {
        await opener.click();
        await page.locator(".dialog").waitFor();
        await check(`dialog-${name}`);
        await page.locator("[data-approval-cancel]").click();
        await page.locator(".dialog").waitFor({ state: "hidden" });
      };

      for (const tab of ["home", "meetings", "ringi", "books", "chat"]) {
        await page.locator(`nav.tabs a.tab[href="#${tab}"]`).click();
        await check(tab);
      }
      await page.locator("input[name=body]").last().fill("hello");
      await page.locator('form.compose--main button[type="submit"]').click();
      await page.locator(".msg__body", { hasText: "hello" }).waitFor();
      await check("chat-message");

      await page.locator('nav.tabs a.tab[href="#ringi"]').click();
      await page.locator("details.disclosure > summary").click();
      await page.locator('form input[name="title"]').fill("Server");
      await page.locator('form input[name="amount"]').fill("300000");
      await page.locator('form button[type="submit"]').click();
      await page.locator("section.card button.awai-button--primary").first().click();
      const approve = page.locator('[id^="ringi-approve-"]').first();
      await approve.waitFor();
      await check("ringi-pending");
      await dialog("ringi", approve);

      await page.locator('nav.tabs a.tab[href="#meetings"]').click();
      const notices = page.locator("section.card > button.awai-button--tonal"); // sending the notice opens the vote
      for (let left = await notices.count(); left > 0; left--) {
        await notices.first().click();
        await page.waitForFunction((n) => document.querySelectorAll("section.card > button.awai-button--tonal").length < n, left);
      }
      const votes = page.locator(".agenda button.awai-button--tonal");
      await votes.first().waitFor();
      const count = await votes.count();
      assert.ok(count > 0, "a meeting can record a vote");
      for (let i = 0; i < count; i++) {
        await votes.nth(i).click();
        await page.locator("#meeting-record-vote").waitFor();
        await check(`vote-${i}`);
        for (const input of await page.locator('main input[type="number"]').all()) await input.fill("100");
        for (const input of await page.locator('main input[name="present"], main input[name="for"]').all()) if (await input.getAttribute("type") === "checkbox") await input.check();
        await dialog(`vote-${i}`, page.locator("#meeting-record-vote"));
        await back();
      }

      await page.locator('nav.tabs a.tab[href="#home"]').click();
      await dialog("officer", page.locator("#home-verify-yamada"));
      await page.locator("button", { hasText: /本店移転を記録|Record a head-office move/ }).click();
      await check("move");
      await page.locator('input[name="moved-on"]').fill("2026-11-20");
      await page.locator('main button[type="submit"]').click();
      await page.locator("[data-plan-status]").waitFor();
      await check("procedure-stopped");
      await back();

      await page.locator("#home-verify-yamada").click();
      await page.locator('textarea[name="evidence"]').fill("evidence");
      await page.locator("[data-approval-confirm]").click();
      await page.locator(".dialog").waitFor({ state: "hidden" });
      await page.locator("button", { hasText: /本店移転を記録|Record a head-office move/ }).click();
      await page.locator('input[name="moved-on"]').fill("2026-11-20");
      await page.locator('input[name="confirmed"]').check();
      await page.locator('main button[type="submit"]').click();
      await page.locator('[data-plan-status="candidates"]').waitFor();
      await check("procedure-candidates");
      await back();

      await page.locator("button.icon-button:not(.app-bar__back)").click();
      await check("settings");
      for (const [idx, name] of ["company", "articles", "officers", "members", "address", "identity"].entries()) {
        await page.locator("button.settings-row").nth(idx).click();
        await check(name);
        await back();
      }
      await dialog("reset", page.locator("#reset-demo-btn"));

      assert.deepEqual(found, []);
      assert.deepEqual(pageErrors, []);
    });
  }
}

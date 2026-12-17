import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { after, before, test } from "node:test";
import { chromium } from "playwright-core";

const dist = new URL("../dist/", import.meta.url);
const origin = "http://localhost";

const SLOT = "itonami.kaisha.sealed.v1.fixture-kk";
const LEGACY = "itonami.kaisha.state.v2";
const slotOf = (page) => page.evaluate((k) => localStorage.getItem(k), SLOT);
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

async function openApp(t, { locale = "ja-JP", viewport = { width: 390, height: 844 }, path = "/", initScript, ready = true } = {}) {
  const page = await browser.newPage({ locale, viewport });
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

  await page.route("**/*", async (route) => {
    const url = new URL(route.request().url());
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

  return { page, outsideRequests, pageErrors, collectCspViolations };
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
  const { page, outsideRequests, pageErrors, collectCspViolations } = await openApp(t);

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

  const saved = await slotOf(page);
  assert.ok(saved, "a sealed record was written");
  assert.equal(JSON.parse(saved).profile, "itonami.kaisha.sealed-state.v1");
  for (const plain of ["法務局取得", "架空商事", "yamada", "authority-evidence"]) assert.ok(!saved.includes(plain), `plaintext ${plain} in the stored record`);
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

test("a tampered sealed record is refused and left untouched", async (t) => {
  const { page } = await openApp(t);
  await page.locator("#home-verify-yamada").click();
  await page.locator('textarea[name="evidence"]').fill("証跡");
  await page.locator("[data-approval-confirm]").click();
  await page.locator(".dialog").waitFor({ state: "hidden" });
  const flipped = await page.evaluate((k) => {
    const env = JSON.parse(localStorage.getItem(k));
    const raw = atob(env.ct); env.ct = btoa(String.fromCharCode(...[...raw].map((c, i) => (i === 3 ? String.fromCharCode(c.charCodeAt(0) ^ 1) : c).charCodeAt(0))));
    localStorage.setItem(k, JSON.stringify(env));
    return localStorage.getItem(k);
  }, SLOT);
  await page.reload();
  await page.locator(".banner--error").waitFor();
  assert.match(await page.locator("main").innerText(), /改ざん|開けません/);
  assert.equal(await slotOf(page), flipped, "the tampered record is not overwritten");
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

function fakeBroker() {
  window.__consents = [];
  const packs = new Map();
  window.kotobaClientRuntime = { broker: { async invoke(selector, { input, init }) {
    window.__consents.push(`${selector.capability}/${selector.service}/${selector.operation}`);
    const id = new URL(input).pathname.split("/").pop();
    if (init.method === "PUT") { packs.set(id, init.body); window.__wire = [...(window.__wire ?? []), Array.from(init.body)]; return new Response(JSON.stringify({ sha256: id, bytes: init.body.length })); }
    return packs.has(id) ? new Response(packs.get(id)) : new Response("{}", { status: 404 });
  } } };
}

test("settings: the encrypted pin goes only through the broker, per operation, ciphertext only", async (t) => {
  const { page, outsideRequests } = await openApp(t, { initScript: fakeBroker });
  await page.locator('button[aria-label="設定を開く"]').click();
  assert.match(await page.locator("main.content").innerText(), /Ontology SQL は読み取り専用/);
  assert.match(await page.locator("[data-osdk-records]").innerText(), /法令の判定は専門家レビュー前です/);
  await page.locator("#pin-send").click();
  await page.waitForFunction(() => window.__consents?.length >= 2);
  assert.deepEqual(await page.evaluate(() => window.__consents), ["yataverse.store/awai.fs/upload", "yataverse.store/awai.fs/download"]);
  const sent = await page.evaluate(() => (window.__wire ?? []).flat().map((b) => String.fromCharCode(b)).join(""));
  assert.ok(sent.length > 0, "a pack was sent");
  for (const plain of ["架空商事", "yamada", "CorporateDecision", "itonami-kaisha", "fixture-kk"]) assert.ok(!sent.includes(plain), `plaintext ${plain} on the wire`);
  assert.match(await page.locator("main.content").innerText(), /送りました/);
  assert.equal(outsideRequests.length, 0, "the app itself never fetches yataverse.com");
});

test("settings: without the runtime broker nothing can be sent (fail closed)", async (t) => {
  const { page } = await openApp(t);
  await page.locator('button[aria-label="設定を開く"]').click();
  assert.equal(await page.locator("#pin-send").isDisabled(), true);
  assert.match(await page.locator("main.content").innerText(), /送信の窓口（Kotoba client-runtime）がない/);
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

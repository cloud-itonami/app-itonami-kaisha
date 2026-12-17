// 静的ファイルの組み立て。サーバーで動く処理はない（dist/ をそのまま Tauri が埋め込む）。
// 前提: `bb ui`（旧画面 target/app/main.js）と `bb rules` + react/ の build（React 画面 target/react/main.js）が済んでいること。
// index.html は React 画面。旧画面は legacy.html（ロールバック用。parity が確認できるまで残す。AWAI-4507）。
import {mkdir, copyFile, readFile, writeFile, rm} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import {createHash} from 'node:crypto';

const root = fileURLToPath(new URL('../', import.meta.url));
const out = resolve(root, 'dist');
const sha = (b) => createHash('sha256').update(b).digest('hex');

// awai-ui は awai-os の固定 revision から取り込み、digest が変わっていたら止める。
const pins = JSON.parse(await readFile(resolve(root, 'vendor/awai-ui/PINS.json'), 'utf8'));
const vendor = {};
for (const [name, expected] of Object.entries(pins.files)) {
  const bytes = await readFile(resolve(root, 'vendor/awai-ui', name));
  if (sha(bytes) !== expected) throw Error(`vendor/awai-ui/${name}: digest differs from PINS.json`);
  vendor[name] = bytes;
}

// awai-os packages/awai-ui/build/awai/build.cljs と同じ規則で色と寸法の変数を作る。
const tokens = JSON.parse(vendor['figma-android-v2.json']);
const colors = (theme) => Object.entries(tokens.colors).map(([k, v]) => `--awai-${k}:${v[theme].hex};`).join('');
const dim = tokens.dimensions;
const dimCss = `--awai-radius-large:${dim['shape-large']}px;--awai-radius-medium:${dim['shape-medium']}px;--awai-space:${dim['space-compact']}px;--awai-target:${dim['target-min']}px;`;
// Figma の Awai DS · market & status（vendor/awai-ds/status.json）を同じ規則で変数にする。
const ds = JSON.parse(await readFile(resolve(root, 'vendor/awai-ds/status.json'), 'utf8'));
const dsColors = (theme) => Object.entries(ds.colors).map(([k, v]) => `--awai-${k}:${v[theme]};`).join('');
const awaiCss = `.awai-ui{${colors('light')}${dsColors('light')}${dimCss}}\n@media(prefers-color-scheme:dark){.awai-ui:not([data-awai-theme=light]){${colors('dark')}${dsColors('dark')}}}\n.awai-ui[data-awai-theme=dark]{${colors('dark')}${dsColors('dark')}}\n` + vendor['ui.css'].toString('utf8');

await rm(out, {recursive: true, force: true});
await mkdir(out, {recursive: true});
await copyFile(resolve(root, 'target/react/main.js'), resolve(out, 'main.js'));
await copyFile(resolve(root, 'web/index.html'), resolve(out, 'index.html'));
await copyFile(resolve(root, 'target/app/main.js'), resolve(out, 'legacy.js'));
await copyFile(resolve(root, 'web/legacy.html'), resolve(out, 'legacy.html'));
await copyFile(resolve(root, 'web/style.css'), resolve(out, 'style.css'));
const icons = ['calendar', 'meeting', 'approval', 'ledger', 'chat', 'back', 'settings', 'chevron'];
await mkdir(resolve(out, 'icons'), {recursive: true});
for (const i of icons) await copyFile(resolve(root, `web/icons/${i}.svg`), resolve(out, `icons/${i}.svg`));
await writeFile(resolve(out, 'awai-ui.css'), awaiCss);
await writeFile(resolve(out, 'awai-ui-LICENSE.txt'), vendor['LICENSE']);
// awai-ui.css の @font-face が読む Noto Sans JP（OFL）。
await mkdir(resolve(out, 'ui-assets'), {recursive: true});
await writeFile(resolve(out, 'ui-assets/noto-jp.woff2'), vendor['noto-jp.woff2']);
await writeFile(resolve(out, 'ui-assets/font-OFL.txt'), vendor['font-OFL.txt']);

const pkg = JSON.parse(await readFile(resolve(root, 'package.json'), 'utf8'));
const descriptor = {
  schema: 'kotoba.app.client-runtime.v1',
  target: 'browser',
  profile: 'trusted-page-v1',
  entry: 'index.html',
  // React 画面は AES-256-GCM の暗号文だけを保存する（平文は書かない）。旧画面（legacy.html）だけが v2 の平文を使う。
  'local-state': {adapter: 'localstorage', schema: 'itonami.kaisha.sealed-state.v1', version: 3},
  workers: [],
  // Encrypted pins of the on-device OSDK store (osdk/on-device.mts; @itonami/series-app/osdk-host
  // packOperations()). Owner approval 2026-12-06; yataverse.com is operated by AWAI Network LLC (US).
  operations: ['upload', 'download'].map(operation => ({
    capability: 'yataverse.store', service: 'awai.fs', operation,
    consent: 'each-operation', 'data-categories': ['encrypted-ontology-snapshot', 'opaque-pack-id'],
    endpoint: {origin: 'https://yataverse.com', routes: [{method: operation === 'upload' ? 'PUT' : 'GET', 'path-prefix': '/awai-drive/v1/packs/', 'query-params': []}]},
    disclosure: {
      recipient: 'AWAI Network LLC', country: 'US', 'country-name': 'アメリカ合衆国',
      'foreign-info-url': 'https://disclosures.awai.network/network.itonami.kaisha/foreign-info.html#us',
      data: ['暗号化した会社の記録のまとまり（端末の鍵でしか開けません）', 'まとまりの識別子（SHA-256）', '端末の IP アドレス', '送信の時刻', 'ブラウザの種類と版'],
      purpose: '端末内の記録を暗号化したまま yataverse.com に保管し、あとで端末に戻すため',
      'special-care': false, frequency: 'one-time', withdrawal: '設定 › 許可した送信'
    }
  }))
};
await writeFile(resolve(out, 'descriptor.json'), JSON.stringify(descriptor, null, 2) + '\n');

const names = ['index.html', 'legacy.html', 'legacy.js', 'style.css', 'main.js', 'awai-ui.css', 'awai-ui-LICENSE.txt', 'descriptor.json', 'ui-assets/noto-jp.woff2', 'ui-assets/font-OFL.txt', ...icons.map(i => `icons/${i}.svg`)];
const files = {};
for (const n of names) files[n] = sha(await readFile(resolve(out, n)));
const core = {};
for (const n of ['app', 'approval', 'books', 'chat', 'company', 'date', 'deadlines', 'i18n', 'law', 'meeting', 'ringi', 'screen'])
  core[`src/kaisha/${n}.cljc`] = sha(await readFile(resolve(root, `src/kaisha/${n}.cljc`)));
await writeFile(resolve(out, 'release.json'), JSON.stringify({
  schema: 'awai.app.artifact.v1',
  id: 'network.itonami.kaisha',
  version: pkg.version,
  tauri: '3.0.0-alpha.6',
  awaiUi: {source: pins.source, revision: pins.revision},
  awaiDs: {source: ds.source, sha256: sha(await readFile(resolve(root, 'vendor/awai-ds/status.json')))},
  sharedCore: core,
  files
}, null, 2) + '\n');
console.log(`Kaisha static build: ${names.length} files in dist/`);

// The Kotoba client-runtime descriptor of Kaisha, shared by the build (dist/descriptor.json) and the
// React app, which hands it to the canonical broker. Pure data: no Node API, so the WebView can import it.
// Owner approval 2026-12-06: encrypted packs to yataverse.com (AWAI Network LLC, US). AWAI-4507: the
// pack is the sealed `yataverse.ontology.snapshot/v2` CARv2 that holds the company state; the device
// holds the key and runs the read-only Ontology SQL over it (react/src/storage/yataverse-sql-store.ts).
export const REQUESTED_CAPABILITIES = ['yataverse.store'] as const;
export const PACK_ORIGIN = 'https://yataverse.com';
export const PACK_PATH_PREFIX = '/awai-drive/v1/packs/';

export function buildDescriptor() {
  return {
    schema: 'kotoba.app.client-runtime.v1',
    target: 'browser',
    profile: 'trusted-page-v1',
    entry: 'index.html',
    // The company state lives in an encrypted Yataverse Ontology SQL pack. The device keeps only the
    // pack pointer, the revision anchor and a ciphertext copy of the pack (never the state in clear).
    'local-state': {adapter: 'localstorage', schema: 'itonami.kaisha.yataverse-sql.v1', version: 4},
    workers: [] as never[],
    operations: (['upload', 'download'] as const).map(operation => ({
      capability: 'yataverse.store', service: 'awai.fs', operation,
      consent: 'each-operation' as const, 'data-categories': ['encrypted-ontology-snapshot', 'opaque-pack-id'],
      endpoint: {origin: PACK_ORIGIN, routes: [{method: operation === 'upload' ? 'PUT' : 'GET', 'path-prefix': PACK_PATH_PREFIX, 'query-params': [] as never[]}]},
      disclosure: {
        recipient: 'AWAI Network LLC', country: 'US', 'country-name': 'アメリカ合衆国',
        'foreign-info-url': 'https://disclosures.awai.network/network.itonami.kaisha/foreign-info.html#us',
        data: ['暗号化した会社の記録のまとまり（端末の鍵でしか開けません）', 'まとまりの識別子（SHA-256）', '端末の IP アドレス', '送信の時刻', 'ブラウザの種類と版'],
        purpose: '会社の記録を暗号化したまま yataverse.com に保管し、あとで端末に戻すため',
        'special-care': false, frequency: 'each-operation', withdrawal: '設定 › 許可した送信'
      }
    }))
  };
}

/**
 * The descriptor as the pinned canonical runtime (itonami-lib vendor/kotoba-client-runtime.js) accepts it:
 * that runtime allows no `disclosure` key on an operation (a descriptor with one is refused as
 * `invalid-operation`), so the disclosure stays in descriptor.json for the release and the store listing.
 */
export function runtimeDescriptor(d: ReturnType<typeof buildDescriptor> = buildDescriptor()) {
  return {...d, operations: d.operations.map(({disclosure: _disclosure, ...operation}) => operation)};
}

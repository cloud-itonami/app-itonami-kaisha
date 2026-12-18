// Types of the entry points that vendor/yataverse/snapshot-v2.js re-exports (see react/vendor-yataverse.mts).
export class CidLink { constructor(cid: string, tag: string); readonly cid: string; }
export class ExactF64 { static fromNumber(n: number): ExactF64; }
export class SnapshotV2Error extends Error { readonly code: string; }
export function encodeRawBlock(bytes: Uint8Array): { cid: string; bytes: Uint8Array };
export function encodeUtf8(text: string): Uint8Array;
export const PRIVATE_PAGE_ENVELOPE_SCHEMA: string;
export const PRIVATE_PAGE_DIRECTORY_SCHEMA: string;

export interface EntityRecord {
  readonly eid: bigint; readonly entityClass: string; readonly name: string; readonly domain: string; readonly relPath: string;
  readonly byteSize: bigint; readonly lineCount: bigint; readonly symbolCount: bigint; readonly exportCount: bigint;
  readonly commentRatio: ExactF64; readonly isPureForm: boolean; readonly hasExports: boolean; readonly sourceCid: CidLink;
  readonly txEpoch: bigint; readonly entityKey?: string | null; readonly externalId?: string | null; readonly parentKey?: string | null;
}
export interface SealedPrivateSnapshotV2 { readonly manifestCid: string; readonly carv2: { readonly archiveBytes: Uint8Array } }
export function sealPrivateSnapshotV2(o: {
  keyBytes32: Uint8Array; snapshotEpoch: bigint; oacSchemaCid: CidLink; entities: readonly EntityRecord[]; edges: readonly never[];
}): Promise<SealedPrivateSnapshotV2>;
export interface PrivateSnapshotV2SqlHandle { readonly basisCid: string; readonly tables: Record<string, unknown> }
export function openPrivateSnapshotV2SqlTables(source: Uint8Array, keyBytes32: Uint8Array, options?: { columns?: string[]; includeCsrLinkTables?: boolean }): Promise<PrivateSnapshotV2SqlHandle>;
export function executeSql(handle: PrivateSnapshotV2SqlHandle, sql: string, options?: { basisCid?: string; parameters?: Record<string, unknown>; resultRowLimit?: number }): {
  rows: Record<string, unknown>[]; rowCount: number; readOnly: boolean;
};

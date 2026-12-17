const subtle = (): SubtleCrypto => {
  const s = globalThis.crypto?.subtle;
  if (!s) throw new Error("WEBCRYPTO_UNAVAILABLE");
  return s;
};
export const utf8 = (s: string): Uint8Array<ArrayBuffer> => new TextEncoder().encode(s) as Uint8Array<ArrayBuffer>;
export const fromUtf8 = (b: Uint8Array): string => new TextDecoder("utf-8", { fatal: true }).decode(b);
export const randomBytes = (n: number): Uint8Array<ArrayBuffer> => crypto.getRandomValues(new Uint8Array(n));

export function toBase64(bytes: Uint8Array): string {
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s);
}
export function fromBase64(text: string): Uint8Array<ArrayBuffer> {
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(text)) throw new Error("BASE64_INVALID");
  const raw = atob(text);
  const out = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

/** HKDF-SHA-256 of the 32-byte store key into a non-extractable AES-256-GCM key for one purpose. */
export async function deriveAesKey(storeKey: Uint8Array, info: string): Promise<CryptoKey> {
  if (storeKey.length !== 32) throw new Error("KEY_INVALID");
  const base = await subtle().importKey("raw", storeKey as BufferSource, "HKDF", false, ["deriveKey"]);
  return subtle().deriveKey(
    { name: "HKDF", hash: "SHA-256", salt: new Uint8Array(32), info: utf8(info) },
    base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"],
  );
}
export const aesSeal = async (key: CryptoKey, nonce: Uint8Array, aad: Uint8Array, plain: Uint8Array) =>
  new Uint8Array(await subtle().encrypt({ name: "AES-GCM", iv: nonce as BufferSource, additionalData: aad as BufferSource }, key, plain as BufferSource));
export const aesOpen = async (key: CryptoKey, nonce: Uint8Array, aad: Uint8Array, ct: Uint8Array) =>
  new Uint8Array(await subtle().decrypt({ name: "AES-GCM", iv: nonce as BufferSource, additionalData: aad as BufferSource }, key, ct as BufferSource));
export async function sha256Hex(bytes: Uint8Array): Promise<string> {
  return [...new Uint8Array(await subtle().digest("SHA-256", bytes as BufferSource))].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** The same HKDF as deriveAesKey, as 32 raw bytes: the key the Yataverse snapshot/v2 per-page AEAD takes. */
export async function deriveRawKey(storeKey: Uint8Array, info: string): Promise<Uint8Array> {
  if (storeKey.length !== 32) throw new Error("KEY_INVALID");
  const base = await subtle().importKey("raw", storeKey as BufferSource, "HKDF", false, ["deriveBits"]);
  return new Uint8Array(await subtle().deriveBits({ name: "HKDF", hash: "SHA-256", salt: new Uint8Array(32), info: utf8(info) }, base, 256));
}

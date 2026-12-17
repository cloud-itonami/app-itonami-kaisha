// The canonical runtime vendored by itonami-lib (kotoba-lang/kotoba lib/kotoba.wasmWebcomponent/src, pinned by its
// vendor/PINS.json). The app only uses these two factories; see broker.ts for the typed adapter around them.
declare module "kotoba-client-runtime" {
  export function createClientConsentHost(options?: { document?: Document }): unknown;
  export function createClientOperationBroker(options: Record<string, unknown>): unknown;
}

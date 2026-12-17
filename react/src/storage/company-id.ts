import { KaishaStoreError } from "./errors.ts";
declare const brand: unique symbol;
/** A typed companyId: lowercase letters, digits and hyphens, 2-63 characters. */
export type CompanyId = string & { readonly [brand]: "CompanyId" };
const RE = /^[a-z0-9][a-z0-9-]{1,62}$/;
export function assertCompanyId(value: unknown): asserts value is CompanyId {
  if (typeof value !== "string" || !RE.test(value)) throw new KaishaStoreError("KAISHA_STORE_INVALID_COMPANY_ID", "companyId must match [a-z0-9][a-z0-9-]{1,62}");
}
export function companyId(value: string): CompanyId { assertCompanyId(value); return value; }

import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace importTrialBalanceSnapshot {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    assetsMinor: {
      displayName: 'AssetsMinor';
      multiplicity: false;
      nullable: true;
      type: 'integer';
    };
    decisionId: {
      displayName: 'DecisionId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    equityMinor: {
      displayName: 'EquityMinor';
      multiplicity: false;
      nullable: true;
      type: 'integer';
    };
    expensesMinor: {
      displayName: 'ExpensesMinor';
      multiplicity: false;
      nullable: true;
      type: 'integer';
    };
    fiscalPeriod: {
      displayName: 'FiscalPeriod';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    liabilitiesMinor: {
      displayName: 'LiabilitiesMinor';
      multiplicity: false;
      nullable: true;
      type: 'integer';
    };
    recordedAt: {
      displayName: 'RecordedAt';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
    };
    revenueMinor: {
      displayName: 'RevenueMinor';
      multiplicity: false;
      nullable: true;
      type: 'integer';
    };
    snapshotId: {
      displayName: 'SnapshotId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    stage: {
      displayName: 'Stage';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    trialBalanceSha256: {
      displayName: 'TrialBalanceSha256';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
  };

  /**
   * Import a trial balance snapshot linked to a corporate decision; balanced means assets = liabilities + equity + (revenue − expenses) (kaisha.books/summarize).
   */
  export interface Params {
    readonly assetsMinor?: ActionParam.PrimitiveType<'integer'> | null;

    readonly decisionId?: ActionParam.PrimitiveType<'string'> | null;

    readonly equityMinor?: ActionParam.PrimitiveType<'integer'> | null;

    readonly expensesMinor?: ActionParam.PrimitiveType<'integer'> | null;

    readonly fiscalPeriod?: ActionParam.PrimitiveType<'string'> | null;

    readonly liabilitiesMinor?: ActionParam.PrimitiveType<'integer'> | null;

    readonly recordedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly revenueMinor?: ActionParam.PrimitiveType<'integer'> | null;

    readonly snapshotId?: ActionParam.PrimitiveType<'string'> | null;

    readonly stage?: ActionParam.PrimitiveType<'string'> | null;

    readonly trialBalanceSha256?: ActionParam.PrimitiveType<'string'> | null;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Import a trial balance snapshot linked to a corporate decision; balanced means assets = liabilities + equity + (revenue − expenses) (kaisha.books/summarize).
     */
    applyAction<OP extends ApplyActionOptions>(
      args: importTrialBalanceSnapshot.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<importTrialBalanceSnapshot.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Import a trial balance snapshot linked to a corporate decision; balanced means assets = liabilities + equity + (revenue − expenses) (kaisha.books/summarize).
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"integer">} [assetsMinor]
 * @param {ActionParam.PrimitiveType<"string">} [decisionId]
 * @param {ActionParam.PrimitiveType<"integer">} [equityMinor]
 * @param {ActionParam.PrimitiveType<"integer">} [expensesMinor]
 * @param {ActionParam.PrimitiveType<"string">} [fiscalPeriod]
 * @param {ActionParam.PrimitiveType<"integer">} [liabilitiesMinor]
 * @param {ActionParam.PrimitiveType<"timestamp">} [recordedAt]
 * @param {ActionParam.PrimitiveType<"integer">} [revenueMinor]
 * @param {ActionParam.PrimitiveType<"string">} [snapshotId]
 * @param {ActionParam.PrimitiveType<"string">} [stage]
 * @param {ActionParam.PrimitiveType<"string">} [trialBalanceSha256]
 */
export interface importTrialBalanceSnapshot extends ActionDefinition<importTrialBalanceSnapshot.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'importTrialBalanceSnapshot';
    description: 'Import a trial balance snapshot linked to a corporate decision; balanced means assets = liabilities + equity + (revenue − expenses) (kaisha.books/summarize).';
    displayName: 'Import Trial Balance Snapshot';
    modifiedEntities: {
      CompanyLedgerSnapshot: {
        created: true;
        modified: false;
      };
    };
    parameters: importTrialBalanceSnapshot.ParamsDefinition;
    rid: 'ri.action.import-trial-balance-snapshot';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'import-trial-balance-snapshot';

    signatures: importTrialBalanceSnapshot.Signatures;
  };
  apiName: 'importTrialBalanceSnapshot';
  type: 'action';
  unsanitizedApiName: 'import-trial-balance-snapshot';
  osdkMetadata: typeof $osdkMetadata;
}

export const importTrialBalanceSnapshot: importTrialBalanceSnapshot = {
  apiName: 'importTrialBalanceSnapshot',
  type: 'action',
  unsanitizedApiName: 'import-trial-balance-snapshot',
  osdkMetadata: $osdkMetadata,
};

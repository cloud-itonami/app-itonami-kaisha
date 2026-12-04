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
    creditTotalMinor: {
      displayName: 'CreditTotalMinor';
      multiplicity: false;
      nullable: true;
      type: 'integer';
    };
    debitTotalMinor: {
      displayName: 'DebitTotalMinor';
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
    fiscalPeriod: {
      displayName: 'FiscalPeriod';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    recordedAt: {
      displayName: 'RecordedAt';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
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
   * Import a balanced trial balance snapshot linked to a corporate decision.
   */
  export interface Params {
    readonly creditTotalMinor?: ActionParam.PrimitiveType<'integer'> | null;

    readonly debitTotalMinor?: ActionParam.PrimitiveType<'integer'> | null;

    readonly decisionId?: ActionParam.PrimitiveType<'string'> | null;

    readonly fiscalPeriod?: ActionParam.PrimitiveType<'string'> | null;

    readonly recordedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly snapshotId?: ActionParam.PrimitiveType<'string'> | null;

    readonly stage?: ActionParam.PrimitiveType<'string'> | null;

    readonly trialBalanceSha256?: ActionParam.PrimitiveType<'string'> | null;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Import a balanced trial balance snapshot linked to a corporate decision.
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
 * Import a balanced trial balance snapshot linked to a corporate decision.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"integer">} [creditTotalMinor]
 * @param {ActionParam.PrimitiveType<"integer">} [debitTotalMinor]
 * @param {ActionParam.PrimitiveType<"string">} [decisionId]
 * @param {ActionParam.PrimitiveType<"string">} [fiscalPeriod]
 * @param {ActionParam.PrimitiveType<"timestamp">} [recordedAt]
 * @param {ActionParam.PrimitiveType<"string">} [snapshotId]
 * @param {ActionParam.PrimitiveType<"string">} [stage]
 * @param {ActionParam.PrimitiveType<"string">} [trialBalanceSha256]
 */
export interface importTrialBalanceSnapshot extends ActionDefinition<importTrialBalanceSnapshot.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'importTrialBalanceSnapshot';
    description: 'Import a balanced trial balance snapshot linked to a corporate decision.';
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

import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace importKaikeiShouruishouSnapshot {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    canonicalTargetId: {
      displayName: 'CanonicalTargetId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    createdAt: {
      displayName: 'CreatedAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    egressPermitted: {
      displayName: 'EgressPermitted';
      multiplicity: false;
      nullable: false;
      type: 'boolean';
    };
    executionMode: {
      displayName: 'ExecutionMode';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    governanceStatus: {
      displayName: 'GovernanceStatus';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    houjinId: {
      displayName: 'HoujinId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    kansaBasho: {
      displayName: 'KansaBasho';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
    };
    ontologyVerificationState: {
      displayName: 'OntologyVerificationState';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    repositoryAnchorId: {
      displayName: 'RepositoryAnchorId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    sakuseiBasho: {
      displayName: 'SakuseiBasho';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    shouruishouId: {
      displayName: 'ShouruishouId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    shouruishouShurui: {
      displayName: 'ShouruishouShurui';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    shuukaiShouhinBasho: {
      displayName: 'ShuukaiShouhinBasho';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
    };
    torishimariyakuKaiinShouhinBasho: {
      displayName: 'TorishimariyakuKaiinShouhinBasho';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
    };
    updatedAt: {
      displayName: 'UpdatedAt';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
    };
    validationDigest: {
      displayName: 'ValidationDigest';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
  };

  /**
   * Import a trial balance snapshot (残高試算表 CSV) and initiate the financial statement lifecycle (作成 → 監査 → 取締役会承認 → 定時総会承認 → 公告).
   */
  export interface Params {
    readonly canonicalTargetId?: ActionParam.PrimitiveType<'string'> | null;

    readonly createdAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly houjinId: ActionParam.PrimitiveType<'string'>;

    readonly kansaBasho?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly ontologyVerificationState?: ActionParam.PrimitiveType<'string'> | null;

    readonly repositoryAnchorId?: ActionParam.PrimitiveType<'string'> | null;

    readonly sakuseiBasho: ActionParam.PrimitiveType<'timestamp'>;

    readonly shouruishouId: ActionParam.PrimitiveType<'string'>;

    readonly shouruishouShurui: ActionParam.PrimitiveType<'string'>;

    readonly shuukaiShouhinBasho?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly torishimariyakuKaiinShouhinBasho?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Import a trial balance snapshot (残高試算表 CSV) and initiate the financial statement lifecycle (作成 → 監査 → 取締役会承認 → 定時総会承認 → 公告).
     */
    applyAction<OP extends ApplyActionOptions>(
      args: importKaikeiShouruishouSnapshot.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<importKaikeiShouruishouSnapshot.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Import a trial balance snapshot (残高試算表 CSV) and initiate the financial statement lifecycle (作成 → 監査 → 取締役会承認 → 定時総会承認 → 公告).
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"string">} [canonicalTargetId]
 * @param {ActionParam.PrimitiveType<"timestamp">} createdAt
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} governanceStatus
 * @param {ActionParam.PrimitiveType<"string">} houjinId
 * @param {ActionParam.PrimitiveType<"timestamp">} [kansaBasho]
 * @param {ActionParam.PrimitiveType<"string">} [ontologyVerificationState]
 * @param {ActionParam.PrimitiveType<"string">} [repositoryAnchorId]
 * @param {ActionParam.PrimitiveType<"timestamp">} sakuseiBasho
 * @param {ActionParam.PrimitiveType<"string">} shouruishouId
 * @param {ActionParam.PrimitiveType<"string">} shouruishouShurui
 * @param {ActionParam.PrimitiveType<"timestamp">} [shuukaiShouhinBasho]
 * @param {ActionParam.PrimitiveType<"timestamp">} [torishimariyakuKaiinShouhinBasho]
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 */
export interface importKaikeiShouruishouSnapshot extends ActionDefinition<importKaikeiShouruishouSnapshot.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'importKaikeiShouruishouSnapshot';
    description: 'Import a trial balance snapshot (残高試算表 CSV) and initiate the financial statement lifecycle (作成 → 監査 → 取締役会承認 → 定時総会承認 → 公告).';
    displayName: '計算書類取込';
    modifiedEntities: {
      KaikeiShouruishou: {
        created: true;
        modified: false;
      };
    };
    parameters: importKaikeiShouruishouSnapshot.ParamsDefinition;
    rid: 'ri.action.import-kaikei-shouruishou-snapshot';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'import-kaikei-shouruishou-snapshot';

    signatures: importKaikeiShouruishouSnapshot.Signatures;
  };
  apiName: 'importKaikeiShouruishouSnapshot';
  type: 'action';
  unsanitizedApiName: 'import-kaikei-shouruishou-snapshot';
  osdkMetadata: typeof $osdkMetadata;
}

export const importKaikeiShouruishouSnapshot: importKaikeiShouruishouSnapshot = {
  apiName: 'importKaikeiShouruishouSnapshot',
  type: 'action',
  unsanitizedApiName: 'import-kaikei-shouruishou-snapshot',
  osdkMetadata: $osdkMetadata,
};

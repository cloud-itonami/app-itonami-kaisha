import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace registerHoujinHoujinShuuzoku {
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
    shuuzokuBasho: {
      displayName: 'ShuuzokuBasho';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    shuuzokuBashoBasho: {
      displayName: 'ShuuzokuBashoBasho';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
    };
    shuuzokuBashoBashoBasho: {
      displayName: 'ShuuzokuBashoBashoBasho';
      multiplicity: false;
      nullable: true;
      type: 'boolean';
    };
    shuuzokuBashoBashoBashoBasho: {
      displayName: 'ShuuzokuBashoBashoBashoBasho';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    shuuzokuId: {
      displayName: 'ShuuzokuId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    shuuzokuShurui: {
      displayName: 'ShuuzokuShurui';
      multiplicity: false;
      nullable: false;
      type: 'string';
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
   * Register an administrative filing (e.g. head office transfer) and compute the statutory deadline from the e-Gov procedure pack.
   */
  export interface Params {
    readonly canonicalTargetId?: ActionParam.PrimitiveType<'string'> | null;

    readonly createdAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly houjinId: ActionParam.PrimitiveType<'string'>;

    readonly ontologyVerificationState?: ActionParam.PrimitiveType<'string'> | null;

    readonly repositoryAnchorId?: ActionParam.PrimitiveType<'string'> | null;

    readonly shuuzokuBasho: ActionParam.PrimitiveType<'timestamp'>;

    readonly shuuzokuBashoBasho?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly shuuzokuBashoBashoBasho?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly shuuzokuBashoBashoBashoBasho?: ActionParam.PrimitiveType<'string'> | null;

    readonly shuuzokuId: ActionParam.PrimitiveType<'string'>;

    readonly shuuzokuShurui: ActionParam.PrimitiveType<'string'>;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Register an administrative filing (e.g. head office transfer) and compute the statutory deadline from the e-Gov procedure pack.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: registerHoujinHoujinShuuzoku.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<registerHoujinHoujinShuuzoku.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Register an administrative filing (e.g. head office transfer) and compute the statutory deadline from the e-Gov procedure pack.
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
 * @param {ActionParam.PrimitiveType<"string">} [ontologyVerificationState]
 * @param {ActionParam.PrimitiveType<"string">} [repositoryAnchorId]
 * @param {ActionParam.PrimitiveType<"timestamp">} shuuzokuBasho
 * @param {ActionParam.PrimitiveType<"timestamp">} [shuuzokuBashoBasho]
 * @param {ActionParam.PrimitiveType<"boolean">} [shuuzokuBashoBashoBasho]
 * @param {ActionParam.PrimitiveType<"string">} [shuuzokuBashoBashoBashoBasho]
 * @param {ActionParam.PrimitiveType<"string">} shuuzokuId
 * @param {ActionParam.PrimitiveType<"string">} shuuzokuShurui
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 */
export interface registerHoujinHoujinShuuzoku extends ActionDefinition<registerHoujinHoujinShuuzoku.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'registerHoujinHoujinShuuzoku';
    description: 'Register an administrative filing (e.g. head office transfer) and compute the statutory deadline from the e-Gov procedure pack.';
    displayName: '行政手続き登録';
    modifiedEntities: {
      HoujinHoujinShuuzoku: {
        created: true;
        modified: false;
      };
    };
    parameters: registerHoujinHoujinShuuzoku.ParamsDefinition;
    rid: 'ri.action.register-houjin-houjin-shuuzoku';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'register-houjin-houjin-shuuzoku';

    signatures: registerHoujinHoujinShuuzoku.Signatures;
  };
  apiName: 'registerHoujinHoujinShuuzoku';
  type: 'action';
  unsanitizedApiName: 'register-houjin-houjin-shuuzoku';
  osdkMetadata: typeof $osdkMetadata;
}

export const registerHoujinHoujinShuuzoku: registerHoujinHoujinShuuzoku = {
  apiName: 'registerHoujinHoujinShuuzoku',
  type: 'action',
  unsanitizedApiName: 'register-houjin-houjin-shuuzoku',
  osdkMetadata: $osdkMetadata,
};

import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace recordTorishimariyakuKaiinKetsugi {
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
    ketsugiId: {
      displayName: 'KetsugiId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    ketsugiKikakusha: {
      displayName: 'KetsugiKikakusha';
      multiplicity: false;
      nullable: true;
      type: 'boolean';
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
    shuukaiBasho: {
      displayName: 'ShuukaiBasho';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    shuukaiSuu: {
      displayName: 'ShuukaiSuu';
      multiplicity: false;
      nullable: true;
      type: 'integer';
    };
    shuukaiTsushinBasho: {
      displayName: 'ShuukaiTsushinBasho';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    shuukaiTsushinKikan: {
      displayName: 'ShuukaiTsushinKikan';
      multiplicity: false;
      nullable: true;
      type: 'integer';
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
   * Record a board resolution with quorum calculation, notice period verification, and voting result under Companies Act Art. 309/318/341.
   */
  export interface Params {
    readonly canonicalTargetId?: ActionParam.PrimitiveType<'string'> | null;

    readonly createdAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly houjinId: ActionParam.PrimitiveType<'string'>;

    readonly ketsugiId: ActionParam.PrimitiveType<'string'>;

    readonly ketsugiKikakusha?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly ontologyVerificationState?: ActionParam.PrimitiveType<'string'> | null;

    readonly repositoryAnchorId?: ActionParam.PrimitiveType<'string'> | null;

    readonly shuukaiBasho: ActionParam.PrimitiveType<'timestamp'>;

    readonly shuukaiSuu?: ActionParam.PrimitiveType<'integer'> | null;

    readonly shuukaiTsushinBasho: ActionParam.PrimitiveType<'timestamp'>;

    readonly shuukaiTsushinKikan?: ActionParam.PrimitiveType<'integer'> | null;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Record a board resolution with quorum calculation, notice period verification, and voting result under Companies Act Art. 309/318/341.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: recordTorishimariyakuKaiinKetsugi.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<recordTorishimariyakuKaiinKetsugi.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Record a board resolution with quorum calculation, notice period verification, and voting result under Companies Act Art. 309/318/341.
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
 * @param {ActionParam.PrimitiveType<"string">} ketsugiId
 * @param {ActionParam.PrimitiveType<"boolean">} [ketsugiKikakusha]
 * @param {ActionParam.PrimitiveType<"string">} [ontologyVerificationState]
 * @param {ActionParam.PrimitiveType<"string">} [repositoryAnchorId]
 * @param {ActionParam.PrimitiveType<"timestamp">} shuukaiBasho
 * @param {ActionParam.PrimitiveType<"integer">} [shuukaiSuu]
 * @param {ActionParam.PrimitiveType<"timestamp">} shuukaiTsushinBasho
 * @param {ActionParam.PrimitiveType<"integer">} [shuukaiTsushinKikan]
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 */
export interface recordTorishimariyakuKaiinKetsugi extends ActionDefinition<recordTorishimariyakuKaiinKetsugi.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'recordTorishimariyakuKaiinKetsugi';
    description: 'Record a board resolution with quorum calculation, notice period verification, and voting result under Companies Act Art. 309/318/341.';
    displayName: '取締役会決議記録';
    modifiedEntities: {
      TorishimariyakuKaiinKetsugi: {
        created: true;
        modified: false;
      };
    };
    parameters: recordTorishimariyakuKaiinKetsugi.ParamsDefinition;
    rid: 'ri.action.record-torishimariyaku-kaiin-ketsugi';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'record-torishimariyaku-kaiin-ketsugi';

    signatures: recordTorishimariyakuKaiinKetsugi.Signatures;
  };
  apiName: 'recordTorishimariyakuKaiinKetsugi';
  type: 'action';
  unsanitizedApiName: 'record-torishimariyaku-kaiin-ketsugi';
  osdkMetadata: typeof $osdkMetadata;
}

export const recordTorishimariyakuKaiinKetsugi: recordTorishimariyakuKaiinKetsugi = {
  apiName: 'recordTorishimariyakuKaiinKetsugi',
  type: 'action',
  unsanitizedApiName: 'record-torishimariyaku-kaiin-ketsugi',
  osdkMetadata: $osdkMetadata,
};

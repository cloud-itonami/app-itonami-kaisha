import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace updateKaishaHoujinKakusha {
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
    honshoChijima: {
      displayName: 'HonshoChijima';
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
    houjinShurui: {
      displayName: 'HoujinShurui';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    jishuKaiji: {
      displayName: 'JishuKaiji';
      multiplicity: false;
      nullable: true;
      type: 'integer';
    };
    jishuKaijiBashu: {
      displayName: 'JishuKaijiBashu';
      multiplicity: false;
      nullable: true;
      type: 'integer';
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
    shihonKin: {
      displayName: 'ShihonKin';
      multiplicity: false;
      nullable: false;
      type: 'double';
    };
    teikanKakusha: {
      displayName: 'TeikanKakusha';
      multiplicity: false;
      nullable: true;
      type: 'boolean';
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
   * Update company basic information or officer roster, triggering recalculation of statutory deadlines (任期満了, 変更登記期限).
   */
  export interface Params {
    readonly canonicalTargetId?: ActionParam.PrimitiveType<'string'> | null;

    readonly createdAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly honshoChijima: ActionParam.PrimitiveType<'string'>;

    readonly houjinId: ActionParam.PrimitiveType<'string'>;

    readonly houjinShurui: ActionParam.PrimitiveType<'string'>;

    readonly jishuKaiji?: ActionParam.PrimitiveType<'integer'> | null;

    readonly jishuKaijiBashu?: ActionParam.PrimitiveType<'integer'> | null;

    readonly ontologyVerificationState?: ActionParam.PrimitiveType<'string'> | null;

    readonly repositoryAnchorId?: ActionParam.PrimitiveType<'string'> | null;

    readonly shihonKin: ActionParam.PrimitiveType<'double'>;

    readonly teikanKakusha?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Update company basic information or officer roster, triggering recalculation of statutory deadlines (任期満了, 変更登記期限).
     */
    applyAction<OP extends ApplyActionOptions>(
      args: updateKaishaHoujinKakusha.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<updateKaishaHoujinKakusha.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Update company basic information or officer roster, triggering recalculation of statutory deadlines (任期満了, 変更登記期限).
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
 * @param {ActionParam.PrimitiveType<"string">} honshoChijima
 * @param {ActionParam.PrimitiveType<"string">} houjinId
 * @param {ActionParam.PrimitiveType<"string">} houjinShurui
 * @param {ActionParam.PrimitiveType<"integer">} [jishuKaiji]
 * @param {ActionParam.PrimitiveType<"integer">} [jishuKaijiBashu]
 * @param {ActionParam.PrimitiveType<"string">} [ontologyVerificationState]
 * @param {ActionParam.PrimitiveType<"string">} [repositoryAnchorId]
 * @param {ActionParam.PrimitiveType<"double">} shihonKin
 * @param {ActionParam.PrimitiveType<"boolean">} [teikanKakusha]
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 */
export interface updateKaishaHoujinKakusha extends ActionDefinition<updateKaishaHoujinKakusha.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'updateKaishaHoujinKakusha';
    description: 'Update company basic information or officer roster, triggering recalculation of statutory deadlines (任期満了, 変更登記期限).';
    displayName: '法人基本情報更新';
    modifiedEntities: {
      KaishaHoujin: {
        created: true;
        modified: false;
      };
    };
    parameters: updateKaishaHoujinKakusha.ParamsDefinition;
    rid: 'ri.action.update-kaisha-houjin-kakusha';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'update-kaisha-houjin-kakusha';

    signatures: updateKaishaHoujinKakusha.Signatures;
  };
  apiName: 'updateKaishaHoujinKakusha';
  type: 'action';
  unsanitizedApiName: 'update-kaisha-houjin-kakusha';
  osdkMetadata: typeof $osdkMetadata;
}

export const updateKaishaHoujinKakusha: updateKaishaHoujinKakusha = {
  apiName: 'updateKaishaHoujinKakusha',
  type: 'action',
  unsanitizedApiName: 'update-kaisha-houjin-kakusha',
  osdkMetadata: $osdkMetadata,
};

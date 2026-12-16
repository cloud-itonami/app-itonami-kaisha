import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace approveRingiKikaku {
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
    kenmeiShurui: {
      displayName: 'KenmeiShurui';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    kikakushaId: {
      displayName: 'KikakushaId';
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
    ringiId: {
      displayName: 'RingiId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    shouhinKakusha: {
      displayName: 'ShouhinKakusha';
      multiplicity: false;
      nullable: true;
      type: 'boolean';
    };
    shouhinKakushaKakusha: {
      displayName: 'ShouhinKakushaKakusha';
      multiplicity: false;
      nullable: true;
      type: 'boolean';
    };
    torishimariyakuKaiinKekka: {
      displayName: 'TorishimariyakuKaiinKekka';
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
   * Approve a ringi proposal, enforcing the proposer self-approval prohibition (Companies Act Art. 349) and recording the approver identity.
   */
  export interface Params {
    readonly canonicalTargetId?: ActionParam.PrimitiveType<'string'> | null;

    readonly createdAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly houjinId: ActionParam.PrimitiveType<'string'>;

    readonly kenmeiShurui: ActionParam.PrimitiveType<'string'>;

    readonly kikakushaId: ActionParam.PrimitiveType<'string'>;

    readonly ontologyVerificationState?: ActionParam.PrimitiveType<'string'> | null;

    readonly repositoryAnchorId?: ActionParam.PrimitiveType<'string'> | null;

    readonly ringiId: ActionParam.PrimitiveType<'string'>;

    readonly shouhinKakusha?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly shouhinKakushaKakusha?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly torishimariyakuKaiinKekka?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Approve a ringi proposal, enforcing the proposer self-approval prohibition (Companies Act Art. 349) and recording the approver identity.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: approveRingiKikaku.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<approveRingiKikaku.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Approve a ringi proposal, enforcing the proposer self-approval prohibition (Companies Act Art. 349) and recording the approver identity.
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
 * @param {ActionParam.PrimitiveType<"string">} kenmeiShurui
 * @param {ActionParam.PrimitiveType<"string">} kikakushaId
 * @param {ActionParam.PrimitiveType<"string">} [ontologyVerificationState]
 * @param {ActionParam.PrimitiveType<"string">} [repositoryAnchorId]
 * @param {ActionParam.PrimitiveType<"string">} ringiId
 * @param {ActionParam.PrimitiveType<"boolean">} [shouhinKakusha]
 * @param {ActionParam.PrimitiveType<"boolean">} [shouhinKakushaKakusha]
 * @param {ActionParam.PrimitiveType<"boolean">} [torishimariyakuKaiinKekka]
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 */
export interface approveRingiKikaku extends ActionDefinition<approveRingiKikaku.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'approveRingiKikaku';
    description: 'Approve a ringi proposal, enforcing the proposer self-approval prohibition (Companies Act Art. 349) and recording the approver identity.';
    displayName: '稟議承認';
    modifiedEntities: {
      RingiKikaku: {
        created: true;
        modified: false;
      };
    };
    parameters: approveRingiKikaku.ParamsDefinition;
    rid: 'ri.action.approve-ringi-kikaku';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'approve-ringi-kikaku';

    signatures: approveRingiKikaku.Signatures;
  };
  apiName: 'approveRingiKikaku';
  type: 'action';
  unsanitizedApiName: 'approve-ringi-kikaku';
  osdkMetadata: typeof $osdkMetadata;
}

export const approveRingiKikaku: approveRingiKikaku = {
  apiName: 'approveRingiKikaku',
  type: 'action',
  unsanitizedApiName: 'approve-ringi-kikaku',
  osdkMetadata: $osdkMetadata,
};

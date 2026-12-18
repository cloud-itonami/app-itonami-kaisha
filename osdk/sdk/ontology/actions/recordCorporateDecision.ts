import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace recordCorporateDecision {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    companyType: {
      displayName: 'CompanyType';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    decisionId: {
      displayName: 'DecisionId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    proposerId: {
      displayName: 'ProposerId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    representativeAuthorityVerified: {
      displayName: 'RepresentativeAuthorityVerified';
      multiplicity: false;
      nullable: true;
      type: 'boolean';
    };
    resolutionKind: {
      displayName: 'ResolutionKind';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    reviewStatus: {
      displayName: 'ReviewStatus';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    status: {
      displayName: 'Status';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    updatedAt: {
      displayName: 'UpdatedAt';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
    };
  };

  /**
   * Record a corporate decision item for a kaisha.company/supported-forms company (kk or godo) with unreviewed legal pack disclosure.
   */
  export interface Params {
    readonly companyType: ActionParam.PrimitiveType<'string'>;

    readonly decisionId?: ActionParam.PrimitiveType<'string'> | null;

    readonly proposerId?: ActionParam.PrimitiveType<'string'> | null;

    readonly representativeAuthorityVerified?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly resolutionKind?: ActionParam.PrimitiveType<'string'> | null;

    readonly reviewStatus?: ActionParam.PrimitiveType<'string'> | null;

    readonly status?: ActionParam.PrimitiveType<'string'> | null;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Record a corporate decision item for a kaisha.company/supported-forms company (kk or godo) with unreviewed legal pack disclosure.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: recordCorporateDecision.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<recordCorporateDecision.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Record a corporate decision item for a kaisha.company/supported-forms company (kk or godo) with unreviewed legal pack disclosure.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"string">} companyType
 * @param {ActionParam.PrimitiveType<"string">} [decisionId]
 * @param {ActionParam.PrimitiveType<"string">} [proposerId]
 * @param {ActionParam.PrimitiveType<"boolean">} [representativeAuthorityVerified]
 * @param {ActionParam.PrimitiveType<"string">} [resolutionKind]
 * @param {ActionParam.PrimitiveType<"string">} [reviewStatus]
 * @param {ActionParam.PrimitiveType<"string">} [status]
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 */
export interface recordCorporateDecision extends ActionDefinition<recordCorporateDecision.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'recordCorporateDecision';
    description: 'Record a corporate decision item for a kaisha.company/supported-forms company (kk or godo) with unreviewed legal pack disclosure.';
    displayName: 'Record Corporate Decision';
    modifiedEntities: {
      CorporateDecision: {
        created: true;
        modified: false;
      };
    };
    parameters: recordCorporateDecision.ParamsDefinition;
    rid: 'ri.action.record-corporate-decision';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'record-corporate-decision';

    signatures: recordCorporateDecision.Signatures;
  };
  apiName: 'recordCorporateDecision';
  type: 'action';
  unsanitizedApiName: 'record-corporate-decision';
  osdkMetadata: typeof $osdkMetadata;
}

export const recordCorporateDecision: recordCorporateDecision = {
  apiName: 'recordCorporateDecision',
  type: 'action',
  unsanitizedApiName: 'record-corporate-decision',
  osdkMetadata: $osdkMetadata,
};

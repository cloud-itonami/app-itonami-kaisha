import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace approveKaishaRingi {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    actorKind: {
      displayName: 'ActorKind';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    approvalDecision: {
      displayName: 'ApprovalDecision';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    approvalId: {
      displayName: 'ApprovalId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    approverId: {
      displayName: 'ApproverId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    confirmationCardId: {
      displayName: 'ConfirmationCardId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    decidedAt: {
      displayName: 'DecidedAt';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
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
  };

  /**
   * Record a human Ringi decision (kaisha.ringi/decide: approve or reject; the drafter cannot decide their own ringi).
   */
  export interface Params {
    readonly actorKind?: ActionParam.PrimitiveType<'string'> | null;

    readonly approvalDecision: ActionParam.PrimitiveType<'string'>;

    readonly approvalId?: ActionParam.PrimitiveType<'string'> | null;

    readonly approverId?: ActionParam.PrimitiveType<'string'> | null;

    readonly confirmationCardId?: ActionParam.PrimitiveType<'string'> | null;

    readonly decidedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly decisionId?: ActionParam.PrimitiveType<'string'> | null;

    readonly proposerId?: ActionParam.PrimitiveType<'string'> | null;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Record a human Ringi decision (kaisha.ringi/decide: approve or reject; the drafter cannot decide their own ringi).
     */
    applyAction<OP extends ApplyActionOptions>(
      args: approveKaishaRingi.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<approveKaishaRingi.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Record a human Ringi decision (kaisha.ringi/decide: approve or reject; the drafter cannot decide their own ringi).
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"string">} [actorKind]
 * @param {ActionParam.PrimitiveType<"string">} approvalDecision
 * @param {ActionParam.PrimitiveType<"string">} [approvalId]
 * @param {ActionParam.PrimitiveType<"string">} [approverId]
 * @param {ActionParam.PrimitiveType<"string">} [confirmationCardId]
 * @param {ActionParam.PrimitiveType<"timestamp">} [decidedAt]
 * @param {ActionParam.PrimitiveType<"string">} [decisionId]
 * @param {ActionParam.PrimitiveType<"string">} [proposerId]
 */
export interface approveKaishaRingi extends ActionDefinition<approveKaishaRingi.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'approveKaishaRingi';
    description: 'Record a human Ringi decision (kaisha.ringi/decide: approve or reject; the drafter cannot decide their own ringi).';
    displayName: 'Approve Kaisha Ringi';
    modifiedEntities: {
      RingiApproval: {
        created: true;
        modified: false;
      };
    };
    parameters: approveKaishaRingi.ParamsDefinition;
    rid: 'ri.action.approve-kaisha-ringi';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'approve-kaisha-ringi';

    signatures: approveKaishaRingi.Signatures;
  };
  apiName: 'approveKaishaRingi';
  type: 'action';
  unsanitizedApiName: 'approve-kaisha-ringi';
  osdkMetadata: typeof $osdkMetadata;
}

export const approveKaishaRingi: approveKaishaRingi = {
  apiName: 'approveKaishaRingi',
  type: 'action',
  unsanitizedApiName: 'approve-kaisha-ringi',
  osdkMetadata: $osdkMetadata,
};

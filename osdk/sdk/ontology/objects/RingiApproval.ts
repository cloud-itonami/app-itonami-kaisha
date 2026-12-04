import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { CorporateDecision } from './CorporateDecision.js';
import type {
  PropertyKeys as $PropertyKeys,
  ObjectTypeDefinition as $ObjectTypeDefinition,
  ObjectMetadata as $ObjectMetadata,
} from '@osdk/client';
import type {
  ObjectSet as $ObjectSet,
  Osdk as $Osdk,
  OsdkObject as $OsdkObject,
  PropertyValueWireToClient as $PropType,
  SingleLinkAccessor as $SingleLinkAccessor,
} from '@osdk/client';

export namespace RingiApproval {
  export type PropertyKeys =
    | 'actorKind'
    | 'approvalDecision'
    | 'approvalId'
    | 'approverId'
    | 'confirmationCardId'
    | 'decidedAt'
    | 'decisionId'
    | 'proposerId';

  export interface Links {
    readonly decision: $SingleLinkAccessor<CorporateDecision>;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'ActorKind'
     */
    readonly actorKind: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ApprovalDecision'
     */
    readonly approvalDecision: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ApprovalId'
     */
    readonly approvalId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'ApproverId'
     */
    readonly approverId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ConfirmationCardId'
     */
    readonly confirmationCardId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'DecidedAt'
     */
    readonly decidedAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'DecisionId'
     */
    readonly decisionId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ProposerId'
     */
    readonly proposerId: $PropType['string'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<RingiApproval, RingiApproval.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof RingiApproval.Props = keyof RingiApproval.Props,
  > = $Osdk.Instance<RingiApproval, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof RingiApproval.Props = keyof RingiApproval.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface RingiApproval extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'RingiApproval';
  primaryKeyApiName: 'approvalId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: RingiApproval.ObjectSet;
    props: RingiApproval.Props;
    linksType: RingiApproval.Links;
    strictProps: RingiApproval.StrictProps;
    requiredProps: 'approvalId';
    apiName: 'RingiApproval';
    description: 'Human-only Ringi approval record enforcing proposer self-approval prohibition.';
    displayName: 'Ringi Approval';
    icon: {
      type: 'blueprint';
      color: '#2D72D2';
      name: 'cube';
    };
    implements: [];
    interfaceMap: {};
    inverseInterfaceMap: {};
    links: {
      decision: $ObjectMetadata.Link<CorporateDecision, false>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'approvalId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'ActorKind'
       */
      actorKind: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ApprovalDecision'
       */
      approvalDecision: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ApprovalId'
       */
      approvalId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ApproverId'
       */
      approverId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ConfirmationCardId'
       */
      confirmationCardId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'DecidedAt'
       */
      decidedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'DecisionId'
       */
      decisionId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ProposerId'
       */
      proposerId: $PropertyDef<'string', 'nullable', 'single'>;
    };
    rid: 'ri.RingiApproval';
    status: 'ACTIVE';
    titleProperty: 'approvalDecision';
    type: 'object';
    visibility: undefined;
  };
}

export const RingiApproval = {
  type: 'object',
  apiName: 'RingiApproval',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'approvalId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.RingiApproval',
  },
} satisfies RingiApproval & { internalDoNotUseMetadata: { rid: string } } as RingiApproval;

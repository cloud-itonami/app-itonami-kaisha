import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { RingiApproval } from './RingiApproval.js';
import type { CompanyLedgerSnapshot } from './CompanyLedgerSnapshot.js';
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

export namespace CorporateDecision {
  export type PropertyKeys =
    | 'companyType'
    | 'decisionId'
    | 'proposerId'
    | 'representativeAuthorityVerified'
    | 'resolutionKind'
    | 'reviewStatus'
    | 'status'
    | 'updatedAt';

  export interface Links {
    readonly ledgerSnapshots: CompanyLedgerSnapshot.ObjectSet;
    readonly ringiApprovals: RingiApproval.ObjectSet;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'CompanyType'
     */
    readonly companyType: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'DecisionId'
     */
    readonly decisionId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'ProposerId'
     */
    readonly proposerId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'RepresentativeAuthorityVerified'
     */
    readonly representativeAuthorityVerified: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ResolutionKind'
     */
    readonly resolutionKind: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ReviewStatus'
     */
    readonly reviewStatus: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Status'
     */
    readonly status: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'UpdatedAt'
     */
    readonly updatedAt: $PropType['timestamp'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<CorporateDecision, CorporateDecision.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof CorporateDecision.Props = keyof CorporateDecision.Props,
  > = $Osdk.Instance<CorporateDecision, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof CorporateDecision.Props = keyof CorporateDecision.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface CorporateDecision extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'CorporateDecision';
  primaryKeyApiName: 'decisionId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: CorporateDecision.ObjectSet;
    props: CorporateDecision.Props;
    linksType: CorporateDecision.Links;
    strictProps: CorporateDecision.StrictProps;
    requiredProps: 'decisionId';
    apiName: 'CorporateDecision';
    description: 'Japanese corporate resolution/filing candidate tracked under local Kaisha rules (unreviewed legal status).';
    displayName: 'Corporate Decision';
    icon: {
      type: 'blueprint';
      color: '#2D72D2';
      name: 'cube';
    };
    implements: [];
    interfaceMap: {};
    inverseInterfaceMap: {};
    links: {
      ledgerSnapshots: $ObjectMetadata.Link<CompanyLedgerSnapshot, true>;
      ringiApprovals: $ObjectMetadata.Link<RingiApproval, true>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'decisionId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'CompanyType'
       */
      companyType: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'DecisionId'
       */
      decisionId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ProposerId'
       */
      proposerId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RepresentativeAuthorityVerified'
       */
      representativeAuthorityVerified: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ResolutionKind'
       */
      resolutionKind: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ReviewStatus'
       */
      reviewStatus: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Status'
       */
      status: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'UpdatedAt'
       */
      updatedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
    };
    rid: 'ri.CorporateDecision';
    status: 'ACTIVE';
    titleProperty: 'resolutionKind';
    type: 'object';
    visibility: undefined;
  };
}

export const CorporateDecision = {
  type: 'object',
  apiName: 'CorporateDecision',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'decisionId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.CorporateDecision',
  },
} satisfies CorporateDecision & { internalDoNotUseMetadata: { rid: string } } as CorporateDecision;

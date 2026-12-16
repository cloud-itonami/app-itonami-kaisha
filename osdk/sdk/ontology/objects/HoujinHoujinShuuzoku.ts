import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { KaishaHoujin } from './KaishaHoujin.js';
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

export namespace HoujinHoujinShuuzoku {
  export type PropertyKeys =
    | 'canonicalTargetId'
    | 'createdAt'
    | 'egressPermitted'
    | 'executionMode'
    | 'governanceStatus'
    | 'houjinId'
    | 'ontologyVerificationState'
    | 'repositoryAnchorId'
    | 'shuuzokuBasho'
    | 'shuuzokuBashoBasho'
    | 'shuuzokuBashoBashoBasho'
    | 'shuuzokuBashoBashoBashoBasho'
    | 'shuuzokuId'
    | 'shuuzokuShurui'
    | 'updatedAt'
    | 'validationDigest';

  export interface Links {
    readonly houjin: $SingleLinkAccessor<KaishaHoujin>;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'CanonicalTargetId'
     */
    readonly canonicalTargetId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'CreatedAt'
     */
    readonly createdAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'EgressPermitted'
     */
    readonly egressPermitted: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ExecutionMode'
     */
    readonly executionMode: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'GovernanceStatus'
     */
    readonly governanceStatus: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'HoujinId'
     */
    readonly houjinId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'OntologyVerificationState'
     */
    readonly ontologyVerificationState: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'RepositoryAnchorId'
     */
    readonly repositoryAnchorId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ShuuzokuBasho'
     */
    readonly shuuzokuBasho: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ShuuzokuBashoBasho'
     */
    readonly shuuzokuBashoBasho: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ShuuzokuBashoBashoBasho'
     */
    readonly shuuzokuBashoBashoBasho: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ShuuzokuBashoBashoBashoBasho'
     */
    readonly shuuzokuBashoBashoBashoBasho: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ShuuzokuId'
     */
    readonly shuuzokuId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'ShuuzokuShurui'
     */
    readonly shuuzokuShurui: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'UpdatedAt'
     */
    readonly updatedAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ValidationDigest'
     */
    readonly validationDigest: $PropType['string'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<HoujinHoujinShuuzoku, HoujinHoujinShuuzoku.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof HoujinHoujinShuuzoku.Props = keyof HoujinHoujinShuuzoku.Props,
  > = $Osdk.Instance<HoujinHoujinShuuzoku, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof HoujinHoujinShuuzoku.Props = keyof HoujinHoujinShuuzoku.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface HoujinHoujinShuuzoku extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'HoujinHoujinShuuzoku';
  primaryKeyApiName: 'shuuzokuId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: HoujinHoujinShuuzoku.ObjectSet;
    props: HoujinHoujinShuuzoku.Props;
    linksType: HoujinHoujinShuuzoku.Links;
    strictProps: HoujinHoujinShuuzoku.StrictProps;
    requiredProps: 'shuuzokuId';
    apiName: 'HoujinHoujinShuuzoku';
    description: 'Administrative filing record (e.g. head office transfer registration) linked to e-Gov procedure packs, tracking deadlines under Companies Act Art. 915 and filing status.';
    displayName: '行政手続き記録';
    icon: {
      type: 'blueprint';
      color: '#2D72D2';
      name: 'cube';
    };
    implements: [];
    interfaceMap: {
      'gov.DomainGovernedArtifact': {};
    };
    inverseInterfaceMap: {
      'gov.DomainGovernedArtifact': {};
    };
    links: {
      houjin: $ObjectMetadata.Link<KaishaHoujin, false>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'shuuzokuId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'CanonicalTargetId'
       */
      canonicalTargetId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'CreatedAt'
       */
      createdAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'EgressPermitted'
       */
      egressPermitted: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ExecutionMode'
       */
      executionMode: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'GovernanceStatus'
       */
      governanceStatus: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'HoujinId'
       */
      houjinId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'OntologyVerificationState'
       */
      ontologyVerificationState: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RepositoryAnchorId'
       */
      repositoryAnchorId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ShuuzokuBasho'
       */
      shuuzokuBasho: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ShuuzokuBashoBasho'
       */
      shuuzokuBashoBasho: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ShuuzokuBashoBashoBasho'
       */
      shuuzokuBashoBashoBasho: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ShuuzokuBashoBashoBashoBasho'
       */
      shuuzokuBashoBashoBashoBasho: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ShuuzokuId'
       */
      shuuzokuId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ShuuzokuShurui'
       */
      shuuzokuShurui: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'UpdatedAt'
       */
      updatedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ValidationDigest'
       */
      validationDigest: $PropertyDef<'string', 'nullable', 'single'>;
    };
    rid: 'ri.HoujinHoujinShuuzoku';
    status: 'ACTIVE';
    titleProperty: 'shuuzokuId';
    type: 'object';
    visibility: undefined;
  };
}

export const HoujinHoujinShuuzoku = {
  type: 'object',
  apiName: 'HoujinHoujinShuuzoku',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'shuuzokuId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.HoujinHoujinShuuzoku',
  },
} satisfies HoujinHoujinShuuzoku & { internalDoNotUseMetadata: { rid: string } } as HoujinHoujinShuuzoku;

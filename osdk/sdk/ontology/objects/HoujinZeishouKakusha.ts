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

export namespace HoujinZeishouKakusha {
  export type PropertyKeys =
    | 'canonicalTargetId'
    | 'createdAt'
    | 'egressPermitted'
    | 'executionMode'
    | 'governanceStatus'
    | 'houjinId'
    | 'jishuKaijiBasho'
    | 'ontologyVerificationState'
    | 'repositoryAnchorId'
    | 'shinkokuBasho'
    | 'shinkokuBashoBasho'
    | 'shinkokuBashoBashoBasho'
    | 'shinkokuKikanBasho'
    | 'updatedAt'
    | 'validationDigest'
    | 'zeishouId';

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
     *   display name: 'JishuKaijiBasho'
     */
    readonly jishuKaijiBasho: $PropType['timestamp'] | undefined;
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
     *   display name: 'ShinkokuBasho'
     */
    readonly shinkokuBasho: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ShinkokuBashoBasho'
     */
    readonly shinkokuBashoBasho: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ShinkokuBashoBashoBasho'
     */
    readonly shinkokuBashoBashoBasho: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ShinkokuKikanBasho'
     */
    readonly shinkokuKikanBasho: $PropType['timestamp'] | undefined;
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
    /**
     *   property status: active
     *
     *   display name: 'ZeishouId'
     */
    readonly zeishouId: $PropType['string'];
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<HoujinZeishouKakusha, HoujinZeishouKakusha.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof HoujinZeishouKakusha.Props = keyof HoujinZeishouKakusha.Props,
  > = $Osdk.Instance<HoujinZeishouKakusha, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof HoujinZeishouKakusha.Props = keyof HoujinZeishouKakusha.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface HoujinZeishouKakusha extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'HoujinZeishouKakusha';
  primaryKeyApiName: 'zeishouId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: HoujinZeishouKakusha.ObjectSet;
    props: HoujinZeishouKakusha.Props;
    linksType: HoujinZeishouKakusha.Links;
    strictProps: HoujinZeishouKakusha.StrictProps;
    requiredProps: 'zeishouId';
    apiName: 'HoujinZeishouKakusha';
    description: 'Corporate income tax filing record tracking the statutory deadline under National Tax Act Art. 74 and filing status.';
    displayName: '法人税申告';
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
    primaryKeyApiName: 'zeishouId';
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
       *   display name: 'JishuKaijiBasho'
       */
      jishuKaijiBasho: $PropertyDef<'timestamp', 'nullable', 'single'>;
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
       *   display name: 'ShinkokuBasho'
       */
      shinkokuBasho: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ShinkokuBashoBasho'
       */
      shinkokuBashoBasho: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ShinkokuBashoBashoBasho'
       */
      shinkokuBashoBashoBasho: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ShinkokuKikanBasho'
       */
      shinkokuKikanBasho: $PropertyDef<'timestamp', 'nullable', 'single'>;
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
      /**
       *   property status: active
       *
       *   display name: 'ZeishouId'
       */
      zeishouId: $PropertyDef<'string', 'non-nullable', 'single'>;
    };
    rid: 'ri.HoujinZeishouKakusha';
    status: 'ACTIVE';
    titleProperty: 'zeishouId';
    type: 'object';
    visibility: undefined;
  };
}

export const HoujinZeishouKakusha = {
  type: 'object',
  apiName: 'HoujinZeishouKakusha',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'zeishouId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.HoujinZeishouKakusha',
  },
} satisfies HoujinZeishouKakusha & { internalDoNotUseMetadata: { rid: string } } as HoujinZeishouKakusha;

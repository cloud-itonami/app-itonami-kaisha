import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { RingiKikaku } from './RingiKikaku.js';
import type { TorishimariyakuKaiinKetsugi } from './TorishimariyakuKaiinKetsugi.js';
import type { HoujinZeishouKakusha } from './HoujinZeishouKakusha.js';
import type { KaikeiShouruishou } from './KaikeiShouruishou.js';
import type { HoujinHoujinShuuzoku } from './HoujinHoujinShuuzoku.js';
import type { RepositoryAnchor } from './RepositoryAnchor.js';
import type { SekaiShushuDomain } from './SekaiShushuDomain.js';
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

export namespace KaishaHoujin {
  export type PropertyKeys =
    | 'canonicalTargetId'
    | 'createdAt'
    | 'egressPermitted'
    | 'executionMode'
    | 'governanceStatus'
    | 'honshoChijima'
    | 'houjinId'
    | 'houjinShurui'
    | 'jishuKaiji'
    | 'jishuKaijiBashu'
    | 'ontologyVerificationState'
    | 'repositoryAnchorId'
    | 'shihonKin'
    | 'teikanKakusha'
    | 'updatedAt'
    | 'validationDigest';

  export interface Links {
    readonly canonicalDomain: $SingleLinkAccessor<SekaiShushuDomain>;
    readonly ketsugiList: TorishimariyakuKaiinKetsugi.ObjectSet;
    readonly repositoryAnchor: $SingleLinkAccessor<RepositoryAnchor>;
    readonly ringiKikakuList: RingiKikaku.ObjectSet;
    readonly shouruishouList: KaikeiShouruishou.ObjectSet;
    readonly shuuzokuList: HoujinHoujinShuuzoku.ObjectSet;
    readonly zeishouList: HoujinZeishouKakusha.ObjectSet;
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
     *   display name: 'HonshoChijima'
     */
    readonly honshoChijima: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'HoujinId'
     */
    readonly houjinId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'HoujinShurui'
     */
    readonly houjinShurui: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'JishuKaiji'
     */
    readonly jishuKaiji: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'JishuKaijiBashu'
     */
    readonly jishuKaijiBashu: $PropType['integer'] | undefined;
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
     *   display name: 'ShihonKin'
     */
    readonly shihonKin: $PropType['double'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'TeikanKakusha'
     */
    readonly teikanKakusha: $PropType['boolean'] | undefined;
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

  export interface ObjectSet extends $ObjectSet<KaishaHoujin, KaishaHoujin.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof KaishaHoujin.Props = keyof KaishaHoujin.Props,
  > = $Osdk.Instance<KaishaHoujin, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof KaishaHoujin.Props = keyof KaishaHoujin.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface KaishaHoujin extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'KaishaHoujin';
  primaryKeyApiName: 'houjinId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: KaishaHoujin.ObjectSet;
    props: KaishaHoujin.Props;
    linksType: KaishaHoujin.Links;
    strictProps: KaishaHoujin.StrictProps;
    requiredProps: 'houjinId';
    apiName: 'KaishaHoujin';
    description: 'Core corporate entity record holding company type, articles-of-incorporation constraints, and registered officer roster used as the root of all governance objects.';
    displayName: '法人基本情報';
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
      canonicalDomain: $ObjectMetadata.Link<SekaiShushuDomain, false>;
      ketsugiList: $ObjectMetadata.Link<TorishimariyakuKaiinKetsugi, true>;
      repositoryAnchor: $ObjectMetadata.Link<RepositoryAnchor, false>;
      ringiKikakuList: $ObjectMetadata.Link<RingiKikaku, true>;
      shouruishouList: $ObjectMetadata.Link<KaikeiShouruishou, true>;
      shuuzokuList: $ObjectMetadata.Link<HoujinHoujinShuuzoku, true>;
      zeishouList: $ObjectMetadata.Link<HoujinZeishouKakusha, true>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'houjinId';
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
       *   display name: 'HonshoChijima'
       */
      honshoChijima: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'HoujinId'
       */
      houjinId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'HoujinShurui'
       */
      houjinShurui: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'JishuKaiji'
       */
      jishuKaiji: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'JishuKaijiBashu'
       */
      jishuKaijiBashu: $PropertyDef<'integer', 'nullable', 'single'>;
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
       *   display name: 'ShihonKin'
       */
      shihonKin: $PropertyDef<'double', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'TeikanKakusha'
       */
      teikanKakusha: $PropertyDef<'boolean', 'nullable', 'single'>;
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
    rid: 'ri.KaishaHoujin';
    status: 'ACTIVE';
    titleProperty: 'houjinId';
    type: 'object';
    visibility: undefined;
  };
}

export const KaishaHoujin = {
  type: 'object',
  apiName: 'KaishaHoujin',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'houjinId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.KaishaHoujin',
  },
} satisfies KaishaHoujin & { internalDoNotUseMetadata: { rid: string } } as KaishaHoujin;

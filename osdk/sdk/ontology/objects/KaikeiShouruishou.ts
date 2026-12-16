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

export namespace KaikeiShouruishou {
  export type PropertyKeys =
    | 'canonicalTargetId'
    | 'createdAt'
    | 'egressPermitted'
    | 'executionMode'
    | 'governanceStatus'
    | 'houjinId'
    | 'kansaBasho'
    | 'ontologyVerificationState'
    | 'repositoryAnchorId'
    | 'sakuseiBasho'
    | 'shouruishouId'
    | 'shouruishouShurui'
    | 'shuukaiShouhinBasho'
    | 'torishimariyakuKaiinShouhinBasho'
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
     *   display name: 'KansaBasho'
     */
    readonly kansaBasho: $PropType['timestamp'] | undefined;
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
     *   display name: 'SakuseiBasho'
     */
    readonly sakuseiBasho: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ShouruishouId'
     */
    readonly shouruishouId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'ShouruishouShurui'
     */
    readonly shouruishouShurui: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ShuukaiShouhinBasho'
     */
    readonly shuukaiShouhinBasho: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'TorishimariyakuKaiinShouhinBasho'
     */
    readonly torishimariyakuKaiinShouhinBasho: $PropType['timestamp'] | undefined;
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

  export interface ObjectSet extends $ObjectSet<KaikeiShouruishou, KaikeiShouruishou.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof KaikeiShouruishou.Props = keyof KaikeiShouruishou.Props,
  > = $Osdk.Instance<KaikeiShouruishou, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof KaikeiShouruishou.Props = keyof KaikeiShouruishou.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface KaikeiShouruishou extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'KaikeiShouruishou';
  primaryKeyApiName: 'shouruishouId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: KaikeiShouruishou.ObjectSet;
    props: KaikeiShouruishou.Props;
    linksType: KaikeiShouruishou.Links;
    strictProps: KaikeiShouruishou.StrictProps;
    requiredProps: 'shouruishouId';
    apiName: 'KaikeiShouruishou';
    description: 'Financial statements (balance sheet, P&L, etc.) lifecycle record tracking creation, audit, board approval, and shareholder meeting approval under Companies Act Art. 435/436/438/440';
    displayName: '計算書類';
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
    primaryKeyApiName: 'shouruishouId';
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
       *   display name: 'KansaBasho'
       */
      kansaBasho: $PropertyDef<'timestamp', 'nullable', 'single'>;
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
       *   display name: 'SakuseiBasho'
       */
      sakuseiBasho: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ShouruishouId'
       */
      shouruishouId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ShouruishouShurui'
       */
      shouruishouShurui: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ShuukaiShouhinBasho'
       */
      shuukaiShouhinBasho: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'TorishimariyakuKaiinShouhinBasho'
       */
      torishimariyakuKaiinShouhinBasho: $PropertyDef<'timestamp', 'nullable', 'single'>;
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
    rid: 'ri.KaikeiShouruishou';
    status: 'ACTIVE';
    titleProperty: 'shouruishouId';
    type: 'object';
    visibility: undefined;
  };
}

export const KaikeiShouruishou = {
  type: 'object',
  apiName: 'KaikeiShouruishou',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'shouruishouId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.KaikeiShouruishou',
  },
} satisfies KaikeiShouruishou & { internalDoNotUseMetadata: { rid: string } } as KaikeiShouruishou;

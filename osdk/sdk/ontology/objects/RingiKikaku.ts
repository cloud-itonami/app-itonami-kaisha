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

export namespace RingiKikaku {
  export type PropertyKeys =
    | 'canonicalTargetId'
    | 'createdAt'
    | 'egressPermitted'
    | 'executionMode'
    | 'governanceStatus'
    | 'houjinId'
    | 'kenmeiShurui'
    | 'kikakushaId'
    | 'ontologyVerificationState'
    | 'repositoryAnchorId'
    | 'ringiId'
    | 'shouhinKakusha'
    | 'shouhinKakushaKakusha'
    | 'torishimariyakuKaiinKekka'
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
     *   display name: 'KenmeiShurui'
     */
    readonly kenmeiShurui: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'KikakushaId'
     */
    readonly kikakushaId: $PropType['string'] | undefined;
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
     *   display name: 'RingiId'
     */
    readonly ringiId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'ShouhinKakusha'
     */
    readonly shouhinKakusha: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ShouhinKakushaKakusha'
     */
    readonly shouhinKakushaKakusha: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'TorishimariyakuKaiinKekka'
     */
    readonly torishimariyakuKaiinKekka: $PropType['boolean'] | undefined;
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

  export interface ObjectSet extends $ObjectSet<RingiKikaku, RingiKikaku.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof RingiKikaku.Props = keyof RingiKikaku.Props,
  > = $Osdk.Instance<RingiKikaku, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof RingiKikaku.Props = keyof RingiKikaku.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface RingiKikaku extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'RingiKikaku';
  primaryKeyApiName: 'ringiId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: RingiKikaku.ObjectSet;
    props: RingiKikaku.Props;
    linksType: RingiKikaku.Links;
    strictProps: RingiKikaku.StrictProps;
    requiredProps: 'ringiId';
    apiName: 'RingiKikaku';
    description: 'Internal ringi (稟議) proposal record tracking the proposer, subject matter, and whether board resolution is required under Companies Act Art. 349/362.';
    displayName: '稟議起案';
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
    primaryKeyApiName: 'ringiId';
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
       *   display name: 'KenmeiShurui'
       */
      kenmeiShurui: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'KikakushaId'
       */
      kikakushaId: $PropertyDef<'string', 'nullable', 'single'>;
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
       *   display name: 'RingiId'
       */
      ringiId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ShouhinKakusha'
       */
      shouhinKakusha: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ShouhinKakushaKakusha'
       */
      shouhinKakushaKakusha: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'TorishimariyakuKaiinKekka'
       */
      torishimariyakuKaiinKekka: $PropertyDef<'boolean', 'nullable', 'single'>;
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
    rid: 'ri.RingiKikaku';
    status: 'ACTIVE';
    titleProperty: 'ringiId';
    type: 'object';
    visibility: undefined;
  };
}

export const RingiKikaku = {
  type: 'object',
  apiName: 'RingiKikaku',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'ringiId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.RingiKikaku',
  },
} satisfies RingiKikaku & { internalDoNotUseMetadata: { rid: string } } as RingiKikaku;

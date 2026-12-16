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

export namespace TorishimariyakuKaiinKetsugi {
  export type PropertyKeys =
    | 'canonicalTargetId'
    | 'createdAt'
    | 'egressPermitted'
    | 'executionMode'
    | 'governanceStatus'
    | 'houjinId'
    | 'ketsugiId'
    | 'ketsugiKikakusha'
    | 'ontologyVerificationState'
    | 'repositoryAnchorId'
    | 'shuukaiBasho'
    | 'shuukaiSuu'
    | 'shuukaiTsushinBasho'
    | 'shuukaiTsushinKikan'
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
     *   display name: 'KetsugiId'
     */
    readonly ketsugiId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'KetsugiKikakusha'
     */
    readonly ketsugiKikakusha: $PropType['boolean'] | undefined;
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
     *   display name: 'ShuukaiBasho'
     */
    readonly shuukaiBasho: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ShuukaiSuu'
     */
    readonly shuukaiSuu: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ShuukaiTsushinBasho'
     */
    readonly shuukaiTsushinBasho: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ShuukaiTsushinKikan'
     */
    readonly shuukaiTsushinKikan: $PropType['integer'] | undefined;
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

  export interface ObjectSet extends $ObjectSet<TorishimariyakuKaiinKetsugi, TorishimariyakuKaiinKetsugi.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof TorishimariyakuKaiinKetsugi.Props = keyof TorishimariyakuKaiinKetsugi.Props,
  > = $Osdk.Instance<TorishimariyakuKaiinKetsugi, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof TorishimariyakuKaiinKetsugi.Props = keyof TorishimariyakuKaiinKetsugi.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface TorishimariyakuKaiinKetsugi extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'TorishimariyakuKaiinKetsugi';
  primaryKeyApiName: 'ketsugiId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: TorishimariyakuKaiinKetsugi.ObjectSet;
    props: TorishimariyakuKaiinKetsugi.Props;
    linksType: TorishimariyakuKaiinKetsugi.Links;
    strictProps: TorishimariyakuKaiinKetsugi.StrictProps;
    requiredProps: 'ketsugiId';
    apiName: 'TorishimariyakuKaiinKetsugi';
    description: 'Board of directors resolution record capturing quorum calculation, voting result, and legal basis under Companies Act Art. 309/318/341.';
    displayName: '取締役会決議';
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
    primaryKeyApiName: 'ketsugiId';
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
       *   display name: 'KetsugiId'
       */
      ketsugiId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'KetsugiKikakusha'
       */
      ketsugiKikakusha: $PropertyDef<'boolean', 'nullable', 'single'>;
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
       *   display name: 'ShuukaiBasho'
       */
      shuukaiBasho: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ShuukaiSuu'
       */
      shuukaiSuu: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ShuukaiTsushinBasho'
       */
      shuukaiTsushinBasho: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ShuukaiTsushinKikan'
       */
      shuukaiTsushinKikan: $PropertyDef<'integer', 'nullable', 'single'>;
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
    rid: 'ri.TorishimariyakuKaiinKetsugi';
    status: 'ACTIVE';
    titleProperty: 'ketsugiId';
    type: 'object';
    visibility: undefined;
  };
}

export const TorishimariyakuKaiinKetsugi = {
  type: 'object',
  apiName: 'TorishimariyakuKaiinKetsugi',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'ketsugiId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.TorishimariyakuKaiinKetsugi',
  },
} satisfies TorishimariyakuKaiinKetsugi & { internalDoNotUseMetadata: { rid: string } } as TorishimariyakuKaiinKetsugi;

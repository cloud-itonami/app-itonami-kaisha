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

export namespace CompanyLedgerSnapshot {
  export type PropertyKeys =
    | 'assetsMinor'
    | 'decisionId'
    | 'equityMinor'
    | 'expensesMinor'
    | 'fiscalPeriod'
    | 'liabilitiesMinor'
    | 'recordedAt'
    | 'revenueMinor'
    | 'snapshotId'
    | 'stage'
    | 'trialBalanceSha256';

  export interface Links {
    readonly decision: $SingleLinkAccessor<CorporateDecision>;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'AssetsMinor'
     */
    readonly assetsMinor: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'DecisionId'
     */
    readonly decisionId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'EquityMinor'
     */
    readonly equityMinor: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ExpensesMinor'
     */
    readonly expensesMinor: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'FiscalPeriod'
     */
    readonly fiscalPeriod: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'LiabilitiesMinor'
     */
    readonly liabilitiesMinor: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'RecordedAt'
     */
    readonly recordedAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'RevenueMinor'
     */
    readonly revenueMinor: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'SnapshotId'
     */
    readonly snapshotId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'Stage'
     */
    readonly stage: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'TrialBalanceSha256'
     */
    readonly trialBalanceSha256: $PropType['string'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<CompanyLedgerSnapshot, CompanyLedgerSnapshot.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof CompanyLedgerSnapshot.Props = keyof CompanyLedgerSnapshot.Props,
  > = $Osdk.Instance<CompanyLedgerSnapshot, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof CompanyLedgerSnapshot.Props = keyof CompanyLedgerSnapshot.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface CompanyLedgerSnapshot extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'CompanyLedgerSnapshot';
  primaryKeyApiName: 'snapshotId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: CompanyLedgerSnapshot.ObjectSet;
    props: CompanyLedgerSnapshot.Props;
    linksType: CompanyLedgerSnapshot.Links;
    strictProps: CompanyLedgerSnapshot.StrictProps;
    requiredProps: 'snapshotId';
    apiName: 'CompanyLedgerSnapshot';
    description: 'Balanced trial balance snapshot imported into Kaisha financial reporting workflow.';
    displayName: 'Company Ledger Snapshot';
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
    primaryKeyApiName: 'snapshotId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'AssetsMinor'
       */
      assetsMinor: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'DecisionId'
       */
      decisionId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'EquityMinor'
       */
      equityMinor: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ExpensesMinor'
       */
      expensesMinor: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'FiscalPeriod'
       */
      fiscalPeriod: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'LiabilitiesMinor'
       */
      liabilitiesMinor: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RecordedAt'
       */
      recordedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RevenueMinor'
       */
      revenueMinor: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'SnapshotId'
       */
      snapshotId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Stage'
       */
      stage: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'TrialBalanceSha256'
       */
      trialBalanceSha256: $PropertyDef<'string', 'nullable', 'single'>;
    };
    rid: 'ri.CompanyLedgerSnapshot';
    status: 'ACTIVE';
    titleProperty: 'fiscalPeriod';
    type: 'object';
    visibility: undefined;
  };
}

export const CompanyLedgerSnapshot = {
  type: 'object',
  apiName: 'CompanyLedgerSnapshot',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'snapshotId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.CompanyLedgerSnapshot',
  },
} satisfies CompanyLedgerSnapshot & { internalDoNotUseMetadata: { rid: string } } as CompanyLedgerSnapshot;

import {
  type InterfaceType,
  type ObjectType,
  OntologyEntityTypeEnum,
  defineCreateObjectAction,
  defineLink,
  defineObject,
  importOntologyEntity,
  importSharedPropertyType,
} from "@osdk/maker";

const str = () => ({ type: "string" as const });
const int = () => ({ type: "integer" as const });
const dbl = () => ({ type: "double" as const });
const bool = () => ({ type: "boolean" as const });
const ts = () => ({ type: "timestamp" as const });

const oneOf = (values: readonly string[]) => ({
  type: "oneOf" as const,
  oneOf: values.map((value) => ({
    label: value,
    value: { type: "string" as const, string: value },
  })),
});

const reqStr = () => ({ customParameterType: "string" as const, required: true });
const reqInt = () => ({ customParameterType: "integer" as const, required: true });
const reqDbl = () => ({ customParameterType: "double" as const, required: true });
const reqBool = () => ({ customParameterType: "boolean" as const, required: true });
const reqTs = () => ({ customParameterType: "timestamp" as const, required: true });
const reqChoice = (values: readonly string[]) => ({
  customParameterType: "string" as const,
  required: true,
  allowedValues: oneOf(values),
});

// Canonical SharedPropertyTypes imported from com-junkawasaki/west-manifest governance-core (zero local duplication)
export const sptValidationDigest = importSharedPropertyType({
  apiName: "validationDigest",
  packageName: "gov",
  typeHint: "string",
});
export const sptExecutionMode = importSharedPropertyType({
  apiName: "executionMode",
  packageName: "gov",
  typeHint: "string",
});
export const sptEgressPermitted = importSharedPropertyType({
  apiName: "egressPermitted",
  packageName: "gov",
  typeHint: "boolean",
});
export const sptGovernanceStatus = importSharedPropertyType({
  apiName: "governanceStatus",
  packageName: "gov",
  typeHint: "string",
});

// Canonical InterfaceType imported from west-manifest.governance-core
export const extDomainGovernedArtifact = {
  __type: OntologyEntityTypeEnum.INTERFACE_TYPE,
  apiName: "gov.DomainGovernedArtifact",
  displayMetadata: {
    displayName: "DomainGovernedArtifact",
    description: "Canonical governed artifact interface imported from west-manifest governance-core.",
  },
  status: { type: "active" as const },
  extendsInterfaces: [],
  links: [],
  propertiesV2: {
    "gov.validationDigest": { required: true, sharedPropertyType: sptValidationDigest },
    "gov.executionMode": { required: true, sharedPropertyType: sptExecutionMode },
    "gov.egressPermitted": { required: true, sharedPropertyType: sptEgressPermitted },
    "gov.governanceStatus": { required: true, sharedPropertyType: sptGovernanceStatus },
  },
  propertiesV3: {
    "gov.validationDigest": { required: true, sharedPropertyType: sptValidationDigest },
    "gov.executionMode": { required: true, sharedPropertyType: sptExecutionMode },
    "gov.egressPermitted": { required: true, sharedPropertyType: sptEgressPermitted },
    "gov.governanceStatus": { required: true, sharedPropertyType: sptGovernanceStatus },
  },
} as const;
importOntologyEntity(extDomainGovernedArtifact as unknown as Parameters<typeof importOntologyEntity>[0]);

// Canonical parent ObjectTypes imported for cross-ontology defineLink
export const extRepositoryAnchor = {
  __type: OntologyEntityTypeEnum.OBJECT_TYPE,
  apiName: "gov.RepositoryAnchor",
  displayName: "Repository Anchor",
  pluralDisplayName: "Repository Anchors",
  primaryKeyPropertyApiName: "repoId",
  titlePropertyApiName: "repoId",
  properties: [
    { apiName: "repoId", type: "string", displayName: "Repository ID" },
    { apiName: "org", type: "string", displayName: "Owned Organization" },
    { apiName: "verificationState", type: "string", displayName: "Verification State" },
  ],
} as const;
importOntologyEntity(extRepositoryAnchor as unknown as Parameters<typeof importOntologyEntity>[0]);

export const extCanonicalParent = {
  __type: OntologyEntityTypeEnum.OBJECT_TYPE,
  apiName: "oac.SekaiShushuDomain",
  displayName: "Sekai Shushu Domain",
  pluralDisplayName: "Sekai Shushu Domains",
  primaryKeyPropertyApiName: "domainId",
  titlePropertyApiName: "domainId",
  properties: [
    { apiName: "domainId", type: "string", displayName: "Canonical Parent ID" },
    { apiName: "canonicalCode", type: "string", displayName: "Canonical Code" },
  ],
} as const;
importOntologyEntity(extCanonicalParent as unknown as Parameters<typeof importOntologyEntity>[0]);

const interfaceMapping = [
  {
    implements: extDomainGovernedArtifact as unknown as InterfaceType,
    propertyMapping: [
      { interfaceProperty: "gov.validationDigest", mapsTo: "validationDigest" },
      { interfaceProperty: "gov.executionMode", mapsTo: "executionMode" },
      { interfaceProperty: "gov.egressPermitted", mapsTo: "egressPermitted" },
      { interfaceProperty: "gov.governanceStatus", mapsTo: "governanceStatus" },
    ],
  },
];

export const objKaishaHoujin = defineObject({
  apiName: "KaishaHoujin",
  displayName: "法人基本情報",
  pluralDisplayName: "法人基本情報s",
  description: "Core corporate entity record holding company type, articles-of-incorporation constraints, and registered officer roster used as the root of all governance objects.",
  primaryKeyPropertyApiName: "houjinId",
  titlePropertyApiName: "houjinId",
  implementsInterfaces: interfaceMapping,
  properties: {
    houjinId: str(),
    houjinShurui: str(),
    shihonKin: dbl(),
    honshoChijima: str(),
    jishuKaiji: int(),
    jishuKaijiBashu: int(),
    teikanKakusha: bool(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objRingiKikaku = defineObject({
  apiName: "RingiKikaku",
  displayName: "稟議起案",
  pluralDisplayName: "稟議起案s",
  description: "Internal ringi (稟議) proposal record tracking the proposer, subject matter, and whether board resolution is required under Companies Act Art. 349/362.",
  primaryKeyPropertyApiName: "ringiId",
  titlePropertyApiName: "ringiId",
  implementsInterfaces: interfaceMapping,
  properties: {
    ringiId: str(),
    houjinId: str(),
    kikakushaId: str(),
    kenmeiShurui: str(),
    torishimariyakuKaiinKekka: bool(),
    shouhinKakusha: bool(),
    shouhinKakushaKakusha: bool(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objTorishimariyakuKaiinKetsugi = defineObject({
  apiName: "TorishimariyakuKaiinKetsugi",
  displayName: "取締役会決議",
  pluralDisplayName: "取締役会決議s",
  description: "Board of directors resolution record capturing quorum calculation, voting result, and legal basis under Companies Act Art. 309/318/341.",
  primaryKeyPropertyApiName: "ketsugiId",
  titlePropertyApiName: "ketsugiId",
  implementsInterfaces: interfaceMapping,
  properties: {
    ketsugiId: str(),
    houjinId: str(),
    shuukaiBasho: ts(),
    shuukaiTsushinBasho: ts(),
    shuukaiTsushinKikan: int(),
    shuukaiSuu: int(),
    ketsugiKikakusha: bool(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objHoujinZeishouKakusha = defineObject({
  apiName: "HoujinZeishouKakusha",
  displayName: "法人税申告",
  pluralDisplayName: "法人税申告s",
  description: "Corporate income tax filing record tracking the statutory deadline under National Tax Act Art. 74 and filing status.",
  primaryKeyPropertyApiName: "zeishouId",
  titlePropertyApiName: "zeishouId",
  implementsInterfaces: interfaceMapping,
  properties: {
    zeishouId: str(),
    houjinId: str(),
    jishuKaijiBasho: ts(),
    shinkokuKikanBasho: ts(),
    shinkokuBasho: ts(),
    shinkokuBashoBasho: bool(),
    shinkokuBashoBashoBasho: bool(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objKaikeiShouruishou = defineObject({
  apiName: "KaikeiShouruishou",
  displayName: "計算書類",
  pluralDisplayName: "計算書類s",
  description: "Financial statements (balance sheet, P&L, etc.) lifecycle record tracking creation, audit, board approval, and shareholder meeting approval under Companies Act Art. 435/436/438/440",
  primaryKeyPropertyApiName: "shouruishouId",
  titlePropertyApiName: "shouruishouId",
  implementsInterfaces: interfaceMapping,
  properties: {
    shouruishouId: str(),
    houjinId: str(),
    shouruishouShurui: str(),
    sakuseiBasho: ts(),
    kansaBasho: ts(),
    torishimariyakuKaiinShouhinBasho: ts(),
    shuukaiShouhinBasho: ts(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objHoujinHoujinShuuzoku = defineObject({
  apiName: "HoujinHoujinShuuzoku",
  displayName: "行政手続き記録",
  pluralDisplayName: "行政手続き記録s",
  description: "Administrative filing record (e.g. head office transfer registration) linked to e-Gov procedure packs, tracking deadlines under Companies Act Art. 915 and filing status.",
  primaryKeyPropertyApiName: "shuuzokuId",
  titlePropertyApiName: "shuuzokuId",
  implementsInterfaces: interfaceMapping,
  properties: {
    shuuzokuId: str(),
    houjinId: str(),
    shuuzokuShurui: str(),
    shuuzokuBasho: ts(),
    shuuzokuBashoBasho: ts(),
    shuuzokuBashoBashoBasho: bool(),
    shuuzokuBashoBashoBashoBasho: str(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const linkHoujinHasRingiKikaku = defineLink({
  apiName: "houjinHasRingiKikaku",
  one: {
    object: objKaishaHoujin,
    metadata: {
      apiName: "ringiKikakuList",
      displayName: "ringiKikakuList",
      pluralDisplayName: "ringiKikakuList",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objRingiKikaku,
    metadata: {
      apiName: "houjin",
      displayName: "houjin",
      pluralDisplayName: "houjin",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "houjinId",
});

export const linkHoujinHasTorishimariyakuKaiinKetsugi = defineLink({
  apiName: "houjinHasTorishimariyakuKaiinKetsugi",
  one: {
    object: objKaishaHoujin,
    metadata: {
      apiName: "ketsugiList",
      displayName: "ketsugiList",
      pluralDisplayName: "ketsugiList",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objTorishimariyakuKaiinKetsugi,
    metadata: {
      apiName: "houjin",
      displayName: "houjin",
      pluralDisplayName: "houjin",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "houjinId",
});

export const linkHoujinHasHoujinZeishouKakusha = defineLink({
  apiName: "houjinHasHoujinZeishouKakusha",
  one: {
    object: objKaishaHoujin,
    metadata: {
      apiName: "zeishouList",
      displayName: "zeishouList",
      pluralDisplayName: "zeishouList",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objHoujinZeishouKakusha,
    metadata: {
      apiName: "houjin",
      displayName: "houjin",
      pluralDisplayName: "houjin",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "houjinId",
});

export const linkHoujinHasKaikeiShouruishou = defineLink({
  apiName: "houjinHasKaikeiShouruishou",
  one: {
    object: objKaishaHoujin,
    metadata: {
      apiName: "shouruishouList",
      displayName: "shouruishouList",
      pluralDisplayName: "shouruishouList",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objKaikeiShouruishou,
    metadata: {
      apiName: "houjin",
      displayName: "houjin",
      pluralDisplayName: "houjin",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "houjinId",
});

export const linkHoujinHasHoujinHoujinShuuzoku = defineLink({
  apiName: "houjinHasHoujinHoujinShuuzoku",
  one: {
    object: objKaishaHoujin,
    metadata: {
      apiName: "shuuzokuList",
      displayName: "shuuzokuList",
      pluralDisplayName: "shuuzokuList",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objHoujinHoujinShuuzoku,
    metadata: {
      apiName: "houjin",
      displayName: "houjin",
      pluralDisplayName: "houjin",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "houjinId",
});

export const linkToRepositoryAnchor = defineLink({
  apiName: "kaishaHoujinKaishaKaigyouToRepositoryAnchor",
  one: {
    object: extRepositoryAnchor as unknown as ObjectType,
    metadata: {
      apiName: "kaishaHoujinKaishaKaigyouGovernedRecords",
      displayName: "kaishaHoujinKaishaKaigyouGovernedRecords",
      pluralDisplayName: "kaishaHoujinKaishaKaigyouGovernedRecords",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objKaishaHoujin,
    metadata: {
      apiName: "repositoryAnchor",
      displayName: "repositoryAnchor",
      pluralDisplayName: "repositoryAnchor",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "repositoryAnchorId",
});

export const linkToCanonicalParent = defineLink({
  apiName: "kaishaHoujinKaishaKaigyouToCanonicalParent",
  one: {
    object: extCanonicalParent as unknown as ObjectType,
    metadata: {
      apiName: "kaishaHoujinKaishaKaigyouDomainItems",
      displayName: "kaishaHoujinKaishaKaigyouDomainItems",
      pluralDisplayName: "kaishaHoujinKaishaKaigyouDomainItems",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objKaishaHoujin,
    metadata: {
      apiName: "canonicalDomain",
      displayName: "canonicalDomain",
      pluralDisplayName: "canonicalDomain",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "canonicalTargetId",
});

export const actionApproveRingiKikaku = defineCreateObjectAction({
  objectType: objRingiKikaku,
  apiName: "approve-ringi-kikaku",
  displayName: "稟議承認",
  description: "Approve a ringi proposal, enforcing the proposer self-approval prohibition (Companies Act Art. 349) and recording the approver identity.",
  status: "active",
  parameterConfiguration: {
    ringiId: reqStr(),
    houjinId: reqStr(),
    kikakushaId: reqStr(),
    kenmeiShurui: reqStr(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionRecordTorishimariyakuKaiinKetsugi = defineCreateObjectAction({
  objectType: objTorishimariyakuKaiinKetsugi,
  apiName: "record-torishimariyaku-kaiin-ketsugi",
  displayName: "取締役会決議記録",
  description: "Record a board resolution with quorum calculation, notice period verification, and voting result under Companies Act Art. 309/318/341.",
  status: "active",
  parameterConfiguration: {
    ketsugiId: reqStr(),
    houjinId: reqStr(),
    shuukaiBasho: reqTs(),
    shuukaiTsushinBasho: reqTs(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionImportKaikeiShouruishouSnapshot = defineCreateObjectAction({
  objectType: objKaikeiShouruishou,
  apiName: "import-kaikei-shouruishou-snapshot",
  displayName: "計算書類取込",
  description: "Import a trial balance snapshot (残高試算表 CSV) and initiate the financial statement lifecycle (作成 → 監査 → 取締役会承認 → 定時総会承認 → 公告).",
  status: "active",
  parameterConfiguration: {
    shouruishouId: reqStr(),
    houjinId: reqStr(),
    shouruishouShurui: reqStr(),
    sakuseiBasho: reqTs(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionRegisterHoujinHoujinShuuzoku = defineCreateObjectAction({
  objectType: objHoujinHoujinShuuzoku,
  apiName: "register-houjin-houjin-shuuzoku",
  displayName: "行政手続き登録",
  description: "Register an administrative filing (e.g. head office transfer) and compute the statutory deadline from the e-Gov procedure pack.",
  status: "active",
  parameterConfiguration: {
    shuuzokuId: reqStr(),
    houjinId: reqStr(),
    shuuzokuShurui: reqStr(),
    shuuzokuBasho: reqTs(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionUpdateKaishaHoujinKakusha = defineCreateObjectAction({
  objectType: objKaishaHoujin,
  apiName: "update-kaisha-houjin-kakusha",
  displayName: "法人基本情報更新",
  description: "Update company basic information or officer roster, triggering recalculation of statutory deadlines (任期満了, 変更登記期限).",
  status: "active",
  parameterConfiguration: {
    houjinId: reqStr(),
    houjinShurui: reqStr(),
    shihonKin: reqDbl(),
    honshoChijima: reqStr(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

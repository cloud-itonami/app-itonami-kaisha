export const REPO_FULL_NAME = "cloud-itonami/app-itonami-kaisha" as const;
export const ONTOLOGY_RID = "ri.ontology.main.ontology.cloud-itonami-app-itonami-kaisha-v1" as const;
export const ONTOLOGY_NAMESPACE = "cloud.itonami.kaishahoujinkaishakaigyou" as const;
export const ONTOLOGY_API_NAME = "cloudItonamiAppItonamiKaisha" as const;
export const ONTOLOGY_DISPLAY_NAME = "Kaisha Houjin Kaigyou Ontology" as const;
export const ONTOLOGY_SUMMARY = "On-device ontology for Japanese corporate governance (Companies Act) covering ringi approvals, board resolutions, statutory deadlines, ledger snapshots, and administrative filings for a single company" as const;
export const INTERFACE_API_NAME = "gov.DomainGovernedArtifact" as const;
export const CROSS_ONTOLOGY_MODE = true as const;
export const ONTOLOGY_VERIFICATION_STATE = "hypothesis" as const;
export const CANONICAL_PARENT_OBJECT = "oac.SekaiShushuDomain" as const;
export const CANONICAL_PARENT_INTERFACE = "gov.DomainGovernedArtifact" as const;
export const IMPORTED_ONTOLOGY_REFS = ["west-manifest.governance-core (gov.DomainGovernedArtifact, gov.RepositoryAnchor)","itonami.oac.keisan.shushu (oac.SekaiShushuDomain)"] as const;
export const CROSS_ONTOLOGY_LINKS = [
  {
    "apiName": "kaishaHoujinKaishaKaigyouToRepositoryAnchor",
    "fromObject": "KaishaHoujin",
    "targetObject": "gov.RepositoryAnchor",
    "targetOntology": "west-manifest.governance-core",
    "foreignKey": "repositoryAnchorId"
  },
  {
    "apiName": "kaishaHoujinKaishaKaigyouToCanonicalParent",
    "fromObject": "KaishaHoujin",
    "targetObject": "oac.SekaiShushuDomain",
    "targetOntology": "itonami.oac.keisan.shushu",
    "foreignKey": "canonicalTargetId"
  }
] as const;
export const MD_DOCS_INDEXED = 4 as const;
export const SDK_PACKAGE_NAME = "@itonami/kaisha-houjin-kaisha-kaigyou-osdk/1" as const;
export const GREEN_CROSS_ADR = "ADR-2608130100" as const;
export const CREDENTIAL_CARDS_ADR = "ADR-0093" as const;
export const RESERVED_YATAVERSE_PORT = 8788 as const;

export const EXECUTION_MODES = ["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"] as const;
export type ExecutionMode = (typeof EXECUTION_MODES)[number];

export const GOVERNANCE_STATUSES = ["admitted", "passed", "recorded", "blocked"] as const;
export type GovernanceStatus = (typeof GOVERNANCE_STATUSES)[number];

export const OBJECT_TYPE_PRIMARY_KEYS = {
  "KaishaHoujin": "houjinId",
  "RingiKikaku": "ringiId",
  "TorishimariyakuKaiinKetsugi": "ketsugiId",
  "HoujinZeishouKakusha": "zeishouId",
  "KaikeiShouruishou": "shouruishouId",
  "HoujinHoujinShuuzoku": "shuuzokuId"
} as const;
export const ACTION_BINDINGS = {
  "approve-ringi-kikaku": {
    "objectType": "RingiKikaku",
    "primaryKey": "ringiId"
  },
  "record-torishimariyaku-kaiin-ketsugi": {
    "objectType": "TorishimariyakuKaiinKetsugi",
    "primaryKey": "ketsugiId"
  },
  "import-kaikei-shouruishou-snapshot": {
    "objectType": "KaikeiShouruishou",
    "primaryKey": "shouruishouId"
  },
  "register-houjin-houjin-shuuzoku": {
    "objectType": "HoujinHoujinShuuzoku",
    "primaryKey": "shuuzokuId"
  },
  "update-kaisha-houjin-kakusha": {
    "objectType": "KaishaHoujin",
    "primaryKey": "houjinId"
  }
} as const;
export type ActionApiName = keyof typeof ACTION_BINDINGS;

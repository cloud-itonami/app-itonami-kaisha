<!-- Auto-generated from osdk/ontology.mts + osdk/ontology.oac.kotoba. Do not hand-edit. -->
# cloud-itonami/app-itonami-kaisha — Palantir OSDK & Kotoba OaC

- **Ontology RID**: `ri.ontology.main.ontology.cloud-itonami-app-itonami-kaisha-v1`
- **Display Name**: Kaisha Houjin Kaigyou Ontology
- **Verification State**: `hypothesis`
- **Canonical Interface**: `gov.DomainGovernedArtifact` (zero local interface duplication)
- **Canonical Parent Target**: `oac.SekaiShushuDomain`
- **Cross-Ontology Links (2)**: `kaishaHoujinKaishaKaigyouToRepositoryAnchor` -> `gov.RepositoryAnchor`, `kaishaHoujinKaishaKaigyouToCanonicalParent` -> `oac.SekaiShushuDomain`
- **Indexed Markdown Artifacts**: 4 (`osdk/docs-manifest.oac.kotoba`)

## Local ObjectTypes (6)
- `KaishaHoujin` (PK: `houjinId`) — Core corporate entity record holding company type, articles-of-incorporation constraints, and registered officer roster used as the root of all governance objects.
- `RingiKikaku` (PK: `ringiId`) — Internal ringi (稟議) proposal record tracking the proposer, subject matter, and whether board resolution is required under Companies Act Art. 349/362.
- `TorishimariyakuKaiinKetsugi` (PK: `ketsugiId`) — Board of directors resolution record capturing quorum calculation, voting result, and legal basis under Companies Act Art. 309/318/341.
- `HoujinZeishouKakusha` (PK: `zeishouId`) — Corporate income tax filing record tracking the statutory deadline under National Tax Act Art. 74 and filing status.
- `KaikeiShouruishou` (PK: `shouruishouId`) — Financial statements (balance sheet, P&L, etc.) lifecycle record tracking creation, audit, board approval, and shareholder meeting approval under Companies Act Art. 435/436/438/440
- `HoujinHoujinShuuzoku` (PK: `shuuzokuId`) — Administrative filing record (e.g. head office transfer registration) linked to e-Gov procedure packs, tracking deadlines under Companies Act Art. 915 and filing status.

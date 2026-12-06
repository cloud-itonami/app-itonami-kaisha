import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import test from "node:test";
import {
  assertLoopbackEndpoint,
  ONTOLOGY_API_NAME,
  resolveKaishaOsdk,
  type ApprovalAuditEntry,
} from "./client.mts";
import {
  KAISHA_SCREENS,
  KAISHA_SEMANTIC_OPERATIONS,
  projectKaishaScreen,
  validateKaishaOperation,
} from "./semantic-view.mts";
import { $Objects } from "./sdk/dist/index.js";

const ONTOLOGY_RID = "ri.ontology.main.ontology.itonami-kaisha";
const osdkDir = import.meta.dirname;

function createInProcessFoundryFetch(options?: { validActionResult?: "VALID" | "INVALID" }) {
  const requests: Array<{ method: string; url: string; body?: unknown }> = [];

  const fetchImpl: typeof fetch = async (input, init) => {
    const reqUrl = input instanceof Request ? input.url : String(input);
    const parsed = new URL(reqUrl);
    const pathname = parsed.pathname;
    const url = parsed.pathname + parsed.search;
    const method = (input instanceof Request ? input.method : init?.method ?? "GET").toUpperCase();

    let rawBody = "";
    if (input instanceof Request) {
      rawBody = await input.clone().text();
    } else if (typeof init?.body === "string") {
      rawBody = init.body;
    }
    const parsedBody = rawBody ? JSON.parse(rawBody) : undefined;
    requests.push({ method, url, body: parsedBody });

    const json = (data: unknown, status = 200) =>
      new Response(JSON.stringify(data), {
        status,
        headers: { "content-type": "application/json" },
      });

    if (method === "GET" && pathname === "/api/v2/ontologies") {
      return json({
        data: [{ apiName: ONTOLOGY_API_NAME, rid: ONTOLOGY_RID, displayName: "Kaisha" }],
      });
    }
    if (method === "GET" && pathname === `/api/v2/ontologies/${ONTOLOGY_RID}/objectTypes/CorporateDecision/fullMetadata`) {
      return json({
        objectType: {
          apiName: "CorporateDecision",
          displayName: "Corporate Decision",
          pluralDisplayName: "Corporate Decisions",
          primaryKey: "decisionId",
          titleProperty: "resolutionKind",
          status: "ACTIVE",
          icon: { type: "blueprint", name: "document", color: "#2D72D2" },
          rid: "ri.ontology.main.object-type.corporate-decision",
          properties: {
            decisionId: { dataType: { type: "string" }, displayName: "Decision Id" },
            companyType: { dataType: { type: "string" }, displayName: "Company Type" },
            resolutionKind: { dataType: { type: "string" }, displayName: "Resolution Kind" },
            reviewStatus: { dataType: { type: "string" }, displayName: "Review Status" },
            representativeAuthorityVerified: { dataType: { type: "boolean" }, displayName: "Representative Authority Verified" },
            proposerId: { dataType: { type: "string" }, displayName: "Proposer Id" },
            status: { dataType: { type: "string" }, displayName: "Status" },
            updatedAt: { dataType: { type: "timestamp" }, displayName: "Updated At" },
          },
        },
        linkTypes: [],
        implementsInterfaces: [],
        implementsInterfaces2: {},
        sharedPropertyTypeMapping: {},
      });
    }
    if (method === "POST" && pathname.includes("/objectSets/loadObjects")) {
      return json({
        data: [
          {
            __apiName: "CorporateDecision",
            __primaryKey: "dec-1",
            __title: "board-ordinary",
            decisionId: "dec-1",
            companyType: "kk",
            resolutionKind: "board-ordinary",
            reviewStatus: "unreviewed",
            representativeAuthorityVerified: false,
            proposerId: "user-alice",
            status: "draft",
            updatedAt: "2026-12-04T00:00:00.000Z",
          },
        ],
        nextPageToken: undefined,
        totalCount: "1",
      });
    }
    if (method === "GET" && pathname.includes("/actionTypes/")) {
      const actionApiName = pathname.split("/actionTypes/")[1] ?? "approve-kaisha-ringi";
      const ontologyRaw = JSON.parse(await readFile(join(osdkDir, "ontology.json"), "utf8")) as {
        ontology: {
          actionTypes: Record<string, { actionType: { metadata: { apiName: string; parameters: Record<string, { type: { type: string } }> } } }>;
        };
      };
      const entry = Object.values(ontologyRaw.ontology.actionTypes).find(
        (a) => a.actionType.metadata.apiName === actionApiName,
      );
      const parameters = Object.fromEntries(
        Object.entries(entry?.actionType.metadata.parameters ?? {}).map(([k, v]) => [
          k,
          { dataType: { type: v.type.type }, required: true },
        ]),
      );
      return json({
        apiName: actionApiName,
        displayName: actionApiName,
        status: "ACTIVE",
        rid: `ri.actions.main.action-type.${actionApiName}`,
        parameters,
        operations: [],
      });
    }
    if (method === "POST" && pathname.includes("/actions/") && pathname.endsWith("/apply")) {
      return json({
        validation: {
          result: options?.validActionResult ?? "VALID",
          submissionCriteria: [],
          parameters: {},
        },
      });
    }
    return json({ errorCode: "NOT_FOUND", errorName: "NotFound" }, 404);
  };

  return { fetchImpl, requests };
}

test("ontology.json has unique property displayNames and zero functionRules", async () => {
  const raw = JSON.parse(await readFile(join(osdkDir, "ontology.json"), "utf8")) as {
    ontology: {
      objectTypes: Record<string, { objectType: { propertyTypes: Record<string, { displayMetadata?: { displayName?: string } }> } }>;
      actionTypes: Record<string, { actionType: { actionTypeLogic: { logic: { rules: Array<{ type: string }> } } } }>;
    };
  };

  for (const [objKey, entry] of Object.entries(raw.ontology.objectTypes)) {
    const names = Object.values(entry.objectType.propertyTypes).map((p) => p.displayMetadata?.displayName);
    assert.equal(new Set(names).size, names.length, `Duplicate property displayName in ${objKey}: ${names.join(",")}`);
  }
  for (const [actKey, entry] of Object.entries(raw.ontology.actionTypes)) {
    const rules = entry.actionType.actionTypeLogic.logic.rules;
    assert(rules.length > 0, `Action ${actKey} must have declarative rules`);
    assert(rules.every((r) => r.type !== "functionRule"), `Action ${actKey} must not use functionRule`);
  }
});

test("enforces proposer self-approval ban, human-only ringi, balanced trial balance, and unreviewed disclosure", () => {
  assert.throws(
    () =>
      validateKaishaOperation({
        nounVerb: "kaisha.ringi.approve",
        actorKind: "human",
        cardConfirmed: true,
        fields: {
          approvalId: "app-1",
          decisionId: "dec-1",
          proposerId: "user-alice",
          approverId: "user-alice",
          confirmationCardId: "card-1",
        },
      }),
    /PROPOSER_SELF_APPROVAL_FORBIDDEN/,
  );

  assert.throws(
    () =>
      validateKaishaOperation({
        nounVerb: "kaisha.ringi.approve",
        actorKind: "agent",
        cardConfirmed: true,
        fields: {
          approvalId: "app-1",
          decisionId: "dec-1",
          proposerId: "user-alice",
          approverId: "user-bob",
          confirmationCardId: "card-1",
        },
      }),
    /KAISHA_RINGI_HUMAN_ONLY/,
  );

  assert.throws(
    () =>
      validateKaishaOperation({
        nounVerb: "kaisha.ledger.import",
        actorKind: "human",
        cardConfirmed: true,
        fields: {
          snapshotId: "snap-1",
          decisionId: "dec-1",
          fiscalPeriod: "2026Q4",
          trialBalanceSha256: "a".repeat(64),
          assetsMinor: 1000,
          liabilitiesMinor: 400,
          equityMinor: 500,
          revenueMinor: 300,
          expensesMinor: 250,
        },
      }),
    /KAISHA_UNBALANCED_TRIAL_BALANCE/,
  );

  assert.throws(
    () =>
      validateKaishaOperation({
        nounVerb: "kaisha.decision.record",
        actorKind: "human",
        fields: {
          decisionId: "dec-1",
          companyType: "kk",
          reviewStatus: "lawyer-approved",
        },
      }),
    /KAISHA_UNREVIEWED_DISCLOSURE_REQUIRED/,
  );

  assert.throws(
    () =>
      validateKaishaOperation({
        nounVerb: "kaisha.decision.record",
        actorKind: "human",
        fields: {
          decisionId: "dec-1",
          companyType: "llp",
          reviewStatus: "unreviewed",
        },
      }),
    /KAISHA_UNSUPPORTED_COMPANY_TYPE/,
  );
});

test("semantic screens project Japanese unreviewed legal disclosure and cursors cleanly", () => {
  assert.equal(KAISHA_SCREENS.length, 3);
  assert.equal(KAISHA_SEMANTIC_OPERATIONS.length, 3);
  const screen = projectKaishaScreen({
    screenKey: "kaisha.ringi",
    records: [{ approvalId: "a1" }, { approvalId: "a2" }],
    cursor: "0",
    pageSize: 1,
  });
  assert.equal(screen["screen/status"], "ready");
  assert.equal(screen.locale, "ja");
  assert.equal(screen.legalReviewStatus, "unreviewed");
  assert.equal(screen.pagination.nextCursor, "1");
});

test("loopback adapter refuses non-loopback endpoints and denied consent", async () => {
  assert.throws(() => assertLoopbackEndpoint("https://kaisha.example.com:8788"), /OSDK_NON_LOOPBACK_REFUSED/);
  const audits: ApprovalAuditEntry[] = [];
  await assert.rejects(
    () =>
      resolveKaishaOsdk(
        {
          mode: "require",
          token: "tok-kaisha",
          consent: async () => false,
          onAudit: (e) => audits.push(e),
        },
        {
          nounVerb: "kaisha.ringi.approve",
          actorKind: "human",
          cardConfirmed: true,
          fields: {
            approvalId: "app-1",
            decisionId: "dec-1",
            proposerId: "user-alice",
            approverId: "user-bob",
            actorKind: "human",
            approvalDecision: "approve",
            confirmationCardId: "card-1",
            decidedAt: "2026-12-04T00:00:00.000Z",
          },
        },
      ),
    /OSDK_CONSENT_REQUIRED/,
  );
  assert.equal(audits[0]?.decision, "denied");
});

test("real @osdk/client loads CorporateDecision and runs single-use $validateOnly on approve-kaisha-ringi", async () => {
  const { fetchImpl, requests } = createInProcessFoundryFetch({ validActionResult: "VALID" });
  const audits: ApprovalAuditEntry[] = [];
  const fields = {
    approvalId: "app-1",
    decisionId: "dec-1",
    proposerId: "user-alice",
    approverId: "user-bob",
    actorKind: "human",
    approvalDecision: "approve",
    confirmationCardId: "card-1",
    decidedAt: "2026-12-04T00:00:00.000Z",
  };

  const resolved = await resolveKaishaOsdk(
    {
      mode: "require",
      token: "tok-kaisha",
      consent: async (p) => p.confirmMode === "card",
      onAudit: (e) => audits.push(e),
      fetchImpl,
    },
    {
      nounVerb: "kaisha.ringi.approve",
      actorKind: "human",
      cardConfirmed: true,
      fields,
    },
  );

  assert.equal(resolved.route, "osdk");
  const decisions = await resolved.client($Objects.CorporateDecision).fetchPage({ $pageSize: 5 });
  assert.equal(decisions.data[0]?.decisionId, "dec-1");

  const validation = await resolved.validateOnly("kaisha.ringi.approve", fields);
  assert.equal(validation.result, "VALID");
  assert.equal(audits[0]?.dryRunPassed, true);
  assert(requests.some((r) => r.url.includes("/actions/approve-kaisha-ringi/apply")));
  await assert.rejects(() => resolved.validateOnly("kaisha.ringi.approve", fields), /OSDK_ACTION_MISMATCH/);
});

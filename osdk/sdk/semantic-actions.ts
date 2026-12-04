// Generated from the Maker action metadata.
export const actions = {
  "approve-kaisha-ringi": {
    "displayName": "Approve Kaisha Ringi",
    "parameters": [
      {
        "name": "approvalId",
        "displayName": "ApprovalId",
        "required": false
      },
      {
        "name": "decisionId",
        "displayName": "DecisionId",
        "required": false
      },
      {
        "name": "proposerId",
        "displayName": "ProposerId",
        "required": false
      },
      {
        "name": "approverId",
        "displayName": "ApproverId",
        "required": false
      },
      {
        "name": "actorKind",
        "displayName": "ActorKind",
        "required": false
      },
      {
        "name": "approvalDecision",
        "displayName": "ApprovalDecision",
        "required": false
      },
      {
        "name": "confirmationCardId",
        "displayName": "ConfirmationCardId",
        "required": false
      },
      {
        "name": "decidedAt",
        "displayName": "DecidedAt",
        "required": false
      }
    ]
  },
  "import-trial-balance-snapshot": {
    "displayName": "Import Trial Balance Snapshot",
    "parameters": [
      {
        "name": "snapshotId",
        "displayName": "SnapshotId",
        "required": false
      },
      {
        "name": "decisionId",
        "displayName": "DecisionId",
        "required": false
      },
      {
        "name": "fiscalPeriod",
        "displayName": "FiscalPeriod",
        "required": false
      },
      {
        "name": "trialBalanceSha256",
        "displayName": "TrialBalanceSha256",
        "required": false
      },
      {
        "name": "debitTotalMinor",
        "displayName": "DebitTotalMinor",
        "required": false
      },
      {
        "name": "creditTotalMinor",
        "displayName": "CreditTotalMinor",
        "required": false
      },
      {
        "name": "stage",
        "displayName": "Stage",
        "required": false
      },
      {
        "name": "recordedAt",
        "displayName": "RecordedAt",
        "required": false
      }
    ]
  },
  "record-corporate-decision": {
    "displayName": "Record Corporate Decision",
    "parameters": [
      {
        "name": "decisionId",
        "displayName": "DecisionId",
        "required": false
      },
      {
        "name": "companyType",
        "displayName": "CompanyType",
        "required": false
      },
      {
        "name": "resolutionKind",
        "displayName": "ResolutionKind",
        "required": false
      },
      {
        "name": "reviewStatus",
        "displayName": "ReviewStatus",
        "required": false
      },
      {
        "name": "representativeAuthorityVerified",
        "displayName": "RepresentativeAuthorityVerified",
        "required": false
      },
      {
        "name": "proposerId",
        "displayName": "ProposerId",
        "required": false
      },
      {
        "name": "status",
        "displayName": "Status",
        "required": false
      },
      {
        "name": "updatedAt",
        "displayName": "UpdatedAt",
        "required": false
      }
    ]
  }
} as const;

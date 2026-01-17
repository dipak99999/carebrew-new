# Smart Contract Specifications

This document details the smart contracts used in the MediBridge platform for blockchain-based verification, consent management, treatment tracking, and claims processing.

---

## Overview

MediBridge uses blockchain technology to provide:
- **Immutable credential verification**
- **Auditable consent management**
- **Tamper-proof treatment records**
- **Verifiable insurance claim proofs**

### Blockchain Platform
- **Primary:** Hyperledger Fabric (Permissioned)
- **Alternative:** Quorum (Enterprise Ethereum)

### Design Principles
- Only hashes stored on-chain (no PHI)
- Off-chain storage for actual data
- Gas-efficient operations
- Privacy-preserving architecture

---

## Contract 1: ProviderRegistry

**Purpose:** Store and verify provider credentials on blockchain

### Data Structures

```solidity
struct Provider {
    string providerId;
    string providerType;        // "doctor" or "hospital"
    bytes32 credentialHash;     // Hash of all credentials
    string[] accreditations;    // JCI, NABH, etc.
    uint256 registeredAt;
    uint256 updatedAt;
    bool isVerified;
    address verifiedBy;
}

struct Credential {
    string credentialId;
    string credentialType;
    bytes32 documentHash;
    uint256 issuedAt;
    uint256 expiresAt;
    bool isValid;
}
```

### Functions

| Function | Parameters | Description | Access |
|----------|------------|-------------|--------|
| registerProvider | providerId, credentialHash, accreditations | Register new provider with credentials | Admin |
| updateCredential | providerId, credentialHash | Update provider credentials | Provider/Admin |
| verifyProvider | providerId | Mark provider as verified | Admin |
| revokeVerification | providerId, reason | Revoke provider verification | Admin |
| getProviderCredentials | providerId | Get credential record for provider | Public |
| isProviderVerified | providerId | Check if provider is verified → returns bool | Public |
| getProviderHistory | providerId | Get all credential updates | Public |

### Events

```solidity
event ProviderRegistered(string providerId, bytes32 credentialHash, uint256 timestamp);
event CredentialUpdated(string providerId, bytes32 oldHash, bytes32 newHash, uint256 timestamp);
event ProviderVerified(string providerId, address verifiedBy, uint256 timestamp);
event VerificationRevoked(string providerId, string reason, uint256 timestamp);
```

### Usage Example

```javascript
// Register a new hospital
await providerRegistry.registerProvider(
    "HOSP-001",
    "0x7d8f3c...", // Hash of credentials
    ["JCI", "NABH"]
);

// Verify the provider
await providerRegistry.verifyProvider("HOSP-001");

// Check verification status
const isVerified = await providerRegistry.isProviderVerified("HOSP-001");
// Returns: true
```

---

## Contract 2: ConsentContract

**Purpose:** Manage patient consent for data access

### Data Structures

```solidity
struct Consent {
    string consentId;
    string patientId;
    string granteeId;           // Provider receiving access
    string granteeType;         // "doctor", "hospital", "agency", "insurance"
    bytes32 recordsHash;        // Hash of record IDs
    uint256 grantedAt;
    uint256 expiresAt;
    uint256 revokedAt;
    bool isActive;
    string accessType;          // "view", "download"
}

struct ConsentLog {
    string action;              // "grant", "revoke", "access"
    string actorId;
    uint256 timestamp;
    bytes32 dataHash;
}
```

### Functions

| Function | Parameters | Description | Access |
|----------|------------|-------------|--------|
| grantAccess | patientId, granteeId, granteeType, recordsHash, duration, accessType | Grant time-bound access to records | Patient |
| revokeAccess | patientId, granteeId | Revoke provider access | Patient |
| checkAccess | patientId, granteeId, recordHash | Check if access is valid → returns bool | Any |
| logAccess | patientId, granteeId, recordHash | Log that records were accessed | System |
| getConsentLog | patientId | Get all consent records for patient | Patient/Admin |
| getActiveConsents | patientId | Get currently active consents | Patient |
| extendConsent | consentId, newExpiry | Extend consent duration | Patient |

### Events

```solidity
event ConsentGranted(
    string consentId,
    string patientId,
    string granteeId,
    uint256 expiresAt,
    uint256 timestamp
);

event ConsentRevoked(
    string consentId,
    string patientId,
    string granteeId,
    uint256 timestamp
);

event RecordsAccessed(
    string patientId,
    string granteeId,
    bytes32 recordsHash,
    uint256 timestamp
);
```

### Usage Example

```javascript
// Patient grants doctor access for 7 days
await consentContract.grantAccess(
    "PATIENT-001",
    "DOCTOR-042",
    "doctor",
    "0xabc123...", // Hash of record IDs
    604800,        // 7 days in seconds
    "view"
);

// Check if access is still valid
const hasAccess = await consentContract.checkAccess(
    "PATIENT-001",
    "DOCTOR-042",
    "0xdef456..." // Specific record hash
);

// Patient revokes access
await consentContract.revokeAccess("PATIENT-001", "DOCTOR-042");
```

---

## Contract 3: TreatmentContract

**Purpose:** Anchor treatment plans and track versions

### Data Structures

```solidity
struct Treatment {
    string treatmentId;
    string patientId;
    string providerId;
    bytes32 currentPlanHash;
    uint256 version;
    uint256 createdAt;
    uint256 updatedAt;
    string status;              // "proposed", "accepted", "in_progress", "completed"
    bytes32 patientSignature;
    bytes32 providerSignature;
}

struct TreatmentVersion {
    uint256 version;
    bytes32 planHash;
    string changeReason;
    uint256 timestamp;
    address updatedBy;
}
```

### Functions

| Function | Parameters | Description | Access |
|----------|------------|-------------|--------|
| createTreatment | treatmentId, patientId, providerId, planHash | Create new treatment plan | Provider |
| updateTreatment | treatmentId, planHash, reason | Update treatment with new version | Provider |
| acceptTreatment | treatmentId, patientSignature | Patient accepts treatment | Patient |
| providerSign | treatmentId, providerSignature | Provider signs treatment | Provider |
| updateStatus | treatmentId, status | Update treatment status | Provider |
| getTreatment | treatmentId | Get current treatment details | Patient/Provider |
| getTreatmentHistory | treatmentId | Get all versions of treatment plan | Patient/Provider |
| verifySignatures | treatmentId | Verify both parties signed | Any |

### Events

```solidity
event TreatmentCreated(
    string treatmentId,
    string patientId,
    string providerId,
    bytes32 planHash,
    uint256 timestamp
);

event TreatmentUpdated(
    string treatmentId,
    uint256 version,
    bytes32 oldHash,
    bytes32 newHash,
    string reason,
    uint256 timestamp
);

event TreatmentAccepted(
    string treatmentId,
    bytes32 patientSignature,
    uint256 timestamp
);

event TreatmentStatusChanged(
    string treatmentId,
    string oldStatus,
    string newStatus,
    uint256 timestamp
);
```

### Usage Example

```javascript
// Hospital creates treatment proposal
await treatmentContract.createTreatment(
    "TREAT-001",
    "PATIENT-001",
    "HOSP-001",
    "0x123abc..." // Hash of treatment plan
);

// Hospital revises proposal
await treatmentContract.updateTreatment(
    "TREAT-001",
    "0x456def...", // New plan hash
    "Updated cost estimate based on patient request"
);

// Patient accepts treatment
await treatmentContract.acceptTreatment(
    "TREAT-001",
    "0x789ghi..." // Patient's digital signature
);

// Get full history
const history = await treatmentContract.getTreatmentHistory("TREAT-001");
// Returns all versions with timestamps
```

---

## Contract 4: ClaimContract

**Purpose:** Anchor insurance claim proofs

### Data Structures

```solidity
struct Claim {
    string claimId;
    string patientId;
    string providerId;
    string insurerId;
    bytes32 procedureHash;
    bytes32 invoiceHash;
    uint256 submittedAt;
    string status;              // "submitted", "verified", "approved", "denied"
    ClaimProof[] proofs;
}

struct ClaimProof {
    string proofType;           // "treatment_contract", "medical_record", "discharge_summary"
    bytes32 proofHash;
    uint256 timestamp;
    string description;
}

struct ClaimTimeline {
    string action;
    string actor;
    uint256 timestamp;
    string details;
}
```

### Functions

| Function | Parameters | Description | Access |
|----------|------------|-------------|--------|
| submitClaim | claimId, patientId, providerId, insurerId, procedureHash, invoiceHash | Submit new insurance claim | Patient/Provider |
| addProof | claimId, proofType, proofHash, description | Add proof document to claim | Patient/Provider |
| linkTreatment | claimId, treatmentId | Link to treatment contract | Provider |
| verifyClaim | claimId | Get verification status and proofs | Insurance |
| updateStatus | claimId, status, reason | Update claim status | Insurance |
| getClaimTimeline | claimId | Get all events for claim | Patient/Insurance |
| getClaimProofs | claimId | Get all attached proofs | Insurance |

### Events

```solidity
event ClaimSubmitted(
    string claimId,
    string patientId,
    string providerId,
    string insurerId,
    uint256 timestamp
);

event ProofAdded(
    string claimId,
    string proofType,
    bytes32 proofHash,
    uint256 timestamp
);

event ClaimStatusUpdated(
    string claimId,
    string oldStatus,
    string newStatus,
    string reason,
    uint256 timestamp
);

event ClaimVerified(
    string claimId,
    string insurerId,
    bool isValid,
    uint256 timestamp
);
```

### Usage Example

```javascript
// Submit insurance claim
await claimContract.submitClaim(
    "CLAIM-001",
    "PATIENT-001",
    "HOSP-001",
    "INSURE-001",
    "0xaaa111...", // Hash of procedure details
    "0xbbb222..."  // Hash of invoice
);

// Add treatment contract as proof
await claimContract.addProof(
    "CLAIM-001",
    "treatment_contract",
    "0xccc333...", // Hash of treatment contract
    "Blockchain-anchored treatment agreement"
);

// Link to existing treatment
await claimContract.linkTreatment("CLAIM-001", "TREAT-001");

// Add discharge summary
await claimContract.addProof(
    "CLAIM-001",
    "discharge_summary",
    "0xddd444...",
    "Official discharge summary from hospital"
);

// Insurance verifies claim
const verification = await claimContract.verifyClaim("CLAIM-001");
// Returns: { procedureVerified: true, invoiceVerified: true, proofCount: 3 }

// Get complete timeline
const timeline = await claimContract.getClaimTimeline("CLAIM-001");
```

---

## On-Chain vs Off-Chain Data

### On-Chain Data (Blockchain)

| Data Type | Contract | Purpose |
|-----------|----------|---------|
| Credential hashes | ProviderRegistry | Immutable verification |
| Consent grant/revoke logs | ConsentContract | Audit trail |
| Treatment plan hashes | TreatmentContract | Version integrity |
| Treatment signatures | TreatmentContract | Agreement proof |
| Claim proof hashes | ClaimContract | Fraud prevention |
| Timestamps | All | Time verification |

### Off-Chain Data (Database/Storage)

| Data Type | Storage | Rationale |
|-----------|---------|-----------|
| Patient profiles | MongoDB | Privacy, GDPR compliance |
| Medical records (files) | AWS S3 (encrypted) | Size, performance, privacy |
| Full treatment plans | MongoDB | Size, frequent updates |
| Messages | MongoDB | Performance, searchability |
| Full invoices | MongoDB | Size, flexibility |
| Analytics data | MongoDB | Aggregation needs |

### Hash Generation Strategy

```javascript
// Example: Treatment plan hash generation
const treatmentData = {
    diagnosis: "...",
    procedures: [...],
    costs: {...},
    timeline: {...},
    terms: "..."
};

const planHash = keccak256(
    JSON.stringify(treatmentData, Object.keys(treatmentData).sort())
);

// Store full data off-chain
await database.saveTreatmentPlan(treatmentId, treatmentData);

// Anchor hash on-chain
await treatmentContract.createTreatment(
    treatmentId,
    patientId,
    providerId,
    planHash
);
```

---

## Verification Workflows

### Provider Credential Verification

```
1. Provider uploads credentials to platform
2. System generates hash of credentials
3. Admin reviews and verifies credentials
4. providerRegistry.registerProvider(providerId, hash, accreditations)
5. providerRegistry.verifyProvider(providerId)
6. Verification badge displayed on profile
7. Any party can verify: isProviderVerified(providerId)
```

### Treatment Agreement Verification

```
1. Hospital creates treatment proposal (off-chain)
2. System generates hash: treatmentContract.createTreatment(...)
3. Patient reviews proposal
4. If revisions: treatmentContract.updateTreatment(...) with new hash
5. Patient accepts: treatmentContract.acceptTreatment(treatmentId, signature)
6. Provider signs: treatmentContract.providerSign(treatmentId, signature)
7. Both signatures on-chain = legally binding agreement
8. Insurance can verify: treatmentContract.verifySignatures(treatmentId)
```

### Insurance Claim Verification

```
1. Treatment completed, discharge summary generated
2. Hospital submits claim: claimContract.submitClaim(...)
3. System automatically links: claimContract.linkTreatment(...)
4. Additional proofs added: claimContract.addProof(...)
5. Insurance verifies:
   - Provider credentials: providerRegistry.isProviderVerified(providerId)
   - Treatment agreement: treatmentContract.getTreatment(treatmentId)
   - Signatures valid: treatmentContract.verifySignatures(treatmentId)
   - Proofs authentic: compare hashes
6. If all valid: claimContract.updateStatus(claimId, "approved")
```

---

## Security Considerations

### Access Control
- Role-based function access
- Only authorized parties can modify data
- Patient controls consent operations

### Data Privacy
- No PHI stored on-chain
- Only hashes and references
- Actual data encrypted off-chain

### Immutability
- Once anchored, data cannot be altered
- Version history preserved
- Timestamps cryptographically secured

### Auditability
- All actions logged with timestamps
- Complete event history
- Queryable audit trail

---

## Integration with Platform

### Blockchain Service Architecture

```
┌─────────────────────────────────────────────┐
│              Backend Services               │
│  (Patient, Provider, Treatment, Claims)     │
└─────────────────────┬───────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────┐
│           Blockchain Service                │
│  - Contract interaction layer               │
│  - Hash generation                          │
│  - Event listeners                          │
│  - Transaction management                   │
└─────────────────────┬───────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────┐
│         Hyperledger Fabric Network          │
│  ┌─────────┐ ┌─────────┐ ┌─────────┐       │
│  │Provider │ │Consent  │ │Treatment│       │
│  │Registry │ │Contract │ │Contract │       │
│  └─────────┘ └─────────┘ └─────────┘       │
│              ┌─────────┐                    │
│              │ Claim   │                    │
│              │Contract │                    │
│              └─────────┘                    │
└─────────────────────────────────────────────┘
```

### Event Handling

```javascript
// Listen for consent events
consentContract.on('ConsentGranted', async (event) => {
    await notificationService.notify(event.granteeId, {
        type: 'consent_granted',
        patientId: event.patientId,
        expiresAt: event.expiresAt
    });
});

// Listen for treatment acceptance
treatmentContract.on('TreatmentAccepted', async (event) => {
    await treatmentService.updateStatus(event.treatmentId, 'accepted');
    await notificationService.notifyProvider(event.providerId, {
        type: 'treatment_accepted',
        treatmentId: event.treatmentId
    });
});
```

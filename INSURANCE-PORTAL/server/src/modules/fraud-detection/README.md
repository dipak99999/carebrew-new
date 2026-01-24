# Fraud Detection Engine

A comprehensive fraud detection system for insurance claims using a rule-based approach with weighted scoring.

## Overview

The Fraud Detection Engine automatically scans all submitted claims using five specialized detection rules, calculates a weighted risk score, and flags suspicious claims for investigation.

## Architecture

### Components

1. **FraudAlert Entity** - Stores fraud detection results
2. **Five Detection Rules** - Specialized fraud detection algorithms
3. **FraudDetectionService** - Orchestrates fraud scanning and alert management
4. **FraudDetectionController** - REST API endpoints
5. **DTOs** - Data transfer objects for request/response validation

## Detection Rules

### 1. Duplicate Detection (Weight: 25%)

Detects duplicate or similar claims.

**Checks:**
- Exact duplicates (same patient, procedure, date, amount) → 100 points
- Similar claims (fuzzy match with ±10% amount variance) → 70 points each
- Pattern matches (same date and amount) → 40 points each

**Returns:**
```typescript
{
  score: number,
  details: {
    matchCount: number,
    duplicateClaimIds: string[],
    similarityPercentage: number,
    exactDuplicates: number,
    similarDuplicates: number,
    patternMatches: number
  }
}
```

### 2. Billing Anomaly (Weight: 30%)

Compares claimed amounts against market averages.

**Scoring:**
- Variance > 50% → 100 points (Critical)
- Variance > 30% → 70 points (High)
- Variance > 15% → 40 points (Medium)
- Variance < -30% → 30 points (Suspiciously low)

**Returns:**
```typescript
{
  score: number,
  details: {
    marketAverage: number,
    variance: number,
    percentageAboveAverage: number,
    claimedAmount: number,
    riskCategory: string
  }
}
```

### 3. Provider Collusion (Weight: 20%)

Identifies suspicious provider behavior.

**Checks:**
- Claims in last 24h > 5 → +50 points
- Recurring patients > 3 → +30 points
- Rejection rate > 30% → +40 points
- Provider flagged → +60 points

**Returns:**
```typescript
{
  score: number,
  details: {
    claimsLast24h: number,
    recurringPatients: number,
    rejectionRate: number,
    providerFlagged: boolean,
    totalProviderClaims: number,
    riskFactors: string[]
  }
}
```

### 4. Timeline Inconsistency (Weight: 15%)

Detects date and timeline anomalies.

**Checks:**
- Treatment date in future → +100 points
- Discharge before treatment → +80 points
- Submitted > 90 days after treatment → +40 points
- Length of stay > 365 days → +60 points
- Submitted before treatment → +70 points

**Returns:**
```typescript
{
  score: number,
  details: {
    inconsistencies: Array<{
      type: string,
      description: string,
      severity: string
    }>,
    treatmentDate: Date,
    dischargeDate?: Date,
    submittedAt: Date,
    lengthOfStay?: number,
    daysUntilSubmission: number
  }
}
```

### 5. Threshold Breach (Weight: 10%)

Identifies high-value claims and coverage breaches.

**Scoring:**
- Amount > $200k → +100 points (Critical)
- Amount > $100k → +70 points (Very High)
- Amount > $50k → +40 points (High)
- Exceeds remaining coverage → +50 points

**Returns:**
```typescript
{
  score: number,
  details: {
    thresholdType: string,
    threshold: number,
    claimedAmount: number,
    exceededBy: number,
    coverageLimit?: number,
    usedCoverage: number,
    coverageRemaining: number,
    exceedsCoverage: boolean,
    breaches: string[]
  }
}
```

## Risk Scoring Algorithm

### Weighted Score Calculation

```typescript
Weighted Score = Σ(Rule Score × Rule Weight) / Total Weight

Where:
- Duplicate Detection: 25%
- Billing Anomaly: 30%
- Provider Collusion: 20%
- Timeline Inconsistency: 15%
- Threshold Breach: 10%
- Total Weight: 100%
```

### Risk Levels

| Score Range | Risk Level | Action |
|-------------|-----------|--------|
| ≥ 75 | Critical | Auto-flag, immediate review required |
| 50-74 | High | Auto-flag, review required |
| 25-49 | Medium | Manual review recommended |
| < 25 | Low | No action needed |

## API Endpoints

### GET /fraud-detection/alerts

Get all fraud alerts with filtering and pagination.

**Query Parameters:**
- `riskLevel` - Filter by risk level (low, medium, high, critical)
- `status` - Filter by status (pending, investigating, resolved, false_positive)
- `dateFrom` - Filter alerts from date
- `dateTo` - Filter alerts until date
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 20)

**Response:**
```json
{
  "data": [FraudAlert[]],
  "total": 100,
  "page": 1,
  "limit": 20,
  "totalPages": 5
}
```

### GET /fraud-detection/alerts/:id

Get detailed information about a specific fraud alert.

**Response:**
```json
{
  "id": "uuid",
  "claimId": "uuid",
  "riskScore": 75.5,
  "riskLevel": "high",
  "detectionType": ["duplicate", "billing_anomaly"],
  "details": { ... },
  "claim": { ... },
  "investigatedBy": { ... }
}
```

### GET /fraud-detection/risk-score/:claimId

Get the risk score for a specific claim.

**Response:**
```json
{
  "claimId": "uuid",
  "riskScore": 75.5,
  "riskLevel": "high",
  "hasAlert": true
}
```

### POST /fraud-detection/scan/:claimId

Manually trigger a fraud scan for a claim.

**Response:**
```json
{
  "id": "uuid",
  "claimId": "uuid",
  "riskScore": 75.5,
  "riskLevel": "high",
  "detectionType": ["duplicate", "billing_anomaly"],
  "details": { ... }
}
```

### POST /fraud-detection/alerts/:id/investigate

Start an investigation on a fraud alert.

**Request Body:**
```json
{
  "notes": "Starting investigation on suspicious billing pattern"
}
```

**Response:**
```json
{
  "id": "uuid",
  "status": "investigating",
  "investigatedBy": { ... },
  "investigatedAt": "2024-01-15T10:30:00Z"
}
```

### POST /fraud-detection/alerts/:id/resolve

Resolve a fraud alert investigation.

**Request Body:**
```json
{
  "resolution": "Investigated claim thoroughly. Confirmed as legitimate.",
  "isFraudulent": false
}
```

**Response:**
```json
{
  "id": "uuid",
  "status": "false_positive",
  "resolvedAt": "2024-01-15T14:30:00Z",
  "resolution": "..."
}
```

### GET /fraud-detection/patterns

Get aggregated fraud patterns and analytics.

**Response:**
```json
{
  "byProvider": [
    {
      "providerName": "City Hospital",
      "providerId": "uuid",
      "alertCount": 15,
      "avgRiskScore": 68.5
    }
  ],
  "byProcedure": [
    {
      "procedure": "MRI Scan",
      "alertCount": 10,
      "avgRiskScore": 72.3
    }
  ],
  "byDetectionType": [
    {
      "detectionType": "billing_anomaly",
      "count": 25
    }
  ],
  "recentTrends": [
    {
      "date": "2024-01-15",
      "count": 5,
      "avgScore": 65.2
    }
  ],
  "summary": {
    "totalAlerts": 100,
    "pendingAlerts": 25,
    "resolvedAlerts": 50,
    "confirmedFraud": 20,
    "falsePositives": 30,
    "averageRiskScore": 55.7,
    "highRiskAlerts": 15
  }
}
```

## Integration with Claims Module

The fraud detection engine is automatically triggered when a claim is submitted:

```typescript
// In ClaimsService.submit()
claim.status = ClaimStatus.UNDER_REVIEW;
await this.claimRepository.save(claim);

// Automatic fraud scan
await this.fraudDetectionService.scanClaim(claim.id);
```

## Database Schema

### fraud_alerts Table

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| claimId | UUID | Foreign key to claims (unique) |
| riskScore | DECIMAL(5,2) | Overall weighted score (0-100) |
| riskLevel | ENUM | low, medium, high, critical |
| detectionType | JSON | Array of triggered detection types |
| detectedAt | TIMESTAMP | When fraud was detected |
| details | JSON | Detailed findings from each rule |
| duplicateScore | DECIMAL(5,2) | Duplicate detection score |
| billingScore | DECIMAL(5,2) | Billing anomaly score |
| collusionScore | DECIMAL(5,2) | Provider collusion score |
| timelineScore | DECIMAL(5,2) | Timeline inconsistency score |
| thresholdScore | DECIMAL(5,2) | Threshold breach score |
| status | ENUM | pending, investigating, resolved, false_positive |
| investigatedById | UUID | Foreign key to users (nullable) |
| investigatedAt | TIMESTAMP | When investigation started |
| resolvedAt | TIMESTAMP | When investigation completed |
| resolution | TEXT | Investigation notes and final decision |
| isFlagged | BOOLEAN | Whether claim is flagged for review |

**Indexes:**
- claimId
- riskLevel
- status
- detectedAt

## Configuration

Update `src/config/constants.ts` to adjust thresholds:

```typescript
FRAUD: {
  HIGH_VALUE_THRESHOLD: 50000,
  VERY_HIGH_VALUE_THRESHOLD: 100000,
  CRITICAL_VALUE_THRESHOLD: 200000,
  VARIANCE_THRESHOLD: 15,
  DUPLICATE_WINDOW_DAYS: 90,
  HIGH_RISK_SCORE: 75,
  MEDIUM_RISK_SCORE: 50,
  LOW_RISK_SCORE: 25,
},

FRAUD_RULE_WEIGHTS: {
  DUPLICATE_DETECTION: 25,
  BILLING_ANOMALY: 30,
  PROVIDER_COLLUSION: 20,
  TIMELINE_INCONSISTENCY: 15,
  THRESHOLD_BREACH: 10,
},
```

## Usage Examples

### Scan a Claim

```typescript
const alert = await fraudDetectionService.scanClaim(claimId);
console.log(`Risk Score: ${alert.riskScore}`);
console.log(`Risk Level: ${alert.riskLevel}`);
```

### Investigate an Alert

```typescript
await fraudDetectionService.investigateAlert(
  alertId,
  userId,
  'Investigating suspicious billing pattern'
);
```

### Resolve an Alert

```typescript
await fraudDetectionService.resolveAlert(
  alertId,
  userId,
  'Claim verified as legitimate',
  false // not fraudulent
);
```

### Get Fraud Patterns

```typescript
const patterns = await fraudDetectionService.getPatterns();
console.log(`Total Alerts: ${patterns.summary.totalAlerts}`);
console.log(`Confirmed Fraud: ${patterns.summary.confirmedFraud}`);
```

## Testing

Run fraud detection tests:

```bash
npm test -- fraud-detection
```

## Best Practices

1. **Always scan claims on submission** - Automatic scanning is built-in
2. **Review high and critical alerts promptly** - Auto-flagged for immediate attention
3. **Document investigations thoroughly** - Use detailed resolution notes
4. **Monitor fraud patterns regularly** - Use `/patterns` endpoint for insights
5. **Adjust thresholds based on data** - Update constants as needed
6. **Flag providers with repeated fraud** - System auto-flags on confirmed fraud

## Future Enhancements

- Machine learning integration for improved detection
- Real-time notifications on critical alerts
- Blockchain anchoring of fraud confirmations
- Integration with external fraud databases
- Advanced pattern recognition using AI
- Automated response actions for confirmed fraud

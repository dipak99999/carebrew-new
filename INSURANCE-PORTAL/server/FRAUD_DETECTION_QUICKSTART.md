# Fraud Detection Engine - Quick Start Guide

## Overview

This guide will help you get started with the Fraud Detection Engine in under 5 minutes.

## Prerequisites

- Node.js installed
- MySQL running
- Insurance Portal server set up
- Database connection configured

## Step 1: Run Database Migration

Create the `fraud_alerts` table:

```bash
cd c:\Users\esgca\Desktop\Personal\carebrew\INSURANCE-PORTAL\server
npm run migration:run
```

Expected output:
```
Migration CreateFraudAlertsTable1706000000000 has been executed successfully.
```

## Step 2: Start the Server

```bash
npm run start:dev
```

The server should start on port 3001.

## Step 3: Test the API

### Option A: Using Swagger UI

1. Open browser: http://localhost:3001/api-docs
2. Navigate to "Fraud Detection" section
3. Try the endpoints interactively

### Option B: Using cURL

**1. Scan a Claim for Fraud:**

```bash
curl -X POST http://localhost:3001/api/v1/fraud-detection/scan/YOUR_CLAIM_ID
```

**2. Get All Fraud Alerts:**

```bash
curl http://localhost:3001/api/v1/fraud-detection/alerts
```

**3. Get High-Risk Alerts Only:**

```bash
curl "http://localhost:3001/api/v1/fraud-detection/alerts?riskLevel=high"
```

**4. Get Risk Score for a Claim:**

```bash
curl http://localhost:3001/api/v1/fraud-detection/risk-score/YOUR_CLAIM_ID
```

**5. Start Investigation:**

```bash
curl -X POST http://localhost:3001/api/v1/fraud-detection/alerts/ALERT_ID/investigate \
  -H "Content-Type: application/json" \
  -d '{"notes":"Investigating suspicious billing pattern"}'
```

**6. Resolve Investigation:**

```bash
curl -X POST http://localhost:3001/api/v1/fraud-detection/alerts/ALERT_ID/resolve \
  -H "Content-Type: application/json" \
  -d '{
    "resolution":"Claim verified as legitimate after thorough review",
    "isFraudulent":false
  }'
```

**7. Get Fraud Patterns:**

```bash
curl http://localhost:3001/api/v1/fraud-detection/patterns
```

## Step 4: Automatic Fraud Detection

Fraud detection is automatically triggered when a claim is submitted. Test this:

**Submit a Claim:**

```bash
curl -X POST http://localhost:3001/api/v1/claims/YOUR_CLAIM_ID/submit
```

The system will:
1. Change claim status to "under_review"
2. Automatically run fraud scan
3. Create fraud alert if risk detected
4. Flag claim if risk is high or critical

**Check the Results:**

```bash
curl http://localhost:3001/api/v1/fraud-detection/risk-score/YOUR_CLAIM_ID
```

## Understanding Risk Scores

The system calculates a weighted risk score (0-100):

| Score | Risk Level | Auto-Action |
|-------|-----------|-------------|
| 0-24  | Low       | None - claim processes normally |
| 25-49 | Medium    | Alert created, manual review recommended |
| 50-74 | High      | Alert created, claim flagged, review required |
| 75+   | Critical  | Alert created, claim flagged, immediate attention |

## Common Use Cases

### Use Case 1: Monitor High-Risk Claims

Get all pending high and critical risk alerts:

```bash
curl "http://localhost:3001/api/v1/fraud-detection/alerts?riskLevel=high&status=pending"
curl "http://localhost:3001/api/v1/fraud-detection/alerts?riskLevel=critical&status=pending"
```

### Use Case 2: Investigate Fraud Pattern

```bash
# Get fraud patterns
curl http://localhost:3001/api/v1/fraud-detection/patterns

# Review alerts for specific provider
curl "http://localhost:3001/api/v1/fraud-detection/alerts?providerId=PROVIDER_ID"

# Check all alerts for a procedure type
# (Filter on frontend or process response)
```

### Use Case 3: Review Daily Fraud Alerts

Get today's alerts:

```bash
curl "http://localhost:3001/api/v1/fraud-detection/alerts?dateFrom=2026-01-24&dateTo=2026-01-24"
```

### Use Case 4: Bulk Investigation

Get all pending alerts and assign to investigators:

```bash
# Get pending alerts
curl "http://localhost:3001/api/v1/fraud-detection/alerts?status=pending&limit=50"

# Start investigation for each
curl -X POST http://localhost:3001/api/v1/fraud-detection/alerts/ALERT_ID/investigate \
  -H "Content-Type: application/json" \
  -d '{"notes":"Assigned to fraud investigation team"}'
```

## Testing Different Fraud Types

### Test 1: Duplicate Detection

Create two identical claims with same:
- Patient ID
- Procedure
- Treatment date
- Amount

Result: Should trigger duplicate detection with score near 100.

### Test 2: Billing Anomaly

Create a claim with amount 2x the market average for that procedure type.

Result: Should trigger billing anomaly with score around 70-100.

### Test 3: Timeline Inconsistency

Create a claim with:
- Treatment date in the future
- Or discharge date before treatment date

Result: Should trigger timeline inconsistency with high score.

### Test 4: Threshold Breach

Create a claim with amount > $200,000.

Result: Should trigger threshold breach with score 100.

### Test 5: Provider Collusion

Create 6+ claims from same provider within 24 hours.

Result: Should trigger provider collusion detection.

## Monitoring Fraud Detection

### Check System Health

```bash
# Get fraud detection summary
curl http://localhost:3001/api/v1/fraud-detection/patterns | jq '.summary'
```

Example output:
```json
{
  "totalAlerts": 150,
  "pendingAlerts": 25,
  "resolvedAlerts": 100,
  "confirmedFraud": 15,
  "falsePositives": 85,
  "averageRiskScore": 35.5,
  "highRiskAlerts": 10
}
```

### View Recent Trends

```bash
curl http://localhost:3001/api/v1/fraud-detection/patterns | jq '.recentTrends'
```

### Top Fraudulent Providers

```bash
curl http://localhost:3001/api/v1/fraud-detection/patterns | jq '.byProvider'
```

## Configuration

Adjust fraud detection thresholds in `src/config/constants.ts`:

```typescript
FRAUD: {
  HIGH_VALUE_THRESHOLD: 50000,        // Adjust for high-value claims
  VERY_HIGH_VALUE_THRESHOLD: 100000,  // Adjust for very high-value claims
  CRITICAL_VALUE_THRESHOLD: 200000,   // Adjust for critical-value claims
  HIGH_RISK_SCORE: 75,                // Score for critical risk level
  MEDIUM_RISK_SCORE: 50,              // Score for high risk level
  LOW_RISK_SCORE: 25,                 // Score for medium risk level
}
```

After changing configuration, restart the server:

```bash
npm run start:dev
```

## Troubleshooting

### Issue: Fraud scan not running automatically

**Solution:** Check that ClaimsService has fraud detection service injected. Verify logs:

```bash
npm run start:dev | grep "fraud"
```

### Issue: Alerts not showing up

**Solution:** Verify database migration ran successfully:

```bash
npm run migration:show
```

### Issue: Risk scores seem incorrect

**Solution:** Check rule weights in constants.ts and verify they sum to 100.

### Issue: Build errors

**Solution:** Rebuild the project:

```bash
npm run build
```

## Advanced Features

### Custom Detection Rules

To add a custom rule:

1. Create new rule file in `src/modules/fraud-detection/rules/`
2. Implement `detect()` method returning score and details
3. Add rule to `fraud-detection.service.ts`
4. Update weights in `constants.ts`
5. Update `scanClaim()` to include new rule

### Integration with Notifications

Send notifications on critical alerts:

```typescript
// In fraud-detection.service.ts after creating alert
if (riskLevel === RiskLevel.CRITICAL) {
  await this.notificationService.sendAlert({
    type: 'fraud_critical',
    claimId,
    riskScore,
  });
}
```

### Blockchain Anchoring

Anchor confirmed fraud on blockchain:

```typescript
// In resolveAlert() after confirming fraud
if (isFraudulent) {
  await this.blockchainService.anchorFraud({
    alertId,
    claimId,
    resolution,
  });
}
```

## Support

For issues or questions:
1. Check the detailed README in `src/modules/fraud-detection/README.md`
2. Review implementation summary in `FRAUD_DETECTION_IMPLEMENTATION_SUMMARY.md`
3. Check API documentation at http://localhost:3001/api-docs

## Next Steps

1. **Testing:** Write unit tests for fraud detection rules
2. **Monitoring:** Set up alerting for critical fraud alerts
3. **Analytics:** Create fraud detection dashboard
4. **Automation:** Implement auto-rejection for confirmed fraud patterns
5. **ML Integration:** Add machine learning for improved detection

## Quick Reference

| Action | Endpoint |
|--------|----------|
| Scan claim | POST /fraud-detection/scan/:claimId |
| List alerts | GET /fraud-detection/alerts |
| Get alert | GET /fraud-detection/alerts/:id |
| Risk score | GET /fraud-detection/risk-score/:claimId |
| Investigate | POST /fraud-detection/alerts/:id/investigate |
| Resolve | POST /fraud-detection/alerts/:id/resolve |
| Patterns | GET /fraud-detection/patterns |

Happy fraud hunting! 🔍🛡️

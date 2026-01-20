# Blockchain Integration Setup Guide

## Overview

This Patient Portal application uses Ethereum blockchain to provide immutable, verifiable records for:
- Medical records (hash anchoring)
- Patient consent management
- Treatment plan tracking
- Insurance claim verification

## Architecture

The blockchain integration consists of:

### Smart Contracts (Solidity)
1. **MedicalRecordRegistry.sol** - Anchors medical record hashes
2. **ConsentManager.sol** - Manages data access permissions
3. **TreatmentPlanRegistry.sol** - Tracks treatment plans and milestones
4. **ClaimVerification.sol** - Verifies insurance claims

### Backend Service (NestJS)
- **BlockchainService** - Ethers.js integration for contract interaction
- Automatic initialization via OnModuleInit lifecycle hook
- Comprehensive error handling and logging

### Development Tools
- **Hardhat** - Ethereum development environment
- **Ethers.js v6** - Blockchain interaction library
- **TypeScript** - Type-safe deployment scripts

## Prerequisites

### 1. Node.js and npm
Already installed (verified by successful npm install)

### 2. Ethereum Wallet
You need an Ethereum wallet with a private key. Options:
- **MetaMask** (recommended): https://metamask.io/
- **Coinbase Wallet**: https://www.coinbase.com/wallet
- **Hardware wallet** (Ledger/Trezor) for production

### 3. Testnet ETH (Sepolia)
Get free testnet ETH from faucets:
- Sepolia Faucet: https://sepoliafaucet.com/
- Alchemy Sepolia Faucet: https://sepoliafaucet.com/
- Infura Sepolia Faucet: https://www.infura.io/faucet/sepolia

**Minimum Required**: 0.1 ETH on Sepolia (deployment costs ~0.05-0.08 ETH)

### 4. Infura Account (RPC Provider)
1. Sign up at https://www.infura.io/
2. Create a new project
3. Copy your Project ID
4. Your RPC URLs will be: `https://sepolia.infura.io/v3/YOUR_PROJECT_ID`

**Alternative RPC Providers**:
- Alchemy: https://www.alchemy.com/
- QuickNode: https://www.quicknode.com/
- Public RPC: https://rpc.sepolia.org (less reliable)

### 5. Etherscan API Key (Optional, for verification)
1. Sign up at https://etherscan.io/
2. Go to API Keys section
3. Create new API key
4. Copy the key for .env configuration

## Step-by-Step Setup

### Step 1: Configure Environment Variables

Edit your `.env` file in the `server` directory:

```env
# Blockchain Configuration
BLOCKCHAIN_NETWORK=sepolia
BLOCKCHAIN_PRIVATE_KEY=0xYOUR_PRIVATE_KEY_HERE

# RPC URLs
SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/YOUR_INFURA_PROJECT_ID
GOERLI_RPC_URL=https://goerli.infura.io/v3/YOUR_INFURA_PROJECT_ID
MAINNET_RPC_URL=https://mainnet.infura.io/v3/YOUR_INFURA_PROJECT_ID

# Contract Addresses (will be populated after deployment)
CONTRACT_ADDRESS_MEDICAL_RECORD=
CONTRACT_ADDRESS_CONSENT=
CONTRACT_ADDRESS_TREATMENT=
CONTRACT_ADDRESS_CLAIM=

# Etherscan API Key (for contract verification)
ETHERSCAN_API_KEY=YOUR_ETHERSCAN_API_KEY

# Gas Reporting (optional)
REPORT_GAS=false
COINMARKETCAP_API_KEY=
```

**Security Warning**:
- NEVER commit your `.env` file to Git
- NEVER share your private key
- Use a separate wallet for development (not your main wallet)
- The .gitignore already includes .env

**How to Export Private Key from MetaMask**:
1. Open MetaMask
2. Click the three dots menu
3. Select "Account details"
4. Click "Export Private Key"
5. Enter your password
6. Copy the private key (starts with 0x)

### Step 2: Compile Smart Contracts

Navigate to the server directory and compile contracts:

```bash
cd PATIENT-PORTAL/server
npx hardhat compile
```

**Expected Output**:
```
Compiled 4 Solidity files successfully
```

**Artifacts Created**:
- `artifacts/contracts/MedicalRecordRegistry.sol/MedicalRecordRegistry.json`
- `artifacts/contracts/ConsentManager.sol/ConsentManager.json`
- `artifacts/contracts/TreatmentPlanRegistry.sol/TreatmentPlanRegistry.json`
- `artifacts/contracts/ClaimVerification.sol/ClaimVerification.json`

These JSON files contain the compiled bytecode and ABI needed for deployment and interaction.

### Step 3: Test Deployment Locally (Optional but Recommended)

Start a local Hardhat node in one terminal:

```bash
npx hardhat node
```

This starts a local Ethereum network at http://localhost:8545 with 20 test accounts pre-funded with 10,000 ETH each.

In another terminal, deploy to local network:

```bash
npx hardhat run scripts/deploy.ts --network hardhat
```

**Expected Output**:
```
🚀 Starting Patient Portal Smart Contract Deployment...

📝 Deploying contracts with account: 0x...
💰 Account balance: 10000.0 ETH

📄 Deploying MedicalRecordRegistry...
✅ MedicalRecordRegistry deployed to: 0x5FbDB2315678afecb367f032d93F642f64180aa3

📄 Deploying ConsentManager...
✅ ConsentManager deployed to: 0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512

📄 Deploying TreatmentPlanRegistry...
✅ TreatmentPlanRegistry deployed to: 0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0

📄 Deploying ClaimVerification...
✅ ClaimVerification deployed to: 0xCf7Ed3AccA5a467e9e704C703E8D87F634fB0Fc9

🎉 Deployment Summary:
...
```

### Step 4: Deploy to Sepolia Testnet

Once you've verified local deployment works, deploy to Sepolia:

```bash
npx hardhat run scripts/deploy.ts --network sepolia
```

**This will**:
1. Check your wallet balance
2. Deploy all 4 contracts sequentially
3. Wait for confirmations
4. Save deployment data to `deployments/` directory
5. Print contract addresses for .env configuration

**Deployment Time**: 2-5 minutes (depending on network congestion)

**Gas Costs** (approximate):
- MedicalRecordRegistry: ~0.015 ETH
- ConsentManager: ~0.020 ETH
- TreatmentPlanRegistry: ~0.022 ETH
- ClaimVerification: ~0.023 ETH
- **Total**: ~0.08 ETH

**Expected Output**:
```
📋 Update your .env file with these contract addresses:
================================================
CONTRACT_ADDRESS_MEDICAL_RECORD=0x123...
CONTRACT_ADDRESS_CONSENT=0x456...
CONTRACT_ADDRESS_TREATMENT=0x789...
CONTRACT_ADDRESS_CLAIM=0xabc...
================================================
```

### Step 5: Update .env with Contract Addresses

Copy the contract addresses from the deployment output and update your `.env` file:

```env
CONTRACT_ADDRESS_MEDICAL_RECORD=0x1234567890abcdef1234567890abcdef12345678
CONTRACT_ADDRESS_CONSENT=0x234567890abcdef1234567890abcdef123456789
CONTRACT_ADDRESS_TREATMENT=0x34567890abcdef1234567890abcdef1234567890
CONTRACT_ADDRESS_CLAIM=0x4567890abcdef1234567890abcdef12345678901
```

### Step 6: Verify Contracts on Etherscan (Optional)

Contract verification makes your source code public on Etherscan for transparency:

```bash
npx hardhat verify --network sepolia 0xYOUR_MEDICAL_RECORD_CONTRACT_ADDRESS
npx hardhat verify --network sepolia 0xYOUR_CONSENT_CONTRACT_ADDRESS
npx hardhat verify --network sepolia 0xYOUR_TREATMENT_CONTRACT_ADDRESS
npx hardhat verify --network sepolia 0xYOUR_CLAIM_CONTRACT_ADDRESS
```

**Benefits**:
- Users can read contract source code
- Etherscan provides a UI for interacting with contracts
- Increases trust and transparency

### Step 7: Restart NestJS Backend

Restart your backend server to initialize the BlockchainService:

```bash
npm run start:dev
```

**Expected Logs**:
```
[BlockchainService] 🔑 Wallet initialized: 0x...
[BlockchainService] 🌐 Connected to network: sepolia (Chain ID: 11155111)
[BlockchainService] 📄 MedicalRecordRegistry connected: 0x...
[BlockchainService] 📄 ConsentManager connected: 0x...
[BlockchainService] 📄 TreatmentPlanRegistry connected: 0x...
[BlockchainService] 📄 ClaimVerification connected: 0x...
[BlockchainService] ✅ Blockchain service initialized successfully
```

**If you see errors**:
- Check that contract addresses in .env are correct
- Verify that artifacts exist in `artifacts/contracts/` directory
- Ensure private key is valid and starts with 0x
- Check RPC URL is accessible

## Testing the Integration

### Using Hardhat Console

Interact with deployed contracts directly:

```bash
npx hardhat console --network sepolia
```

In the console:
```javascript
const MedicalRecord = await ethers.getContractFactory("MedicalRecordRegistry");
const contract = MedicalRecord.attach("0xYOUR_CONTRACT_ADDRESS");

// Anchor a test record
const tx = await contract.anchorRecord(
  "test-record-1",
  ethers.encodeBytes32String("hash123"),
  "0xPatientAddress",
  "Lab Results"
);
await tx.wait();
console.log("Record anchored!");

// Verify the record
const isValid = await contract.verifyRecord(
  "test-record-1",
  ethers.encodeBytes32String("hash123")
);
console.log("Verification:", isValid); // Should be true
```

### Via Backend API

Once HealthWalletService integration is complete (next step), you can test via API:

```bash
# Upload a medical record (will anchor to blockchain)
curl -X POST http://localhost:3000/api/health-wallet/upload \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -F "file=@test-document.pdf" \
  -F "category=Lab Results"

# The response should include:
# {
#   "blockchainTransactionId": "0x123...",
#   "blockchainHash": "0xabc...",
#   "verificationStatus": "verified"
# }
```

### View Transactions on Etherscan

Visit Sepolia Etherscan:
- Your wallet: https://sepolia.etherscan.io/address/0xYOUR_WALLET_ADDRESS
- Contract: https://sepolia.etherscan.io/address/0xYOUR_CONTRACT_ADDRESS
- Transaction: https://sepolia.etherscan.io/tx/0xYOUR_TX_HASH

## Monitoring and Maintenance

### Check Wallet Balance

Use the BlockchainService method:
```typescript
const balance = await blockchainService.getBalance();
console.log(`Current balance: ${balance} ETH`);
```

Or via Hardhat:
```bash
npx hardhat run scripts/check-balance.ts --network sepolia
```

### Monitor Gas Prices

```typescript
const gasPrice = await blockchainService.getGasPrice();
console.log(`Current gas price: ${ethers.formatUnits(gasPrice, 'gwei')} gwei`);
```

### Transaction Receipts

Get detailed transaction information:
```typescript
const receipt = await blockchainService.getTransactionReceipt("0xTX_HASH");
console.log(`Block: ${receipt.blockNumber}`);
console.log(`Gas used: ${receipt.gasUsed}`);
console.log(`Status: ${receipt.status === 1 ? 'Success' : 'Failed'}`);
```

## Troubleshooting

### Error: "BLOCKCHAIN_PRIVATE_KEY not configured"

**Cause**: Private key not set or still has placeholder value

**Solution**: Update .env with your actual private key:
```env
BLOCKCHAIN_PRIVATE_KEY=0xYOUR_ACTUAL_PRIVATE_KEY
```

### Error: "Insufficient funds for gas"

**Cause**: Wallet doesn't have enough ETH for transaction

**Solution**:
1. Check balance: Visit https://sepolia.etherscan.io/address/0xYOUR_ADDRESS
2. Get more testnet ETH from faucet
3. Wait for faucet transaction to confirm (1-2 minutes)

### Error: "Contract not deployed"

**Cause**: Contract address not set in .env or contract doesn't exist at that address

**Solution**:
1. Verify deployment succeeded
2. Check contract address on Etherscan
3. Update .env with correct address
4. Restart backend

### Error: "Network connection failed"

**Cause**: RPC provider is down or URL is incorrect

**Solution**:
1. Test RPC URL: `curl https://sepolia.infura.io/v3/YOUR_PROJECT_ID`
2. Try alternative RPC provider
3. Check Infura project status

### Error: "nonce too low"

**Cause**: Transaction nonce conflict (usually from multiple deployments)

**Solution**:
1. Wait a few minutes and retry
2. Or clear pending transactions in MetaMask
3. Or use `--reset` flag: `npx hardhat run scripts/deploy.ts --network sepolia --reset`

### Compilation Errors

**Error**: "Solidity version mismatch"

**Solution**: Ensure all contracts use `pragma solidity ^0.8.24;`

**Error**: "Contract size exceeds limit"

**Solution**: Enable optimizer in hardhat.config.ts (already enabled with 200 runs)

## Security Best Practices

### Development Environment
- ✅ Use separate wallet for development
- ✅ Never use mainnet private key in development
- ✅ Keep .env out of version control (.gitignore)
- ✅ Use environment variables (never hardcode keys)
- ✅ Use testnet for all testing

### Production Deployment (Future)
- 🔒 Use hardware wallet or KMS for private key management
- 🔒 Implement multi-signature wallets for critical operations
- 🔒 Set up monitoring and alerting for wallet balance
- 🔒 Conduct security audit of smart contracts
- 🔒 Implement rate limiting on blockchain operations
- 🔒 Use access control for contract administrative functions
- 🔒 Test extensively on testnet before mainnet deployment

### Smart Contract Security
- ✅ Contracts use latest Solidity version (0.8.24)
- ✅ All inputs validated (require statements)
- ✅ Events emitted for all state changes
- ✅ No use of delegatecall or selfdestruct
- ✅ No unchecked external calls
- ⚠️ TODO: Add access control (Ownable/AccessControl)
- ⚠️ TODO: Add pausable functionality for emergencies
- ⚠️ TODO: Add upgrade mechanism (proxy pattern)

## Network Configuration Reference

### Sepolia Testnet (Primary)
- **Chain ID**: 11155111
- **RPC**: https://sepolia.infura.io/v3/YOUR_PROJECT_ID
- **Explorer**: https://sepolia.etherscan.io
- **Faucet**: https://sepoliafaucet.com
- **Use Case**: Primary testnet for development and staging

### Goerli Testnet (Alternative)
- **Chain ID**: 5
- **RPC**: https://goerli.infura.io/v3/YOUR_PROJECT_ID
- **Explorer**: https://goerli.etherscan.io
- **Faucet**: https://goerlifaucet.com
- **Note**: Being deprecated, use Sepolia instead

### Ethereum Mainnet (Production)
- **Chain ID**: 1
- **RPC**: https://mainnet.infura.io/v3/YOUR_PROJECT_ID
- **Explorer**: https://etherscan.io
- **WARNING**: Real money, test thoroughly first!

### Local Network (Development)
- **Chain ID**: 31337
- **RPC**: http://localhost:8545
- **Use Case**: Fast local testing without gas costs

## Cost Estimation

### Gas Costs (Sepolia Testnet)
All costs are approximate and depend on network congestion:

**Contract Deployment**:
- MedicalRecordRegistry: ~1,500,000 gas (~0.015 ETH)
- ConsentManager: ~2,000,000 gas (~0.020 ETH)
- TreatmentPlanRegistry: ~2,200,000 gas (~0.022 ETH)
- ClaimVerification: ~2,300,000 gas (~0.023 ETH)

**Transaction Costs**:
- Anchor medical record: ~100,000 gas (~0.001 ETH)
- Grant consent: ~150,000 gas (~0.0015 ETH)
- Revoke consent: ~50,000 gas (~0.0005 ETH)
- Anchor treatment plan: ~120,000 gas (~0.0012 ETH)
- Submit claim: ~130,000 gas (~0.0013 ETH)

**Monthly Operating Costs** (estimated for 1000 records/month):
- 1000 medical records: ~1 ETH
- 500 consent operations: ~0.75 ETH
- 200 treatment plans: ~0.24 ETH
- 100 claims: ~0.13 ETH
- **Total**: ~2.12 ETH/month

**Mainnet Costs** would be 100-1000x higher depending on gas prices.

## Next Steps

1. ✅ Complete this setup guide
2. ⏳ Integrate BlockchainService into HealthWalletService
3. ⏳ Add blockchain operations to API endpoints
4. ⏳ Write unit tests for smart contracts
5. ⏳ Write integration tests for BlockchainService
6. ⏳ Create admin dashboard for blockchain monitoring
7. ⏳ Implement error recovery and retry mechanisms
8. ⏳ Set up blockchain event listeners
9. ⏳ Add blockchain verification to frontend UI

## Additional Resources

### Documentation
- Hardhat Docs: https://hardhat.org/docs
- Ethers.js Docs: https://docs.ethers.org/v6/
- Solidity Docs: https://docs.soliditylang.org/
- Ethereum.org: https://ethereum.org/developers

### Tools
- Remix IDE (browser Solidity IDE): https://remix.ethereum.org/
- Hardhat Network Explorer: https://hardhat.org/hardhat-network/
- Etherscan: https://etherscan.io/

### Learning
- Solidity by Example: https://solidity-by-example.org/
- CryptoZombies: https://cryptozombies.io/
- Ethereum Development Tutorial: https://ethereum.org/en/developers/tutorials/

## Support

If you encounter issues:
1. Check the troubleshooting section above
2. Review Hardhat logs: `npx hardhat --verbose`
3. Check Etherscan for transaction details
4. Review NestJS backend logs for BlockchainService errors
5. Test contract interaction in Hardhat console

## Changelog

- **2026-01-21**: Initial blockchain integration completed
  - 4 smart contracts implemented
  - Deployment scripts created
  - BlockchainService integrated with NestJS
  - Hardhat environment configured

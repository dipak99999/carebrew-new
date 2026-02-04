import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ethers } from 'ethers';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class BlockchainService implements OnModuleInit {
  private readonly logger = new Logger(BlockchainService.name);
  private provider: ethers.Provider;
  private wallet: ethers.Wallet;
  private medicalRecordContract: ethers.Contract;
  private consentContract: ethers.Contract;
  private treatmentContract: ethers.Contract;
  private claimContract: ethers.Contract;

  constructor(private configService: ConfigService) {}

  /**
   * Initialize blockchain connection and contracts on module init
   */
  async onModuleInit() {
    try {
      await this.initializeBlockchain();
      this.logger.log('✅ Blockchain service initialized successfully');
    } catch (error) {
      this.logger.error('❌ Failed to initialize blockchain service:', error.message);
      this.logger.warn('⚠️  Blockchain features will not be available');
    }
  }

  /**
   * Initialize provider, wallet, and contract instances
   */
  private async initializeBlockchain() {
    // Get configuration
    const network = this.configService.get('BLOCKCHAIN_NETWORK') || 'sepolia';
    const privateKey = this.configService.get('BLOCKCHAIN_PRIVATE_KEY');

    if (!privateKey || privateKey === 'YOUR_PRIVATE_KEY_HERE') {
      throw new Error('BLOCKCHAIN_PRIVATE_KEY not configured in .env file');
    }

    // Initialize provider based on network
    this.provider = this.getProvider(network);

    // Initialize wallet
    this.wallet = new ethers.Wallet(privateKey, this.provider);
    this.logger.log(`🔑 Wallet initialized: ${this.wallet.address}`);

    // Get network info
    const networkInfo = await this.provider.getNetwork();
    this.logger.log(`🌐 Connected to network: ${networkInfo.name} (Chain ID: ${networkInfo.chainId})`);

    // Initialize contracts
    await this.initializeContracts();
  }

  /**
   * Get provider based on network name
   */
  private getProvider(network: string): ethers.Provider {
    switch (network.toLowerCase()) {
      case 'sepolia':
        const sepoliaRpc = this.configService.get('SEPOLIA_RPC_URL');
        return new ethers.JsonRpcProvider(sepoliaRpc);

      case 'goerli':
        const goerliRpc = this.configService.get('GOERLI_RPC_URL');
        return new ethers.JsonRpcProvider(goerliRpc);

      case 'mainnet':
        const mainnetRpc = this.configService.get('MAINNET_RPC_URL');
        return new ethers.JsonRpcProvider(mainnetRpc);

      case 'localhost':
      case 'hardhat':
        return new ethers.JsonRpcProvider('http://localhost:8545');

      default:
        throw new Error(`Unsupported network: ${network}`);
    }
  }

  /**
   * Initialize contract instances
   */
  private async initializeContracts() {
    // Get contract addresses from config
    const medicalRecordAddress = this.configService.get('CONTRACT_ADDRESS_MEDICAL_RECORD');
    const consentAddress = this.configService.get('CONTRACT_ADDRESS_CONSENT');
    const treatmentAddress = this.configService.get('CONTRACT_ADDRESS_TREATMENT');
    const claimAddress = this.configService.get('CONTRACT_ADDRESS_CLAIM');

    // Load ABIs
    const { medicalRecordABI, consentABI, treatmentABI, claimABI } = this.loadABIs();

    // Initialize contracts
    if (medicalRecordAddress) {
      this.medicalRecordContract = new ethers.Contract(medicalRecordAddress, medicalRecordABI, this.wallet);
      this.logger.log(`📄 MedicalRecordRegistry connected: ${medicalRecordAddress}`);
    }

    if (consentAddress) {
      this.consentContract = new ethers.Contract(consentAddress, consentABI, this.wallet);
      this.logger.log(`📄 ConsentManager connected: ${consentAddress}`);
    }

    if (treatmentAddress) {
      this.treatmentContract = new ethers.Contract(treatmentAddress, treatmentABI, this.wallet);
      this.logger.log(`📄 TreatmentPlanRegistry connected: ${treatmentAddress}`);
    }

    if (claimAddress) {
      this.claimContract = new ethers.Contract(claimAddress, claimABI, this.wallet);
      this.logger.log(`📄 ClaimVerification connected: ${claimAddress}`);
    }
  }

  /**
   * Load contract ABIs from artifacts
   */
  private loadABIs() {
    const artifactsPath = path.join(process.cwd(), 'artifacts', 'contracts');

    try {
      const medicalRecordABI = JSON.parse(
        fs.readFileSync(path.join(artifactsPath, 'MedicalRecordRegistry.sol', 'MedicalRecordRegistry.json'), 'utf8')
      ).abi;

      const consentABI = JSON.parse(
        fs.readFileSync(path.join(artifactsPath, 'ConsentManager.sol', 'ConsentManager.json'), 'utf8')
      ).abi;

      const treatmentABI = JSON.parse(
        fs.readFileSync(path.join(artifactsPath, 'TreatmentPlanRegistry.sol', 'TreatmentPlanRegistry.json'), 'utf8')
      ).abi;

      const claimABI = JSON.parse(
        fs.readFileSync(path.join(artifactsPath, 'ClaimVerification.sol', 'ClaimVerification.json'), 'utf8')
      ).abi;

      return { medicalRecordABI, consentABI, treatmentABI, claimABI };
    } catch (error) {
      this.logger.error('Failed to load contract ABIs. Make sure contracts are compiled.', error);
      throw error;
    }
  }

  /**
   * Anchor a medical record hash to the blockchain
   * @param recordId Database record ID
   * @param recordHash Hash of the medical record
   * @param patientAddress Patient's Ethereum address
   * @param category Record category
   * @returns Transaction hash
   */
  async anchorMedicalRecord(
    recordId: string,
    recordHash: string,
    patientAddress: string,
    category: string
  ): Promise<string> {
    try {
      if (!this.medicalRecordContract) {
        throw new Error('MedicalRecordRegistry contract not initialized');
      }

      this.logger.log(`🔗 Anchoring medical record ${recordId} to blockchain...`);

      // Convert hex hash to bytes32 (hash is already 32 bytes in hex format)
      const hashBytes32 = recordHash.startsWith('0x') ? recordHash : '0x' + recordHash;

      // Call smart contract
      const tx = await this.medicalRecordContract.anchorRecord(
        recordId,
        hashBytes32,
        patientAddress,
        category
      );

      this.logger.log(`⏳ Transaction submitted: ${tx.hash}`);

      // Wait for confirmation
      const receipt = await tx.wait();
      this.logger.log(`✅ Medical record anchored! Block: ${receipt.blockNumber}, Gas used: ${receipt.gasUsed}`);

      return tx.hash;
    } catch (error) {
      this.logger.error(`Failed to anchor medical record ${recordId}:`, error.message);
      throw error;
    }
  }

  /**
   * Verify a medical record hash on the blockchain
   * @param recordId Database record ID
   * @param recordHash Hash to verify
   * @returns True if hash matches blockchain record
   */
  async verifyMedicalRecord(recordId: string, recordHash: string): Promise<boolean> {
    try {
      if (!this.medicalRecordContract) {
        throw new Error('MedicalRecordRegistry contract not initialized');
      }

      // Convert hex hash to bytes32 (hash is already 32 bytes in hex format)
      const hashBytes32 = recordHash.startsWith('0x') ? recordHash : '0x' + recordHash;

      // Call smart contract verify method
      const isValid = await this.medicalRecordContract.verifyRecord(recordId, hashBytes32);

      this.logger.log(`🔍 Medical record ${recordId} verification: ${isValid ? 'VALID' : 'INVALID'}`);

      return isValid;
    } catch (error) {
      this.logger.error(`Failed to verify medical record ${recordId}:`, error.message);
      return false;
    }
  }

  /**
   * Grant consent on blockchain
   * @param consentId Consent ID
   * @param patientAddress Patient's address
   * @param providerAddress Provider's address
   * @param recordId Medical record ID
   * @param expiresAt Expiration timestamp
   * @param purpose Purpose of access
   * @param consentHash Hash of consent document
   * @returns Transaction hash
   */
  async grantConsent(
    consentId: string,
    patientAddress: string,
    providerAddress: string,
    recordId: string,
    expiresAt: number,
    purpose: string,
    consentHash: string
  ): Promise<string> {
    try {
      if (!this.consentContract) {
        throw new Error('ConsentManager contract not initialized');
      }

      this.logger.log(`🔗 Granting consent ${consentId} on blockchain...`);

      // Convert hex hash to bytes32 (hash is already 32 bytes in hex format)
      const hashBytes32 = consentHash.startsWith('0x') ? consentHash : '0x' + consentHash;

      const tx = await this.consentContract.grantConsent(
        consentId,
        patientAddress,
        providerAddress,
        recordId,
        expiresAt,
        purpose,
        hashBytes32
      );

      this.logger.log(`⏳ Transaction submitted: ${tx.hash}`);

      const receipt = await tx.wait();
      this.logger.log(`✅ Consent granted! Block: ${receipt.blockNumber}`);

      return tx.hash;
    } catch (error) {
      this.logger.error(`Failed to grant consent ${consentId}:`, error.message);
      throw error;
    }
  }

  /**
   * Revoke consent on blockchain
   * @param consentId Consent ID
   * @param reason Reason for revocation
   * @returns Transaction hash
   */
  async revokeConsent(consentId: string, reason: string): Promise<string> {
    try {
      if (!this.consentContract) {
        throw new Error('ConsentManager contract not initialized');
      }

      this.logger.log(`🔗 Revoking consent ${consentId} on blockchain...`);

      const tx = await this.consentContract.revokeConsent(consentId, reason);

      const receipt = await tx.wait();
      this.logger.log(`✅ Consent revoked! Block: ${receipt.blockNumber}`);

      return tx.hash;
    } catch (error) {
      this.logger.error(`Failed to revoke consent ${consentId}:`, error.message);
      throw error;
    }
  }

  /**
   * Anchor treatment plan to blockchain
   * @param planId Plan ID
   * @param planHash Hash of treatment plan
   * @param patientAddress Patient's address
   * @param providerAddress Provider's address
   * @param estimatedCost Estimated cost in wei
   * @param procedure Procedure name
   * @returns Transaction hash
   */
  async anchorTreatmentPlan(
    planId: string,
    planHash: string,
    patientAddress: string,
    providerAddress: string,
    estimatedCost: bigint,
    procedure: string
  ): Promise<string> {
    try {
      if (!this.treatmentContract) {
        throw new Error('TreatmentPlanRegistry contract not initialized');
      }

      this.logger.log(`🔗 Anchoring treatment plan ${planId} to blockchain...`);

      // Convert hex hash to bytes32 (hash is already 32 bytes in hex format)
      const hashBytes32 = planHash.startsWith('0x') ? planHash : '0x' + planHash;

      const tx = await this.treatmentContract.anchorPlan(
        planId,
        hashBytes32,
        patientAddress,
        providerAddress,
        estimatedCost,
        procedure
      );

      const receipt = await tx.wait();
      this.logger.log(`✅ Treatment plan anchored! Block: ${receipt.blockNumber}`);

      return tx.hash;
    } catch (error) {
      this.logger.error(`Failed to anchor treatment plan ${planId}:`, error.message);
      throw error;
    }
  }

  /**
   * Submit insurance claim to blockchain
   * @param claimId Claim ID
   * @param claimHash Hash of claim details
   * @param patientAddress Patient's address
   * @param insurerAddress Insurer's address
   * @param treatmentId Related treatment ID
   * @param amountClaimed Amount claimed in wei
   * @param proofHash Hash of supporting documents
   * @returns Transaction hash
   */
  async submitClaim(
    claimId: string,
    claimHash: string,
    patientAddress: string,
    insurerAddress: string,
    treatmentId: string,
    amountClaimed: bigint,
    proofHash: string
  ): Promise<string> {
    try {
      if (!this.claimContract) {
        throw new Error('ClaimVerification contract not initialized');
      }

      this.logger.log(`🔗 Submitting claim ${claimId} to blockchain...`);

      // Convert hex hashes to bytes32 (hashes are already 32 bytes in hex format)
      const claimHashBytes32 = claimHash.startsWith('0x') ? claimHash : '0x' + claimHash;
      const proofHashBytes32 = proofHash.startsWith('0x') ? proofHash : '0x' + proofHash;

      const tx = await this.claimContract.submitClaim(
        claimId,
        claimHashBytes32,
        patientAddress,
        insurerAddress,
        treatmentId,
        amountClaimed,
        proofHashBytes32
      );

      const receipt = await tx.wait();
      this.logger.log(`✅ Claim submitted! Block: ${receipt.blockNumber}`);

      return tx.hash;
    } catch (error) {
      this.logger.error(`Failed to submit claim ${claimId}:`, error.message);
      throw error;
    }
  }

  /**
   * Get transaction receipt
   * @param txHash Transaction hash
   * @returns Transaction receipt
   */
  async getTransactionReceipt(txHash: string) {
    try {
      const receipt = await this.provider.getTransactionReceipt(txHash);
      return receipt;
    } catch (error) {
      this.logger.error(`Failed to get transaction receipt for ${txHash}:`, error.message);
      throw error;
    }
  }

  /**
   * Get current gas price
   * @returns Gas price in wei
   */
  async getGasPrice() {
    try {
      const feeData = await this.provider.getFeeData();
      return feeData.gasPrice;
    } catch (error) {
      this.logger.error('Failed to get gas price:', error.message);
      throw error;
    }
  }

  /**
   * Get wallet balance
   * @returns Balance in ETH
   */
  async getBalance(): Promise<string> {
    try {
      const balance = await this.provider.getBalance(this.wallet.address);
      return ethers.formatEther(balance);
    } catch (error) {
      this.logger.error('Failed to get wallet balance:', error.message);
      throw error;
    }
  }
}

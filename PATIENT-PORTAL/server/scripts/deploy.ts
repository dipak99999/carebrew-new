import { ethers } from "hardhat";
import * as fs from "fs";
import * as path from "path";

/**
 * Deployment script for Patient Portal smart contracts
 * Deploys all 4 contracts to the configured network
 */
async function main() {
  console.log("🚀 Starting Patient Portal Smart Contract Deployment...\n");

  // Get deployer account
  const [deployer] = await ethers.getSigners();
  console.log("📝 Deploying contracts with account:", deployer.address);

  // Get account balance
  const balance = await ethers.provider.getBalance(deployer.address);
  console.log("💰 Account balance:", ethers.formatEther(balance), "ETH\n");

  // Check if we have enough balance (at least 0.1 ETH for testnets)
  if (balance < ethers.parseEther("0.01")) {
    console.warn("⚠️  WARNING: Low balance! You may need more ETH for deployment.");
    console.warn("   Get testnet ETH from:");
    console.warn("   Sepolia: https://sepoliafaucet.com/");
    console.warn("   Goerli: https://goerlifaucet.com/\n");
  }

  // Deploy contracts
  const deployedContracts: {
    [key: string]: { address: string; name: string };
  } = {};

  try {
    // 1. Deploy MedicalRecordRegistry
    console.log("📄 Deploying MedicalRecordRegistry...");
    const MedicalRecordRegistry = await ethers.getContractFactory(
      "MedicalRecordRegistry"
    );
    const medicalRecordRegistry = await MedicalRecordRegistry.deploy();
    await medicalRecordRegistry.waitForDeployment();
    const medicalRecordAddress = await medicalRecordRegistry.getAddress();
    console.log("✅ MedicalRecordRegistry deployed to:", medicalRecordAddress);
    deployedContracts.medicalRecord = {
      address: medicalRecordAddress,
      name: "MedicalRecordRegistry",
    };

    // 2. Deploy ConsentManager
    console.log("\n📄 Deploying ConsentManager...");
    const ConsentManager = await ethers.getContractFactory("ConsentManager");
    const consentManager = await ConsentManager.deploy();
    await consentManager.waitForDeployment();
    const consentAddress = await consentManager.getAddress();
    console.log("✅ ConsentManager deployed to:", consentAddress);
    deployedContracts.consent = {
      address: consentAddress,
      name: "ConsentManager",
    };

    // 3. Deploy TreatmentPlanRegistry
    console.log("\n📄 Deploying TreatmentPlanRegistry...");
    const TreatmentPlanRegistry = await ethers.getContractFactory(
      "TreatmentPlanRegistry"
    );
    const treatmentPlanRegistry = await TreatmentPlanRegistry.deploy();
    await treatmentPlanRegistry.waitForDeployment();
    const treatmentAddress = await treatmentPlanRegistry.getAddress();
    console.log("✅ TreatmentPlanRegistry deployed to:", treatmentAddress);
    deployedContracts.treatment = {
      address: treatmentAddress,
      name: "TreatmentPlanRegistry",
    };

    // 4. Deploy ClaimVerification
    console.log("\n📄 Deploying ClaimVerification...");
    const ClaimVerification = await ethers.getContractFactory(
      "ClaimVerification"
    );
    const claimVerification = await ClaimVerification.deploy();
    await claimVerification.waitForDeployment();
    const claimAddress = await claimVerification.getAddress();
    console.log("✅ ClaimVerification deployed to:", claimAddress);
    deployedContracts.claim = {
      address: claimAddress,
      name: "ClaimVerification",
    };

    // Save deployment addresses
    console.log("\n💾 Saving deployment addresses...");
    const deploymentsPath = path.join(__dirname, "../deployments");
    if (!fs.existsSync(deploymentsPath)) {
      fs.mkdirSync(deploymentsPath, { recursive: true });
    }

    const network = await ethers.provider.getNetwork();
    const deploymentData = {
      network: {
        name: network.name,
        chainId: Number(network.chainId),
      },
      deployer: deployer.address,
      deployedAt: new Date().toISOString(),
      contracts: deployedContracts,
    };

    const fileName = `deployment-${network.name}-${Date.now()}.json`;
    const filePath = path.join(deploymentsPath, fileName);
    fs.writeFileSync(filePath, JSON.stringify(deploymentData, null, 2));
    console.log("✅ Deployment data saved to:", filePath);

    // Save latest deployment addresses
    const latestPath = path.join(deploymentsPath, `latest-${network.name}.json`);
    fs.writeFileSync(latestPath, JSON.stringify(deploymentData, null, 2));
    console.log("✅ Latest deployment saved to:", latestPath);

    // Print .env configuration
    console.log("\n📋 Update your .env file with these contract addresses:");
    console.log("================================================");
    console.log(`CONTRACT_ADDRESS_MEDICAL_RECORD=${medicalRecordAddress}`);
    console.log(`CONTRACT_ADDRESS_CONSENT=${consentAddress}`);
    console.log(`CONTRACT_ADDRESS_TREATMENT=${treatmentAddress}`);
    console.log(`CONTRACT_ADDRESS_CLAIM=${claimAddress}`);
    console.log("================================================\n");

    // Print summary
    console.log("🎉 Deployment Summary:");
    console.log("================================================");
    console.log(`Network: ${network.name} (Chain ID: ${network.chainId})`);
    console.log(`Deployer: ${deployer.address}`);
    console.log(`\nContracts Deployed:`);
    Object.entries(deployedContracts).forEach(([key, value]) => {
      console.log(`  ${value.name}: ${value.address}`);
    });
    console.log("================================================\n");

    console.log("✅ All contracts deployed successfully!");
    console.log("\nNext steps:");
    console.log("1. Update your .env file with the contract addresses above");
    console.log("2. Verify contracts on Etherscan (optional):");
    console.log(`   npx hardhat verify --network ${network.name} ${medicalRecordAddress}`);
    console.log("3. Restart your NestJS backend to use the new contracts\n");
  } catch (error) {
    console.error("\n❌ Deployment failed:", error);
    process.exit(1);
  }
}

// Execute deployment
main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

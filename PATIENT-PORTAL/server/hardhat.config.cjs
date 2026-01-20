require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config();

/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  solidity: {
    version: "0.8.24",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200,
      },
    },
  },
  networks: {
    // Local Hardhat network for development
    hardhat: {
      chainId: 31337,
    },
    // Sepolia testnet (recommended)
    sepolia: {
      url: process.env.SEPOLIA_RPC_URL || "https://rpc.sepolia.org",
      accounts:
        process.env.BLOCKCHAIN_PRIVATE_KEY &&
        process.env.BLOCKCHAIN_PRIVATE_KEY !== "YOUR_PRIVATE_KEY_HERE" &&
        process.env.BLOCKCHAIN_PRIVATE_KEY.length === 66
          ? [process.env.BLOCKCHAIN_PRIVATE_KEY]
          : [],
      chainId: 11155111,
    },
    // Goerli testnet (alternative - being deprecated)
    goerli: {
      url: process.env.GOERLI_RPC_URL || "https://rpc.goerli.io",
      accounts:
        process.env.BLOCKCHAIN_PRIVATE_KEY &&
        process.env.BLOCKCHAIN_PRIVATE_KEY !== "YOUR_PRIVATE_KEY_HERE" &&
        process.env.BLOCKCHAIN_PRIVATE_KEY.length === 66
          ? [process.env.BLOCKCHAIN_PRIVATE_KEY]
          : [],
      chainId: 5,
    },
    // Ethereum mainnet (for production - use with caution!)
    mainnet: {
      url: process.env.MAINNET_RPC_URL || "https://eth.llamarpc.com",
      accounts:
        process.env.BLOCKCHAIN_PRIVATE_KEY &&
        process.env.BLOCKCHAIN_PRIVATE_KEY !== "YOUR_PRIVATE_KEY_HERE" &&
        process.env.BLOCKCHAIN_PRIVATE_KEY.length === 66
          ? [process.env.BLOCKCHAIN_PRIVATE_KEY]
          : [],
      chainId: 1,
    },
  },
  etherscan: {
    // API key for contract verification on Etherscan
    apiKey: process.env.ETHERSCAN_API_KEY || "",
  },
  paths: {
    sources: "./contracts",
    tests: "./test/contracts",
    cache: "./cache/hardhat",
    artifacts: "./artifacts",
  },
  gasReporter: {
    enabled: process.env.REPORT_GAS === "true",
    currency: "USD",
    coinmarketcap: process.env.COINMARKETCAP_API_KEY,
  },
};

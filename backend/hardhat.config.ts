import { HardhatUserConfig } from "hardhat/config";
import "@nomicfoundation/hardhat-toolbox";
import 'hardhat-deploy';
import * as dotenv from 'dotenv';

dotenv.config();

const PRIVATE_KEY = process.env.PRIVATE_KEY || "";

// Dynamically build networks to avoid undefined entries
const networks: Record<string, any> = { hardhat: {} };
if (process.env.SEPOLIA_RPC_URL) {
  networks.sepolia = {
    url: process.env.SEPOLIA_RPC_URL,
    chainId: 11155111,
    accounts: PRIVATE_KEY ? [PRIVATE_KEY] : []
  };
}
if (process.env.AMOY_RPC_URL) {
  networks.polygonAmoy = {
    url: process.env.AMOY_RPC_URL,
    chainId: 80002,
    accounts: PRIVATE_KEY ? [PRIVATE_KEY] : []
  };
}
if (process.env.BASE_SEPOLIA_RPC_URL) {
  networks.baseSepolia = {
    url: process.env.BASE_SEPOLIA_RPC_URL,
    chainId: 84532,
    accounts: PRIVATE_KEY ? [PRIVATE_KEY] : []
  };
}

const config: HardhatUserConfig = {
  solidity: { version: "0.8.23", settings: { optimizer: { enabled: true, runs: 200 } } },
  defaultNetwork: 'hardhat',
  networks,
  namedAccounts: { deployer: { default: 0 } },
  etherscan: {
    apiKey: process.env.ETHERSCAN_API_KEY || "",
    customChains: [
      {
        network: 'sepolia',
        chainId: 11155111,
        urls: {
          apiURL: 'https://api.etherscan.io/v2/api',
          browserURL: 'https://sepolia.etherscan.io'
        }
      }
    ]
  },
  typechain: { outDir: "typechain-types", target: "ethers-v6" }
};

export default config;

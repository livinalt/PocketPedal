import "@fhevm/hardhat-plugin";
import "@nomicfoundation/hardhat-chai-matchers";
import "@nomicfoundation/hardhat-ethers";
import type { HardhatUserConfig } from "hardhat/config";

const sepoliaRpcUrl = process.env.SEPOLIA_RPC_URL;
const deployerPrivateKey = process.env.DEPLOYER_PRIVATE_KEY;

const config: HardhatUserConfig = {
  defaultNetwork: "hardhat",
  solidity: {
    version: "0.8.27",
    settings: {
      optimizer: { enabled: true, runs: 800 },
      viaIR: true,
      evmVersion: "cancun",
      metadata: { bytecodeHash: "none" }
    }
  },
  networks: {
    hardhat: { chainId: 31337 },
    ...(sepoliaRpcUrl ? {
      sepolia: {
        chainId: 11155111,
        url: sepoliaRpcUrl,
        // An empty signer list intentionally prevents accidental deployment
        // with Hardhat's publicly-known development mnemonic.
        accounts: deployerPrivateKey ? [deployerPrivateKey] : []
      }
    } : {})
  },
  paths: {
    sources: "./contracts",
    tests: "./test",
    cache: "./cache",
    artifacts: "./artifacts"
  }
};

export default config;

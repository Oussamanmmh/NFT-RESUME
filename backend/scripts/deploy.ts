import { ethers, run } from "hardhat";

async function main() {
  const NAME = process.env.CONTRACT_NAME || 'ResumeNFT';
  const SYMBOL = process.env.CONTRACT_SYMBOL || 'RESUME';
  const CONTRACT_METADATA_URI = process.env.CONTRACT_METADATA_URI || '';

  const factory = await ethers.getContractFactory("ResumeNFT");
  const contract = await factory.deploy(NAME, SYMBOL, CONTRACT_METADATA_URI);
  await contract.waitForDeployment();

  const address = await contract.getAddress();
  console.log(`ResumeNFT deployed to: ${address}`);

  if (process.env.VERIFY === 'true' && process.env.SEPOLIA_RPC_URL) {
    console.log('Waiting for block confirmations before verification...');
    await contract.deploymentTransaction()?.wait(5);
    try {
      await run('verify:verify', {
        address,
        constructorArguments: [NAME, SYMBOL, CONTRACT_METADATA_URI]
      });
      console.log('Verified on Etherscan');
    } catch (err: any) {
      console.error('Verification failed:', err.message);
    }
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

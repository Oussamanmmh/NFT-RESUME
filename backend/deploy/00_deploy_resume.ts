import { HardhatRuntimeEnvironment } from 'hardhat/types';
import { DeployFunction } from 'hardhat-deploy/types';

const func: DeployFunction = async function (hre: HardhatRuntimeEnvironment) {
  // cast to any to access plugin-injected fields without TS error
  const anyHre: any = hre;
  const { deployments, getNamedAccounts, network, run } = anyHre;
  const { deploy, log } = deployments;
  const { deployer } = await getNamedAccounts();

  const name = process.env.CONTRACT_NAME || 'ResumeNFT';
  const symbol = process.env.CONTRACT_SYMBOL || 'RESUME';
  const contractMetadata = process.env.CONTRACT_METADATA_URI || '';

  log(`Deploying ResumeNFT to network: ${network.name} with deployer ${deployer}`);

  const waitConfs = network.name === 'sepolia' ? 5 : 0;
  const result = await deploy('ResumeNFT', {
    from: deployer,
    args: [name, symbol, contractMetadata],
    log: true,
    waitConfirmations: waitConfs
  });

  log(`ResumeNFT deployed at: ${result.address}`);

  const canVerify = network.name !== 'hardhat' && network.name !== 'localhost' && !!process.env.ETHERSCAN_API_KEY;
  if (canVerify) {
    try {
      log('Verifying contract...');
      await run('verify:verify', {
        address: result.address,
        constructorArguments: [name, symbol, contractMetadata],
        contract: 'contracts/ResumeNFT.sol:ResumeNFT'
      });
      log('Verification successful.');
    } catch (e: any) {
      if (e.message && e.message.includes('Already Verified')) {
        log('Already verified.');
      } else {
        log(`Verification failed: ${e.message || e}`);
      }
    }
  } else {
    log('Skipping verification (missing API key or local network).');
  }
};

export default func;
func.tags = ['ResumeNFT'];

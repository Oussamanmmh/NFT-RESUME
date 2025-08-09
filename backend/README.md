# Resume NFT Smart Contract Backend

Hardhat + TypeScript project for the Resume NFT platform.

## Features

- Solidity 0.8.23
- ERC721 (URI storage) per-resume token
- Per-wallet mint limit (default 1, configurable)
- Contract-level metadata URI (for marketplaces)
- TypeChain (ethers v6)
- Etherscan/Polygonscan verification ready

## Setup

```bash
cd backend
npm install
cp .env.example .env
# fill in PRIVATE_KEY and RPC URLs
```

## Compile

```bash
npx hardhat compile
```

## Test

```bash
npx hardhat test
```

## Deploy (local)

```bash
npx hardhat node &
# in another shell
npx hardhat run scripts/deploy.ts --network localhost
```

## Deploy (Sepolia example)

Set PRIVATE_KEY + SEPOLIA_RPC_URL in .env then:

```bash
npx hardhat run scripts/deploy.ts --network sepolia
```

## Verify (Sepolia)

Add ETHERSCAN_API_KEY and run with VERIFY=true environment variable:

```bash
VERIFY=true npx hardhat run scripts/deploy.ts --network sepolia
```

## Frontend Integration

After deployment, copy the contract address to a NEXT_PUBLIC_RESUME_NFT_CONTRACT env variable in the frontend and import the generated ABI JSON from `artifacts/contracts/ResumeNFT.sol/ResumeNFT.json`.

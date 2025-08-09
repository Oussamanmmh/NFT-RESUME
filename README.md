# Resume NFT DApp

Full‑stack Web3 application for minting a Resume as an ERC‑721 NFT.

## Stack

- Frontend: Next.js 14 (app dir), React, Tailwind CSS, RainbowKit + wagmi, framer‑motion, react-hot-toast
- Smart Contract: Solidity (OpenZeppelin), Hardhat + TypeScript + hardhat-deploy
- Storage: IPFS via Pinata (JSON metadata)

## Features

- Connect wallet (RainbowKit) and auto network guard (Sepolia)
- Dynamic resume form (education / experience / skills / projects)
- Live preview card
- IPFS (Pinata) metadata upload through secure server route
- Mint Resume NFT (mintResume) with per-wallet mint limit tracking (minted / maxPerWallet)
- Real-time UI update via ResumeMinted event listener
- Contract deployed & verified on Sepolia

## Contract

`contracts/ResumeNFT.sol` implements:

- `mintResume(string tokenURI)`
- Per-wallet mint limit (`maxPerWallet`, `minted(address)`)
- Events: `ResumeMinted(address to, uint256 tokenId, string tokenURI)`

Address (Sepolia): set in `.env.local` as `NEXT_PUBLIC_RESUME_NFT_CONTRACT`.

## Directory Overview

```
backend/            Hardhat project
app/                Next.js (App Router)
components/         React components (MintResume, ResumeForm, ResumeCard)
abi/                Contract ABI subset for frontend
app/api/upload-metadata/route.ts   Pinata upload endpoint
```

## Environment Variables

Create `backend/.env` (NOT committed):

```
PRIVATE_KEY=your_deployer_private_key
SEPOLIA_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/<alchemy_key>
ETHERSCAN_API_KEY=your_etherscan_key
PINATA_JWT=your_pinata_jwt
CONTRACT_NAME=ResumeNFT
CONTRACT_SYMBOL=RESUME
CONTRACT_METADATA_URI=
```

Create project root `.env.local` (frontend):

```
NEXT_PUBLIC_WC_PROJECT_ID=<walletconnect_project_id>
NEXT_PUBLIC_ALCHEMY_ID=<public_alchemy_id_or_same>
NEXT_PUBLIC_CHAIN_ID=11155111
NEXT_PUBLIC_RESUME_NFT_CONTRACT=<deployed_contract_address>
```

## Install & Run

From project root (frontend + backend share node_modules):

```
npm install
```

Backend compile / deploy (in `backend/` dir):

```
npx hardhat deploy --network sepolia
```

Frontend dev server (root):

```
npm run dev
```

Open http://localhost:3000

## Mint Flow

1. User fills resume form
2. On mint: frontend POSTs resume JSON to `/api/upload-metadata`
3. Server route uploads JSON to Pinata (`pinJSONToIPFS`) using `PINATA_JWT`
4. Receives CID -> constructs `ipfs://CID` tokenURI
5. Calls `mintResume(tokenURI)` on contract
6. Event `ResumeMinted` triggers UI refresh

## Adding Pinata

- Generate a Pinata JWT (Scoped to pinning)
- Store ONLY in `backend/.env` as `PINATA_JWT`
- Never expose API Key/Secret or JWT to frontend

## Security Notes

- Rotate any leaked private keys / Pinata keys
- Do not commit `.env` / `.env.local`
- Consider adding form validation & input sanitization

## Possible Enhancements

- Owner/admin panel (setMaxPerWallet, setContractMetadataURI) if implemented in contract
- Image upload (pinFileToIPFS) and reference via `image` field in metadata
- Gallery of owned NFTs (add enumerable support or track events client-side)
- Better metadata schema (add timestamps, versioning)
- Off-chain signature authorization or allowlist gating
- Transaction history component
- Unit/integration tests for event & IPFS path

## Scripts (backend)

Common:

```
npx hardhat compile
npx hardhat test
npx hardhat deploy --network sepolia
```

## ABI Updates

If contract changes: recompile, copy updated ABI from `backend/deployments/<network>/ResumeNFT.json` into `abi/ResumeNFT.json` (or automate a copy script).

## License

MIT (adjust as needed).

## Status

MVP complete (full stack). Production hardening pending optional enhancements listed above.

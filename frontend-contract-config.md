# Frontend / Backend Compatibility Checklist

## Environment Variables (Frontend)

Set these in a `.env.local` at project root (Next.js):

```
NEXT_PUBLIC_WC_PROJECT_ID=your_walletconnect_project_id
NEXT_PUBLIC_ALCHEMY_ID=your_alchemy_key
NEXT_PUBLIC_RESUME_NFT_CONTRACT=0xDeployedAddress
NEXT_PUBLIC_CHAIN_ID=11155111 # e.g. Sepolia
```

## Contract Functions Used / To Use

- mintResume(string tokenURI) -> uint256 tokenId
  - Frontend will upload resume JSON (IPFS) and call this.
- public view:
  - maxPerWallet() -> uint256
  - minted(address) -> uint256 already minted by user
  - nextTokenId() -> next id (optional display)

## ABI Import

After `npx hardhat compile`, copy or import:
`artifacts/contracts/ResumeNFT.sol/ResumeNFT.json`
Use `abi` array for wagmi.

## wagmi Hook Example

```ts
import { useWriteContract, useReadContract } from "wagmi";
import abi from "../abi/ResumeNFT.json";

const contract = {
  address: process.env.NEXT_PUBLIC_RESUME_NFT_CONTRACT as `0x${string}`,
  abi,
  chainId: Number(process.env.NEXT_PUBLIC_CHAIN_ID),
};

const { writeContract, data: hash, isPending } = useWriteContract();

function mint(tokenURI: string) {
  writeContract({ ...contract, functionName: "mintResume", args: [tokenURI] });
}
```

## Reading Mint Limit

```ts
const { data: minted } = useReadContract({
  ...contract,
  functionName: "minted",
  args: [address],
});
const { data: max } = useReadContract({
  ...contract,
  functionName: "maxPerWallet",
});
```

## IPFS Upload Flow (Suggested)

1. Collect resume form data.
2. Build metadata JSON `{ name, description, image, attributes: [...] }`.
3. Upload to IPFS via web3.storage / Pinata.
4. Get `ipfs://CID` and pass as `tokenURI` to `mintResume`.

## Error Strings to Surface

- `EmptyURI` => Show: "Metadata URI missing."
- `WalletLimit` => Show: "You already minted your resume." / or dynamic using limits.
- `ZeroMax` (admin only).

## Optional Enhancements

- Add event listener for `ResumeMinted` via wagmi `useWatchContractEvent`.
- Add owner-only admin panel to change `maxPerWallet`.
- Cache tokenURI locally after mint.

## Chain Consistency

Ensure RainbowKit chains includes the chain you deploy to (e.g., Sepolia). If missing, add import `sepolia` to Providers and include in `configureChains`.

// SPDX-License-Identifier: MIT
pragma solidity ^0.8.23;

import {ERC721} from "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import {ERC721URIStorage} from "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
import {Strings} from "@openzeppelin/contracts/utils/Strings.sol";

/**
 * @title ResumeNFT
 * @notice An ERC721 contract allowing users to mint a single on-chain (or IPFS) metadata resume NFT.
 */
contract ResumeNFT is ERC721URIStorage, Ownable {
    using Strings for uint256;

    uint256 public nextTokenId = 1;
    uint256 public maxPerWallet = 1;
    string public contractMetadataURI;

    mapping(address => uint256) public minted;

    event ResumeMinted(
        address indexed to,
        uint256 indexed tokenId,
        string tokenURI
    );
    event MaxPerWalletUpdated(uint256 newMax);
    event ContractMetadataURISet(string newURI);

    constructor(
        string memory _name,
        string memory _symbol,
        string memory _contractMetadataURI
    ) ERC721(_name, _symbol) Ownable(msg.sender) {
        contractMetadataURI = _contractMetadataURI;
    }

    /**
     * @notice Mint a resume NFT with a pre-uploaded metadata JSON (e.g., IPFS CID) passed as tokenURI.
     * Enforces per-wallet limit unless set higher by owner.
     */
    function mintResume(
        string memory tokenURI_
    ) external returns (uint256 tokenId) {
        require(bytes(tokenURI_).length > 0, "EmptyURI");
        require(minted[msg.sender] < maxPerWallet, "WalletLimit");
        tokenId = nextTokenId++;
        minted[msg.sender] += 1;
        _safeMint(msg.sender, tokenId);
        _setTokenURI(tokenId, tokenURI_);
        emit ResumeMinted(msg.sender, tokenId, tokenURI_);
    }

    function setMaxPerWallet(uint256 newMax) external onlyOwner {
        require(newMax > 0, "ZeroMax");
        maxPerWallet = newMax;
        emit MaxPerWalletUpdated(newMax);
    }

    function setContractMetadataURI(string calldata newURI) external onlyOwner {
        contractMetadataURI = newURI;
        emit ContractMetadataURISet(newURI);
    }

    /**
     * @notice OpenSea / marketplaces contract-level metadata endpoint convention.
     */
    function contractURI() external view returns (string memory) {
        return contractMetadataURI;
    }
}

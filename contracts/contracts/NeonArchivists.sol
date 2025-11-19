// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "erc721a/contracts/ERC721A.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/cryptography/MerkleProof.sol";

/**
 * @title NeonArchivists
 * @dev ERC-721A NFT contract for Neon Archivists collection
 * @notice Gas-efficient batch minting with allowlist and public sale phases
 */
contract NeonArchivists is ERC721A, Ownable, ReentrancyGuard {
    // Collection constants
    uint256 public constant MAX_SUPPLY = 7777;
    
    // Mint configuration
    uint256 public mintPrice;
    uint256 public maxPerWallet;
    uint256 public maxPerTransaction;
    
    // Sale phases
    bool public allowlistMintEnabled;
    bool public publicMintEnabled;
    
    // Allowlist
    bytes32 public merkleRoot;
    mapping(address => uint256) public allowlistMinted;
    mapping(address => uint256) public allowlistLimit;
    
    // Public mint tracking
    mapping(address => uint256) public publicMinted;
    
    // Metadata
    string private baseURI;
    
    // Events
    event MintPriceUpdated(uint256 newPrice);
    event BaseURIUpdated(string newBaseURI);
    event AllowlistMintToggled(bool enabled);
    event PublicMintToggled(bool enabled);
    event MerkleRootUpdated(bytes32 newRoot);
    
    /**
     * @param _mintPrice Initial mint price in wei
     * @param _maxPerWallet Maximum tokens per wallet for public mint
     * @param _maxPerTransaction Maximum tokens per transaction
     * @param _baseURI Base URI for token metadata
     */
    constructor(
        uint256 _mintPrice,
        uint256 _maxPerWallet,
        uint256 _maxPerTransaction,
        string memory _baseURI
    ) ERC721A("Neon Archivists", "NARCH") Ownable(msg.sender) {
        mintPrice = _mintPrice;
        maxPerWallet = _maxPerWallet;
        maxPerTransaction = _maxPerTransaction;
        baseURI = _baseURI;
    }
    
    /**
     * @dev Public mint function
     * @param quantity Number of tokens to mint
     */
    function publicMint(uint256 quantity) external payable nonReentrant {
        require(publicMintEnabled, "Public mint not enabled");
        require(quantity > 0, "Quantity must be greater than 0");
        require(quantity <= maxPerTransaction, "Exceeds max per transaction");
        require(totalSupply() + quantity <= MAX_SUPPLY, "Exceeds max supply");
        require(msg.value == mintPrice * quantity, "Incorrect payment amount");
        require(
            publicMinted[msg.sender] + quantity <= maxPerWallet,
            "Exceeds max per wallet"
        );
        
        publicMinted[msg.sender] += quantity;
        _mint(msg.sender, quantity);
    }
    
    /**
     * @dev Allowlist mint function
     * @param quantity Number of tokens to mint
     * @param proof Merkle proof for allowlist verification
     */
    function allowlistMint(
        uint256 quantity,
        bytes32[] calldata proof
    ) external payable nonReentrant {
        require(allowlistMintEnabled, "Allowlist mint not enabled");
        require(quantity > 0, "Quantity must be greater than 0");
        require(totalSupply() + quantity <= MAX_SUPPLY, "Exceeds max supply");
        require(msg.value == mintPrice * quantity, "Incorrect payment amount");
        
        // Verify merkle proof
        bytes32 leaf = keccak256(abi.encodePacked(msg.sender));
        require(
            MerkleProof.verify(proof, merkleRoot, leaf),
            "Invalid merkle proof"
        );
        
        // Check allowlist limit
        require(
            allowlistMinted[msg.sender] + quantity <= allowlistLimit[msg.sender],
            "Exceeds allowlist limit"
        );
        
        allowlistMinted[msg.sender] += quantity;
        _mint(msg.sender, quantity);
    }
    
    /**
     * @dev Reserve mint for team and partners
     * @param to Address to mint to
     * @param quantity Number of tokens to mint
     */
    function reserveMint(
        address to,
        uint256 quantity
    ) external onlyOwner {
        require(quantity > 0, "Quantity must be greater than 0");
        require(totalSupply() + quantity <= MAX_SUPPLY, "Exceeds max supply");
        _mint(to, quantity);
    }
    
    /**
     * @dev Set mint price
     * @param newPrice New mint price in wei
     */
    function setMintPrice(uint256 newPrice) external onlyOwner {
        mintPrice = newPrice;
        emit MintPriceUpdated(newPrice);
    }
    
    /**
     * @dev Set base URI for token metadata
     * @param newBaseURI New base URI
     */
    function setBaseURI(string memory newBaseURI) external onlyOwner {
        baseURI = newBaseURI;
        emit BaseURIUpdated(newBaseURI);
    }
    
    /**
     * @dev Toggle allowlist mint
     */
    function toggleAllowlistMint() external onlyOwner {
        allowlistMintEnabled = !allowlistMintEnabled;
        emit AllowlistMintToggled(allowlistMintEnabled);
    }
    
    /**
     * @dev Toggle public mint
     */
    function togglePublicMint() external onlyOwner {
        publicMintEnabled = !publicMintEnabled;
        emit PublicMintToggled(publicMintEnabled);
    }
    
    /**
     * @dev Set merkle root for allowlist
     * @param newMerkleRoot New merkle root
     */
    function setMerkleRoot(bytes32 newMerkleRoot) external onlyOwner {
        merkleRoot = newMerkleRoot;
        emit MerkleRootUpdated(newMerkleRoot);
    }
    
    /**
     * @dev Set allowlist limit for an address
     * @param address_ Address to set limit for
     * @param limit Maximum tokens this address can mint from allowlist
     */
    function setAllowlistLimit(address address_, uint256 limit) external onlyOwner {
        allowlistLimit[address_] = limit;
    }
    
    /**
     * @dev Batch set allowlist limits
     * @param addresses Array of addresses
     * @param limits Array of limits
     */
    function batchSetAllowlistLimits(
        address[] calldata addresses,
        uint256[] calldata limits
    ) external onlyOwner {
        require(
            addresses.length == limits.length,
            "Arrays length mismatch"
        );
        for (uint256 i = 0; i < addresses.length; i++) {
            allowlistLimit[addresses[i]] = limits[i];
        }
    }
    
    /**
     * @dev Withdraw contract balance
     * @param to Address to send funds to
     */
    function withdraw(address payable to) external onlyOwner {
        require(to != address(0), "Invalid address");
        uint256 balance = address(this).balance;
        require(balance > 0, "No funds to withdraw");
        (bool success, ) = to.call{value: balance}("");
        require(success, "Withdraw failed");
    }
    
    /**
     * @dev Get token URI
     * @param tokenId Token ID
     * @return Token URI
     */
    function tokenURI(
        uint256 tokenId
    ) public view virtual override returns (string memory) {
        if (!_exists(tokenId)) revert URIQueryForNonexistentToken();
        
        string memory baseURI_ = _baseURI();
        return
            bytes(baseURI_).length != 0
                ? string(abi.encodePacked(baseURI_, _toString(tokenId), ".json"))
                : "";
    }
    
    /**
     * @dev Get base URI
     * @return Base URI
     */
    function _baseURI() internal view override returns (string memory) {
        return baseURI;
    }
    
    /**
     * @dev Start token ID (ERC721A starts at 0)
     */
    function _startTokenId() internal pure override returns (uint256) {
        return 1;
    }
}


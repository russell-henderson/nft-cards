import { expect } from "chai";
import { ethers } from "hardhat";
import { NeonArchivists } from "../typechain-types";
import { SignerWithAddress } from "@nomicfoundation/hardhat-ethers/signers";
import { MerkleTree } from "merkletreejs";
import keccak256 from "keccak256";

describe("NeonArchivists", function () {
  let contract: NeonArchivists;
  let owner: SignerWithAddress;
  let user1: SignerWithAddress;
  let user2: SignerWithAddress;
  let treasury: SignerWithAddress;

  const MINT_PRICE = ethers.parseEther("0.01");
  const MAX_PER_WALLET = 5;
  const MAX_PER_TRANSACTION = 3;
  const BASE_URI = "https://api.neonarchivists.xyz/metadata/";

  beforeEach(async function () {
    [owner, user1, user2, treasury] = await ethers.getSigners();

    const NeonArchivistsFactory = await ethers.getContractFactory(
      "NeonArchivists"
    );
    contract = await NeonArchivistsFactory.deploy(
      MINT_PRICE,
      MAX_PER_WALLET,
      MAX_PER_TRANSACTION,
      BASE_URI
    );
    await contract.waitForDeployment();
  });

  describe("Deployment", function () {
    it("Should set correct initial values", async function () {
      expect(await contract.mintPrice()).to.equal(MINT_PRICE);
      expect(await contract.maxPerWallet()).to.equal(MAX_PER_WALLET);
      expect(await contract.maxPerTransaction()).to.equal(MAX_PER_TRANSACTION);
      expect(await contract.MAX_SUPPLY()).to.equal(7777);
    });

    it("Should set owner correctly", async function () {
      expect(await contract.owner()).to.equal(owner.address);
    });

    it("Should have correct name and symbol", async function () {
      expect(await contract.name()).to.equal("Neon Archivists");
      expect(await contract.symbol()).to.equal("NARCH");
    });
  });

  describe("Public Mint", function () {
    beforeEach(async function () {
      await contract.togglePublicMint();
    });

    it("Should revert when public mint is not enabled", async function () {
      await contract.togglePublicMint(); // Disable it
      await expect(
        contract.publicMint(1, { value: MINT_PRICE })
      ).to.be.revertedWith("Public mint not enabled");
    });

    it("Should mint tokens correctly", async function () {
      await expect(contract.publicMint(1, { value: MINT_PRICE }))
        .to.emit(contract, "Transfer")
        .withArgs(ethers.ZeroAddress, user1.address, 1);

      expect(await contract.balanceOf(user1.address)).to.equal(1);
      expect(await contract.totalSupply()).to.equal(1);
    });

    it("Should enforce max per transaction", async function () {
      await expect(
        contract.publicMint(MAX_PER_TRANSACTION + 1, {
          value: MINT_PRICE * BigInt(MAX_PER_TRANSACTION + 1),
        })
      ).to.be.revertedWith("Exceeds max per transaction");
    });

    it("Should enforce max per wallet", async function () {
      await contract.publicMint(MAX_PER_WALLET, {
        value: MINT_PRICE * BigInt(MAX_PER_WALLET),
      });

      await expect(
        contract.publicMint(1, { value: MINT_PRICE })
      ).to.be.revertedWith("Exceeds max per wallet");
    });

    it("Should enforce max supply", async function () {
      // This would require minting 7777 tokens, so we'll test the revert
      await expect(
        contract.publicMint(7778, { value: MINT_PRICE * 7778n })
      ).to.be.revertedWith("Exceeds max supply");
    });

    it("Should require correct payment", async function () {
      await expect(
        contract.publicMint(1, { value: MINT_PRICE / 2n })
      ).to.be.revertedWith("Incorrect payment amount");
    });
  });

  describe("Allowlist Mint", function () {
    let merkleTree: MerkleTree;
    let allowlist: string[];

    beforeEach(async function () {
      allowlist = [user1.address, user2.address];
      const leaves = allowlist.map((addr) => keccak256(addr));
      merkleTree = new MerkleTree(leaves, keccak256, { sortPairs: true });
      const root = merkleTree.getHexRoot();

      await contract.setMerkleRoot(root);
      await contract.setAllowlistLimit(user1.address, 3);
      await contract.setAllowlistLimit(user2.address, 2);
      await contract.toggleAllowlistMint();
    });

    it("Should mint with valid merkle proof", async function () {
      const proof = merkleTree.getHexProof(keccak256(user1.address));
      await expect(
        contract.connect(user1).allowlistMint(1, proof, { value: MINT_PRICE })
      )
        .to.emit(contract, "Transfer")
        .withArgs(ethers.ZeroAddress, user1.address, 1);
    });

    it("Should revert with invalid merkle proof", async function () {
      const invalidProof = merkleTree.getHexProof(keccak256(owner.address));
      await expect(
        contract
          .connect(user1)
          .allowlistMint(1, invalidProof, { value: MINT_PRICE })
      ).to.be.revertedWith("Invalid merkle proof");
    });

    it("Should enforce allowlist limit", async function () {
      const proof = merkleTree.getHexProof(keccak256(user1.address));
      await contract
        .connect(user1)
        .allowlistMint(3, proof, { value: MINT_PRICE * 3n });

      await expect(
        contract
          .connect(user1)
          .allowlistMint(1, proof, { value: MINT_PRICE })
      ).to.be.revertedWith("Exceeds allowlist limit");
    });
  });

  describe("Reserve Mint", function () {
    it("Should allow owner to reserve mint", async function () {
      await expect(contract.reserveMint(user1.address, 10))
        .to.emit(contract, "Transfer")
        .withArgs(ethers.ZeroAddress, user1.address, 1);

      expect(await contract.balanceOf(user1.address)).to.equal(10);
    });

    it("Should revert when non-owner tries to reserve mint", async function () {
      await expect(
        contract.connect(user1).reserveMint(user1.address, 1)
      ).to.be.revertedWithCustomError(contract, "OwnableUnauthorizedAccount");
    });
  });

  describe("Owner Functions", function () {
    it("Should update mint price", async function () {
      const newPrice = ethers.parseEther("0.02");
      await expect(contract.setMintPrice(newPrice))
        .to.emit(contract, "MintPriceUpdated")
        .withArgs(newPrice);
      expect(await contract.mintPrice()).to.equal(newPrice);
    });

    it("Should update base URI", async function () {
      const newURI = "https://newuri.com/";
      await expect(contract.setBaseURI(newURI))
        .to.emit(contract, "BaseURIUpdated")
        .withArgs(newURI);
      expect(await contract.tokenURI(1)).to.include(newURI);
    });

    it("Should toggle allowlist mint", async function () {
      await contract.toggleAllowlistMint();
      expect(await contract.allowlistMintEnabled()).to.be.true;
      await contract.toggleAllowlistMint();
      expect(await contract.allowlistMintEnabled()).to.be.false;
    });

    it("Should toggle public mint", async function () {
      await contract.togglePublicMint();
      expect(await contract.publicMintEnabled()).to.be.true;
      await contract.togglePublicMint();
      expect(await contract.publicMintEnabled()).to.be.false;
    });

    it("Should withdraw funds", async function () {
      await contract.togglePublicMint();
      await contract.publicMint(1, { value: MINT_PRICE });

      const balanceBefore = await ethers.provider.getBalance(treasury.address);
      await contract.withdraw(treasury);
      const balanceAfter = await ethers.provider.getBalance(treasury.address);

      expect(balanceAfter - balanceBefore).to.equal(MINT_PRICE);
    });
  });

  describe("Token URI", function () {
    beforeEach(async function () {
      await contract.togglePublicMint();
      await contract.publicMint(1, { value: MINT_PRICE });
    });

    it("Should return correct token URI", async function () {
      const uri = await contract.tokenURI(1);
      expect(uri).to.equal(`${BASE_URI}1.json`);
    });

    it("Should revert for non-existent token", async function () {
      await expect(contract.tokenURI(9999)).to.be.revertedWithCustomError(
        contract,
        "URIQueryForNonexistentToken"
      );
    });
  });
});


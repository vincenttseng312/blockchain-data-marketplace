const { expect } = require("chai");
const { ethers } = require("hardhat");
const { time } = require("@nomicfoundation/hardhat-network-helpers");

describe("DataMarketplace", function () {
  let marketplace;
  let owner, seller, buyer;

  beforeEach(async function () {
    [owner, seller, buyer] = await ethers.getSigners();
    
    const DataMarketplace = await ethers.getContractFactory("DataMarketplace");
    marketplace = await DataMarketplace.deploy();
    await marketplace.waitForDeployment();
  });

  describe("Listing Data", function () {
    it("Should allow seller to list data", async function () {
      const metadata = "QmTest123"; // IPFS CID example
      const price = ethers.parseEther("0.1");
      const deadline = (await time.latest()) + 86400; // +1 day

      await expect(marketplace.connect(seller).listData(metadata, price, deadline))
        .to.emit(marketplace, "Listed")
        .withArgs(0, seller.address, price, deadline, metadata);

      const item = await marketplace.getItem(0);
      expect(item.seller).to.equal(seller.address);
      expect(item.price).to.equal(price);
      expect(item.metadata).to.equal(metadata);
    });

    it("Should reject listing with zero price", async function () {
      const deadline = (await time.latest()) + 86400;
      await expect(
        marketplace.connect(seller).listData("QmTest", 0, deadline)
      ).to.be.revertedWith("Price must be > 0");
    });

    it("Should reject listing with past deadline", async function () {
      const pastDeadline = (await time.latest()) - 1;
      const price = ethers.parseEther("0.1");
      await expect(
        marketplace.connect(seller).listData("QmTest", price, pastDeadline)
      ).to.be.revertedWith("Deadline must be in the future");
    });
  });

  describe("Buying Data", function () {
    let itemId, price, deadline;

    beforeEach(async function () {
      price = ethers.parseEther("0.1");
      deadline = (await time.latest()) + 86400;
      await marketplace.connect(seller).listData("QmTest", price, deadline);
      itemId = 0;
    });

    it("Should allow buyer to purchase data", async function () {
      await expect(
        marketplace.connect(buyer).buy(itemId, { value: price })
      ).to.emit(marketplace, "Purchased")
        .withArgs(itemId, buyer.address, price);

      const item = await marketplace.getItem(itemId);
      expect(item.buyer).to.equal(buyer.address);
    });

    it("Should reject incorrect payment amount", async function () {
      const wrongPrice = ethers.parseEther("0.05");
      await expect(
        marketplace.connect(buyer).buy(itemId, { value: wrongPrice })
      ).to.be.revertedWith("Incorrect ETH sent");
    });

    it("Should reject purchase after deadline", async function () {
      await time.increase(86401); // Move past deadline
      await expect(
        marketplace.connect(buyer).buy(itemId, { value: price })
      ).to.be.revertedWith("Past deadline");
    });
  });

  describe("Complete Flow", function () {
    it("Should complete full transaction cycle", async function () {
      // 1. Seller lists data
      const price = ethers.parseEther("0.1");
      const deadline = (await time.latest()) + 86400;
      await marketplace.connect(seller).listData("QmTest", price, deadline);

      // 2. Buyer purchases
      await marketplace.connect(buyer).buy(0, { value: price });

      // 3. Seller delivers
      await marketplace.connect(seller).deliver(0, "QmDeliveryProof");

      // 4. Move time past deadline
      await time.increase(86401);

      // 5. Seller withdraws payment
      const initialBalance = await ethers.provider.getBalance(seller.address);
      const tx = await marketplace.connect(seller).sellerWithdraw(0);
      const receipt = await tx.wait();
      const gasUsed = receipt.gasUsed * receipt.gasPrice;

      const finalBalance = await ethers.provider.getBalance(seller.address);
      expect(finalBalance).to.equal(initialBalance + price - gasUsed);
    });
  });
});
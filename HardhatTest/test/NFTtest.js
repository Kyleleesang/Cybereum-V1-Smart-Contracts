const { expect } = require("chai");
const { ethers } = require("hardhat");
const { BigNumber, constants } = ethers;

describe("AssetNFT", function () {
  let AssetNFT;
  let MockERC20;
  let contract;
  let token;
  let owner;
  let buyer;
  let seller;
  let other;
  
  before(async function () {
    AssetNFT = await ethers.getContractFactory("AssetNFT");
    MockERC20 = await ethers.getContractFactory("MockERC20");
    
    [owner, buyer, seller, other] = await ethers.getSigners();
  });
  
  beforeEach(async function () {
    token = await MockERC20.deploy(ethers.utils.parseEther("1000"));
    await token.deployed();
    
    contract = await AssetNFT.deploy(token.address, ethers.utils.parseEther("100"));
    await contract.deployed();
  });
  
  it("has the correct name and symbol", async function () {
    expect(await contract.name()).to.equal("AssetNFT");
    expect(await contract.symbol()).to.equal("ASSETNFT");
  });

  it("mints a new asset", async function () {
    const assetType = "Real Estate";
    const params = ['Size', '1000sqft'];

    await expect(contract.connect(owner).mintAsset(assetType, params))
      .to.emit(contract, "Transfer")
      .withArgs(constants.AddressZero, owner.address, BigNumber.from(1));

    const assetURI = await contract.tokenURI(1);
    expect(assetURI).to.equal('https://example.com/asset/1');
  });

  it("burns asset", async function () {
    const assetType = "Real Estate";
    const params = ['Size', '1000sqft'];
    await contract.connect(owner).mintAsset(assetType, params);

    await expect(contract.connect(other).burn(owner.address, 1))
      .to.be.revertedWith('Ownable: caller is not the owner');

    await expect(contract.connect(owner).burn(owner.address, 1))
      .to.emit(contract, "Transfer")
      .withArgs(owner.address, constants.AddressZero, BigNumber.from(1));
  });

  it("fails to transfer unowned asset", async function () {
    await expect(contract.connect(buyer).transferAsset(seller.address, 1))
      .to.be.revertedWith('ERC721: transfer of token that is not own');
  });

  it("transfers asset", async function () {
    const assetType = "Real Estate";
    const params = ['Size', '1000sqft'];
    await contract.connect(owner).mintAsset(assetType, params);

    await expect(contract.connect(owner).transferAsset(buyer.address, 1))
      .to.emit(contract, "Transfer")
      .withArgs(owner.address, buyer.address, BigNumber.from(1));
  });
  
  it("buys tokens", async function () {
    const assetType = "Real Estate";
    const params = ['Size', '1000sqft'];
    await contract.connect(owner).mintAsset(assetType, params);
  
    await token.connect(buyer).approve(contract.address, ethers.utils.parseEther("10"));
    await contract.connect(buyer).buyTokens(1, ethers.utils.parseEther("1"));
  
    const assetBalance = await contract.assetBalances(1, buyer.address);
    expect(assetBalance).to.equal(ethers.utils.parseEther("1"));
  });
  
  it("cannot buy tokens without sufficient allowance", async function () {
    const assetType = "Real Estate";
    const params = ['Size', '1000sqft'];
    await contract.connect(owner).mintAsset(assetType, params);
  
    await expect(contract.connect(buyer).buyTokens(1, ethers.utils.parseEther("1")))
      .to.be.revertedWith("Not enough token allowance");
  });
  
  it("sells tokens", async function () {
    const assetType = "Real Estate";
    const params = ['Size', '1000sqft'];
    await contract.connect(owner).mintAsset(assetType, params);
  
    await token.connect(seller).approve(contract.address, ethers.utils.parseEther("10"));
    await contract.connect(seller).buyTokens(1, ethers.utils.parseEther("1"));
  
    const initialBalance = await token.balanceOf(seller.address);
    await contract.connect(seller).sellTokens(1, ethers.utils.parseEther("1"));
    
    const finalBalance = await token.balanceOf(seller.address);
    expect(finalBalance).to.be.gt(initialBalance);
  });
  
  it("cannot sell tokens without sufficient balance", async function () {
    const assetType = "Real Estate";
    const params = ['Size', '1000sqft'];
    await contract.connect(owner).mintAsset(assetType, params);
  
    await expect(contract.connect(seller).sellTokens(1, ethers.utils.parseEther("1")))
      .to.be.revertedWith("Not enough tokens");
  });
});
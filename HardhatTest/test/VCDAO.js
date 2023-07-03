const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("VCDAO", function() {
  let VCDAO;
  let vcdao;

  beforeEach(async function() {
    VCDAO = await ethers.getContractFactory("VCDAO");
    vcdao = await VCDAO.deploy();
    await vcdao.deployed();
  });

  it("Should deploy contract and initialize correctly", async function() {
    expect(await vcdao.totalCompanies()).to.equal(0);
    expect(await vcdao.totalMembers()).to.equal(0);
  });

  it("Should add a company correctly", async function() {
    await vcdao.addCompany("0xAb5801a7D398351b8bE11C439e05C5B3259aeC9B", "Company1", "123 Fake Street", "company1@gmail.com", "www.company1.com");
    const company = await vcdao.companies("0xAb5801a7D398351b8bE11C439e05C5B3259aeC9B");
    expect(company.name).to.equal("Company1");
    expect(company.registeredOffice).to.equal("123 Fake Street");
    expect(company.email).to.equal("company1@gmail.com");
    expect(company.website).to.equal("www.company1.com");
    expect(company.status).to.equal(0); //Unverified status
  });

});

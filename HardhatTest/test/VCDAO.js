const { assert } = require('chai');
const { ethers } = require('hardhat');
const { expectEvent, expectRevert } = require('@openzeppelin/test-helpers');

describe('VCDAO', function() {
  let VCDAO, vcdao, owner, addr1, addr2;

  before(async () => {
    VCDAO = await ethers.getContractFactory("VCDAO");
    [owner, addr1, addr2, _] = await ethers.getSigners();
    vcdao = await VCDAO.deploy();
  });

  it('deploys successfully', async function() {
    assert(vcdao.address !== '');
  });

  it('starts with the correct owner', async function() {
    assert.equal(await vcdao.owner(), owner.address);
  });

  it('cannot add unverified user as a member', async function() {
    await expectRevert(vcdao.connect(addr1).addMember(addr2.address), 'Caller is not a member');
  });

  it('adds a new member', async function() {
    let tx = await vcdao.addMember(addr1.address);
    await expectEvent(tx, 'NewMember', { member: addr1.address });
    assert.equal(await vcdao.isMember(addr1.address), true);
  });

  it('removes a member', async function() {
    let tx = await vcdao.removeMember(addr1.address);
    await expectEvent(tx, 'MemberRemoved', { member: addr1.address });
    assert.equal(await vcdao.isMember(addr1.address), false);
  });

  it('pauses and unpauses the contract', async function() {
    let tx = await vcdao.pause();
    await expectEvent(tx, 'Paused', { account: owner.address });
    assert.equal(await vcdao.paused(), true);

    tx = await vcdao.unpause();
    await expectEvent(tx, 'Unpaused', { account: owner.address });
    assert.equal(await vcdao.paused(), false);
  });

  it('cannot perform restricted operations when paused', async function() {
    await vcdao.pause();
    await expectRevert(vcdao.addMember(addr1.address), 'Pausable: paused');
    await vcdao.unpause();
  });
});
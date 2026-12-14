import { expect } from "chai";
import { ethers } from "hardhat";
import { loadFixture } from "@nomicfoundation/hardhat-network-helpers";

describe("PocketPedalDuel domain skeleton", function () {
  async function deployFixture() {
    const [alice, bob, eve] = await ethers.getSigners();
    const Factory = await ethers.getContractFactory("PocketPedalDuel");
    const contract = await Factory.deploy();
    return { contract, alice, bob, eve };
  }

  it("creates a match with the invited opponent", async function () {
    const { contract, alice, bob } = await loadFixture(deployFixture);
    await expect(contract.connect(alice).createMatch(bob.address))
      .to.emit(contract, "MatchCreated")
      .withArgs(1, alice.address, bob.address);

    const match = await contract.getPublicMatch(1);
    expect(match.playerOne).to.equal(alice.address);
    expect(match.playerTwo).to.equal(bob.address);
    expect(match.status).to.equal(1);
  });

  it("rejects zero address and self-invites", async function () {
    const { contract, alice } = await loadFixture(deployFixture);
    await expect(contract.connect(alice).createMatch(ethers.ZeroAddress))
      .to.be.revertedWithCustomError(contract, "InvalidPlayer");
    await expect(contract.connect(alice).createMatch(alice.address))
      .to.be.revertedWithCustomError(contract, "InvalidPlayer");
  });

  it("rejects unknown match lookups", async function () {
    const { contract } = await loadFixture(deployFixture);
    await expect(contract.getPublicMatch(999))
      .to.be.revertedWithCustomError(contract, "InvalidMatch");
  });

  it("does not pretend the FHE methods are implemented", async function () {
    const { contract, alice } = await loadFixture(deployFixture);
    await expect(contract.connect(alice).submitEncryptedStrategy(1, "0x", "0x"))
      .to.be.revertedWith("FHE integration not implemented");
  });
});

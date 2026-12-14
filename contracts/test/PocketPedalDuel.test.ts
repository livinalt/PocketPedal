import { expect } from "chai";
import { ethers, fhevm } from "hardhat";
import { time } from "@nomicfoundation/hardhat-network-helpers";

const COURSE_ID = ethers.keccak256(ethers.toUtf8Bytes("pocket-pedal-bedroom-course"));
const COURSE_VERSION = 1;
const COURSE_SEED = 42;

const attestationTypes = {
  RunAttestation: [
    { name: "matchId", type: "uint256" },
    { name: "player", type: "address" },
    { name: "courseId", type: "bytes32" },
    { name: "courseVersion", type: "uint32" },
    { name: "courseSeed", type: "uint64" },
    { name: "baseScore", type: "uint32" },
    { name: "launchScore", type: "uint16" },
    { name: "flowScore", type: "uint16" },
    { name: "finishScore", type: "uint16" },
    { name: "runNonce", type: "uint64" },
    { name: "validUntil", type: "uint64" }
  ]
};

async function deployFixture() {
  const [deployer, alice, bob, verifier, outsider] = await ethers.getSigners();
  const factory = await ethers.getContractFactory("PocketPedalDuel");
  const contract = await factory.deploy(verifier.address);
  await contract.waitForDeployment();
  return { contract, deployer, alice, bob, verifier, outsider };
}

async function createDuel(
  contract: Awaited<ReturnType<typeof deployFixture>>["contract"],
  alice: Awaited<ReturnType<typeof deployFixture>>["alice"],
  bob: Awaited<ReturnType<typeof deployFixture>>["bob"]
) {
  const latestBlock = await ethers.provider.getBlock("latest");
  if (!latestBlock) throw new Error("Could not read the latest block timestamp.");
  const deadline = BigInt(latestBlock.timestamp + 3600);
  await contract.connect(alice).createMatch(bob.address, COURSE_ID, COURSE_VERSION, COURSE_SEED, deadline);
  return deadline;
}

async function signRunAttestation(
  contract: Awaited<ReturnType<typeof deployFixture>>["contract"],
  verifier: Awaited<ReturnType<typeof deployFixture>>["verifier"],
  player: Awaited<ReturnType<typeof deployFixture>>["alice"],
  matchId: bigint,
  scores: { base: number; launch: number; flow: number; finish: number },
  overrides: { courseId?: string; courseVersion?: number; courseSeed?: number; runNonce?: number; validUntil?: bigint } = {}
) {
  const network = await ethers.provider.getNetwork();
  const latestBlock = await ethers.provider.getBlock("latest");
  if (!latestBlock) throw new Error("Could not read the latest block timestamp.");
  const validUntil = overrides.validUntil ?? BigInt(latestBlock.timestamp + 1800);
  const runNonce = overrides.runNonce ?? 1;
  const domain = {
    name: "PocketPedalDuel",
    version: "1",
    chainId: network.chainId,
    verifyingContract: await contract.getAddress()
  };
  const value = {
    matchId,
    player: player.address,
    courseId: overrides.courseId ?? COURSE_ID,
    courseVersion: overrides.courseVersion ?? COURSE_VERSION,
    courseSeed: overrides.courseSeed ?? COURSE_SEED,
    baseScore: scores.base,
    launchScore: scores.launch,
    flowScore: scores.flow,
    finishScore: scores.finish,
    runNonce,
    validUntil
  };
  const signature = await verifier.signTypedData(domain, attestationTypes, value);
  return { runNonce, validUntil, signature };
}

async function submit(
  contract: Awaited<ReturnType<typeof deployFixture>>["contract"],
  player: Awaited<ReturnType<typeof deployFixture>>["alice"],
  verifier: Awaited<ReturnType<typeof deployFixture>>["verifier"],
  matchId: bigint,
  strategy: number,
  scores: { base: number; launch: number; flow: number; finish: number },
  attestationOverrides: Parameters<typeof signRunAttestation>[5] = {}
) {
  const encrypted = await fhevm
    .createEncryptedInput(await contract.getAddress(), player.address)
    .add8(strategy)
    .encrypt();
  const attestation = await signRunAttestation(
    contract,
    verifier,
    player,
    matchId,
    scores,
    attestationOverrides
  );
  return contract.connect(player).submitStrategy(
    matchId,
    encrypted.handles[0],
    encrypted.inputProof,
    scores.base,
    scores.launch,
    scores.flow,
    scores.finish,
    attestation.runNonce,
    attestation.validUntil,
    attestation.signature
  );
}

async function decryptAndFinalize(
  contract: Awaited<ReturnType<typeof deployFixture>>["contract"],
  matchId: bigint
) {
  const encryptedOutcome = await contract.getEncryptedOutcome(matchId);
  const decrypted = await fhevm.publicDecrypt([encryptedOutcome]);
  await contract.finalizeResult(matchId, decrypted.abiEncodedClearValues, decrypted.decryptionProof);
}

describe("PocketPedalDuel FHE integration", function () {
  beforeEach(function () {
    if (!fhevm.isMock) this.skip();
  });

  it("creates a duel with immutable course metadata", async function () {
    const { contract, alice, bob } = await deployFixture();
    const deadline = await createDuel(contract, alice, bob);
    const game = await contract.getPublicMatch(1);

    expect(game.playerOne).to.equal(alice.address);
    expect(game.playerTwo).to.equal(bob.address);
    expect(game.status).to.equal(1n);
    expect(game.courseId).to.equal(COURSE_ID);
    expect(game.courseVersion).to.equal(BigInt(COURSE_VERSION));
    expect(game.courseSeed).to.equal(BigInt(COURSE_SEED));
    expect(game.submissionDeadline).to.equal(deadline);
  });

  it("rejects a player outside the invited duel", async function () {
    const { contract, alice, bob, outsider } = await deployFixture();
    await createDuel(contract, alice, bob);
    const encrypted = await fhevm.createEncryptedInput(await contract.getAddress(), outsider.address).add8(0).encrypt();
    const attestation = await signRunAttestation(contract, outsider, outsider, 1n, {
      base: 100,
      launch: 1000,
      flow: 1000,
      finish: 1000
    });

    await expect(contract.connect(outsider).submitStrategy(
      1,
      encrypted.handles[0],
      encrypted.inputProof,
      100,
      1000,
      1000,
      1000,
      attestation.runNonce,
      attestation.validUntil,
      attestation.signature
    )).to.be.revertedWithCustomError(contract, "NotAuthorised");
  });

  it("computes the selected 15% sector boost and reveals only the winner", async function () {
    const { contract, alice, bob, verifier } = await deployFixture();
    await createDuel(contract, alice, bob);

    // Alice: 100 base + floor(1,000 * 15 / 100) = 250.
    // Bob:   100 base + floor(500 * 15 / 100) = 175.
    await submit(contract, alice, verifier, 1n, 0, { base: 100, launch: 1000, flow: 0, finish: 0 });
    await submit(contract, bob, verifier, 1n, 2, { base: 100, launch: 0, flow: 0, finish: 500 });

    const pending = await contract.getPublicMatch(1);
    expect(pending.status).to.equal(2n);
    expect(pending.resultFinalized).to.equal(false);

    await decryptAndFinalize(contract, 1n);
    const resolved = await contract.getPublicMatch(1);
    expect(resolved.status).to.equal(3n);
    expect(resolved.resultFinalized).to.equal(true);
    expect(resolved.outcome).to.equal(0n);
    expect(resolved.winner).to.equal(alice.address);
  });

  it("resolves equal encrypted scores as a draw", async function () {
    const { contract, alice, bob, verifier } = await deployFixture();
    await createDuel(contract, alice, bob);
    const sameScores = { base: 250, launch: 500, flow: 500, finish: 500 };
    await submit(contract, alice, verifier, 1n, 0, sameScores);
    await submit(contract, bob, verifier, 1n, 2, sameScores);
    await decryptAndFinalize(contract, 1n);

    const resolved = await contract.getPublicMatch(1);
    expect(resolved.outcome).to.equal(2n);
    expect(resolved.winner).to.equal(ethers.ZeroAddress);
  });

  it("returns INVALID_STRATEGY for an encrypted choice outside 0..2", async function () {
    const { contract, alice, bob, verifier } = await deployFixture();
    await createDuel(contract, alice, bob);
    const scores = { base: 100, launch: 500, flow: 500, finish: 500 };
    await submit(contract, alice, verifier, 1n, 3, scores);
    await submit(contract, bob, verifier, 1n, 1, scores);
    await decryptAndFinalize(contract, 1n);

    const resolved = await contract.getPublicMatch(1);
    expect(resolved.outcome).to.equal(3n);
  });

  it("rejects an attestation signed for a different course seed", async function () {
    const { contract, alice, bob, verifier } = await deployFixture();
    await createDuel(contract, alice, bob);
    const encrypted = await fhevm.createEncryptedInput(await contract.getAddress(), alice.address).add8(0).encrypt();
    const attestation = await signRunAttestation(contract, verifier, alice, 1n,
      { base: 100, launch: 500, flow: 500, finish: 500 }, { courseSeed: COURSE_SEED + 1 });

    await expect(contract.connect(alice).submitStrategy(
      1, encrypted.handles[0], encrypted.inputProof, 100, 500, 500, 500,
      attestation.runNonce, attestation.validUntil, attestation.signature
    )).to.be.revertedWithCustomError(contract, "InvalidAttestation");
  });

  it("rejects an invalid verifier signature", async function () {
    const { contract, alice, bob, outsider } = await deployFixture();
    await createDuel(contract, alice, bob);
    const encrypted = await fhevm.createEncryptedInput(await contract.getAddress(), alice.address).add8(0).encrypt();
    const attestation = await signRunAttestation(contract, outsider, alice, 1n,
      { base: 100, launch: 500, flow: 500, finish: 500 });

    await expect(contract.connect(alice).submitStrategy(
      1, encrypted.handles[0], encrypted.inputProof, 100, 500, 500, 500,
      attestation.runNonce, attestation.validUntil, attestation.signature
    )).to.be.revertedWithCustomError(contract, "InvalidAttestation");
  });

  it("rejects an expired verifier attestation", async function () {
    const { contract, alice, bob, verifier } = await deployFixture();
    await createDuel(contract, alice, bob);
    const encrypted = await fhevm.createEncryptedInput(await contract.getAddress(), alice.address).add8(0).encrypt();
    const expiredAt = BigInt(Math.floor(Date.now() / 1000) - 10);
    const attestation = await signRunAttestation(contract, verifier, alice, 1n,
      { base: 100, launch: 500, flow: 500, finish: 500 }, { validUntil: expiredAt });

    await expect(contract.connect(alice).submitStrategy(
      1, encrypted.handles[0], encrypted.inputProof, 100, 500, 500, 500,
      attestation.runNonce, attestation.validUntil, attestation.signature
    )).to.be.revertedWithCustomError(contract, "ExpiredAttestation");
  });

  it("rejects out-of-range sector scores before FHE evaluation", async function () {
    const { contract, alice, bob, verifier } = await deployFixture();
    await createDuel(contract, alice, bob);
    const encrypted = await fhevm.createEncryptedInput(await contract.getAddress(), alice.address).add8(0).encrypt();
    const attestation = await signRunAttestation(contract, verifier, alice, 1n,
      { base: 100, launch: 10_001, flow: 500, finish: 500 });

    await expect(contract.connect(alice).submitStrategy(
      1, encrypted.handles[0], encrypted.inputProof, 100, 10_001, 500, 500,
      attestation.runNonce, attestation.validUntil, attestation.signature
    )).to.be.revertedWithCustomError(contract, "ScoreOutOfRange");
  });

  it("rejects a second strategy submission from the same player", async function () {
    const { contract, alice, bob, verifier } = await deployFixture();
    await createDuel(contract, alice, bob);
    const encrypted = await fhevm.createEncryptedInput(await contract.getAddress(), alice.address).add8(0).encrypt();
    const scores = { base: 100, launch: 500, flow: 500, finish: 500 };
    const attestation = await signRunAttestation(contract, verifier, alice, 1n, scores);
    await contract.connect(alice).submitStrategy(
      1, encrypted.handles[0], encrypted.inputProof, scores.base, scores.launch, scores.flow, scores.finish,
      attestation.runNonce, attestation.validUntil, attestation.signature
    );
    await expect(contract.connect(alice).submitStrategy(
      1, encrypted.handles[0], encrypted.inputProof, scores.base, scores.launch, scores.flow, scores.finish,
      attestation.runNonce, attestation.validUntil, attestation.signature
    )).to.be.revertedWithCustomError(contract, "AlreadySubmitted");
  });

  it("cancels a duel when neither player submits before the deadline", async function () {
    const { contract, alice, bob } = await deployFixture();
    const deadline = await createDuel(contract, alice, bob);
    await time.increaseTo(deadline + 1n);
    await contract.expireMatch(1);

    const resolved = await contract.getPublicMatch(1);
    expect(resolved.status).to.equal(3n);
    expect(resolved.resultFinalized).to.equal(true);
    expect(resolved.outcome).to.equal(6n);
    expect(resolved.winner).to.equal(ethers.ZeroAddress);
  });

  it("awards a forfeit to the only player who submitted", async function () {
    const { contract, alice, bob, verifier } = await deployFixture();
    const deadline = await createDuel(contract, alice, bob);
    await submit(contract, alice, verifier, 1n, 0, { base: 100, launch: 500, flow: 500, finish: 500 });
    await time.increaseTo(deadline + 1n);
    await contract.connect(bob).expireMatch(1);

    const resolved = await contract.getPublicMatch(1);
    expect(resolved.outcome).to.equal(5n);
    expect(resolved.winner).to.equal(alice.address);
  });

  it("does not allow expiry before the submission deadline", async function () {
    const { contract, alice, bob } = await deployFixture();
    await createDuel(contract, alice, bob);
    await expect(contract.expireMatch(1)).to.be.revertedWithCustomError(contract, "DeadlineNotPassed");
  });

  it("rejects a forged clear outcome without a matching KMS proof", async function () {
    const { contract, alice, bob, verifier } = await deployFixture();
    await createDuel(contract, alice, bob);
    await submit(contract, alice, verifier, 1n, 0, { base: 100, launch: 1000, flow: 0, finish: 0 });
    await submit(contract, bob, verifier, 1n, 2, { base: 100, launch: 0, flow: 0, finish: 500 });

    const encryptedOutcome = await contract.getEncryptedOutcome(1);
    const decrypted = await fhevm.publicDecrypt([encryptedOutcome]);
    const forgedCleartext = ethers.AbiCoder.defaultAbiCoder().encode(["uint8"], [1]);
    await expect(contract.finalizeResult(1, forgedCleartext, decrypted.decryptionProof)).to.be.reverted;
  });

  it("prevents a second result finalization", async function () {
    const { contract, alice, bob, verifier } = await deployFixture();
    await createDuel(contract, alice, bob);
    await submit(contract, alice, verifier, 1n, 0, { base: 100, launch: 1000, flow: 0, finish: 0 });
    await submit(contract, bob, verifier, 1n, 2, { base: 100, launch: 0, flow: 0, finish: 500 });

    const encryptedOutcome = await contract.getEncryptedOutcome(1);
    const decrypted = await fhevm.publicDecrypt([encryptedOutcome]);
    await contract.finalizeResult(1, decrypted.abiEncodedClearValues, decrypted.decryptionProof);
    await expect(contract.finalizeResult(1, decrypted.abiEncodedClearValues, decrypted.decryptionProof))
      .to.be.revertedWithCustomError(contract, "ResultAlreadyFinalized");
  });

  it("does not allow finalization before both submissions", async function () {
    const { contract, alice, bob, verifier } = await deployFixture();
    await createDuel(contract, alice, bob);
    await submit(contract, alice, verifier, 1n, 0, { base: 100, launch: 500, flow: 500, finish: 500 });
    await expect(contract.finalizeResult(1, "0x", "0x")).to.be.revertedWithCustomError(contract, "ResultNotReady");
  });
});

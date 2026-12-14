import { NextRequest, NextResponse } from "next/server";
import { Wallet, getAddress, isAddress } from "ethers";
import { timingSafeEqual } from "node:crypto";
import { z } from "zod";

export const runtime = "nodejs";

const schema = z.object({
  matchId: z.string().regex(/^[1-9][0-9]*$/).max(78),
  player: z.string().refine(isAddress, "Invalid player address"),
  courseId: z.string().regex(/^0x[0-9a-fA-F]{64}$/),
  courseVersion: z.number().int().positive().max(0xffffffff),
  courseSeed: z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER),
  baseScore: z.number().int().nonnegative().max(1_000_000),
  launchScore: z.number().int().nonnegative().max(10_000),
  flowScore: z.number().int().nonnegative().max(10_000),
  finishScore: z.number().int().nonnegative().max(10_000),
  runNonce: z.number().int().positive().max(Number.MAX_SAFE_INTEGER),
  validUntil: z.number().int().positive()
});

const types = {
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

function tokenMatches(received: string | null, expected: string) {
  if (!received) return false;
  const left = Buffer.from(received);
  const right = Buffer.from(expected);
  return left.length === right.length && timingSafeEqual(left, right);
}

export async function POST(request: NextRequest) {
  const serviceToken = process.env.VERIFIER_SERVICE_TOKEN;
  const suppliedToken = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? null;
  if (!serviceToken || !tokenMatches(suppliedToken, serviceToken)) {
    return NextResponse.json({ error: "Unauthorised verifier service" }, { status: 401 });
  }

  const privateKey = process.env.RACE_VERIFIER_PRIVATE_KEY;
  const expectedVerifier = process.env.RACE_VERIFIER_ADDRESS;
  const contractAddress = process.env.NEXT_PUBLIC_GAME_CONTRACT_ADDRESS;

  if (!privateKey || !expectedVerifier || !contractAddress || !isAddress(expectedVerifier) || !isAddress(contractAddress)) {
    return NextResponse.json({ error: "Verifier signing service is not configured" }, { status: 503 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid attestation fields", details: parsed.error.flatten() }, { status: 400 });
  }

  const value = parsed.data;
  const now = Math.floor(Date.now() / 1000);
  if (value.validUntil <= now || value.validUntil > now + 10 * 60) {
    return NextResponse.json({ error: "Attestation expiry must be within the next 10 minutes" }, { status: 400 });
  }

  const signer = new Wallet(privateKey);
  if (signer.address.toLowerCase() !== getAddress(expectedVerifier).toLowerCase()) {
    return NextResponse.json({ error: "Configured verifier address does not match signing key" }, { status: 503 });
  }

  const domain = {
    name: "PocketPedalDuel",
    version: "1",
    chainId: 11155111,
    verifyingContract: getAddress(contractAddress)
  };

  const message = {
    ...value,
    matchId: BigInt(value.matchId),
    player: getAddress(value.player)
  };

  try {
    const signature = await signer.signTypedData(domain, types, message);
    return NextResponse.json({
      signature,
      signer: signer.address,
      domain,
      attestation: { ...value, player: message.player }
    });
  } catch {
    return NextResponse.json({ error: "Could not sign attestation" }, { status: 500 });
  }
}

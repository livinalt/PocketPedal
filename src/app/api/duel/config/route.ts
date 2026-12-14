import { NextResponse } from "next/server";
import { isAddress } from "ethers";

export const runtime = "nodejs";

export async function GET() {
  const contractAddress = process.env.NEXT_PUBLIC_GAME_CONTRACT_ADDRESS ?? "";
  const verifierAddress = process.env.RACE_VERIFIER_ADDRESS ?? "";
  const configured = isAddress(contractAddress) && isAddress(verifierAddress);

  return NextResponse.json({
    chainId: 11155111,
    chainName: "Sepolia",
    contractAddress: isAddress(contractAddress) ? contractAddress : null,
    verifierAddress: isAddress(verifierAddress) ? verifierAddress : null,
    configured,
    capabilities: {
      walletConnection: true,
      createMatch: configured,
      encryptedStrategySubmission: false,
      publicResultDecryption: false
    }
  });
}

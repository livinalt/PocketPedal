"use client";

import { useCallback, useEffect, useState } from "react";
import { BrowserProvider, Contract, isAddress, keccak256, toUtf8Bytes } from "ethers";
import { DUEL_ABI } from "@/lib/duel-abi";

type DuelConfig = {
  chainId: number;
  chainName: string;
  contractAddress: string | null;
  verifierAddress: string | null;
  configured: boolean;
  capabilities: {
    walletConnection: boolean;
    createMatch: boolean;
    encryptedStrategySubmission: boolean;
    publicResultDecryption: boolean;
  };
};

declare global {
  interface Window {
    ethereum?: {
      request(args: { method: string; params?: unknown[] }): Promise<unknown>;
    };
  }
}

const COURSE_ID = keccak256(toUtf8Bytes("pocket-pedal-bedroom-course"));

export default function DuelConsole() {
  const [config, setConfig] = useState<DuelConfig | null>(null);
  const [account, setAccount] = useState("");
  const [opponent, setOpponent] = useState("");
  const [matchId, setMatchId] = useState("");
  const [status, setStatus] = useState("Connect a wallet to create a Shadow Duel on Sepolia.");
  const [busy, setBusy] = useState(false);
  const [txHash, setTxHash] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/duel/config")
      .then((response) => response.json())
      .then((data: DuelConfig) => { if (active) setConfig(data); })
      .catch(() => { if (active) setStatus("Could not load duel configuration."); });
    return () => { active = false; };
  }, []);

  const connect = useCallback(async () => {
    if (!window.ethereum) {
      setStatus("No injected wallet found. Install or open MetaMask to continue.");
      return;
    }
    setBusy(true);
    try {
      const provider = new BrowserProvider(window.ethereum);
      await provider.send("eth_requestAccounts", []);
      const network = await provider.getNetwork();
      if (Number(network.chainId) !== 11155111) {
        await window.ethereum.request({ method: "wallet_switchEthereumChain", params: [{ chainId: "0xaa36a7" }] });
      }
      const signer = await provider.getSigner();
      setAccount(await signer.getAddress());
      setStatus("Wallet connected. You can now open a duel with an opponent.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Wallet connection failed.");
    } finally {
      setBusy(false);
    }
  }, []);

  const createDuel = useCallback(async () => {
    if (!window.ethereum || !config?.configured || !config.contractAddress) {
      setStatus("Add the deployed duel contract and verifier address to the server environment first.");
      return;
    }
    if (!isAddress(opponent)) {
      setStatus("Enter a valid opponent wallet address.");
      return;
    }
    if (opponent.toLowerCase() === account.toLowerCase()) {
      setStatus("Choose a different wallet as your opponent.");
      return;
    }

    setBusy(true);
    setTxHash("");
    try {
      const provider = new BrowserProvider(window.ethereum);
      const network = await provider.getNetwork();
      if (Number(network.chainId) !== config.chainId) throw new Error("Please switch to Ethereum Sepolia.");
      const signer = await provider.getSigner();
      const contract = new Contract(config.contractAddress, DUEL_ABI, signer);
      const randomSeed = new Uint32Array(1);
      crypto.getRandomValues(randomSeed);
      const deadline = Math.floor(Date.now() / 1000) + 60 * 60;

      setStatus("Confirm the duel creation transaction in your wallet.");
      const transaction = await contract.createMatch(opponent, COURSE_ID, 1, randomSeed[0], deadline);
      setTxHash(transaction.hash);
      setStatus("Transaction submitted. Waiting for Sepolia confirmation…");
      const receipt = await transaction.wait();
      const createdEvent = receipt?.logs
        .map((log) => {
          try { return contract.interface.parseLog(log); } catch { return null; }
        })
        .find((event) => event?.name === "MatchCreated");
      const createdId = createdEvent?.args?.matchId?.toString();
      if (!createdId) throw new Error("Transaction confirmed, but MatchCreated event was not found.");
      setMatchId(createdId);
      setStatus(`Shadow Duel #${createdId} created. Share the match ID with your opponent.`);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Could not create duel.");
    } finally {
      setBusy(false);
    }
  }, [account, config, opponent]);

  const explorerUrl = txHash ? `https://sepolia.etherscan.io/tx/${txHash}` : "";

  return (
    <section className="duel-section" id="shadow-duel">
      <div className="duel-heading">
        <div>
          <p className="duel-eyebrow">ON-CHAIN COMPETITION</p>
          <h2>Shadow <span>Duel.</span></h2>
          <p className="duel-intro">Create a private-strategy BMX challenge on Ethereum Sepolia. Your ride remains the game; the duel contract coordinates the competition.</p>
        </div>
        <div className="duel-network"><i /> ETHEREUM / SEPOLIA</div>
      </div>

      <div className="duel-card">
        <div className="duel-card-top">
          <div>
            <span className="duel-label">YOUR WALLET</span>
            <strong>{account ? `${account.slice(0, 6)}…${account.slice(-4)}` : "Not connected"}</strong>
          </div>
          <button className="duel-secondary-button" type="button" onClick={connect} disabled={busy}>
            {account ? "RECONNECT" : "CONNECT WALLET"}
          </button>
        </div>

        <div className="duel-divider" />
        <label className="duel-label" htmlFor="opponent-address">OPPONENT WALLET ADDRESS</label>
        <input
          id="opponent-address"
          className="duel-input"
          value={opponent}
          onChange={(event) => setOpponent(event.target.value.trim())}
          placeholder="0x…"
          spellCheck={false}
          autoComplete="off"
        />
        <button className="duel-primary-button" type="button" onClick={createDuel} disabled={busy || !account || !config?.configured}>
          {busy ? "PLEASE WAIT…" : "CREATE SHADOW DUEL"}<span>↗</span>
        </button>

        {!config?.configured && (
          <p className="duel-notice">The on-chain contract is not configured yet. Set NEXT_PUBLIC_GAME_CONTRACT_ADDRESS and RACE_VERIFIER_ADDRESS after deployment.</p>
        )}
        <p className="duel-status" role="status">{status}</p>
        {matchId && <div className="duel-match-id">MATCH ID <strong>#{matchId}</strong></div>}
        {explorerUrl && <a className="duel-explorer-link" href={explorerUrl} target="_blank" rel="noreferrer">View transaction on Sepolia Etherscan ↗</a>}
      </div>

      <div className="duel-capabilities">
        <div><span className="capability-dot ready" /> Wallet connection</div>
        <div><span className={`capability-dot ${config?.configured ? "ready" : ""}`} /> Contract configuration</div>
        <div><span className="capability-dot pending" /> Encrypted strategy submission</div>
        <div><span className="capability-dot pending" /> Public result decryption</div>
      </div>
      <p className="duel-disclaimer">Experimental testnet mode. Creating a duel is on-chain, but encrypted strategy submission and proof-backed result reveal are not yet connected to this interface. No real-money wagers or prizes.</p>
    </section>
  );
}

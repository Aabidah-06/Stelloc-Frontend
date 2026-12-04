"use client";

import { useState } from "react";
import { connectWallet } from "./wallet";

export function WalletButton({ onConnected }: { onConnected(address: string): void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  async function connect() {
    setBusy(true); setError(undefined);
    try { onConnected(await connectWallet()); }
    catch (reason) { setError(reason instanceof Error && reason.message ? `${reason.message} Your funds have not moved. Check that your wallet is installed, unlocked, and set to Stellar Testnet, then try again.` : "We could not connect your wallet. Your funds have not moved. Check that it is installed, unlocked, and set to Stellar Testnet, then try again."); }
    finally { setBusy(false); }
  }
  return <div className="wallet-control"><button className="wallet" onClick={connect} disabled={busy} aria-busy={busy}>{busy ? "Connecting…" : "Connect wallet"}</button>{error && <div className="error-note" role="alert"><p>{error}</p><button className="secondary" type="button" onClick={connect} disabled={busy}>Try wallet again</button></div>}</div>;
}

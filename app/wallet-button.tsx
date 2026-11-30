"use client";
import { useState } from "react";
import { connectWallet } from "./wallet";
export function WalletButton({ onConnected }: { onConnected(address: string): void }) { const [busy, setBusy] = useState(false); const [error, setError] = useState<string>(); async function connect() { setBusy(true); setError(undefined); try { onConnected(await connectWallet()); } catch (reason) { setError(reason instanceof Error ? reason.message : "Wallet connection failed."); } finally { setBusy(false); } } return <div className="wallet-control"><button className="wallet" onClick={connect} disabled={busy}>{busy ? "Connecting…" : "Connect wallet"}</button>{error && <p role="alert">{error}</p>}</div>; }

"use client";

import { useState } from "react";

import { WalletButton } from "./wallet-button";
import { AllocationForm } from "./allocation-form";
import { FundingForm } from "./funding-form";
import { PaymentWorkflow } from "./payment-workflow";

const allocations = [
  { name: "Education grant", code: "EDU-2026", balance: "$124,500", limit: "$5,000", status: "Active" },
  { name: "Healthcare programme", code: "HLT-2026", balance: "$78,200", limit: "$3,500", status: "Active" },
  { name: "Emergency reserve", code: "RSV-2026", balance: "$42,000", limit: "$10,000", status: "Restricted" },
];

const requests = [
  { recipient: "Bright Futures Academy", allocation: "Education grant", amount: "$4,800", state: "Awaiting approval" },
  { recipient: "Lagos Community Clinic", allocation: "Healthcare programme", amount: "$2,400", state: "Ready to settle" },
];

export default function Home() {
  const [account, setAccount] = useState<string>();
  return (
    <main className="shell">
      <aside className="sidebar">
        <a className="brand" href="#overview"><span>✦</span> Stelloc</a>
        <p className="workspace">Community Impact Fund</p>
        <nav aria-label="Primary navigation">
          <a className="active" href="#overview">Overview</a>
          <a href="#allocations">Allocations</a>
          <a href="#requests">Payment requests</a>
          <a href="#approvals">Approvals <b>2</b></a>
          <a href="#audit">Audit trail</a>
        </nav>
        <div className="network"><span className="dot" /> Stellar Testnet</div>
      </aside>

      <section className="content">
        <header>
          <div><p className="eyebrow">Monday, 30 November</p><h1>Good morning, Amina.</h1></div>
          {account ? <button className="wallet" onClick={() => setAccount(undefined)}>Testnet · {account.slice(0, 6)}…{account.slice(-4)} · Disconnect</button> : <WalletButton onConnected={setAccount} />}
        </header>

        <section id="overview" className="hero" aria-labelledby="treasury-title">
          <div><p className="eyebrow">Organisation treasury</p><h2 id="treasury-title">$312,700.00</h2><p>Available across all accounts</p></div>
          <div className="guardrail"><span>◈</span><p><strong>Restricted funds are protected.</strong><br />Payments are checked against the selected allocation before signing.</p></div>
        </section>

        <section className="stats" aria-label="Treasury status">
          <article><p>Allocated balance</p><strong>$244,700</strong><span>Across 3 purpose-bound allocations</span></article>
          <article><p>Unallocated balance</p><strong>$68,000</strong><span>Not yet assigned to a purpose</span></article>
          <article><p>Pending approvals</p><strong>2</strong><span>Require an independent approver</span></article>
        </section>

        <section id="allocations" className="panel">
          <div className="section-heading"><div><p className="eyebrow">Purpose-bound funds</p><h2>Allocation overview</h2></div><button className="secondary">Create allocation</button></div>
          <p className="hint">An allocation balance is not interchangeable with the organisation total. Each allocation carries its own spending rules.</p>
          <div className="allocation-list">
            {allocations.map((allocation) => <article className="allocation" key={allocation.code}><div><strong>{allocation.name}</strong><span>{allocation.code}</span></div><div><span>Available</span><strong>{allocation.balance}</strong></div><div><span>Per-payment limit</span><strong>{allocation.limit}</strong></div><em className={allocation.status === "Active" ? "positive" : "restricted"}>{allocation.status}</em></article>)}
          </div>
          <AllocationForm account={account} />
          <FundingForm account={account} />
        </section>

        <section id="requests" className="panel">
          <div className="section-heading"><div><p className="eyebrow">Controlled disbursements</p><h2>Payment requests</h2></div><button className="secondary">New request</button></div>
          {requests.map((request) => <article className="request" key={request.recipient}><div><strong>{request.recipient}</strong><span>From {request.allocation}</span></div><strong>{request.amount}</strong><em>{request.state}</em></article>)}
        </section>
        <PaymentWorkflow account={account} />
      </section>
    </main>
  );
}

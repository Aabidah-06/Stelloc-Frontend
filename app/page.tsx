"use client";
import { useState } from "react";
import { AllocationForm } from "./allocation-form";
import { FundingForm } from "./funding-form";
import { LiveAudit } from "./live-audit";
import { OrganizationOnboarding } from "./organization-onboarding";
import { PaymentWorkflow } from "./payment-workflow";
import { WalletButton } from "./wallet-button";

export default function Home() {
  const [account, setAccount] = useState<string>();
  return <main><header><a className="brand" href="#top">✦ STELLOC <small>for communities</small></a><nav><a href="#team">Our team</a><a href="#funds">Our money</a><a href="#records">Payment records</a></nav>{account ? <button onClick={() => setAccount(undefined)}>Connected safely · {account.slice(0, 6)}…{account.slice(-4)}</button> : <WalletButton onConnected={setAccount} />}</header><section id="top" className="mast"><p>COMMUNITY MONEY, USED WELL</p><h1>Every<br /><i>naira.</i><br />Every purpose.</h1><div className="orb">Your funds<small>seen by purpose</small></div><p className="manifesto">Set a purpose for money—school, clinic or community project—and keep it there.</p></section><section id="team" className="team"><OrganizationOnboarding /></section><section id="funds" className="ribbon"><article><span>School support</span><strong>Check live record</strong><em>Use the real allocation record below</em></article><article><span>Clinic support</span><strong>Check live record</strong><em>Only approved people can pay</em></article><article><span>Emergency fund</span><strong>Check live record</strong><em>Kept for urgent needs</em></article></section><section id="actions" className="studio"><div><p className="kicker">SET UP A FUND / ADD MONEY</p><AllocationForm account={account} /><FundingForm account={account} /></div><div><p className="kicker">ASK, CHECK, THEN PAY</p><p>No one person can quietly spend restricted money. Another authorised person must check it first.</p><PaymentWorkflow account={account} /></div></section><section id="records" className="evidence"><LiveAudit /></section></main>;
}

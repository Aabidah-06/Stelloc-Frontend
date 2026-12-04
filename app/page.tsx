"use client";
import { useState } from "react";
import { AllocationForm } from "./allocation-form";
import { FundingForm } from "./funding-form";
import { OrganizationOnboarding } from "./organization-onboarding";
import { PaymentWorkflow } from "./payment-workflow";
import { WalletButton } from "./wallet-button";

export default function Home() {
  const [account, setAccount] = useState<string>();
  return <main><header><a className="brand" href="#top">✦ STELLOC <small>for communities</small></a><nav><a href="#team">Our team</a><a href="#funds">Our money</a><a href="#actions">Make a payment</a></nav>{account ? <button onClick={() => setAccount(undefined)}>Connected safely · {account.slice(0, 6)}…{account.slice(-4)}</button> : <WalletButton onConnected={setAccount} />}</header><section id="top" className="mast"><p>COMMUNITY MONEY, USED WELL</p><h1>Every<br /><i>naira.</i><br />Every purpose.</h1><div className="orb">$312,700<small>all money received</small></div><p className="manifesto">Set a purpose for money—school, clinic or community project—and keep it there.</p></section><section id="team" className="team"><OrganizationOnboarding /></section><section id="funds" className="ribbon"><article><span>School support</span><strong>$124,500</strong><em>Up to $5,000 at a time</em></article><article><span>Clinic support</span><strong>$78,200</strong><em>Up to $3,500 at a time</em></article><article><span>Emergency fund</span><strong>$42,000</strong><em>Kept for urgent needs</em></article></section><section id="actions" className="studio"><div><p className="kicker">SET UP A FUND / ADD MONEY</p><AllocationForm account={account} /><FundingForm account={account} /></div><div><p className="kicker">ASK, CHECK, THEN PAY</p><p>No one person can quietly spend restricted money. Another authorised person must check it first.</p><PaymentWorkflow account={account} /></div></section></main>;
}

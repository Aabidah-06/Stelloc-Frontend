"use client";

import { useState } from "react";
import { AllocationForm } from "./allocation-form";
import { FundingForm } from "./funding-form";
import { GettingStarted } from "./getting-started";
import { LiveAudit } from "./live-audit";
import { OrganizationOnboarding } from "./organization-onboarding";
import { PaymentWorkflow } from "./payment-workflow";
import { WalletButton } from "./wallet-button";

export default function Home() {
  const [account, setAccount] = useState<string>();
  return <main id="main-content"><a className="skip-link" href="#actions">Skip to money actions</a><header><a className="brand" href="#top">✦ STELLOC <small>for communities</small></a><nav aria-label="Main navigation"><a href="#team">Our team</a><a href="#actions">Our money</a><a href="#records">Payment records</a></nav>{account ? <button onClick={() => setAccount(undefined)}>Wallet connected · {account.slice(0, 6)}…{account.slice(-4)}</button> : <WalletButton onConnected={setAccount} />}</header><section id="top" className="mast"><p>COMMUNITY MONEY, USED WELL</p><h1>Every<br /><i>naira.</i><br />Every purpose.</h1><div className="orb" aria-hidden="true">Your funds<small>seen by purpose</small></div><p className="manifesto">Set a purpose for money—school, clinic or community project—and keep it there.</p></section><GettingStarted /><section id="team" className="team"><OrganizationOnboarding /></section><section id="actions" className="studio"><div><p className="kicker">SET UP A FUND / ADD MONEY</p><AllocationForm account={account} /><FundingForm account={account} /></div><div><p className="kicker">ASK, CHECK, THEN PAY</p><p>No one person can quietly spend restricted money. Another authorised person must check it first.</p><PaymentWorkflow account={account} /></div></section><section id="records" className="evidence"><LiveAudit /></section></main>;
}

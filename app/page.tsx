"use client";
import { useState } from "react";
import { AllocationForm } from "./allocation-form";
import { FundingForm } from "./funding-form";
import { LiveAudit } from "./live-audit";
import { OrganizationOnboarding } from "./organization-onboarding";
import { PaymentWorkflow } from "./payment-workflow";
import { WalletButton } from "./wallet-button";
import { LanguageSelector, useLocale } from "./i18n";
import { Button, Card, DetailList, Timeline } from "./ui";

export default function Home() {
  const { t } = useLocale();
  const [account, setAccount] = useState<string>();
  const [allocationId, setAllocationId] = useState<string>();
  return <>
    <a className="skip-link" href="#allocation-workspace">{t("skip")}</a>
    <header className="site-header">
      <a className="brand" href="#top">✦ {t("brand")} <small>{t("tagline")}</small></a>
      <nav aria-label={t("navLabel")}><a href="#allocation-workspace">{t("navAllocate")}</a><a href="#spend">{t("navSpend")}</a><a href="#records">{t("navRecords")}</a></nav>
      <LanguageSelector />
      {account ? <Button variant="secondary" onClick={() => setAccount(undefined)} aria-label={t("walletDisconnect")}>{t("walletConnected")} · {account.slice(0, 6)}…{account.slice(-4)}</Button> : <WalletButton onConnected={setAccount} />}
    </header>
    <main id="main-content">
      <section id="top" className="mast" aria-labelledby="hero-title">
        <div className="mast-copy"><p className="kicker">{t("heroEyebrow")}</p><h1 id="hero-title">{t("heroTitle")}</h1><p className="lead">{t("heroLead")}</p><a className="action-link" href="#allocation-workspace">{t("heroAction")}</a></div>
        <Card className="allocation-preview"><p className="kicker">{t("example")}</p><h2>{t("exampleTitle")}</h2><DetailList items={[{ label: t("purpose"), value: t("examplePurpose") }, { label: t("canPay"), value: t("examplePay") }, { label: t("needs"), value: t("exampleNeeds") }]} /><p className="contract-note">{t("contractNote")}</p></Card>
      </section>
      <section className="allocation-path" aria-labelledby="path-title">
        <div><p className="kicker">{t("method")}</p><h2 id="path-title">{t("methodTitle")}</h2></div>
        <Timeline steps={[{title:t("step1"),description:t("step1Body")},{title:t("step2"),description:t("step2Body")},{title:t("step3"),description:t("step3Body")}]} />
      </section>
      <section id="team" className="team"><OrganizationOnboarding /></section>
      <section id="allocation-workspace" className="workspace" aria-labelledby="workspace-title">
        <div className="workspace-intro"><p className="kicker">{t("workspace")}</p><h2 id="workspace-title">{t("workspaceTitle")}</h2><p>{t("workspaceIntro")}</p><p className="network-note">{t("testnet")}</p></div>
        <div className="setup-column"><AllocationForm account={account} onCreated={setAllocationId} /><FundingForm account={account} allocationId={allocationId} /></div>
      </section>
      <section id="spend" className="spend-section">
        <div><p className="kicker">{t("spend")}</p><h2>{t("spendTitle")}</h2><p>{t("spendBody")}</p></div>
        <PaymentWorkflow account={account} allocationId={allocationId} />
      </section>
      <section id="records" className="evidence"><LiveAudit /></section>
      <footer className="site-footer"><p>{t("securityNotice")}</p></footer>
    </main>
  </>;
}

import Link from "next/link";
import { Portfolio } from "./portfolio";

export default function Home() {
  return <div className="workspace-page">
    <section className="page-hero">
      <p className="kicker">STELLAR TESTNET · TREASURY WORKSPACE</p>
      <h1>Every allocation has a job.</h1>
      <p>Create a rule-bound fund, add Testnet tokens, request and approve payments, and inspect the public record. A connected wallet can reach every task from the navigation above.</p>
      <div className="page-actions"><Link className="action-link" href="/allocations/new">Create an allocation</Link><Link className="action-link secondary-link" href="/payments">Request a payment</Link></div>
    </section>
    <Portfolio compact />
  </div>;
}

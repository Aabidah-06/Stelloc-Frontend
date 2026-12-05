# Stelloc Frontend

The web dashboard for Stelloc: purpose-bound treasury allocations and payments
on Stellar.

## User journeys

1. Create an allocation for a grant, sector budget, department, or reserve.
2. Deposit funds and view allocation-specific—not merely total—balances.
3. Create a payment request for an approved recipient.
4. Review and approve the exact request when independent approval is required.
5. Settle the approved payment from the allocation and view its receipt.

The interface must make the distinction clear: a large organisation balance does
not mean every allocation is eligible to pay. The Soroban vault is the authority
on balances, permitted recipients, limits, and settlement.

## Integration

The frontend will use the backend for organisation data and Stellar RPC access,
and a wallet for user signatures. It will never contain a treasury private key.
Its contract surface is documented in
[Stelloc Contracts](https://github.com/Stellocation/Stelloc-Contracts).

## Local development

Requires Node.js 22 or newer.

```sh
npm install
npm run dev
```

Open `http://localhost:3000`. Verify production readiness with:

```sh
npm run lint
npm run build
```

Copy `.env.example` to `.env.local` to use a non-default backend URL. Only a public backend URL belongs in a `NEXT_PUBLIC_` variable; it is visible to anyone using the site.

## Vercel

The repository contains production headers and a deployment/rollback procedure in [docs/vercel-deployment-runbook.md](docs/vercel-deployment-runbook.md). A Vercel production build refuses to run without `NEXT_PUBLIC_BACKEND_URL`, preventing a deployment that silently points at localhost.

## Stack

Next.js, TypeScript, Tailwind CSS, Stellar JavaScript SDK, and a Stellar wallet
connection flow. The UI is intentionally not an AI-agent interface; users make
and approve explicit payment requests.

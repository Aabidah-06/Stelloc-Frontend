# Vercel deployment and rollback runbook

## Before connecting Vercel

1. Confirm the backend has a public HTTPS URL, its CORS allowlist contains the preview and production frontend origins, and its `/ready` endpoint succeeds.
2. Create the Vercel project from this repository. Set the production branch to `main`; preview deployments should be created from pull requests.
3. Add `NEXT_PUBLIC_BACKEND_URL` in Vercel for Preview and Production. It must be the HTTPS backend URL without a secret, token, or private key. The value is intentionally visible in browser code.
4. Do **not** add organisation connection codes, treasury keys, database URLs, bearer tokens, or wallet secrets to Vercel environment variables with the `NEXT_PUBLIC_` prefix.

## Preview check

1. Open the Vercel preview URL over HTTPS and confirm the browser has no mixed-content or CSP errors.
2. Connect a Testnet wallet, prepare (but do not sign) a protected allocation, and verify the review names Stellar Testnet.
3. Use an invalid organisation connection code in the live-record lookup. Confirm the error is understandable and no connection code is stored after a page refresh.
4. Confirm the backend accepts the preview origin. If it does not, update the backend CORS allowlist before production promotion.

## Production promotion

1. Confirm CI is green and preview checks pass. Attach the preview URL and Testnet evidence to the release issue.
2. Promote the approved `main` deployment in Vercel, then attach the custom production domain.
3. Repeat the preview check against the production URL. Verify `Content-Security-Policy` permits only the configured backend origin in `connect-src`.

## Rollback

1. In Vercel, promote the last known-good deployment to production. Do not rebuild it.
2. If the backend endpoint changed, restore its prior CORS allowlist and `NEXT_PUBLIC_BACKEND_URL`, then redeploy that known-good frontend version.
3. Confirm the production URL loads, wallet connection errors are understandable, and no transaction is signed as part of the rollback check.
4. Record the deployment URL, time, cause, owner, and follow-up issue.

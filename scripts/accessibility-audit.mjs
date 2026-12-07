import { spawn } from "node:child_process";
import assert from "node:assert/strict";
import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";

const baseUrl = "http://127.0.0.1:3100";
const server = spawn("npm", ["run", "start", "--", "-p", "3100"], {
  stdio: ["ignore", "pipe", "pipe"],
  env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1" },
});
let output = "";
server.stdout.on("data", chunk => { output += chunk.toString(); });
server.stderr.on("data", chunk => { output += chunk.toString(); });
async function ready() {
  for (let attempt = 0; attempt < 90; attempt++) {
    if (server.exitCode !== null) throw new Error("Next server exited: " + output);
    try { const response = await fetch(baseUrl); if (response.ok) return; } catch {}
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
  throw new Error("Server failed to start: " + output);
}
let browser;
try {
  await ready();
  browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 375, height: 812 } });
  await page.addInitScript(() => {
    window.freighterApi = {
      isConnected: async () => ({ isConnected: true }),
      requestAccess: async () => ({ address: "G" + "A".repeat(55) }),
      getNetwork: async () => ({ networkPassphrase: "Test SDF Network ; September 2015" }),
      signTransaction: async () => ({ signedTxXdr: "SIGNED_MOCK_XDR" }),
    };
  });
  const cors = { "access-control-allow-origin": "*", "access-control-allow-methods": "POST, OPTIONS", "access-control-allow-headers": "content-type, authorization, x-stelloc-organization-id" };
  await page.route("**/v1/vault/transactions", route => route.request().method() === "OPTIONS"
    ? route.fulfill({ status: 204, headers: cors })
    : route.fulfill({ status: 200, contentType: "application/json", headers: cors, body: JSON.stringify({ transactionXdr: "MOCK_XDR" }) }));
  await page.route("**/v1/vault/transactions/submit", route => route.request().method() === "OPTIONS"
    ? route.fulfill({ status: 204, headers: cors })
    : route.fulfill({ status: 200, contentType: "application/json", headers: cors,
      body: JSON.stringify({ transactionHash: "mock-testnet-hash", confirmationState: "pending", submissionStatus: "submitted" }) }));
  await page.route("**/v1/organization/members", route => route.request().method() === "OPTIONS"
    ? route.fulfill({ status: 204, headers: cors })
    : route.fulfill({ status: 403, contentType: "application/json", headers: cors,
      body: JSON.stringify({ error: { message: "PRIVATE_ORGANISATION_MEMBER_FOUND" } }) }));
  await page.goto(baseUrl, { waitUntil: "networkidle" });
  assert.equal(await page.locator("main").count(), 1);
  assert.equal(await page.locator("h1").count(), 1);

  await page.keyboard.press("Tab");
  assert.equal(await page.locator(".skip-link").evaluate(el => el === document.activeElement), true, "skip link should be first focus");
  for (const locale of ["en", "pcm"]) {
    await page.getByRole("combobox", { name: /language/i }).selectOption(locale);
    assert.equal(await page.locator("html").getAttribute("lang"), locale);
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    const violations = results.violations.map(v => v.id + ": " + v.nodes.map(n => n.target.join(" ")).join(", ")).join("\n");
    assert.equal(results.violations.length, 0, locale + " WCAG violations:\n" + violations);
  }
  await page.getByRole("combobox", { name: /language/i }).selectOption("en");

  // Membership lookups must not reveal backend messages or persist credentials.
  const adminAddress = "G" + "A".repeat(55);
  const team = page.locator(".onboard");
  await team.getByLabel("Organisation connection code").fill("SECRET_EXAMPLE");
  await team.getByLabel("Organisation ID").fill("private-org");
  await team.getByLabel("Person’s name").fill("Demo Member");
  await team.getByLabel("Stellar wallet address").fill(adminAddress);
  await team.getByRole("button", { name: "Add this person" }).focus();
  await page.keyboard.press("Enter");
  await team.getByText(/could not verify this request/i).waitFor();
  assert.equal(await team.getByLabel("Organisation connection code").inputValue(), "");
  assert.equal((await page.locator("body").innerText()).includes("PRIVATE_ORGANISATION_MEMBER_FOUND"), false);

  // A keyboard user can reach the wallet and enter the review dialog without a mouse.
  const walletButton = page.getByRole("button", { name: "Connect wallet" });
  await walletButton.focus();
  await page.keyboard.press("Enter");
  await page.getByRole("button", { name: /wallet connected/i }).waitFor();
  const allocation = page.getByRole("form", { name: "Create a protected fund" });
  for (const [name, value] of Object.entries({
    allocationId: "1", name: "Clinic", token: "TOKEN", approver: adminAddress,
    recipients: adminAddress, limit: "50", expiry: "999999",
  })) await allocation.locator('[name="' + name + '"]').fill(value);
  await allocation.getByRole("button", { name: "Review allocation" }).focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog");
  await dialog.waitFor();
  assert.equal(await dialog.getByRole("heading", { name: "Create this protected fund" }).evaluate(el => el === document.activeElement), true);
  await page.keyboard.press("Escape");
  assert.equal(await dialog.count(), 0, "Escape should close transaction review");
  assert.equal(await allocation.getByRole("button", { name: "Review allocation" }).evaluate(el => el === document.activeElement), true, "Focus should return to review button");

  // Sign a mocked allocation to unlock funding and payment workflows.
  await allocation.getByRole("button", { name: "Review allocation" }).focus();
  await page.keyboard.press("Enter");
  await page.getByRole("dialog").getByRole("checkbox").focus();
  await page.keyboard.press("Space");
  await page.getByRole("dialog").getByRole("button", { name: "Confirm and sign" }).focus();
  await page.keyboard.press("Enter");
  await page.getByRole("dialog").waitFor({ state: "hidden" });
  const funding = page.getByRole("form", { name: "Fund an allocation" });
  await funding.getByLabel("Token amount").fill("20");
  await funding.getByRole("button", { name: "Review funding" }).focus();
  await page.keyboard.press("Enter");
  await page.getByRole("dialog", { name: "Add money to this fund" }).waitFor();
  await page.keyboard.press("Escape");
  assert.equal(await page.getByRole("dialog").count(), 0, "funding dialog should be keyboard dismissable");
  assert.equal(await funding.getByRole("button", { name: "Review funding" }).evaluate(el => el === document.activeElement), true, "funding focus must restore");

  const payment = page.locator("#approvals");
  await payment.getByLabel("Permitted recipient").fill(adminAddress);
  await payment.getByLabel("Amount").fill("10");
  await payment.getByLabel(/Payment reference/).fill("a".repeat(64));
  for (const action of ["Review payment request", "Review approval", "Review payment"]) {
    const trigger = payment.getByRole("button", { name: action, exact: true });
    await trigger.focus();
    await page.keyboard.press("Enter");
    await page.getByRole("dialog").waitFor();
    await page.keyboard.press("Escape");
    assert.equal(await page.getByRole("dialog").count(), 0, action + " dialog did not close on Escape");
    assert.equal(await trigger.evaluate(el => el === document.activeElement), true, action + " failed focus restoration");
  }
  console.log("Automated keyboard, membership privacy, bilingual WCAG and transaction-flow smoke checks passed.");
} finally {
  if (browser) await browser.close();
  server.kill("SIGTERM");
}

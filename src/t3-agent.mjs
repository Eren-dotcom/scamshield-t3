#!/usr/bin/env node
/**
 * ScamShield x Terminal 3 (T3) agent identity check.
 *
 * Honest status: this is the integration path, ready to run the moment a
 * T3N_API_KEY is claimed. Without a key it fails gracefully and invents
 * nothing — no DID, credits, or usage are fabricated.
 *
 * Usage:  T3N_API_KEY=<your key> npm run t3
 * The key is read from the environment only and is never committed.
 */
const key = process.env.T3N_API_KEY;

if (!key) {
  console.error("ScamShield T3: T3N_API_KEY is not set.");
  console.error("Claim a Terminal 3 API key, then run:");
  console.error("  T3N_API_KEY=<your key> npm run t3");
  console.error("Status: key claim pending — no DID claimed yet (honest state).");
  process.exit(2);
}

let sdk;
try {
  sdk = await import("@terminal3/t3n-sdk");
} catch {
  console.error("ScamShield T3: @terminal3/t3n-sdk is not installed. Run: npm install");
  process.exit(3);
}

try {
  // SDK surface varies by version; resolve the client factory defensively
  // and only print values the SDK actually returns.
  const factory = sdk.createClient || sdk.T3nClient || sdk.default?.createClient || sdk.default;
  if (typeof factory !== "function") {
    console.error("ScamShield T3: SDK loaded but no known client factory found.");
    console.error("Exports seen:", Object.keys(sdk).join(", ") || "(none)");
    process.exit(4);
  }
  const client = await factory({ apiKey: key });
  if (typeof client.authenticate === "function") await client.authenticate();

  const did =
    client.did ||
    (typeof client.getDid === "function" ? await client.getDid() : null) ||
    (typeof client.identity?.getDid === "function" ? await client.identity.getDid() : null);
  console.log("Authenticated with Terminal 3.");
  console.log("Agent DID:", did ?? "(SDK did not expose a DID on this version)");

  const balanceFn = client.getBalance || client.tokens?.getBalance || client.usage?.getBalance;
  if (typeof balanceFn === "function") {
    console.log("Token balance/usage:", JSON.stringify(await balanceFn.call(client)));
  } else {
    console.log("Token balance/usage: not exposed by this SDK version.");
  }
} catch (err) {
  console.error("ScamShield T3: authentication failed:", err?.message || err);
  process.exit(1);
}

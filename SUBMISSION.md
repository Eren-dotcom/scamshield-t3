# ScamShield — DoraHacks submission copy (Terminal 3 Build+Scale Grant)

## Title (≤60 chars)
ScamShield: Private UPI/SMS Scam Checker (40 chars)

## Bio (≤200 chars)
Paste a suspicious SMS/WhatsApp/UPI message, get a 0–100 risk score, named red flags, a safe next step, and a shareable redacted verdict card — in Hindi or English, without uploading the message. (195 chars)

## Full description
UPI and OTP fraud hits India's newest digital-banking users hardest: fake
collect requests, "enter your UPI PIN to receive your refund", KYC-block
threats, lookalike bank links. The moment to stop it is before the tap — but
asking a frightened user to upload their private message to yet another
service is the wrong trade.

ScamShield is a private scam checker. Paste the suspicious SMS, WhatsApp
message, or UPI request and get, instantly and entirely in-browser:

- a 0–100 risk score with a clear band (high / medium / caution / low),
- the exact red flags found, in plain English or Hindi (OTP-share ask, UPI
  PIN-to-receive, collect request, remote-access app, credential ask,
  account/KYC threat, prize/refund bait, shortened/lookalike links, urgency,
  pay-fee-to-release, impersonation…),
- reassuring signals when present (genuine "never share OTP" warning,
  official bank domains, normal transaction alerts),
- one concrete safe next step, and
- a shareable, redacted verdict card (links/numbers/OTPs stripped) to forward
  to family before they act.

The verdict is honestly framed as risk signals, not a definitive ruling. The
demo never uploads the raw message, never opens pasted links, and warns users
to strip names/numbers/OTPs first. Three built-in examples verify the engine:
UPI scam 100/100, OTP fraud 100/100, legit bank SMS 0/100; 16 automated tests
pass.

Terminal 3 is the trust layer this needs to scale: a verdict card only helps
if family members and institutions can verify it really came from ScamShield
and wasn't edited. T3 agent identity (DID) plus sealed, consent-based verdict
sharing provides that provenance without exposing the raw message — agentic
governance for a public-safety agent. The repo ships the @terminal3/t3n-sdk
dependency, an env-keyed agent auth script (src/t3-agent.mjs), and an
ERC-8004-style agent card. Honest status: T3N_API_KEY claim is pending, so no
DID is claimed yet; the script fails gracefully without a key and the DID
will be listed here the moment it is claimed. No users or traction are
invented; the in-app counter is local-only and labelled.

Scale path: verdict cards as the WhatsApp viral loop, Hindi-first
distribution through digital-literacy groups, and bank/NGO embedding of a
T3-governed "check this message" agent for first-time UPI users.

## Organizer answers
- **List all DIDs involved:** None claimed yet — T3N_API_KEY claim pending.
  The agent DID will be listed here and in agent-card.json immediately after
  claim. We do not invent DIDs.
- **One-liner:** Paste a suspicious UPI/SMS message, get a private 0–100 scam
  risk verdict with red flags and a safe next step — in Hindi or English.
- **Why agentic governance / T3?** A safety verdict must be attributable and
  tamper-evident to be trusted by families and institutions, while the raw
  message must stay private. T3 DID identity + sealed verdict sharing gives
  provenance without exposure — exactly the governance an autonomous safety
  agent needs at scale.
- **Why does this exist?** Because the cheapest fraud to stop is the one
  checked before the tap, and the people most targeted need it in Hindi,
  instantly, and without surrendering their private messages.
- **Teammates:** No — solo builder.

## Social post draft
🛡️ I built ScamShield for the @terminal3io Build+Scale Grant: paste a
suspicious UPI/SMS message → 0–100 scam risk score, named red flags, safe
next step, shareable redacted verdict card. Hindi + English. Raw message
never leaves your browser. Receiving money NEVER needs a UPI PIN. #Terminal3
#UPI #CyberSafety

## Demo video script (60–90s)
- 0–10s Hook: "This message stole ₹40,000 from someone's father." Show OTP
  fraud example text. "ScamShield checks it before you tap."
- 10–30s Paste OTP example → 100/100 HIGH RISK. Read flags: share OTP,
  KYC block threat, lookalike link, urgency. Show safe next step.
- 30–50s UPI example → collect request + PIN-to-receive flags. "Receiving
  money never needs a PIN." Toggle Hindi verdict.
- 50–65s Legit bank SMS → 0/100, reassuring signals. "It doesn't cry wolf."
- 65–80s Copy redacted verdict card; show numbers/links stripped. Privacy:
  "Raw message never leaves the browser."
- 80–90s T3: agent card + SDK auth path; honest DID-pending line; verdict
  provenance vision. End card: ScamShield, report fraud 1930.

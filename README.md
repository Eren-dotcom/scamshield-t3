# 🛡️ ScamShield — Private UPI/SMS Scam Checker

Paste a suspicious SMS, WhatsApp message, or UPI request. ScamShield returns a
**0–100 risk score**, the exact **red flags** it found, a **safe next step**,
and a **shareable redacted verdict card** you can forward to family — in
English or Hindi. The check runs entirely in your browser: **the raw message
never leaves your device** in this demo.

Built for the **Terminal 3 Build+Scale Grant** (DoraHacks).

## The problem

UPI/OTP fraud is India's everyday financial crime: fake collect requests,
"enter PIN to receive refund", KYC-block threats, lookalike bank links.
Victims are rushed, often first-time digital-banking users, and the moment to
intervene is *before* they tap — with a tool that doesn't itself demand their
private message be uploaded somewhere.

## How it works

- **Deterministic rule engine** (`app.js`, zero dependencies): 16 weighted
  red-flag rules — OTP-share requests, UPI PIN-to-receive, collect requests,
  remote-access apps, credential asks, account/KYC block threats,
  prize/refund bait, shortened + lookalike links, urgency, pay-fee-to-release,
  official impersonation, personal-number contact, generic greeting, pressure
  formatting — minus reassuring signals (genuine "never share OTP" warning,
  official `.bank.in`/`.gov.in` domains, normal transaction alerts).
  A negation guard strips "never share…" warning clauses so a legit bank SMS
  doesn't flag itself.
- **Verdict = risk signals, not a definitive ruling.** Bands: ≥70 high,
  ≥40 medium, ≥20 caution, <20 low. Every verdict names its flags and one
  concrete safe next step (decline collect, call the number on your card,
  report at 1930 / cybercrime.gov.in).
- **Redacted share card:** one tap copies a verdict card with links, numbers,
  phones and OTP-like digit runs stripped — safe to forward on WhatsApp.
- **Hindi + English** verdicts and next steps (toggle in UI).
- **Privacy first:** paste box warns you to strip names/numbers/OTPs first and
  never open pasted links; nothing is uploaded; the checks counter is
  local-only and labelled as such.

Try the three built-in examples: **UPI scam → 100/100**, **OTP fraud →
100/100**, **legit bank SMS → 0/100** (verified by the test suite).

## Terminal 3 (T3) integration — honest status

ScamShield's agent identity and verdict provenance are designed on Terminal 3:

- `package.json` depends on **`@terminal3/t3n-sdk`**.
- `src/t3-agent.mjs` reads **`T3N_API_KEY`** from the environment (never
  committed; see `.env.example`), authenticates via the SDK, and prints the
  agent **DID** and token balance/usage **only if the SDK actually returns
  them**. With no key it fails gracefully with a clear message.
- `agent-card.json` is an ERC-8004-style agent card scaffold (name,
  description, capabilities, privacy posture). Its `did` is **`null` with
  status "pending T3N_API_KEY claim"** — no DID, credits, users, or traction
  are invented anywhere in this repo.
- **Why T3:** a verdict card is only useful if a family member or bank can
  trust it came from ScamShield and wasn't edited. T3 agent identity (DID) +
  sealed, consent-based verdict sharing gives that provenance *without*
  exposing the raw message — agentic governance for a safety tool. In the
  current demo the raw message stays in-browser and T3 sealing is the
  integration path, **not claimed live** until the key is claimed and the DID
  is listed here and in `agent-card.json`.

## Setup

```bash
# Web app (zero deps): open index.html, or serve it
npx serve .            # then open the printed URL

# Tests (16 cases)
npm test               # node tests/test_scamshield.mjs

# T3 agent identity check (after claiming a key)
npm install
cp .env.example .env   # fill T3N_API_KEY, never commit it
T3N_API_KEY=<your key> npm run t3
```

## Traction — honest

No users, downloads, or revenue are claimed. The in-app counter is local-only
per device and labelled as such. Traction plan: (1) shareable verdict cards as
the viral loop — every forwarded card carries the tool to the next family
group; (2) Hindi-first distribution via WhatsApp forwards and local
digital-literacy groups; (3) bank/NGO partnerships for first-time UPI users;
(4) T3-sealed verdicts so institutions can embed a trusted "check this
message" agent. Scale target is the grant's purpose: move from demo to a
governed, identity-backed public safety agent.

## Limitations

- Rule-based: novel scam scripts can evade it; a low score is not a guarantee.
- English/Hinglish patterns; regional-language scripts are future work.
- No live link detonation or sender-ID verification in the demo (by design —
  pasted links are never opened).
- T3 DID/sealing pending key claim, as stated above.

## License

MIT — see [LICENSE](LICENSE).

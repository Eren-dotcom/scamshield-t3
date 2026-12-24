import { createRequire } from "node:module";
import assert from "node:assert";
const require = createRequire(import.meta.url);
const { analyzeMessage, redact, EXAMPLES } = require("../app.js");

let n = 0;
const t = (name, fn) => { fn(); n++; console.log("ok -", name); };
const ids = r => r.flags.map(f => f.id);

t("UPI example scores high", () => {
  const r = analyzeMessage(EXAMPLES.upi);
  assert.ok(r.score >= 70, r.score); assert.equal(r.band, "high");
});
t("OTP example scores high", () => {
  const r = analyzeMessage(EXAMPLES.otp);
  assert.ok(r.score >= 70, r.score); assert.ok(ids(r).includes("otp_request"));
});
t("legit bank SMS scores low", () => {
  const r = analyzeMessage(EXAMPLES.legit);
  assert.ok(r.score < 20, r.score); assert.equal(r.band, "low");
  assert.ok(r.safe.length >= 2);
});
t("empty input", () => {
  const r = analyzeMessage("   ");
  assert.equal(r.band, "empty"); assert.equal(r.score, 0);
});
t("OTP share request flagged", () =>
  assert.ok(ids(analyzeMessage("Please share the OTP you received")).includes("otp_request")));
t("UPI PIN to receive flagged", () =>
  assert.ok(ids(analyzeMessage("Enter your UPI PIN to receive refund")).includes("upi_pin_to_receive")));
t("collect request flagged", () =>
  assert.ok(ids(analyzeMessage("Approve the collect request in your app")).includes("upi_collect")));
t("shortened link flagged", () =>
  assert.ok(ids(analyzeMessage("Verify here bit.ly/xyz123")).includes("shortened_link")));
t("lookalike bank link flagged", () =>
  assert.ok(ids(analyzeMessage("Login http://hdfc-verify.click/auth")).includes("lookalike_link")));
t("KYC block threat flagged", () =>
  assert.ok(ids(analyzeMessage("Your KYC expired, account will be blocked")).includes("account_block_threat")));
t("prize bait flagged", () =>
  assert.ok(ids(analyzeMessage("Congratulations you have won a lottery prize")).includes("prize_refund_bait")));
t("remote access flagged", () =>
  assert.ok(ids(analyzeMessage("Install AnyDesk so we can help you")).includes("remote_access")));
t("never-share warning lowers score", () => {
  const a = analyzeMessage("Rs 500 debited from account. Balance Rs 900.");
  const b = analyzeMessage("Rs 500 debited from account. Balance Rs 900. Never share your OTP with anyone.");
  assert.ok(b.score <= a.score);
});
t("score clamped 0-100", () => {
  const r = analyzeMessage(EXAMPLES.upi + " " + EXAMPLES.otp + " share CVV password AnyDesk urgent!!!");
  assert.ok(r.score <= 100 && r.score >= 0);
});
t("redact strips numbers and links", () => {
  const s = redact("Call 9876543210 OTP 482913 visit http://bit.ly/x account 12345678901");
  assert.ok(!s.includes("9876543210") && !s.includes("482913") && !s.includes("bit.ly"));
});
t("next step present for high risk", () => {
  const r = analyzeMessage(EXAMPLES.otp);
  assert.ok(r.nextStep && r.nextStep[0].length > 10 && r.nextStep[1].length > 10);
});

console.log(`\n${n}/${n} tests pass`);

"use strict";
/* ScamShield deterministic rule engine. Runs 100% in-browser in demo:
   raw message never leaves the device. Verdict = risk signals, not a ruling. */

const RULES = [
  { id:"otp_request", weight:32,
    re:/(share|tell|send|give|forward|batao|bhejo)[^.]{0,40}\b(otp|one[- ]time password|verification code)\b|\b(otp|verification code)\b[^.]{0,40}(share|tell|send|give|forward|batao)/i,
    en:"Asks you to share an OTP / verification code — banks never ask for this.",
    hi:"OTP / verification code maang raha hai — bank kabhi OTP nahi maangta." },
  { id:"upi_pin_to_receive", weight:32,
    re:/(enter|type|daalo|daliye)[^.]{0,40}(upi pin|pin)[^.]{0,60}(receive|refund|cashback|prize|money|paisa|amount)|upi pin[^.]{0,40}(to receive|receive karne|paane)/i,
    en:"Asks for UPI PIN to *receive* money — PIN is only for paying, never receiving.",
    hi:"Paisa *paane* ke liye UPI PIN maang raha hai — PIN sirf payment ke liye hota hai." },
  { id:"upi_collect", weight:26,
    re:/(collect request|approve[^.]{0,30}(collect|request|payment)|accept[^.]{0,30}collect)/i,
    en:"UPI collect request — approving it sends money out of your account.",
    hi:"UPI collect request hai — approve karte hi paisa aapke account se jayega." },
  { id:"remote_access", weight:28,
    re:/(anydesk|teamviewer|quicksupport|screen share|share your screen|remote access|download[^.]{0,30}app[^.]{0,40}(support|help|verify))/i,
    en:"Remote-access / screen-sharing app — a classic account-takeover route.",
    hi:"Remote-access / screen-share app — account hack karne ka common tareeka." },
  { id:"credential_request", weight:28,
    re:/(share|send|tell|enter|provide)[^.]{0,40}(cvv|card number|debit card|credit card|password|net ?banking password|expiry date)/i,
    en:"Asks for card details / CVV / password — never share these.",
    hi:"Card details / CVV / password maang raha hai — kabhi share na karein." },
  { id:"account_block_threat", weight:20,
    re:/(account|a\/c|kyc|sim|card)[^.]{0,50}(blocked|suspended|frozen|deactivated|closed|band ho|block ho)|kyc[^.]{0,30}(expired|update|pending|verify|incomplete)/i,
    en:"Threatens account/KYC block to rush you — verify only via your bank app/branch.",
    hi:"Account/KYC block ki dhamki dekar jaldi karwa raha hai — sirf bank app/branch se verify karein." },
  { id:"prize_refund_bait", weight:20,
    re:/(you (have )?won|winner|lottery|prize|jackpot|refund[^.]{0,30}(pending|claim|process)|cashback[^.]{0,30}(claim|pending)|reward points[^.]{0,30}(expire|redeem|claim))/i,
    en:"Prize / refund / cashback bait — unexpected money is a top scam hook.",
    hi:"Prize / refund / cashback ka lalach — bina ummeed ka paisa scam ka bada jaal hai." },
  { id:"shortened_link", weight:24,
    re:/(bit\.ly|tinyurl\.com|t\.co|goo\.gl|rb\.gy|cutt\.ly|shorturl|is\.gd|v\.gd|qr\.ae|wa\.me\/\d{6,})/i,
    en:"Shortened link hides the real destination — do not open it.",
    hi:"Shortened link asli website chhupata hai — mat kholiye." },
  { id:"lookalike_link", weight:24,
    re:/https?:\/\/[^\s]*(sbi|hdfc|icici|axis|paytm|phonepe|gpay|googlepay|kyc|bank)[^\s]*\.(xyz|top|click|online|site|info|live|buzz|work)\b|https?:\/\/\d{1,3}(\.\d{1,3}){3}/i,
    en:"Lookalike / unofficial domain imitating a bank or payment app.",
    hi:"Bank/payment app jaisi dikhne wali nakli website ka link hai." },
  { id:"link_action", weight:16,
    re:/(click|open|visit|tap)[^.]{0,40}(link|below|here)|https?:\/\/[^\s]+/i,
    en:"Pushes you to open a link — go to the official app/website yourself instead.",
    hi:"Link kholne ko keh raha hai — khud official app/website kholiye." },
  { id:"urgency", weight:13,
    re:/(urgent|immediately|right now|last chance|act now|within \d+ (hour|minute|min|hrs)|expires? (today|in \d+)|turant|jaldi|aaj hi|abhi)/i,
    en:"Artificial urgency — scammers rush you so you don't think or verify.",
    hi:"Jhooti jaldi macha raha hai — taaki aap soche bina galti kar dein." },
  { id:"pay_fee_to_release", weight:20,
    re:/(pay|payment of|deposit)[^.]{0,50}(processing fee|release fee|charge|fee)[^.]{0,60}(prize|refund|loan|amount|release)|processing fee/i,
    en:"Asks you to pay a fee to release money — legitimate refunds/prizes don't work this way.",
    hi:"Paisa release karne ke liye fee maang raha hai — asli refund/prize aise nahi milta." },
  { id:"impersonation", weight:12,
    re:/(bank (official|officer|manager|executive)|customer care (executive|officer)|calling from (sbi|hdfc|icici|axis|paytm|phonepe|rbi|bank)|rbi (official|officer))/i,
    en:"Claims to be a bank/RBI official — hang up and call the number on your card.",
    hi:"Bank/RBI officer hone ka daava — phone kaatkar card par diye number par call karein." },
  { id:"personal_number_contact", weight:10,
    re:/(call|whatsapp|contact|message)[^.]{0,30}(\+?91[\s-]?)?[6-9]\d{9}\b/i,
    en:"Directs you to a personal mobile/WhatsApp number, not an official helpline.",
    hi:"Official helpline ki jagah personal mobile/WhatsApp number diya hai." },
  { id:"generic_greeting", weight:5,
    re:/\b(dear customer|dear user|valued customer|dear sir\/madam)\b/i,
    en:"Generic greeting — your bank usually addresses you by name/account tail.",
    hi:"Generic greeting hai — bank aam taur par naam/account se sambodhit karta hai." },
  { id:"pressure_caps", weight:5,
    re:/\b[A-Z]{4,}\b[^.]{0,80}(!{2,})|!{3,}/,
    en:"Shouting caps / excess exclamation — pressure formatting.",
    hi:"Bade akshar / zyada exclamation — dabav banane ki formatting." },
];

const SAFE_SIGNALS = [
  { id:"never_share_warning", weight:-22,
    re:/(never|do not|don't|kabhi nahi)[^.]{0,40}(share|tell)[^.]{0,30}(otp|pin|password|cvv)/i,
    en:"Contains a genuine 'never share OTP/PIN' warning.",
    hi:"'OTP/PIN kabhi share na karein' ki asli chetavni hai." },
  { id:"official_domain", weight:-12,
    re:/https?:\/\/[^\s]*\.(bank\.in|co\.in|gov\.in|nic\.in)\b/i,
    en:"Link uses an official Indian bank/government domain.",
    hi:"Link official Indian bank/sarkari domain ka hai." },
  { id:"txn_alert", weight:-14,
    re:/(debited|credited|withdrawn|deposited)[^.]{0,80}(a\/c|account|balance|avl bal|bal[: ])/i,
    en:"Reads like a normal transaction alert with balance, no action demanded.",
    hi:"Normal transaction alert jaisa hai, koi action nahi maang raha." },
];

const NEXT_STEP = {
  otp_request:["Do not share the OTP. If you already did, call your bank's official number (on your card) now and freeze the account.","OTP bilkul na dein. De diya hai to turant card par diye bank number par call karke account freeze karwayein."],
  upi_pin_to_receive:["Decline it. Receiving money never needs a PIN. Report the sender in your UPI app.","Reject karein. Paisa paane ke liye PIN kabhi nahi lagta. UPI app me sender ko report karein."],
  upi_collect:["Decline the collect request and report it in your UPI app.","Collect request decline karke UPI app me report karein."],
  remote_access:["Uninstall the remote app, disconnect internet, and call your bank from another phone.","Remote app uninstall karein, internet band karein, dusre phone se bank ko call karein."],
  credential_request:["Do not reply. If you shared details, block the card via your bank app/helpline now.","Reply na karein. Details de diye hain to bank app/helpline se card turant block karein."],
  default_high:["Do not click, reply, or pay. Verify only inside your official bank/UPI app, and report at cybercrime.gov.in or call 1930.","Click/reply/payment na karein. Sirf official bank/UPI app me verify karein, cybercrime.gov.in ya 1930 par report karein."],
  default_mid:["Pause and verify independently: open your bank/UPI app yourself (not via this message) or call the number on your card.","Rukiye aur khud verify karein: is message se nahi, khud bank/UPI app kholiye ya card wale number par call karein."],
  default_low:["No strong scam signals found, but stay alert: never share OTP/PIN, and verify unusual requests in the official app.","Koi majboot scam signal nahi mila, phir bhi savdhaan rahein: OTP/PIN kabhi share na karein."],
};

function analyzeMessage(text){
  const msg = String(text||"").trim();
  if(!msg) return { score:0, band:"empty", flags:[], safe:[], nextStep:null };
  let score=0; const flags=[], safe=[];
  // Strip genuine "never share OTP/PIN" warning clauses before flag matching,
  // so a legit bank warning doesn't trigger the share-request rules.
  const probe = msg.replace(/(never|do not|don't|kabhi)[^.]{0,60}(otp|pin|password|cvv)[^.]*\.?/gi," ");
  for(const r of RULES){ if(r.re.test(probe)){ score+=r.weight; flags.push(r); } }
  for(const r of SAFE_SIGNALS){ if(r.re.test(msg)){ score+=r.weight; safe.push(r); } }
  score=Math.max(0,Math.min(100,score));
  const band = score>=70?"high":score>=40?"medium":score>=20?"caution":"low";
  const top = flags.slice().sort((a,b)=>b.weight-a.weight)[0];
  const nextStep = (top && NEXT_STEP[top.id]) || NEXT_STEP[band==="high"?"default_high":band==="low"?"default_low":"default_mid"];
  return { score, band, flags, safe, nextStep };
}

function redact(text){
  return String(text||"")
    .replace(/https?:\/\/[^\s]+/gi,"[link removed]")
    .replace(/\b\d{4,}\b/g,"[number removed]")
    .replace(/(\+?91[\s-]?)?[6-9](?:[\s-]?\d){9}\b/g,"[phone removed]");
}

const EXAMPLES = {
  upi:"Dear customer, your UPI cashback of Rs 2,499 is pending. Approve the collect request and enter your UPI PIN to receive the amount immediately. Click bit.ly/claim-cashback now!",
  otp:"URGENT: Your SBI account will be blocked within 2 hours as KYC expired. Bank official calling — share the OTP sent to your mobile and update KYC at http://sbi-kyc-verify.xyz/login",
  legit:"SBI: Rs 1,250.00 debited from A/c XX4821 on 24-Dec-26. Avl Bal Rs 18,430.22. Never share your OTP, PIN or password with anyone. -SBI"
};

if (typeof module!=="undefined" && module.exports){
  module.exports={ analyzeMessage, redact, RULES, SAFE_SIGNALS, EXAMPLES };
}

/* ---------- Browser UI ---------- */
if (typeof document!=="undefined"){
  const $=id=>document.getElementById(id);
  let lang="en", last=null;
  const BAND={ high:["🔴 HIGH RISK","🔴 ZYADA KHATRA"], medium:["🟠 MEDIUM RISK","🟠 MADHYAM KHATRA"],
               caution:["🟡 CAUTION","🟡 SAVDHAAN"], low:["🟢 LOW RISK","🟢 KAM KHATRA"] };
  const checks=()=>parseInt(localStorage.getItem("ss_checks")||"0",10);
  function renderCounter(){ $("counter").textContent=checks(); }
  function run(){
    const text=$("msg").value;
    const r=analyzeMessage(text); last={r,text};
    if(r.band==="empty"){ $("result").hidden=true; $("emptyWarn").hidden=false; return; }
    $("emptyWarn").hidden=true;
    localStorage.setItem("ss_checks",String(checks()+1)); renderCounter();
    $("result").hidden=false;
    $("score").textContent=r.score;
    $("band").textContent=BAND[r.band][lang==="hi"?1:0];
    $("result").dataset.band=r.band;
    $("bar").style.width=r.score+"%";
    const li=(f,cls)=>`<li class="${cls}">${lang==="hi"?f.hi:f.en}</li>`;
    $("flags").innerHTML = r.flags.length? r.flags.map(f=>li(f,"flag")).join("")
      : `<li class="safe">${lang==="hi"?"Koi red flag nahi mila.":"No red flags matched."}</li>`;
    $("safe").innerHTML = r.safe.map(f=>li(f,"safe")).join("");
    $("safeWrap").hidden=!r.safe.length;
    $("next").textContent=r.nextStep[lang==="hi"?1:0];
  }
  document.addEventListener("DOMContentLoaded",()=>{
    renderCounter();
    $("check").addEventListener("click",run);
    document.querySelectorAll("[data-ex]").forEach(b=>b.addEventListener("click",()=>{
      $("msg").value=EXAMPLES[b.dataset.ex]; run();
    }));
    $("lang").addEventListener("click",()=>{
      lang=lang==="en"?"hi":"en";
      $("lang").textContent=lang==="en"?"हिंदी में देखें":"View in English";
      document.querySelectorAll("[data-en]").forEach(el=>el.textContent=el.dataset[lang]);
      if(last && last.r.band!=="empty") run();
    });
    $("share").addEventListener("click",async()=>{
      if(!last) return;
      const r=last.r;
      const card=`🛡️ ScamShield verdict: ${r.score}/100 — ${BAND[r.band][0]}\n`+
        r.flags.slice(0,4).map(f=>"• "+f.en).join("\n")+
        `\nSafe next step: ${r.nextStep[0]}\nMessage (redacted): "${redact(last.text).slice(0,220)}"\n`+
        `Risk signals only, not a definitive ruling. Never share OTP/UPI PIN. Report fraud: 1930 / cybercrime.gov.in`;
      try{ await navigator.clipboard.writeText(card); $("share").textContent="✓ Copied verdict card"; }
      catch{ $("cardOut").hidden=false; $("cardOut").value=card; $("cardOut").select(); }
      setTimeout(()=>$("share").textContent="📋 Copy shareable verdict card",2500);
    });
  });
}

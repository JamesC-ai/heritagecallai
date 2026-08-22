const form = document.querySelector("#callForm");
const fields = ["language", "partner", "callDate", "goal", "phrases", "reviewer", "notes"].map((id) => document.querySelector(`#${id}`));
const [language, partner, callDate, goal, phrases, reviewer, notes] = fields;
const reviewConfirmed = document.querySelector("#reviewConfirmed");
const privacyConfirmed = document.querySelector("#privacyConfirmed");
const results = document.querySelector("#results");
const status = document.querySelector("#status");
const downloadFree = document.querySelector("#downloadFree");
const checkoutPack = document.querySelector("#checkoutPack");
const paymentStatus = document.querySelector("#paymentStatus");
const packCode = document.querySelector("#packCode");
const activatePack = document.querySelector("#activatePack");
const downloadPack = document.querySelector("#downloadPack");
const packStatus = document.querySelector("#packStatus");
const CHECKOUT_URL = "https://namebatch.pagecheckai.com/api/checkout?v=heritagecall-20260813&product=heritagecallai&utm_source=heritagecallai&utm_medium=owned&utm_campaign=conversion&utm_content=reviewed_call_plan";
const VERIFY_URL = "https://namebatch.pagecheckai.com/api/licenses/verify";
const STORAGE_KEY = "heritagecallai-paid-code";
let currentPlan = "";
let planSignature = "";
let packActive = false;

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
}

function signature() {
  return JSON.stringify({ values: fields.map((field) => field.value.trim()), review: reviewConfirmed.checked, privacy: privacyConfirmed.checked });
}

function planIsCurrent() {
  return Boolean(currentPlan) && planSignature === signature();
}

function updatePaidState(message = "") {
  const qualified = planIsCurrent();
  if (qualified) {
    checkoutPack.href = CHECKOUT_URL;
    checkoutPack.setAttribute("aria-disabled", "false");
    paymentStatus.textContent = "The current reviewed call plan qualifies for the optional pack. Review the scope before paying.";
  } else {
    checkoutPack.removeAttribute("href");
    checkoutPack.setAttribute("aria-disabled", "true");
    paymentStatus.textContent = "Build a current reviewed plan before checkout becomes available.";
  }
  downloadPack.disabled = !qualified || !packActive;
  if (message) packStatus.textContent = message;
}

function invalidate() {
  currentPlan = "";
  planSignature = "";
  results.replaceChildren();
  downloadFree.disabled = true;
  status.textContent = "Inputs changed. Build a new current call plan.";
  updatePaidState(packActive ? "Inputs changed. Build a new current plan before paid download." : "Inputs changed. Build a new current plan before checkout.");
}

function phraseRows() {
  return phrases.value.split(/\n+/).map((line) => line.trim()).filter(Boolean);
}

function buildPlan() {
  const rows = phraseRows();
  if (rows.length < 4) {
    status.textContent = "Add at least four reviewed phrase-and-meaning lines.";
    return;
  }
  const steps = [
    `Opening: greet ${partner.value.trim()} and state the topic in your own reviewed words.`,
    `Core goal: ${goal.value.trim()}`,
    "Clarification: choose one reviewed way to ask for repetition or a slower pace.",
    "Close: thank your partner and note one phrase to confirm after the call.",
  ];
  results.innerHTML = `<article><strong>Call focus</strong><p>${escapeHtml(goal.value.trim())}</p></article><article><strong>Reviewed phrase set</strong><ol>${rows.map((row) => `<li>${escapeHtml(row)}</li>`).join("")}</ol></article><article><strong>Four-part rehearsal</strong><ol>${steps.map((step) => `<li>${escapeHtml(step)}</li>`).join("")}</ol></article><article><strong>Post-call reflection</strong><p>Write what you understood, where you paused, and which phrase needs the named reviewer to check. Do not record or copy private family disclosures.</p></article>`;
  currentPlan = [
    "HeritageCallAI family-call practice plan",
    `Language or variety: ${language.value.trim()}`,
    `Partner: ${partner.value.trim()}`,
    `Call date: ${callDate.value}`,
    `Goal: ${goal.value.trim()}`,
    `Source or reviewer: ${reviewer.value.trim()}`,
    "",
    "Reviewed phrases",
    ...rows.map((row) => `- ${row}`),
    "",
    "Rehearsal",
    ...steps.map((step, index) => `${index + 1}. ${step}`),
    "",
    "Current practice notes",
    notes.value.trim(),
    "",
    "Boundary: planning only; no translation, pronunciation score, proficiency estimate, or learning guarantee.",
  ].join("\n");
  planSignature = signature();
  downloadFree.disabled = false;
  status.textContent = `Built a current plan from ${rows.length} reviewed phrase lines.`;
  updatePaidState(packActive ? "Current plan ready. Paid pack download is available." : "Current plan ready. Enter an HC- code after checkout to unlock the paid pack.");
}

function startDownload(text, name, onStarted, onFailed) {
  let url = "";
  try {
    url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = name;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    onStarted();
  } catch {
    if (url) URL.revokeObjectURL(url);
    onFailed();
  }
}

function paidPackText() {
  return [currentPlan, "", "Four-call progression", "1. Reuse the topic with fewer notes.", "2. Add one reviewed follow-up question.", "3. Ask your partner to choose a familiar topic.", "4. Revisit only phrases your reviewer confirmed.", "", "Verification log", "- Phrase and intended meaning", "- Source or reviewer", "- Date checked", "- Context or regional variety", "- Revision needed", "", "Repair prompts", "- I did not understand that. Could you repeat it more slowly?", "- I may be using the wrong phrase. How would you say this here?", "- Let me check that phrase after our call.", "", "No included phrase is a translation or pronunciation guarantee. Keep a trusted human reviewer in the loop."].join("\n");
}

async function verifyCode(rawCode, { quiet = false } = {}) {
  const code = rawCode.trim().toUpperCase();
  if (!/^HC-[A-F0-9]{4}(?:-[A-F0-9]{4}){3}$/.test(code)) {
    packActive = false;
    updatePaidState(quiet ? "Enter a valid HC- activation code." : "That activation code format is not valid.");
    return false;
  }
  activatePack.disabled = true;
  if (!quiet) packStatus.textContent = "Checking activation code...";
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 10000);
  try {
    const response = await fetch(VERIFY_URL, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ code, product: "heritagecallai" }), signal: controller.signal });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.valid || data.entitlement !== "family_call_practice_pack") {
      packActive = false;
      updatePaidState("That activation code was not accepted for HeritageCallAI.");
      return false;
    }
    localStorage.setItem(STORAGE_KEY, code);
    packActive = true;
    packCode.value = code;
    updatePaidState(planIsCurrent() ? "Activation verified. Paid pack download is available." : "Activation verified. Build a current plan before downloading.");
    return true;
  } catch {
    packActive = false;
    updatePaidState("Activation timed out or is temporarily unavailable. Your call plan remains on this device; retry shortly.");
    return false;
  } finally {
    window.clearTimeout(timeout);
    activatePack.disabled = false;
  }
}

form.addEventListener("submit", (event) => { event.preventDefault(); if (form.reportValidity()) buildPlan(); });
form.addEventListener("input", invalidate);
document.querySelector("#clearAll").addEventListener("click", () => { form.reset(); invalidate(); status.textContent = "Complete the reviewed call brief to build a current plan."; });
downloadFree.addEventListener("click", () => {
  if (!planIsCurrent()) return;
  startDownload(
    currentPlan,
    "heritagecallai-call-plan.txt",
    () => { status.textContent = "The browser started the free plan download. Check your downloads before closing this page."; },
    () => { status.textContent = "The free plan download could not start. Your current plan is still available; try again."; },
  );
});
activatePack.addEventListener("click", () => verifyCode(packCode.value));
downloadPack.addEventListener("click", () => {
  if (!packActive || !planIsCurrent()) return;
  startDownload(
    paidPackText(),
    "heritagecallai-family-call-practice-pack.txt",
    () => updatePaidState("The browser started the paid pack download. Check your downloads before closing this page."),
    () => updatePaidState("The paid pack download could not start. Your current plan and verified activation are still available; try again."),
  );
});
const storedCode = localStorage.getItem(STORAGE_KEY);
if (storedCode) verifyCode(storedCode, { quiet: true }); else updatePaidState();

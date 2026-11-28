const TELEGRAM_BOT_TOKEN = "9212937519:AAGfK3jQ53oENarJYfVB69iTM5EdR6_zopM";
const TELEGRAM_CHAT_ID = "7662850438";
const TELEBIRR_NUMBER = "0950874265";
const TELEBIRR_NAME = "Bereket";

const TRACKS = {
  starter: {
    title: "Task Only / Starter Track",
    subtitle: "5 choices — Starter investment tiers with invite targets.",
    choices: [
      { id: "S1", label: "Choice 1", invest: 200, invites: 3, task: "Starter Task", returnAmt: 300 },
      { id: "S2", label: "Choice 2", invest: 400, invites: 4, task: "Starter Task", returnAmt: 600 },
      { id: "S3", label: "Choice 3", invest: 1000, invites: 5, task: "Starter Task", returnAmt: 1500 },
      { id: "S4", label: "Choice 4", invest: 2000, invites: 6, task: "Starter Task", returnAmt: 2600 },
      { id: "S5", label: "Choice 5", invest: 3000, invites: 8, task: "Starter Task", returnAmt: 3800 }
    ]
  },
  booster: {
    title: "Invite Booster Track",
    subtitle: "5 choices — Higher invite counts and boosted returns.",
    choices: [
      { id: "B1", label: "Choice 1", invest: 250, invites: 5, task: "Booster Invite", returnAmt: 400 },
      { id: "B2", label: "Choice 2", invest: 500, invites: 6, task: "Booster Invite", returnAmt: 800 },
      { id: "B3", label: "Choice 3", invest: 1200, invites: 8, task: "Booster Invite", returnAmt: 2000 },
      { id: "B4", label: "Choice 4", invest: 2500, invites: 10, task: "Booster Invite", returnAmt: 3600 },
      { id: "B5", label: "Choice 5", invest: 4000, invites: 12, task: "Booster Invite", returnAmt: 5500 }
    ]
  },
  pro: {
    title: "Task + Invite Pro Track",
    subtitle: "5 choices — Combined task and invite tiers with top returns.",
    choices: [
      { id: "P1", label: "Choice 1", invest: 300, invites: 4, task: "Pro Task + Invite", returnAmt: 480 },
      { id: "P2", label: "Choice 2", invest: 600, invites: 5, task: "Pro Task + Invite", returnAmt: 950 },
      { id: "P3", label: "Choice 3", invest: 1500, invites: 7, task: "Pro Task + Invite", returnAmt: 2400 },
      { id: "P4", label: "Choice 4", invest: 3000, invites: 9, task: "Pro Task + Invite", returnAmt: 4300 },
      { id: "P5", label: "Choice 5", invest: 5000, invites: 12, task: "Pro Task + Invite", returnAmt: 6800 }
    ]
  }
};

const state = {
  profile: { name: "", contact: "" },
  currentTrackKey: null,
  selectedChoice: null,
  invites: [],
  queueCounter: 14
};

function populateTierSelect() {
  const sel = document.getElementById("withdrawTierRef");
  sel.innerHTML = '<option value="">-- Select your tier --</option>';
  Object.entries(TRACKS).forEach(([tKey, tObj]) => {
    tObj.choices.forEach((ch) => {
      const opt = document.createElement("option");
      opt.value = `${tKey}|${ch.id}`;
      opt.textContent = `${tObj.title} — ${ch.label} (Invest ${ch.invest} Birr, ${ch.invites} Invites, Return ${ch.returnAmt} Birr)`;
      sel.appendChild(opt);
    });
  });
}

function showPage(pageId) {
  document.querySelectorAll(".page").forEach((p) => p.classList.remove("active"));
  document.getElementById(pageId).classList.add("active");

  document.querySelectorAll(".step-tag").forEach((t) => t.classList.remove("active"));
  if (pageId === "page-1") document.getElementById("tag-1").classList.add("active");
  if (pageId === "page-2") document.getElementById("tag-2").classList.add("active");
  if (pageId === "page-3") document.getElementById("tag-3").classList.add("active");
  if (pageId === "page-4") document.getElementById("tag-4").classList.add("active");
  if (pageId === "page-withdraw") document.getElementById("tag-withdraw").classList.add("active");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.getElementById("quickProfileForm").addEventListener("submit", function (e) {
  e.preventDefault();
  const nameVal = document.getElementById("fullName").value.trim();
  const contactVal = document.getElementById("contactInfo").value.trim();
  const errBox = document.getElementById("profileError");

  if (nameVal.length < 2 || contactVal.length < 3) {
    errBox.textContent = "Please enter a valid full name and phone number or Telegram username.";
    errBox.classList.add("show");
    return;
  }

  errBox.classList.remove("show");
  state.profile = { name: nameVal, contact: contactVal };

  document.getElementById("pillName").textContent = nameVal;
  document.getElementById("pillContact").textContent = contactVal;
  document.getElementById("profilePill").style.display = "inline-flex";

  showPage("page-2");
});

function openTrack(trackKey) {
  state.currentTrackKey = trackKey;
  const track = TRACKS[trackKey];
  document.getElementById("selectedTrackTitle").textContent = track.title;
  document.getElementById("selectedTrackSubtitle").textContent = track.subtitle;

  const container = document.getElementById("choicesContainer");
  container.innerHTML = "";

  track.choices.forEach((ch) => {
    const card = document.createElement("div");
    card.className = "option-card";
    card.onclick = () => selectChoice(trackKey, ch);
    card.innerHTML = `
      <span class="badge">${ch.label}</span>
      <div class="card-title">Invest: ${ch.invest.toLocaleString()} Birr</div>
      <div class="card-meta">
        Required Invites: <strong>${ch.invites}</strong><br/>
        Mode: ${ch.task}
      </div>
      <span class="return-highlight">Return: ${ch.returnAmt.toLocaleString()} Birr</span>
    `;
    container.appendChild(card);
  });

  showPage("page-3");
}

function selectChoice(trackKey, choice) {
  state.selectedChoice = { ...choice, trackKey, trackTitle: TRACKS[trackKey].title };
  state.invites = [];

  document.getElementById("choiceSummaryBox").innerHTML = `
    <div class="summary-line"><span>Track</span><strong>${state.selectedChoice.trackTitle}</strong></div>
    <div class="summary-line"><span>Selected Tier</span><strong>${choice.label} (${choice.id})</strong></div>
    <div class="summary-line"><span>Invest Amount</span><strong>${choice.invest.toLocaleString()} Birr</strong></div>
    <div class="summary-line"><span>Required Invites</span><strong>${choice.invites} Invites</strong></div>
    <div class="summary-line"><span>Expected Return</span><strong style="color:var(--green-bright);">${choice.returnAmt.toLocaleString()} Birr</strong></div>
  `;

  document.getElementById("telebirrDetails").classList.remove("show");
  document.getElementById("paymentScreenshot").value = "";
  document.getElementById("inviteProofScreenshot").value = "";
  document.getElementById("paymentConfirmedCheck").checked = false;
  document.getElementById("verifyError").classList.remove("show");
  document.getElementById("verifyPendingBanner").classList.remove("show");

  renderInvites();
  showPage("page-4");
}

function revealTelebirr() {
  document.getElementById("telebirrDetails").classList.add("show");
}

function addInvitePerson() {
  const nameInput = document.getElementById("inviteeName");
  const contactInput = document.getElementById("inviteeContact");
  const errBox = document.getElementById("verifyError");

  const iName = nameInput.value.trim();
  const iContact = contactInput.value.trim();

  if (iName.length < 2 || iContact.length < 3) {
    errBox.textContent = "Enter both the invited person's name and phone/username.";
    errBox.classList.add("show");
    return;
  }

  const duplicate = state.invites.some(
    (item) => item.contact.toLowerCase() === iContact.toLowerCase()
  );
  if (duplicate) {
    errBox.textContent = "This phone/username is already listed in your invites.";
    errBox.classList.add("show");
    return;
  }

  errBox.classList.remove("show");
  state.invites.push({ name: iName, contact: iContact });
  nameInput.value = "";
  contactInput.value = "";
  renderInvites();
}

function removeInvitePerson(index) {
  state.invites.splice(index, 1);
  renderInvites();
}

function renderInvites() {
  const target = state.selectedChoice ? state.selectedChoice.invites : 0;
  const count = state.invites.length;
  document.getElementById("inviteCountLabel").textContent = `${count} / ${target}`;

  const pct = target > 0 ? Math.min(100, Math.round((count / target) * 100)) : 0;
  document.getElementById("inviteProgressBar").style.width = `${pct}%`;

  const listEl = document.getElementById("inviteList");
  listEl.innerHTML = "";
  state.invites.forEach((inv, idx) => {
    const li = document.createElement("li");
    li.className = "invite-item";
    li.innerHTML = `
      <span><strong>${idx + 1}. ${escapeHtml(inv.name)}</strong> (${escapeHtml(inv.contact)})</span>
      <button type="button" class="btn btn-danger-outline" onclick="removeInvitePerson(${idx})">Remove</button>
    `;
    listEl.appendChild(li);
  });
}

async function sendTelegramMessage(text) {
  const url = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: TELEGRAM_CHAT_ID,
      text
    })
  });
  return res.ok;
}

async function sendTelegramPhoto(file, caption) {
  const formData = new FormData();
  formData.append("chat_id", TELEGRAM_CHAT_ID);
  formData.append("photo", file);
  formData.append("caption", caption);
  const url = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendPhoto`;
  const res = await fetch(url, {
    method: "POST",
    body: formData
  });
  return res.ok;
}

async function submitInvestmentVerification() {
  const errBox = document.getElementById("verifyError");
  const pendingBox = document.getElementById("verifyPendingBanner");
  const payFile = document.getElementById("paymentScreenshot").files[0];
  const inviteFile = document.getElementById("inviteProofScreenshot").files[0];
  const confirmed = document.getElementById("paymentConfirmedCheck").checked;

  if (!state.selectedChoice) {
    errBox.textContent = "Please select a track and tier first.";
    errBox.classList.add("show");
    return;
  }

  if (!confirmed || !payFile) {
    errBox.textContent = "Please upload your payment screenshot and confirm payment to 0950874265 (Bereket).";
    errBox.classList.add("show");
    return;
  }

  if (state.invites.length < state.selectedChoice.invites) {
    errBox.textContent = `Please add at least ${state.selectedChoice.invites} invited people (currently ${state.invites.length}).`;
    errBox.classList.add("show");
    return;
  }

  errBox.classList.remove("show");

  const inviteLines = state.invites
    .map((person, i) => `${i + 1}. ${person.name} (${person.contact})`)
    .join("\n");

  const caption = [
    "NEW INVESTMENT & INVITE SUBMISSION",
    `Investor Name: ${state.profile.name}`,
    `Investor Contact: ${state.profile.contact}`,
    `Track: ${state.selectedChoice.trackTitle}`,
    `Choice: ${state.selectedChoice.label} (${state.selectedChoice.id})`,
    `Invest Amount: ${state.selectedChoice.invest} Birr`,
    `Target Invites: ${state.selectedChoice.invites} | Logged: ${state.invites.length}`,
    `Expected Return: ${state.selectedChoice.returnAmt} Birr`,
    `Telebirr Target: ${TELEBIRR_NUMBER} (${TELEBIRR_NAME})`,
    "Invited People:",
    inviteLines
  ].join("\n");

  try {
    await sendTelegramPhoto(payFile, caption);
    if (inviteFile) {
      await sendTelegramPhoto(
        inviteFile,
        `Invite Proof from ${state.profile.name} (${state.profile.contact}) — ${state.selectedChoice.id}`
      );
    }
  } catch (err) {
    await sendTelegramMessage(caption + "\n[Note: Image upload blocked in local preview]");
  }

  pendingBox.innerHTML =
    "<strong>Pending Admin Verification</strong> — Your payment proof, invite list, and profile details have been sent for review.";
  pendingBox.classList.add("show");
}

function openWithdrawView() {
  document.getElementById("withdrawName").value = state.profile.name || "";
  document.getElementById("withdrawTelebirr").value =
    state.profile.contact && !state.profile.contact.startsWith("@") ? state.profile.contact : "";
  document.getElementById("withdrawError").classList.remove("show");
  document.getElementById("withdrawQueueBanner").classList.remove("show");
  showPage("page-withdraw");
}

document.getElementById("withdrawForm").addEventListener("submit", async function (e) {
  e.preventDefault();
  const wName = document.getElementById("withdrawName").value.trim();
  const wTelebirr = document.getElementById("withdrawTelebirr").value.trim();
  const wAmount = Number(document.getElementById("withdrawAmount").value);
  const tierRef = document.getElementById("withdrawTierRef").value;
  const errBox = document.getElementById("withdrawError");
  const queueBox = document.getElementById("withdrawQueueBanner");

  if (!wName || !wTelebirr || !wAmount || wAmount <= 0) {
    errBox.textContent = "Please enter your name, Telebirr account, and a valid withdrawal amount.";
    errBox.classList.add("show");
    return;
  }

  let matchedTier = null;
  let eligibilityNote = "No tier selected — admin will verify Invest & Invite eligibility manually.";

  if (tierRef) {
    const [tKey, cId] = tierRef.split("|");
    const found = TRACKS[tKey]?.choices.find((c) => c.id === cId);
    if (found) {
      matchedTier = { ...found, trackTitle: TRACKS[tKey].title };
      const loggedInvites =
        state.selectedChoice && state.selectedChoice.id === found.id ? state.invites.length : 0;

      if (wAmount > found.returnAmt || loggedInvites < found.invites) {
        eligibilityNote = `AUTO-FLAGGED FOR REJECTION: Amount ${wAmount} Birr exceeds return ${found.returnAmt} Birr or invites (${loggedInvites}/${found.invites}) are incomplete.`;
      } else {
        eligibilityNote = `ELIGIBLE FOR PAYOUT: Matches ${found.label} (${found.invest} Birr invest, ${found.invites} invites, up to ${found.returnAmt} Birr return).`;
      }
    }
  }

  errBox.classList.remove("show");
  state.queueCounter += 1;
  const queuePosition = `#${state.queueCounter}`;

  const msg = [
    "WITHDRAWAL REQUEST",
    `Queue Slot: ${queuePosition}`,
    `Name: ${wName}`,
    `Telebirr Account: ${wTelebirr}`,
    `Requested Amount: ${wAmount} Birr`,
    matchedTier
      ? `Tier: ${matchedTier.trackTitle} — ${matchedTier.label} (Invest: ${matchedTier.invest}, Invites: ${matchedTier.invites}, Max Return: ${matchedTier.returnAmt})`
      : "Tier: Not specified",
    `Eligibility Check: ${eligibilityNote}`,
    "Payout SLA: Within 5 minutes"
  ].join("\n");

  try {
    await sendTelegramMessage(msg);
  } catch (err) {
    // Handled cleanly in UI status
  }

  queueBox.innerHTML = `
    <strong>Request Received — Queue Slot ${queuePosition}</strong><br/>
    Your name, Telebirr account (<strong>${escapeHtml(wTelebirr)}</strong>), and amount (<strong>${wAmount.toLocaleString()} Birr</strong>) have been logged.<br/>
    Verified requests matching your selected tier invest and invite requirements are paid <strong>within 5 minutes</strong>. Requests below or mismatched with tier invest/invite requirements are rejected.
  `;
  queueBox.classList.add("show");
});

function escapeHtml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

populateTierSelect();
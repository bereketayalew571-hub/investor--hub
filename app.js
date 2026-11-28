// REPLACE WITH YOUR NEW REVOKED BOT TOKEN FROM @BotFather
const TELEGRAM_BOT_TOKEN = "PASTE_YOUR_NEW_BOT_TOKEN_HERE";
const TELEGRAM_CHAT_ID = "7662850438";

const appState = {
  fullName: localStorage.getItem("ih_name") || "",
  contact: localStorage.getItem("ih_contact") || "",
  track: localStorage.getItem("ih_track") || "Task Only / Starter Track",
  tier: localStorage.getItem("ih_tier") || "Bronze Tier - 500 ETB (Return: 900 ETB | Invites: 1)",
  invites: parseInt(localStorage.getItem("ih_invites") || "0", 10)
};

function showPage(pageName) {
  document.querySelectorAll(".page").forEach((section) => {
    section.classList.remove("active");
  });

  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.page === pageName);
  });

  const targetPage = document.getElementById(`page-${pageName}`);
  if (targetPage) {
    targetPage.classList.add("active");
  }

  syncUI();
}

function syncUI() {
  const welcomeText = document.getElementById("welcomeUserText");
  if (welcomeText && appState.fullName) {
    welcomeText.textContent = `Welcome, ${appState.fullName} — choose how you want to grow your balance.`;
  }

  const trackDisplay = document.getElementById("selectedTrackDisplay");
  if (trackDisplay) {
    trackDisplay.textContent = appState.track;
  }

  const summaryInput = document.getElementById("selectedSummary");
  if (summaryInput) {
    summaryInput.value = `${appState.track} | ${appState.tier}`;
  }

  const inviteCountDisplay = document.getElementById("inviteCountDisplay");
  if (inviteCountDisplay) {
    inviteCountDisplay.textContent = appState.invites;
  }

  const refLinkBox = document.getElementById("refLinkBox");
  if (refLinkBox) {
    const cleanRef = (appState.contact || "USER").replace(/[^a-zA-Z0-9]/g, "");
    refLinkBox.textContent = `https://bereketayalew571-hub.github.io/investor--hub/?ref=${cleanRef || "USER"}`;
  }
}

async function sendTelegramAlert(messageText) {
  if (!TELEGRAM_BOT_TOKEN || TELEGRAM_BOT_TOKEN === "PASTE_YOUR_NEW_BOT_TOKEN_HERE") {
    console.warn("Telegram Bot Token not set yet.");
    return false;
  }

  try {
    const url = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`;
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: TELEGRAM_CHAT_ID,
        text: messageText
      })
    });
    return response.ok;
  } catch (err) {
    console.error("Telegram send failed:", err);
    return false;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  // Pre-fill saved profile if available
  const fullNameInput = document.getElementById("fullName");
  const contactInput = document.getElementById("contactInfo");
  if (fullNameInput && appState.fullName) fullNameInput.value = appState.fullName;
  if (contactInput && appState.contact) contactInput.value = appState.contact;

  // Top navigation buttons
  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      showPage(btn.dataset.page);
    });
  });

  // Back / Go-to buttons
  document.querySelectorAll("[data-goto]").forEach((btn) => {
    btn.addEventListener("click", () => {
      showPage(btn.dataset.goto);
    });
  });

  // Step 1: Home Quick Profile form -> Go to Options
  const profileForm = document.getElementById("profileForm");
  if (profileForm) {
    profileForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const nameVal = fullNameInput.value.trim();
      const contactVal = contactInput.value.trim();
      const errorBox = document.getElementById("homeError");

      if (!nameVal || !contactVal) {
        errorBox.textContent = "Please enter both your Full Name and Phone/Telegram Username.";
        return;
      }

      errorBox.textContent = "";
      appState.fullName = nameVal;
      appState.contact = contactVal;
      localStorage.setItem("ih_name", nameVal);
      localStorage.setItem("ih_contact", contactVal);

      showPage("options");
    });
  }

  // Step 2: Select Track -> Go to Tiers
  document.querySelectorAll(".select-track-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const card = btn.closest(".track-card");
      document.querySelectorAll(".track-card").forEach((c) => c.classList.remove("selected"));
      card.classList.add("selected");

      appState.track = card.dataset.track;
      localStorage.setItem("ih_track", appState.track);
      showPage("tiers");
    });
  });

  // Step 3: Choose Tier -> Go to Verify
  document.querySelectorAll(".select-tier-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const card = btn.closest(".tier-card");
      document.querySelectorAll(".tier-card").forEach((c) => c.classList.remove("selected"));
      card.classList.add("selected");

      appState.tier = card.dataset.tier;
      localStorage.setItem("ih_tier", appState.tier);
      showPage("verify");
    });
  });

  // Step 4: Invite Counter
  const addInviteBtn = document.getElementById("addInviteBtn");
  if (addInviteBtn) {
    addInviteBtn.addEventListener("click", () => {
      appState.invites += 1;
      localStorage.setItem("ih_invites", String(appState.invites));
      syncUI();
    });
  }

  // Step 4: Submit Verification
  const verifyForm = document.getElementById("verifyForm");
  if (verifyForm) {
    verifyForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const txId = document.getElementById("txId").value.trim();
      const statusEl = document.getElementById("verifyStatus");

      if (!txId) return;

      statusEl.textContent = "Submitting verification...";
      const msg =
        `NEW DEPOSIT VERIFICATION\n` +
        `Name: ${appState.fullName || "N/A"}\n` +
        `Contact: ${appState.contact || "N/A"}\n` +
        `Track: ${appState.track}\n` +
        `Tier: ${appState.tier}\n` +
        `Invites Logged: ${appState.invites}\n` +
        `Telebirr TxID: ${txId}\n` +
        `Receiver: 0950874265 (Bereket)`;

      await sendTelegramAlert(msg);
      statusEl.textContent = "Verification submitted! Telebirr payment is under review.";
      verifyForm.reset();
      syncUI();
    });
  }

  // Step 5: Withdraw Form (5-min SLA + Invest & Invite check)
  const withdrawForm = document.getElementById("withdrawForm");
  if (withdrawForm) {
    withdrawForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const phone = document.getElementById("withdrawPhone").value.trim();
      const amount = document.getElementById("withdrawAmount").value.trim();
      const confirmed = document.getElementById("confirmInvestInvite").checked;
      const statusEl = document.getElementById("withdrawStatus");

      if (!confirmed) return;

      statusEl.textContent = "Sending withdrawal request...";
      const msg =
        `NEW WITHDRAWAL REQUEST (5-MIN SLA)\n` +
        `Name: ${appState.fullName || "N/A"}\n` +
        `Contact: ${appState.contact || "N/A"}\n` +
        `Track: ${appState.track}\n` +
        `Tier: ${appState.tier}\n` +
        `Invites Logged: ${appState.invites}\n` +
        `Payout Telebirr: ${phone}\n` +
        `Amount: ${amount} ETB`;

      await sendTelegramAlert(msg);
      statusEl.textContent = "Withdrawal request received! Processing within 5 minutes.";
      withdrawForm.reset();
    });
  }

  syncUI();
});
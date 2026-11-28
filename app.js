const state = {
  name: "",
  goal: "",
  choice: ""
};

function openView(viewName) {
  document.querySelectorAll(".panel").forEach((panel) => {
    panel.classList.remove("active");
  });

  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.view === viewName);
  });

  const target = document.getElementById("view-" + viewName);
  if (target) {
    target.classList.add("active");
  }

  refreshTexts();
}

function refreshTexts() {
  const greetEl = document.getElementById("greetingLine");
  if (greetEl && state.name) {
    greetEl.textContent = "ሰላም " + state.name + " — ከታች ካሉት አማራጮች አንዱን ምረጥ።";
  }

  document.getElementById("sumName").textContent = state.name || "አልተሞላም";
  document.getElementById("sumGoal").textContent = state.goal || "አልተሞላም";
  document.getElementById("sumChoice").textContent = state.choice || "ገና አልተመረጠም";
}

document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      openView(btn.dataset.view);
    });
  });

  document.getElementById("goPlansBtn").addEventListener("click", () => {
    const nameInput = document.getElementById("userName").value.trim();
    const goalInput = document.getElementById("userGoal").value.trim();
    const msgEl = document.getElementById("homeMsg");

    if (!nameInput || !goalInput) {
      msgEl.textContent = "እባክህ ስምህን እና ዓላማህን አስገባ።";
      return;
    }

    msgEl.textContent = "";
    state.name = nameInput;
    state.goal = goalInput;
    openView("plans");
  });

  document.querySelectorAll(".choose-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const card = btn.closest(".card");
      state.choice = card.dataset.choice;
      openView("summary");
    });
  });

  document.querySelectorAll("[data-back]").forEach((btn) => {
    btn.addEventListener("click", () => {
      openView(btn.dataset.back);
    });
  });
});
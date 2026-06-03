// =====================
// GAME LOOP
// =====================

const gameLoop = setInterval(() => {
  try {
    saveLastActiveTime();
    if (!state.hasSeenIntro) return;
    tick(0.083); // ~5 minutes per tick
    updateStats();
    checkPassiveLogTimer();
  } catch (e) {
    console.error(e);
  }
}, 1000);

// =====================
// SAVE / LOAD / RESET
// =====================

function saveGame() {
  localStorage.setItem("saveData", JSON.stringify(state));
  localStorage.setItem("lastTime", Date.now());
}

function saveLastActiveTime() {
  localStorage.setItem("lastTime", Date.now());
}

function processOfflineTime() {
  const last = localStorage.getItem("lastTime");
  if (!last) {
    saveLastActiveTime();
    return;
  }

  const now = Date.now();
  const diff = now - parseInt(last, 10);
  const hours = diff / (1000 * 60 * 60);

  if (hours < 0.05) {
    saveLastActiveTime();
    return;
  }

  if (!state.hasSeenIntro) {
    saveLastActiveTime();
    return;
  }

  log("=== OFFLINE REPORT ===", "system");
  log("Time elapsed: " + hours.toFixed(1) + " real hours", "system");
  console.info("OFFLINE REPORT: applied " + hours.toFixed(1) + " real hours of idle time to game simulation.");

  tick(hours);
  updateStats();
  saveGame();
}

function loadOfflineTime() {
  const saved = localStorage.getItem("saveData");

  if (saved) {
    try {
      state = JSON.parse(saved);
    } catch (e) {
      console.error("Failed to load save:", e);
    }
  }

  if (state.resources && typeof state.resources.organics !== "undefined") {
    state.organicSamples = Number(state.resources.organics) || 0;
    delete state.resources.organics;
  }

  if (typeof state.hasSeenIntro === "undefined") {
    state.hasSeenIntro = false;
  }

  if (typeof state.organicSamples === "undefined") {
    state.organicSamples = 0;
  }

  if (!state.currentResearch) {
    state.currentResearch = null;
  }

  if (!Array.isArray(state.completedResearch)) {
    state.completedResearch = [];
  }

  if (!state.pendingTransmission) {
    state.pendingTransmission = null;
  }

  if (!state.auto || typeof state.auto !== "object") {
    state.auto = {
      mining: 0,
      repair: 0,
      crops: 0,
      shield: 0,
      scanner: 0
    };
  } else {
    if (typeof state.auto.shield === "undefined") state.auto.shield = 0;
    if (typeof state.auto.scanner === "undefined") state.auto.scanner = 0;
  }

  if (!state.unlocks || typeof state.unlocks !== "object") {
    state.unlocks = {
      autoMine: false,
      autoRepair: false,
      autoCrops: false,
      autoShield: false,
      autoScanner: false
    };
  } else {
    if (typeof state.unlocks.autoShield === "undefined") state.unlocks.autoShield = false;
    if (typeof state.unlocks.autoScanner === "undefined") state.unlocks.autoScanner = false;
  }

  if (typeof state.miningTimestamp === "undefined") {
    state.miningTimestamp = null;
  }

  if (!Array.isArray(state.logsSeen)) {
    state.logsSeen = [];
  }

  if (typeof state.nextLogDelay === "undefined") {
    state.nextLogDelay = null;
  }

  if (typeof state.solarLevel === "undefined") {
    state.solarLevel = 1;
  }

  if (typeof state.autoMineTriggerThisHour === "undefined") {
    state.autoMineTriggerThisHour = false;
  }

  initResearchLogTracking();

  processOfflineTime();
}

function resetGame() {
  if (!confirm("Reset all progress? This cannot be undone.")) {
    return;
  }

  // ✅ Stop saving while resetting
  window.removeEventListener("beforeunload", handleSaveEvent);
  window.removeEventListener("pagehide", handleSaveEvent);
  window.removeEventListener("visibilitychange", handleVisibilityChange);
  window.removeEventListener("focus", handleWindowFocus);

  // ✅ Clear stored data
  localStorage.removeItem("saveData");
  localStorage.removeItem("lastTime");

  // ✅ Force a clean restart from onboarding
  location.reload();
}

// =====================
// EVENT HANDLERS
// =====================

function handleSaveEvent() {
  saveGame();
}

function handleVisibilityChange() {
  if (document.visibilityState === "hidden") {
    saveGame();
  }
}

function handleWindowFocus() {
  processOfflineTime();
}

window.addEventListener("beforeunload", handleSaveEvent);
window.addEventListener("pagehide", handleSaveEvent);
window.addEventListener("visibilitychange", handleVisibilityChange);
window.addEventListener("focus", handleWindowFocus);

// =====================
// INIT
// =====================

function init() {
  loadOfflineTime();

  if (!state.hasSeenIntro) {
    openOnboarding();
    return;
  }

  clearLog();
  log("=== DAY " + Math.floor(state.day) + " SYSTEM LOG ===", "system");
  log("J.U.N.I vessel systems online.", "system");
  log("All systems nominal.", "system");

  updateStats();
}

init();
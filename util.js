function cls(v) {
  if (v < 40) return "critical";
  if (v < 70) return "warn";
  return "ok";
}

function synthLevel() {
  return state.ship.synthesis;
}

function isSynthUsable(type) {
  const level = synthLevel();

  if (level < 30) {
    return type === "basic";
  }

  if (level < 60) {
    return type !== "advanced";
  }

  return true;
}

function getAgriEfficiency() {
  const level = state.ship.agriculture;

  if (level > 70) return 1;
  if (level > 40) return 0.7;
  return 0.4;
}

function formatResearchDuration(ms) {
  const totalMinutes = Math.ceil(ms / 60000);
  const hrs = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  return `${hrs}h ${mins.toString().padStart(2, "0")}m`;
}

function chooseResearchLogs(id, count = 2) {
  const pool = RESEARCH_LOGS[id] ? [...RESEARCH_LOGS[id]] : [];
  const chosen = [];
  while (chosen.length < count && pool.length > 0) {
    const index = Math.floor(Math.random() * pool.length);
    chosen.push(pool.splice(index, 1)[0]);
  }
  return chosen;
}

// =====================
// RESEARCH LOG SYSTEM
// =====================

function getCurrentLogPhase() {
  const count = state.completedResearch.length;
  if (count >= 3) return "phase5";
  if (count >= 2) return "phase4";
  if (count >= 1) return "phase3";
  if (count === 0) return "phase2"; // phase2 can start after first encounter
  return "phase1";
}

function generatePassiveLog() {
  if (!state.hasSeenIntro) return; // don't log during intro
  
  const phase = getCurrentLogPhase();
  const researchLog = getNextLog(phase);
  
  if (researchLog) {
    log(researchLog, "system");
  }
  
  // schedule next log (30-90 seconds from now)
  const delayMs = 30000 + Math.random() * 60000;
  state.nextLogDelay = Date.now() + delayMs;
}

function checkPassiveLogTimer() {
  if (!state.hasSeenIntro) return;
  
  // initialize on first call
  if (!state.nextLogDelay) {
    state.nextLogDelay = Date.now() + (30000 + Math.random() * 60000);
    return;
  }
  
  // check if time to generate log
  if (Date.now() >= state.nextLogDelay) {
    generatePassiveLog();
  }
}

function triggerResearchBreakthroughLogs() {
  const currentCount = state.completedResearch.length;
  const nextPhaseNum = Math.min(currentCount + 1, 5);
  const nextPhase = `phase${nextPhaseNum}`;
  
  // generate 2 logs from next phase as a breakthrough
  const logCount = 2;
  for (let i = 0; i < logCount; i++) {
    const breakLog = getNextLog(nextPhase);
    if (breakLog) {
      log(breakLog, "system");
    }
  }
}


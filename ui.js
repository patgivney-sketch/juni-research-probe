// =====================
// LOG SYSTEM
// =====================

function log(message, type = "normal") {
  const logEl = document.getElementById("log");

  const entry = document.createElement("div");
  entry.classList.add("log-entry");
  if (type !== "normal") entry.classList.add(type);

  entry.textContent = "> " + message;

  logEl.appendChild(entry);
  logEl.scrollTop = logEl.scrollHeight;
}

function clearLog() {
  document.getElementById("log").innerHTML = "";
}

// =====================
// UPDATE UI
// =====================

function updateStats() {
  let researchStatus = "IDLE";
  if (state.currentResearch) {
    if (state.currentResearch.status === "running") {
      const remaining = Math.max(0, state.currentResearch.startTime + state.currentResearch.duration - Date.now());
      researchStatus = `RUNNING ${formatResearchDuration(remaining)}`;
    } else if (state.currentResearch.status === "ready") {
      researchStatus = "READY TO TRANSMIT";
    } else if (state.currentResearch.status === "awaiting_response") {
      researchStatus = "AWAITING RESPONSE";
    }
  }

  document.getElementById("stats").innerHTML = `
    <div><span>OXYGEN</span><span>${state.oxygen.toFixed(0)}%</span></div>
    <div><span>POWER</span><span>${state.power.toFixed(0)}%</span></div>
    <div><span>FOOD</span><span>${state.food.toFixed(0)}%</span></div>
    <div><span>ORGANIC</span><span>${state.organicSamples.toFixed(0)}</span></div>
    <div><span>RESEARCH</span><span>${researchStatus}</span></div>
  `;

  document.getElementById("day").innerText =
    "DAY " + Math.floor(state.day);

  const totalMinutes = Math.floor((state.day % 1) * 24 * 60);

  const snappedMinutes = Math.floor(totalMinutes / 5) * 5;

  const hours = Math.floor(snappedMinutes / 60);
  const minutes = snappedMinutes % 60;

  const hh = String(hours).padStart(2, "0");
  const mm = String(minutes).padStart(2, "0");

  document.getElementById("time").innerText = hh + ":" + mm;

  const deployButton = document.getElementById("deployDroneButton");
  if (deployButton) {
    deployButton.disabled = !state.miningAvailable;
  }
}

// =====================
// MODAL CORE
// =====================

function openModal(title, html) {
  const modal = document.getElementById("commandModal");
  const buttons = document.getElementById("commandButtons");

  // ensure clean state
  buttons.classList.remove("transition-in");
  buttons.classList.remove("transition-out");

  // animate buttons out
  buttons.classList.add("transition-out");

  setTimeout(() => {
    buttons.style.display = "none";

    modal.innerHTML = html;
    modal.classList.remove("hidden");

    // clean modal state
    modal.classList.remove("transition-in");
    modal.classList.remove("transition-out");

    modal.classList.add("transition-in");

    setTimeout(() => {
      modal.classList.remove("transition-in");
    }, 300);

  }, 150);
}

function closeModal() {
  const modal = document.getElementById("commandModal");
  const buttons = document.getElementById("commandButtons");

  // animate modal out
  modal.classList.add("transition-out");

  setTimeout(() => {
    modal.classList.add("hidden");
    modal.classList.remove("transition-out");

    // IMPORTANT: reset buttons BEFORE showing
    buttons.classList.remove("transition-out");
    buttons.classList.remove("transition-in");

    // show buttons
    buttons.style.display = "grid";

    // force reflow (ensures clean animation restart)
    void buttons.offsetWidth;

    // animate buttons back in
    buttons.classList.add("transition-in");

    setTimeout(() => {
      buttons.classList.remove("transition-in");
    }, 300);

  }, 150);
}

// =====================
// ADVANCE
// =====================

function openAdvanceModal() {
  openModal("", `
    <div class="modal-header-inline">
      <span>ADVANCE CYCLE</span>
      <button class="close-btn" onclick="closeModal()">✕</button>
    </div>
    <button onclick="advanceTimeConfirm(6)">6 HOURS (SAFE)</button>
    <button onclick="advanceTimeConfirm(12)">12 HOURS (RISK)</button>
    <button onclick="advanceTimeConfirm(24)">24 HOURS (HIGH RISK)</button>
  `);
}

function advanceTimeConfirm(hours) {
  closeModal();

  log("Advancing " + hours + " hours...", "system");

  tick(hours);

  log("Cycle complete.");
  updateStats();
}

// =====================
// MINING
// =====================

function openMiningModal() {
  if (!state.miningAvailable) {
    log("No mining targets available.", "warning");
    return;
  }

  const asteroidImage = getRandomAsteroid();

openModal("", `
  <div class="modal-header-inline">
    <div>MINING</div>
    <button class="close-btn" onclick="closeModal()">✕</button>
  </div>

  <div class="mining-display">
    
    <div class="system-text highlight">ASTEROID DETECTED</div>
    <div class="system-text subtle">YIELD: MODERATE</div>

    <div class="hologram-panel">
      <div class="hologram-core"></div>
      <img src="${asteroidImage}" class="hologram-image" style="transform: 
      rotate(${Math.random()*360}deg);" />
    </div>

    <button class="large-action" onclick="mine()">DEPLOY DRONE</button>
  </div>
`);
}

function mine() {
  closeModal();

  state.miningAvailable = false;
  state.miningTimestamp = null;
  log("Mining drone deployed.", "system");

  setTimeout(() => {

    const baseIron = Math.floor(Math.random() * 6) + 3;
    const baseNickel = Math.floor(Math.random() * 4) + 2;
    const baseSilicon = Math.floor(Math.random() * 3) + 1;
    const multiplier = 1 + (state.miningLevel - 1) * 0.25;

    const ironGain = Math.max(1, Math.floor(baseIron * multiplier));
    const nickelGain = Math.max(1, Math.floor(baseNickel * multiplier));
    const siliconGain = Math.max(1, Math.floor(baseSilicon * multiplier));

    state.resources.iron += ironGain;
    state.resources.nickel += nickelGain;
    state.resources.silicon += siliconGain;

    log("Mining complete.");
    if (state.miningLevel > 1) {
      log("Enhanced mining yield applied.", "system");
    }
    log("+" + ironGain + " Iron");
    log("+" + nickelGain + " Nickel");
    log("+" + siliconGain + " Silicon");

    updateStats();

  }, 2000);
}

// =====================
// SHIP
// =====================

function openIntegrityModal() {
  openModal("", `
    <div class="modal-header-inline">
      <span>SHIP INTEGRITY</span>
      <button class="close-btn" onclick="closeModal()">✕</button>
    </div>

    <div class="ship-layout">

      <div class="ship-part ${cls(state.ship.rear)}" onclick="repair('rear')">
        ENGINE<br>${state.ship.rear.toFixed(0)}%
      </div>

      <div class="ship-part ${cls(state.ship.front)}" onclick="repair('front')">
        DECK<br>${state.ship.front.toFixed(0)}%
      </div>

      <div class="ship-part ${cls(state.ship.agriculture)}" onclick="repair('agriculture')">
        AGRI<br>${state.ship.agriculture.toFixed(0)}%
      </div>

      <div class="ship-part ${cls(state.ship.synthesis)}" onclick="repair('synthesis')">
        SYN<br>${state.ship.synthesis.toFixed(0)}%
      </div>

    </div>

    <p class="system-text subtle">
      Click to repair (-5 iron)
    </p>
  `);
}

function repair(part) {
  
if (state.resources.iron < 5) {
  log("Not enough iron.", "warning");
  return;
}


  state.resources.iron -= 5;
  state.ship[part] = Math.min(state.ship[part] + 10, 100);

  log(part.toUpperCase() + " repaired.", "system");

  openIntegrityModal();
}

// =====================
// OXYGEN
// =====================

function openOxygenModal() {
  openModal("", `
    <div class="modal-header-inline">
      <span>OXYGEN CONTROL</span>
      <button class="close-btn" onclick="closeModal()">✕</button>
    </div>

    
<p class="system-text highlight">
  O2: ${state.oxygen.toFixed(0)}%
</p>

<p class="system-text">
  CO2: ${state.co2.toFixed(2)}%
</p>


    <button onclick="boostOxygen()">BOOST OXYGEN</button>
  `);
}

function boostOxygen() {
  state.oxygen += 8;
  state.co2 -= 5;
  state.power -= 8;

  log("Oxygen cycle adjusted.", "system");

  closeModal();
  updateStats();
}

// =====================
// ONBOARDING
// =====================

function openOnboarding() {
  openModal("", `
    <div class="modal-header-inline">
      <div>J.U.N.I</div>
    </div>

    <div class="system-text">
      2089 — organic particulate was detected drifting in deep space.
    </div>

    <div class="system-text">
      Analysis confirmed structured biological properties.
    </div>

    <div class="system-text">
      The Joint Unit for Non-Terrestrial Investigation (J.U.N.I) was formed to investigate.
    </div>

    <div class="system-text highlight">
      You are the solo systems officer aboard a research vessel.
    </div>

    <div class="system-text subtle">
      Mission requires full autonomy.  
      No resupply. No reinforcement.
    </div>

    <div class="system-text">
      CORE SYSTEMS:
    </div>

    <div class="system-text subtle">OXYGEN — Required for survival</div>
    <div class="system-text subtle">FOOD — Sustains life</div>
    <div class="system-text subtle">POWER — Required for all systems</div>
    <div class="system-text subtle">AGRICULTURE — Maintains life support cycle</div>
    <div class="system-text subtle">SYNTHESIS — Enables advanced operations</div>

    <div class="system-text">
      CRITICAL SYSTEMS:
    </div>

    <div class="system-text subtle">ENGINE / FLIGHT DECK — Failure results in mission termination</div>

    <div class="system-text highlight">
      OBJECTIVE: Determine origin of anomalous biological material
    </div>

    <div class="system-text subtle">
      Origin: unclassified.  
      Behaviour: non-standard.
    </div>

    <button class="large-action" onclick="startMission()">
      BEGIN MISSION
    </button>
  `);
}

function startMission() {
  state.hasSeenIntro = true;
  saveGame();
  closeModal();

  clearLog();
  log("=== DAY " + Math.floor(state.day) + " SYSTEM LOG ===", "system");
  log("DSSI interface initialised.", "system");
  log("All systems nominal.", "system");
  updateStats();
}

// =====================
// SYNTHESIS
// =====================

function renderProgressBar(level) {
  const filled = "■".repeat(Math.max(0, Math.min(level, 5)));
  const empty = "□".repeat(5 - Math.max(0, Math.min(level, 5)));
  return `[${filled}${empty}]`;
}

function miningUpgradeCost() {
  return 5;
}

function hullUpgradeCost() {
  return 8;
}

function miningYieldEffect(level) {
  return `+${Math.max(0, (level - 1) * 25)}% yield`;
}

function hullDamageEffect(level) {
  return `-${Math.min(50, (level - 1) * 10)}% damage taken`;
}

function solarCostForLevel(level) {
  return Math.ceil(5 * Math.pow(1.4, level - 1));
}

function solarPowerEffect(level) {
  return `+${(level * 0.1).toFixed(1)} power/sec`;
}

function getAutomationCost(type) {
  const costs = {
    mine: { silicon: 5 },
    repair: { iron: 5 },
    crops: { organicSamples: 10 },
    shield: { iron: 3, silicon: 3 },
    scanner: { silicon: 8 }
  };
  return costs[type] || {};
}

function canAffordAutomation(type) {
  const cost = getAutomationCost(type);
  for (const [resource, amount] of Object.entries(cost)) {
    if (resource === "organicSamples") {
      if (state.organicSamples < amount) return false;
    } else if (state.resources[resource] < amount) {
      return false;
    }
  }
  return true;
}

function chargeAutomationCost(type) {
  const cost = getAutomationCost(type);
  for (const [resource, amount] of Object.entries(cost)) {
    if (resource === "organicSamples") {
      state.organicSamples -= amount;
    } else {
      state.resources[resource] -= amount;
    }
  }
}

function formatAutoCost(type) {
  const cost = getAutomationCost(type);
  const parts = [];
  for (const [resource, amount] of Object.entries(cost)) {
    const abbrev = resource === "organicSamples" ? "Org" : resource === "silicon" ? "Si" : "Fe";
    parts.push(`${amount} ${abbrev}`);
  }
  return parts.join(" + ");
}


function openSynthesisModal() {
  const miningCost = state.miningLevel >= 5 ? "MAX" : `${miningUpgradeCost()} Ni`;
  const hullCost = state.hullLevel >= 5 ? "MAX" : `${hullUpgradeCost()} Fe`;
  const miningDisabled = state.miningLevel >= 5 || state.resources.nickel < miningUpgradeCost();
  const hullDisabled = state.hullLevel >= 5 || state.resources.iron < hullUpgradeCost();

  openModal("", `

<div class="modal-header-inline">
  <span>SYNTHESIS</span>

  <div class="header-resources">
    <span>Fe:${state.resources.iron.toFixed(0)}</span>
    <span>Ni:${state.resources.nickel}</span>
    <span>Si:${state.resources.silicon}</span>
    <span>Org:${state.organicSamples.toFixed(0)}</span>
  </div>

  <button class="close-btn" onclick="closeModal()">✕</button>
</div>


    <div class="synth-grid">
      <button class="upgrade-card" onclick="upgradeHull()" ${!isSynthUsable("advanced") || hullDisabled ? "disabled" : ""}>
        <div>HULL UPGRADE</div>
        <div class="system-text subtle">${renderProgressBar(state.hullLevel)}</div>
        <div class="system-text subtle">${hullCost}</div>
        <div class="system-text subtle">${hullDamageEffect(state.hullLevel)}</div>
      </button>

      <button class="upgrade-card" onclick="upgradeMining()" ${!isSynthUsable("advanced") || miningDisabled ? "disabled" : ""}>
        <div>MINING UPGRADE</div>
        <div class="system-text subtle">${renderProgressBar(state.miningLevel)}</div>
        <div class="system-text subtle">${miningCost}</div>
        <div class="system-text subtle">${miningYieldEffect(state.miningLevel)}</div>
      </button>

      <button class="upgrade-card" onclick="upgradeSolar()" ${!isSynthUsable("advanced") ? "disabled" : ""}>
        <div>SOLAR ARRAY</div>
        <div class="system-text subtle">${renderProgressBar(Math.min(state.solarLevel, 5))}</div>
        <div class="system-text subtle">${solarCostForLevel(state.solarLevel)} Si + Fe</div>
        <div class="system-text subtle">${solarPowerEffect(state.solarLevel)}</div>
      </button>

      <button onclick="openAutomationsModal()" style="grid-column: 1 / -1;" ${!isSynthUsable("basic") ? "disabled" : ""}>
        AUTOMATIONS
      </button>
    </div>

  `);
}

function upgradeSolar() {
  const siCost = solarCostForLevel(state.solarLevel);
  const feCost = solarCostForLevel(state.solarLevel);
  
  if (state.resources.silicon < siCost || state.resources.iron < feCost) {
    log("Not enough materials.", "warning");
    return;
  }

  state.resources.silicon -= siCost;
  state.resources.iron -= feCost;
  state.solarLevel++;
  state.solar = state.solarLevel * 0.5 + 0.5;

  log("Solar array upgraded.", "system");
  closeModal();
}

function upgradeMining() {
  if (state.miningLevel >= 5) {
    log("Upgrade maxed.", "warning");
    return;
  }

  const cost = miningUpgradeCost();
  if (state.resources.nickel < cost) {
    log("Not enough nickel.", "warning");
    return;
  }

  state.resources.nickel -= cost;
  state.miningLevel = Math.min(5, state.miningLevel + 1);

  log("Mining efficiency increased.", "system");
  closeModal();
}

function upgradeHull() {
  if (state.hullLevel >= 5) {
    log("Upgrade maxed.", "warning");
    return;
  }

  const cost = hullUpgradeCost();
  if (state.resources.iron < cost) {
    log("Not enough iron.", "warning");
    return;
  }

  state.resources.iron -= cost;
  state.hullLevel = Math.min(5, state.hullLevel + 1);

  log("Hull reinforcement upgraded.", "system");
  closeModal();
}

function openAutomationsModal() {
  const canMine = state.unlocks.autoMine && canAffordAutomation("mine");
  const canRepair = state.unlocks.autoRepair;
  const canCrops = state.unlocks.autoCrops;
  const canShield = state.unlocks.autoShield;
  const canScanner = state.unlocks.autoScanner;

  openModal("", `
<div class="modal-header-inline">
  <span>AUTOMATIONS (8 HOUR DURATION)</span>
  <button class="close-btn" onclick="closeModal()">✕</button>
</div>

<div class="synth-grid" style="grid-template-columns: 1fr;">
  <button onclick="activateAutoMine()" ${!canMine ? "disabled" : ""}>
    <div>AUTO MINE</div>
    <div class="system-text subtle">Automatically executes mining opportunities</div>
    <div class="system-text subtle">Cost: ${formatAutoCost("mine")}</div>
  </button>

  <button onclick="activateAutoRepair()" ${!canRepair ? "disabled" : ""}>
    <div>AUTO REPAIR</div>
    <div class="system-text subtle">Slowly repairs all ship systems</div>
    <div class="system-text subtle">Cost: ${formatAutoCost("repair")}</div>
  </button>

  <button onclick="activateAutoCrops()" ${!canCrops ? "disabled" : ""}>
    <div>AUTO CROPS</div>
    <div class="system-text subtle">Maintains crop growth above 50%</div>
    <div class="system-text subtle">Cost: ${formatAutoCost("crops")}</div>
  </button>

  <button onclick="activateAutoShield()" ${!canShield ? "disabled" : ""}>
    <div>AUTO SHIELD</div>
    <div class="system-text subtle">Reduces incoming damage further</div>
    <div class="system-text subtle">Cost: ${formatAutoCost("shield")}</div>
  </button>

  <button onclick="activateAutoScanner()" ${!canScanner ? "disabled" : ""}>
    <div>AUTO SCANNER</div>
    <div class="system-text subtle">Boosts organic sample collection</div>
    <div class="system-text subtle">Cost: ${formatAutoCost("scanner")}</div>
  </button>
</div>
  `);
}

function activateAutoMine() {
  if (!canAffordAutomation("mine")) {
    log("Insufficient resources.", "warning");
    return;
  }
  chargeAutomationCost("mine");
  state.auto.mining = 8;
  log("Auto-mine engaged for 8 hours.", "system");
  closeModal();
}

function activateAutoRepair() {
  if (!canAffordAutomation("repair")) {
    log("Insufficient resources.", "warning");
    return;
  }
  chargeAutomationCost("repair");
  state.auto.repair = 8;
  log("Auto-repair active for 8 hours.", "system");
  closeModal();
}

function activateAutoCrops() {
  if (!canAffordAutomation("crops")) {
    log("Insufficient resources.", "warning");
    return;
  }
  chargeAutomationCost("crops");
  state.auto.crops = 8;
  log("Auto-crops engaged for 8 hours.", "system");
  closeModal();
}

function activateAutoShield() {
  if (!canAffordAutomation("shield")) {
    log("Insufficient resources.", "warning");
    return;
  }
  chargeAutomationCost("shield");
  state.auto.shield = 8;
  log("Shield matrix active for 8 hours.", "system");
  closeModal();
}

function activateAutoScanner() {
  if (!canAffordAutomation("scanner")) {
    log("Insufficient resources.", "warning");
    return;
  }
  chargeAutomationCost("scanner");
  state.auto.scanner = 8;
  log("Scanner boost active for 8 hours.", "system");
  closeModal();
}


// =====================
// AGRICULTURE
// =====================

function openAgricultureModal() {
  openModal("", `
    <div class="modal-header-inline">
      <span>AGRICULTURE</span>
      <button class="close-btn" onclick="closeModal()">✕</button>
    </div>
    
<div class="system-text subtle">
  ${state.ship.agriculture < 40 ? "AGRICULTURE SYSTEM CRITICAL" : ""}
  ${state.ship.agriculture < 70 && state.ship.agriculture >= 40 ? "AGRICULTURE SYSTEM DEGRADED" : ""}
</div>


    
<p class="system-text highlight">
  Growth: ${state.crops.toFixed(2)}%
</p>


    <button onclick="boostCrops()">BOOST CROPS</button>
  `);
}

function boostCrops() {
  state.crops += 15;
  state.power -= 6;
  state.water = (state.water || 100) - 5;

  log("Growth cycle intensified.", "system");

  closeModal();
  updateStats();
}

// =====================
// RESEARCH
// =====================

function openResearchModal() {
  const current = state.currentResearch;
  let content = `
<div class="modal-header-inline">
  <span>RESEARCH</span>
  <button class="close-btn" onclick="closeModal()">✕</button>
</div>
`;

  if (!current) {
    const nextProject = RESEARCH_PROJECTS[state.completedResearch.length];
    if (!nextProject) {
      content += `
        <div class="system-text">All research complete.</div>
      `;
    } else {
      content += `
        <div class="system-text">${nextProject.name}</div>
        <div class="system-text subtle">Cost: ${nextProject.cost} organic samples</div>
        <div class="system-text subtle">Duration: ${formatResearchDuration(nextProject.duration)}</div>
        <button onclick="startResearch('${nextProject.id}')" ${state.organicSamples < nextProject.cost ? "disabled" : ""}>
          START
        </button>
      `;
    }
  } else if (current.status === "running") {
    const remaining = Math.max(0, current.startTime + current.duration - Date.now());
    content += `
      <div class="system-text">Analysis in progress</div>
      <div class="system-text subtle">${current.name}</div>
      <div class="system-text">Remaining: ${formatResearchDuration(remaining)}</div>
    `;
  } else if (current.status === "ready") {
    content += `
      <div class="system-text">Analysis complete</div>
      <div class="system-text subtle">${current.name}</div>
      <button onclick="transmitData()">TRANSMIT DATA</button>
    `;
  } else if (current.status === "awaiting_response") {
    const remaining = Math.max(0, state.pendingTransmission.startTime + 60 * 60 * 1000 - Date.now());
    content += `
      <div class="system-text">Awaiting verification</div>
      <div class="system-text subtle">${current.name}</div>
      <div class="system-text">Remaining: ${formatResearchDuration(remaining)}</div>
    `;
  }

  openModal("", content);
}

function startResearch(id) {
  const project = RESEARCH_PROJECTS.find((item) => item.id === id);
  if (!project) return;
  if (state.organicSamples < project.cost) {
    log("Insufficient organic samples.", "warning");
    return;
  }

  state.organicSamples -= project.cost;
  state.currentResearch = {
    id: project.id,
    name: project.name,
    startTime: Date.now(),
    duration: project.duration,
    cost: project.cost,
    status: "running",
    unlock: project.unlock
  };

  log(`Analysis started: ${project.name}`, "system");
  saveGame();
  closeModal();
}

function transmitData() {
  if (!state.currentResearch || state.currentResearch.status !== "ready") {
    log("No ready analysis to transmit.", "warning");
    return;
  }

  state.pendingTransmission = {
    id: state.currentResearch.id,
    startTime: Date.now()
  };
  state.currentResearch.status = "awaiting_response";

  log("Transmission sent. Awaiting verification.", "system");
  saveGame();
  closeModal();
}

function finalizeResearchTransmission() {
  if (!state.pendingTransmission || !state.currentResearch) return;

  const project = RESEARCH_PROJECTS.find((item) => item.id === state.pendingTransmission.id);
  if (!project) return;

  state.unlocks[project.unlock] = true;
  if (!state.completedResearch.includes(project.id)) {
    state.completedResearch.push(project.id);
  }

  const resultLogs = chooseResearchLogs(project.id);

  state.pendingTransmission = null;
  state.currentResearch = null;

  log("Research transmission verified.", "system");
  resultLogs.forEach((message) => log(message, "system"));
  
  triggerResearchBreakthroughLogs();
  
  saveGame();
}

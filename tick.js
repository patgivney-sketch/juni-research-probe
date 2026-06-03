// =====================
// TIME
// =====================

function tick(hours) {
  const prevDay = Math.floor(state.day);

  state.day += hours / 24;

  // expire mining opportunities after 10 minutes (real time)
  if (state.miningAvailable && state.miningTimestamp) {
    try {
      if (Date.now() - state.miningTimestamp > 10 * 60 * 1000) {
        state.miningAvailable = false;
        state.miningTimestamp = null;
        log("Mining opportunity expired.", "system");
      }
    } catch (e) {
      // defensive: if timestamp is malformed, clear it
      state.miningTimestamp = null;
    }
  }

  state.food -= hours * 0.15;

  state.power -= hours * 0.25;
  state.power += (state.solarLevel * 0.1) * hours;

  let gillsRate = 0.25;
  if (state.power < 30) gillsRate *= 0.4;
  
  // Auto-scanner boosts organicSamples
  if (state.auto.scanner > 0) {
    gillsRate *= 1.4;
  }
  
  state.organicSamples += hours * gillsRate;

  if (Math.random() < 0.001) {
    const gillsMessages = [
      "Gills intake active.",
      "Organic particulate detected.",
      "Trace biological material collected."
    ];
    log(gillsMessages[Math.floor(Math.random() * gillsMessages.length)], "system");
  }

  // crew breathing
state.oxygen -= hours * 0.3;
state.co2 += hours * 0.2;


// agriculture efficiency based on CO2
let efficiency = 1;

if (state.co2 < 15) efficiency *= 0.5; // not enough CO2
if (state.co2 > 70) efficiency *= 0.6; // too much (toxicity)

// agriculture converts CO2 → O2
let conversion = state.crops * 0.0002 * (hours * 60) * efficiency * getAgriEfficiency();


state.co2 -= conversion;
state.oxygen += conversion;

// --- CROP DYNAMICS ---

// passive decay (needs maintenance)
state.crops -= hours * 0.2;

// growth only happens when conditions are good
let growth = hours * 0.3;

// apply agri damage effect
growth *= getAgriEfficiency();

// require power for agriculture
if (state.power < 20) growth *= 0.5;

// require some CO2
if (state.co2 < 15) growth *= 0.5;


// apply growth
state.crops += growth;

// clamp
state.crops = Math.max(0, Math.min(100, state.crops));

// food consumption (crew survival pressure)
state.food -= hours * 0.99;


if (state.crops < 30) {
  log("Crop health degrading.", "warning");
}

if (state.auto.mining > 0) {
  state.auto.mining -= hours;

  // Auto-mine: if opportunity available, trigger it automatically
  if (state.miningAvailable && state.miningTimestamp) {
    // Prevent spam - only trigger once per activation cycle
    if (!state.autoMineTriggerThisHour) {
      state.autoMineTriggerThisHour = true;
      
      // Simulate the mining process
      state.miningAvailable = false;
      state.miningTimestamp = null;
      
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

      log("Auto-mining completed.", "system");
    }
  } else {
    state.autoMineTriggerThisHour = false;
  }
}


if (state.auto.repair > 0) {
  state.auto.repair -= hours;

  state.ship.rear = Math.min(100, state.ship.rear + hours * 2.5);
  state.ship.front = Math.min(100, state.ship.front + hours * 2.5);
  state.ship.agriculture = Math.min(100, state.ship.agriculture + hours * 2.5);
  state.ship.synthesis = Math.min(100, state.ship.synthesis + hours * 2.5);
}


if (state.auto.crops > 0) {
  state.auto.crops -= hours;

  // Maintain crops above 50%
  if (state.crops < 50) {
    state.crops += hours * 4;
  } else {
    state.crops += hours * 1.5;
  }
}


checkGameOver();

if (Math.random() < 0.01) {
  log("Systems operating nominally.");
}

// food production from crops
let foodGain = state.crops * 0.0004 * (hours * 60) * getAgriEfficiency();
state.food += foodGain;




  const currentDay = Math.floor(state.day);

  if (currentDay > prevDay) {
    clearLog();

    log("=== DAY " + currentDay + " SYSTEM LOG ===", "system");
    log("New operational cycle started.", "system");

    if (Math.random() < 0.005) {
      state.miningAvailable = true;
      state.miningTimestamp = Date.now();
      log("Unknown structure recorded.", "system");
    }
  }

  handleEvents(hours);

  if (state.currentResearch && state.currentResearch.status === "running") {
    const elapsed = Date.now() - state.currentResearch.startTime;
    if (elapsed >= state.currentResearch.duration) {
      state.currentResearch.status = "ready";
      log("Analysis complete. Awaiting transmission.", "system");
    }
  }

  if (state.pendingTransmission) {
    const elapsed = Date.now() - state.pendingTransmission.startTime;
    if (elapsed >= 60 * 60 * 1000) {
      finalizeResearchTransmission();
    }
  }

// mining chance over time
if (!state.miningAvailable) {
  let miningChance = 3 * (hours / 24); // tuned rate
  if (state.auto.scanner > 0) {
    miningChance *= 1.6;
  }

  if (Math.random() < miningChance) {
    state.miningAvailable = true;
    state.miningTimestamp = Date.now();
    log("Unknown structure recorded.", "system");
  }
}


if (state.co2 > 40) {
  log("Organic density increasing.", "warning");
}

if (state.co2 > 70) {
  log("Sample integrity unstable.", "error");
}


// VALUE CLAMP
state.oxygen = Math.max(0, Math.min(100, state.oxygen));
state.co2 = Math.max(0, Math.min(100, state.co2));
state.food = Math.max(0, Math.min(100, state.food));
state.crops = Math.max(0, Math.min(100, state.crops));
state.power = Math.max(0, Math.min(100, state.power));


}

function checkGameOver() {
  // HARD FAILURES (ship)
  if (state.ship.rear <= 0) {
    gameOver("ENGINE FAILURE");
  }

  if (state.ship.front <= 0) {
    gameOver("FLIGHT DECK DESTROYED");
  }

  // SURVIVAL FAILURES
  if (state.oxygen <= 0) {
    gameOver("OXYGEN DEPLETED");
  }

  if (state.food <= 0) {
    gameOver("FOOD SUPPLY EXHAUSTED");
  }

  if (state.power <= 0) {
    gameOver("POWER FAILURE");
  }
}

function gameOver(reason) {
  log("=== SYSTEM FAILURE ===", "error");
  log(reason, "error");
  log("MISSION TERMINATED.", "error");

  clearInterval(gameLoop);
}

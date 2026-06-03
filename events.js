// =====================
// EVENTS
// =====================

function handleEvents(hours) {
  const dailyEventRate = 0.3 + (state.day * 0.02);

  const chance = dailyEventRate * (hours / 24);

  if (Math.random() < chance) {
    triggerEvent();
  }
}

function triggerEvent() {

  const roll = Math.random();

  // ✅ DAMAGE EVENTS (most common)
  if (roll < 0.6) {

    const parts = ["rear", "front", "agriculture", "synthesis"];
    const part = parts[Math.floor(Math.random() * parts.length)];

    const baseDamage = Math.floor(Math.random() * 10) + 5;
    let reduction = Math.max(0.5, 1 - (state.hullLevel - 1) * 0.1);
    if (state.auto.shield > 0) {
      reduction *= 0.75;
    }
    const finalDamage = Math.max(1, Math.floor(baseDamage * reduction));

    const events = [
      "Micro-meteor impact",
      "Thermal stress fracture",
      "Debris collision",
      "Radiation surge"
    ];

    const event = events[Math.floor(Math.random() * events.length)];

    state.ship[part] -= finalDamage;
    log(`${event} – ${part.toUpperCase()} damaged (-${finalDamage}%)`, "error");
    if (state.hullLevel > 1) {
      log("Hull reinforcement absorbed impact.", "system");
    }
    if (state.auto.shield > 0) {
      log("Shield matrix softened the blow.", "system");
    }
  }

  // ✅ SYSTEM EVENTS (medium frequency)
  else if (roll < 0.85) {

    const systemEvents = [
      () => {
        state.power -= 5;
        log("Power fluctuation detected (-5 power).", "warning");
      },

      () => {
        state.crops -= 5;
        log("Agriculture system instability (-5 crops).", "warning");
      },

      () => {
        state.co2 += 5;
        log("CO2 spike detected.", "warning");
      }
    ];

    const event = systemEvents[Math.floor(Math.random() * systemEvents.length)];
    event();
  }

  // ✅ POSITIVE EVENTS (rare)
  else {

    const positiveEvents = [
      () => {
        const gain = Math.floor(Math.random() * 4) + 2;
        state.resources.iron += gain;
        log(`Debris field stable. Recovered +${gain} Iron.`, "system");
      },

      () => {
        state.power += 8;
        log("Solar surge detected (+8 power).", "system");
      },

      () => {
        const gain = Math.floor(Math.random() * 3) + 1;
        state.resources.silicon += gain;
        log(`Sensor sweep successful (+${gain} Silicon).`, "system");
      }
    ];

    const event = positiveEvents[Math.floor(Math.random() * positiveEvents.length)];
    event();
  }
}

function getRandomAsteroid() {
  const asteroids = [
    "asteroid1.png",
    "asteroid2.png",
    "asteroid3.png"
  ];

  return asteroids[Math.floor(Math.random() * asteroids.length)];
}

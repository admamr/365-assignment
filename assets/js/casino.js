/**
 * Diamond Drop slot-machine interaction.
 * All campaign copy, reel symbols, outcomes, and rewards come from config.json.
 */
(function () {
  "use strict";

  var BASE_SPIN_MS = 1180;
  var REEL_DELAY_MS = 280;
  var locked = false;
  var activeData = null;
  var activeOutcome = null;
  var activeReward = null;
  var readyObserver = null;
  var resizeFrame = 0;

  document.addEventListener("DOMContentLoaded", function () {
    App.initExperience(populate);
  });

  window.addEventListener("resize", function () {
    window.cancelAnimationFrame(resizeFrame);
    resizeFrame = window.requestAnimationFrame(sizeReels);
  });

  function populate(config) {
    var data = config.casino;
    var spinButton = document.getElementById("spinButton");
    var machineImage = document.getElementById("machineImage");
    var cta = document.getElementById("casinoCta");

    if (
      !data ||
      !Array.isArray(data.symbols) ||
      !Array.isArray(data.outcomes) ||
      !Array.isArray(data.rewards) ||
      !data.machine ||
      !Array.isArray(data.machine.initialSymbols) ||
      !data.symbols.length ||
      !data.outcomes.length ||
      !data.rewards.length ||
      data.machine.initialSymbols.length !== 3
    ) {
      throw new Error("Casino configuration is incomplete.");
    }

    activeData = data;
    activeOutcome = null;
    activeReward = null;
    locked = false;

    setText("casinoEyebrow", data.eyebrow);
    setText("casinoHeadline", data.headlines[App.getVariant()]);
    setText("casinoInstruction", data.interaction.instruction);
    setText("machineTitle", data.machine.title);
    setText("machineSubtitle", data.machine.subtitle);
    setText("creditsLabel", data.readouts.creditsLabel);
    setText("creditsValue", data.readouts.creditsStart);
    setText("winningsLabel", data.readouts.winningsLabel);
    setText("winningsValue", data.readouts.winningsStart);
    setText("betLabel", data.readouts.betLabel);
    setText("betValue", data.readouts.betValue);
    setText("spinButtonLabel", data.interaction.spinLabel);
    setText("casinoModalEyebrow", data.result.modalEyebrow);
    setText("casinoModalTitle", data.result.modalTitle);
    setStatus(data.interaction.readyHint);

    if (machineImage) {
      machineImage.src = data.machine.image;
    }

    if (cta) {
      cta.textContent = data.cta.label;
      cta.href = data.cta.url;
    }

    buildDecorativeSymbols(data);
    buildIdleReels(data);
    resetResult();

    if (spinButton) {
      spinButton.disabled = true;
      spinButton.onclick = spin;
    }

    enableSpinWhenReady();
  }

  function enableSpinWhenReady() {
    var spinButton = document.getElementById("spinButton");

    if (readyObserver) {
      readyObserver.disconnect();
      readyObserver = null;
    }

    if (document.body.dataset.state === "ready") {
      if (spinButton) spinButton.disabled = false;
      return;
    }

    readyObserver = new MutationObserver(function () {
      if (document.body.dataset.state !== "ready") return;

      if (spinButton && !locked) spinButton.disabled = false;
      readyObserver.disconnect();
      readyObserver = null;
    });

    readyObserver.observe(document.body, {
      attributes: true,
      attributeFilter: ["data-state"],
    });
  }

  function buildIdleReels(data) {
    var initialSymbols = data.machine.initialSymbols;
    var reelList = document.getElementById("slotReels");

    if (!reelList) return;
    reelList.replaceChildren();

    initialSymbols.forEach(function (symbolId, index) {
      var reel = document.createElement("div");
      var track = document.createElement("div");
      var symbol = getSymbol(symbolId, data);

      reel.className = "reel-window";
      reel.setAttribute("aria-hidden", "true");
      track.className = "reel-track";
      track.dataset.stopIndex = "0";
      track.appendChild(createSymbol(symbol));
      reel.appendChild(track);
      reelList.appendChild(reel);

      if (!symbol && data.symbols[index]) {
        track.replaceChildren(createSymbol(data.symbols[index]));
      }
    });

    window.requestAnimationFrame(sizeReels);
  }

  function buildDecorativeSymbols(data) {
    var container = document.getElementById("casinoSymbols");

    if (!container) return;
    container.replaceChildren();

    data.machine.initialSymbols.forEach(function (symbolId) {
      var symbol = getSymbol(symbolId, data);
      var icon = document.createElement("span");

      if (!symbol) {
        throw new Error("Casino symbol could not be resolved.");
      }

      icon.className = "casino-symbol-icon";
      icon.style.backgroundImage =
        'url("' + data.machine.symbolSprite + '")';
      icon.style.backgroundPosition = symbol.spritePosition;
      container.appendChild(icon);
    });
  }

  function spin() {
    var spinButton = document.getElementById("spinButton");
    var machine = document.getElementById("slotMachine");
    var reels = Array.from(document.querySelectorAll(".reel-window"));

    if (
      locked ||
      !activeData ||
      document.body.dataset.state !== "ready" ||
      reels.length !== 3
    ) {
      return;
    }

    activeOutcome =
      activeData.outcomes[
        Math.floor(Math.random() * activeData.outcomes.length)
      ];

    if (!activeOutcome) {
      App.setState("error");
      return;
    }

    activeReward = activeData.rewards.find(function (reward) {
      return reward.id === activeOutcome.rewardId;
    });

    if (!activeReward) {
      App.setState("error");
      return;
    }

    locked = true;
    spinButton.disabled = true;
    setText("spinButtonLabel", activeData.interaction.spinningLabel);
    setText("creditsValue", "0");
    setText("winningsValue", activeData.readouts.winningsStart);
    setText("betValue", activeData.readouts.betInPlay);
    setStatus(activeData.interaction.spinningHint);
    App.setState("spinning");
    machine.classList.add("is-spinning");

    App.track("slot_spin_started", {
      variant: App.getVariant(),
      outcome: activeOutcome.id,
    });

    var durations = reels.map(function (reel, index) {
      return animateReel(
        reel,
        activeOutcome.reelSymbols[index],
        index
      );
    });

    App.wait(Math.max.apply(Math, durations) + 120).then(finishSpin);
  }

  function animateReel(reel, targetSymbolId, reelIndex) {
    var track = reel.querySelector(".reel-track");
    var sequenceLength = 11 + reelIndex * 2;
    var duration = App.isReducedMotion()
      ? 30
      : BASE_SPIN_MS + reelIndex * REEL_DELAY_MS;
    var sequence = [];
    var targetSymbol = getSymbol(targetSymbolId, activeData);
    var reelHeight = Math.max(1, Math.round(reel.getBoundingClientRect().height));

    reel.classList.remove("is-landed");

    for (var index = 0; index < sequenceLength - 1; index += 1) {
      sequence.push(
        activeData.symbols[
          Math.floor(Math.random() * activeData.symbols.length)
        ]
      );
    }
    sequence.push(targetSymbol);

    track.replaceChildren();
    sequence.forEach(function (symbol) {
      var symbolElement = createSymbol(symbol);
      symbolElement.style.height = reelHeight + "px";
      track.appendChild(symbolElement);
    });

    track.dataset.stopIndex = String(sequence.length - 1);
    track.style.transition = "none";
    track.style.transform = "translate3d(0, 0, 0)";
    track.getBoundingClientRect();

    window.requestAnimationFrame(function () {
      track.style.transition =
        "transform " +
        duration +
        "ms cubic-bezier(0.12, 0.7, 0.18, 1)";
      track.style.transform =
        "translate3d(0, -" +
        (sequence.length - 1) * reelHeight +
        "px, 0)";
    });

    return duration;
  }

  function finishSpin() {
    var machine = document.getElementById("slotMachine");
    var spinButton = document.getElementById("spinButton");
    var modal = document.getElementById("casinoModal");

    machine.classList.remove("is-spinning");
    document.querySelectorAll(".reel-window").forEach(function (reel) {
      reel.classList.add("is-landed");
    });

    setText("spinButtonLabel", activeData.interaction.spinLabel);
    setText("winningsValue", activeReward.winningsValue);
    setText("betValue", activeData.readouts.betValue);
    setStatus(activeOutcome.label + " landed.");
    setText("outcomeLabel", activeOutcome.label);
    setText("rewardTitle", activeReward.title);
    setText("rewardDescription", activeReward.description);
    buildResultSymbols(activeOutcome.reelSymbols);

    App.setState("completed");
    App.openModal(modal, spinButton);
    App.track("slot_reward_revealed", {
      variant: App.getVariant(),
      outcome: activeOutcome.id,
      reward: activeReward.id,
    });
  }

  function buildResultSymbols(symbolIds) {
    var result = document.getElementById("resultSymbols");

    if (!result) return;
    result.replaceChildren();

    symbolIds.forEach(function (symbolId) {
      result.appendChild(createSymbol(getSymbol(symbolId, activeData)));
    });
  }

  function sizeReels() {
    document.querySelectorAll(".reel-window").forEach(function (reel) {
      var track = reel.querySelector(".reel-track");
      var reelHeight = Math.max(
        1,
        Math.round(reel.getBoundingClientRect().height)
      );
      var stopIndex = Number(track.dataset.stopIndex || 0);

      track.querySelectorAll(".reel-symbol").forEach(function (symbol) {
        symbol.style.height = reelHeight + "px";
      });

      if (!document.getElementById("slotMachine").classList.contains("is-spinning")) {
        track.style.transition = "none";
        track.style.transform =
          "translate3d(0, -" + stopIndex * reelHeight + "px, 0)";
      }
    });
  }

  function createSymbol(symbol) {
    var item = document.createElement("span");
    var token = document.createElement("span");

    if (!symbol) {
      throw new Error("Slot symbol could not be resolved.");
    }

    item.className = "reel-symbol reel-symbol--" + symbol.kind;
    item.setAttribute("aria-label", symbol.label);
    item.dataset.symbol = symbol.id;
    token.className = "symbol-token";
    token.style.backgroundImage =
      'url("' + activeData.machine.symbolSprite + '")';
    token.style.backgroundPosition = symbol.spritePosition;
    item.appendChild(token);

    return item;
  }

  function getSymbol(id, data) {
    return data.symbols.find(function (symbol) {
      return symbol.id === id;
    });
  }

  function resetResult() {
    var modal = document.getElementById("casinoModal");
    var result = document.getElementById("resultSymbols");

    if (modal) modal.hidden = true;
    if (result) result.replaceChildren();
    setText("outcomeLabel", "");
    setText("rewardTitle", "");
    setText("rewardDescription", "");
  }

  function setStatus(value) {
    setText("machineStatus", value);
  }

  function setText(id, value) {
    var element = document.getElementById(id);
    if (element) element.textContent = value || "";
  }
})();

/**
 * Crowd Call sports interaction.
 * One prediction, one locked state, one animated crowd reveal.
 */
(function () {
  "use strict";

  var REVEAL_MS = 760;
  var COUNT_MS = 620;
  var locked = false;

  document.addEventListener("DOMContentLoaded", function () {
    App.initExperience(populate);
  });

  function populate(config) {
    var data = config.sports;
    var buttons = document.querySelectorAll(".prediction-button");

    locked = false;
    setText("sportsEyebrow", data.eyebrow);
    setText("sportsHeadline", data.headlines[App.getVariant()]);
    setText("sportsHint", data.interactionHint);
    setText("matchQuestion", data.question);
    setText("competitionName", data.match.competition);
    setText("teamAName", data.match.teamA.name);
    setText("teamBName", data.match.teamB.name);
    setText("teamAOptionLabel", data.match.teamA.name);
    setText("drawOptionLabel", data.drawLabel);
    setText("teamBOptionLabel", data.match.teamB.name);
    setText("sportsRevealLabel", data.reveal.loadingLabel);
    setText("sportsModalEyebrow", data.reveal.modalEyebrow);
    setText("sportsModalTitle", data.reveal.modalTitle);
    setText("audienceTitle", data.audienceTitle);

    setBadge("teamABadge", data.match.teamA.badge);
    setBadge("teamBBadge", data.match.teamB.badge);
    setBadge("teamAOptionBadge", data.match.teamA.badge);
    setBadge("teamBOptionBadge", data.match.teamB.badge);

    var time = document.getElementById("matchDateTime");
    if (time) {
      time.textContent = data.match.date + " · " + data.match.time;
      time.dateTime = data.match.dateTime;
    }

    buttons.forEach(function (button) {
      button.disabled = false;
      button.classList.remove("is-selected", "is-muted");
      button.addEventListener("click", function () {
        selectPrediction(button, buttons, data);
      });
    });

    resetResult();
  }

  function selectPrediction(selected, buttons, data) {
    if (locked) return;
    locked = true;

    buttons.forEach(function (button) {
      button.disabled = true;
      button.classList.toggle("is-selected", button === selected);
      button.classList.toggle("is-muted", button !== selected);
    });

    var choice = selected.dataset.prediction;
    var percentages = data.audiencePercentages;
    var reveal = document.getElementById("sportsReveal");

    App.setState("revealing");
    if (reveal) {
      reveal.hidden = false;
      reveal.classList.add("is-active");
    }

    App.track("prediction_made", {
      variant: App.getVariant(),
      choice: choice,
      crowd_share: percentages[choice],
      is_contrarian: !isMajority(choice, percentages),
    });

    App.wait(App.isReducedMotion() ? 20 : REVEAL_MS).then(function () {
      showResult(choice, selected, data);
    });
  }

  function showResult(choice, selected, data) {
    var percentages = data.audiencePercentages;
    var majority = isMajority(choice, percentages);
    var verdict = majority ? data.verdict.majority : data.verdict.contrarian;
    var modal = document.getElementById("sportsModal");

    setText("feedbackText", data.feedback[choice]);
    setText("verdictBadge", verdict.label);
    setText(
      "verdictMessage",
      verdict.message.replace("{pct}", percentages[choice])
    );

    prepareBar("teamA", data.match.teamA.name, choice === "teamA");
    prepareBar("draw", data.drawLabel, choice === "draw");
    prepareBar("teamB", data.match.teamB.name, choice === "teamB");

    var cta = document.getElementById("sportsCta");
    if (cta) {
      cta.textContent = data.cta.label;
      cta.href = data.cta.url;
    }

    App.setState("completed");
    App.openModal(modal, selected);

    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () {
        animateBar("teamA", percentages.teamA);
        animateBar("draw", percentages.draw);
        animateBar("teamB", percentages.teamB);
      });
    });

    App.track("crowd_verdict_revealed", {
      variant: App.getVariant(),
      choice: choice,
      verdict: majority ? "majority" : "contrarian",
    });
  }

  function isMajority(choice, percentages) {
    var selectedValue = percentages[choice];
    return Object.keys(percentages).every(function (key) {
      return percentages[key] <= selectedValue;
    });
  }

  function prepareBar(key, label, isSelected) {
    var progress = document.getElementById(key + "Progress");
    var row = progress && progress.closest("li");

    setText(key + "ResultLabel", label);
    setText(key + "ResultValue", "0%");
    if (progress) progress.value = 0;
    if (row) row.classList.toggle("is-mine", isSelected);
  }

  function animateBar(key, target) {
    var progress = document.getElementById(key + "Progress");
    var value = document.getElementById(key + "ResultValue");
    var duration = App.isReducedMotion() ? 1 : COUNT_MS;
    var started = performance.now();

    if (progress) progress.value = target;

    function tick(now) {
      var ratio = Math.min(1, (now - started) / duration);
      var current = Math.round(target * ratio);
      if (value) value.textContent = current + "%";
      if (ratio < 1) window.requestAnimationFrame(tick);
    }

    window.requestAnimationFrame(tick);
  }

  function resetResult() {
    var reveal = document.getElementById("sportsReveal");
    var modal = document.getElementById("sportsModal");

    if (reveal) {
      reveal.hidden = true;
      reveal.classList.remove("is-active");
    }
    if (modal) modal.hidden = true;

    ["teamA", "draw", "teamB"].forEach(function (key) {
      prepareBar(key, "", false);
    });
  }

  function setText(id, value) {
    var element = document.getElementById(id);
    if (element) element.textContent = value || "";
  }

  function setBadge(id, source) {
    var image = document.getElementById(id);
    if (image) image.src = source;
  }
})();

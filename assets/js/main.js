/**
 * Shared runtime for both concepts:
 * configuration, 1.5 second loading gate, A/B headline selection,
 * page states, lightweight analytics hooks, and accessible result modals.
 */
(function () {
  "use strict";

  var LOADING_MS = 1500;
  var VALID_VARIANTS = ["A", "B"];
  var variantInfo;
  var activeModal = null;
  var returnFocus = null;

  function resolveVariant() {
    if (variantInfo) return variantInfo;

    var value = (
      new URLSearchParams(window.location.search).get("variant") || ""
    ).toUpperCase();

    variantInfo =
      VALID_VARIANTS.indexOf(value) !== -1
        ? { variant: value, source: "url" }
        : { variant: "A", source: "default" };

    return variantInfo;
  }

  function getVariant() {
    return resolveVariant().variant;
  }

  function loadConfig() {
    return fetch("../config.json").then(function (response) {
      if (!response.ok) {
        throw new Error("Config request failed: " + response.status);
      }
      return response.json();
    });
  }

  function wait(ms) {
    return new Promise(function (resolve) {
      window.setTimeout(resolve, ms);
    });
  }

  function setState(name) {
    document.body.dataset.state = name;

    var loading = name === "loading";
    var error = name === "error";
    var main = document.querySelector("main");

    setHidden("loadingState", !loading);
    setHidden("errorState", !error);

    if (main) {
      main.hidden = error;
      main.setAttribute("aria-busy", loading ? "true" : "false");

      if (loading) {
        main.setAttribute("inert", "");
      } else {
        main.removeAttribute("inert");
      }
    }
  }

  function setHidden(id, hidden) {
    var element = document.getElementById(id);
    if (element) element.hidden = hidden;
  }

  function initExperience(populate) {
    var info = resolveVariant();
    var retry = document.getElementById("retryButton");

    track("variant_assigned", {
      variant: info.variant,
      source: info.source,
    });

    if (retry) {
      retry.addEventListener("click", function () {
        track("retry_clicked", {});
        start(populate);
      });
    }

    document.addEventListener("click", function (event) {
      var closeControl =
        event.target.closest && event.target.closest("[data-modal-close]");
      var cta = event.target.closest && event.target.closest(".primary-cta");

      if (closeControl && activeModal) {
        closeModal();
      }

      if (cta) {
        track("cta_clicked", {
          variant: getVariant(),
          label: cta.textContent.trim(),
          destination: cta.getAttribute("href"),
        });
      }
    });

    document.addEventListener("keydown", handleModalKeys);
    start(populate);
  }

  function start(populate) {
    var began = performance.now();
    setState("loading");

    var prepared = loadConfig().then(function (config) {
      populate(config);
      return config;
    });

    Promise.all([prepared, wait(LOADING_MS)])
      .then(function () {
        setState("ready");
        track("experience_loaded", {
          variant: getVariant(),
          load_ms: Math.round(performance.now() - began),
        });
      })
      .catch(function (error) {
        setState("error");
        track("config_error", {
          message: String(error && error.message),
        });
      });
  }

  function openModal(modal, trigger) {
    if (!modal) return;

    activeModal = modal;
    returnFocus = trigger || document.activeElement;
    modal.hidden = false;
    document.body.classList.add("modal-open");

    var panel = modal.querySelector(".result-modal__panel");
    if (panel) {
      window.requestAnimationFrame(function () {
        panel.focus();
      });
    }
  }

  function closeModal() {
    if (!activeModal) return;

    var previousModal = activeModal;
    activeModal = null;
    previousModal.hidden = true;
    document.body.classList.remove("modal-open");

    if (returnFocus && !returnFocus.disabled && document.contains(returnFocus)) {
      returnFocus.focus();
    } else {
      var heading = document.querySelector("main h1");
      if (heading) {
        heading.setAttribute("tabindex", "-1");
        heading.focus();
      }
    }
  }

  function handleModalKeys(event) {
    if (!activeModal) return;

    if (event.key === "Escape") {
      event.preventDefault();
      closeModal();
      return;
    }

    if (event.key !== "Tab") return;

    var focusable = activeModal.querySelectorAll(
      'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );

    if (!focusable.length) {
      event.preventDefault();
      return;
    }

    var first = focusable[0];
    var last = focusable[focusable.length - 1];
    var panel = activeModal.querySelector(".result-modal__panel");

    if (
      event.shiftKey &&
      (document.activeElement === first || document.activeElement === panel)
    ) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function isReducedMotion() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function track(event, properties) {
    if (window.Analytics) {
      window.Analytics.track(event, properties || {});
    }
  }

  window.App = {
    closeModal: closeModal,
    getVariant: getVariant,
    initExperience: initExperience,
    isReducedMotion: isReducedMotion,
    openModal: openModal,
    setState: setState,
    track: track,
    wait: wait,
  };
})();

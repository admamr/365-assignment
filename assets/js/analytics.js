/**
 * analytics.js - minimal measurement layer.
 *
 * Pushes a normalised event into window.dataLayer (the shape GTM, Segment or a
 * warehouse pipeline would consume) and mirrors it to the console so the funnel
 * is inspectable in this demo. Swap the transport for a real endpoint and every
 * call site keeps working.
 */
(function () {
  "use strict";

  window.dataLayer = window.dataLayer || [];

  var sessionId = String(Date.now()) + "." + Math.random().toString(36).slice(2, 8);
  var startedAt = Date.now();

  function track(event, props) {
    var payload = {
      event: event,
      session_id: sessionId,
      page: document.body.dataset.page || "unknown",
      ms_since_load: Date.now() - startedAt,
    };

    for (var key in props || {}) {
      if (Object.prototype.hasOwnProperty.call(props, key)) {
        payload[key] = props[key];
      }
    }

    window.dataLayer.push(payload);
    if (window.console) console.log("[analytics]", event, payload);
    return payload;
  }

  window.Analytics = { track: track, sessionId: sessionId };
})();

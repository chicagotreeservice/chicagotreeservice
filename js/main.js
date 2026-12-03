/* Windy City Tree Service — interactions: mobile nav, submenu, footer year,
   back-to-top, own Formspree fetch handler (no redirect, inline thank-you),
   scroll reveal, service-area ZIP checker. */
(function () {
  "use strict";

  // Footer year
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  // Mobile nav toggle
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("main-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
  }

  // Services submenu (click to toggle; hover/CSS handles desktop)
  document.querySelectorAll(".nav-sub-toggle").forEach(function (btn) {
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      var li = btn.closest(".has-sub");
      var open = li.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  });
  document.addEventListener("click", function () {
    document.querySelectorAll(".has-sub.open").forEach(function (li) {
      li.classList.remove("open");
    });
  });

  // Back to top
  var toTop = document.querySelector(".to-top");
  if (toTop) {
    window.addEventListener("scroll", function () {
      toTop.hidden = window.scrollY < 600;
    }, { passive: true });
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  // Service-area ZIP checker (service-areas page only; list matches the brief exactly)
  var zipForm = document.getElementById("zip-check");
  if (zipForm) {
    var zips = ["60614","60657","60613","60622","60647","60651","60640","60626","60660",
      "60618","60641","60630","60631","60656","60607","60654","60610","60612","60644",
      "60624","60608","60609","60615","60637","60649","60619","60621","60620","60643"];
    var out = document.getElementById("zip-result");
    zipForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var v = (document.getElementById("zip-input").value || "").trim();
      if (!/^\d{5}$/.test(v)) {
        out.textContent = "Enter a 5-digit Chicago ZIP code, for example 60647.";
        return;
      }
      out.textContent = zips.indexOf(v) !== -1
        ? "Yes — ZIP " + v + " is in the service area. Call (773) 249-0662 or request an on-visit quote."
        : "ZIP " + v + " is not on the supplied service-area list. Call (773) 249-0662 to confirm — do not assume coverage.";
    });
  }

  // Forms — v5: our own fetch handler, never a native POST redirect.
  // The @formspree/ajax library is gone (its script tag was removed from
  // every page), so no second handler can take over and redirect the
  // visitor to Formspree's thank-you page. The form always stays on the
  // page; on success it hides and a thank-you panel BELOW the form shows.
  var prefersReducedMotion = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.querySelectorAll("[data-fs-form]").forEach(function (form) {
    if (form.dataset.fsInit) return;
    form.dataset.fsInit = "1";
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var btn = form.querySelector("[data-fs-submit-btn]");
      var thanks = form.nextElementSibling;
      if (!thanks || !thanks.classList.contains("form-thanks")) {
        thanks = form.parentElement
          ? form.parentElement.querySelector(".form-thanks")
          : null;
      }
      var errBox = thanks && thanks.nextElementSibling &&
        thanks.nextElementSibling.classList.contains("form-error-box")
        ? thanks.nextElementSibling
        : (form.parentElement
          ? form.parentElement.querySelector(".form-error-box")
          : null);
      function showError(msg) {
        if (errBox) { errBox.textContent = msg; errBox.hidden = false; }
        if (thanks) thanks.hidden = true;
      }
      function hideError() { if (errBox) errBox.hidden = true; }

      // Validate required fields and the consent box (form has novalidate,
      // so the browser does not do this for us).
      var consent = form.querySelector('input[name="consent"]');
      var consentField = consent ? consent.closest(".checkbox-field") : null;
      var firstBad = null;
      form.querySelectorAll("[required]").forEach(function (field) {
        var bad = field.type === "checkbox" ? !field.checked
          : !String(field.value || "").trim();
        if (bad && !firstBad) firstBad = field;
      });
      if (consentField) consentField.classList.remove("invalid");
      if (!consent || !consent.checked) {
        if (consentField) consentField.classList.add("invalid");
        showError("Please tick the consent box so we can contact you about your service request.");
        if (consent) consent.focus();
        return;
      }
      if (firstBad) {
        showError("Please fill in all required fields before sending your request.");
        firstBad.focus();
        return;
      }
      hideError();
      var originalLabel = btn ? btn.textContent : "";
      if (btn) { btn.disabled = true; btn.textContent = "Sending…"; }
      fetch(form.action, {
        method: "POST",
        body: new FormData(form),
        headers: { "Accept": "application/json" }
      }).then(function (response) {
        if (!response.ok) throw new Error("Formspree error " + response.status);
        return response.json().catch(function () { return {}; });
      }).then(function () {
        form.hidden = true;
        if (thanks) {
          thanks.hidden = false;
          thanks.scrollIntoView({
            behavior: prefersReducedMotion ? "auto" : "smooth",
            block: "nearest"
          });
        }
      }).catch(function () {
        showError("Something went wrong sending the form. Please try again, or call (773) 249-0662 instead.");
        if (btn) { btn.disabled = false; btn.textContent = originalLabel; }
      });
    });
  });

  // Scroll reveal — v5. Classes are added by JS only, so with JS off the
  // content is visible by default; reduced-motion skips the effect entirely.
  if (!prefersReducedMotion && "IntersectionObserver" in window) {
    var revealEls = document.querySelectorAll(
      "main section:not(.hero), main .card, main .emergency-item, " +
      "main .reason-card, main .trust-item, main .blog-card, " +
      "main .info-box, main .quick-answer, main details.faq, main .side-card"
    );
    document.querySelectorAll(
      ".cards, .cards-6, .emergency-grid, .reasons-grid, .blog-grid, .trust-grid"
    ).forEach(function (grid) {
      Array.prototype.forEach.call(grid.children, function (child, i) {
        child.style.transitionDelay = ((i % 3) * 70) + "ms";
      });
    });
    revealEls.forEach(function (el) { el.classList.add("reveal"); });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  }
})();

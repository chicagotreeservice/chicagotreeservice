/* Windy City Tree Service — interactions: mobile nav, submenu, footer year,
   back-to-top, Formspree Ajax (Vanilla JS guide), service-area ZIP checker. */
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

  // Formspree Ajax — Vanilla JS guide: initForm with data-fs-* attributes.
  // v3: the Formspree script tag is on the contact page AND the homepage
  // (inline quote-request card). Init every [data-fs-form] on the page.
  function initFormspree() {
    if (!window.formspree || !window.formspree.initForm) return;
    document.querySelectorAll("[data-fs-form]").forEach(function (form) {
      if (form.dataset.fsInit) return;
      form.dataset.fsInit = "1";
      window.formspree.initForm(form, {
        success: function () {
          var ok = form.querySelector("[data-fs-success]");
          var err = form.querySelector("[data-fs-error]");
          if (err) err.hidden = true;
          if (ok) ok.hidden = false;
          form.querySelectorAll(".form-grid, .form-note, [data-fs-submit-btn]").forEach(function (el) {
            el.hidden = true;
          });
        },
        error: function () {
          var err = form.querySelector("[data-fs-error]");
          if (err) err.hidden = false;
        }
      });
    });
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initFormspree);
  } else {
    initFormspree();
  }
  // If the deferred Formspree script arrives after this file, retry once it loads.
  window.addEventListener("load", initFormspree);
})();

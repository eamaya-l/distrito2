/* ============================================================
   Distrito de Calzado San Francisco — main.js
   Vanilla JS only, no libraries
   ============================================================ */
(function () {
  "use strict";

  var prefersReduced = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  /* ---------- 1. Nav scroll shadow ---------- */
  var nav = document.getElementById("nav");
  function onScrollNav() {
    if (window.scrollY > 20) {
      nav.classList.add("scrolled");
    } else {
      nav.classList.remove("scrolled");
    }
  }
  window.addEventListener("scroll", onScrollNav, { passive: true });
  onScrollNav();

  /* ---------- 2. Mobile menu toggle ---------- */
  var hamburger = document.getElementById("hamburger");
  var navLinks = document.getElementById("navLinks");

  hamburger.addEventListener("click", function () {
    var isOpen = navLinks.classList.toggle("open");
    hamburger.classList.toggle("open", isOpen);
    hamburger.setAttribute("aria-expanded", String(isOpen));
    hamburger.setAttribute("aria-label", isOpen ? "Cerrar menú" : "Abrir menú");
  });

  /* Close mobile menu when a link is clicked */
  navLinks.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", function () {
      navLinks.classList.remove("open");
      hamburger.classList.remove("open");
      hamburger.setAttribute("aria-expanded", "false");
      hamburger.setAttribute("aria-label", "Abrir menú");
    });
  });

  /* ---------- 3. Smooth scroll with fixed-nav offset ---------- */
  var NAV_OFFSET = 64;
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener("click", function (e) {
      var targetId = anchor.getAttribute("href");
      if (targetId === "#" || targetId.length < 2) return;
      var target = document.querySelector(targetId);
      if (!target) return;
      e.preventDefault();
      var top =
        target.getBoundingClientRect().top + window.scrollY - NAV_OFFSET;
      window.scrollTo({
        top: top,
        behavior: prefersReduced ? "auto" : "smooth",
      });
    });
  });

  /* ---------- 4. IntersectionObserver for [data-aos] ---------- */
  var aosEls = document.querySelectorAll("[data-aos]");
  if ("IntersectionObserver" in window && !prefersReduced) {
    var aosObserver = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    aosEls.forEach(function (el) {
      aosObserver.observe(el);
    });
  } else {
    aosEls.forEach(function (el) {
      el.classList.add("visible");
    });
  }

  /* ---------- 5. Counter animation on .stat-num ---------- */
  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  function animateCounter(el) {
    var original = el.textContent.trim();
    // Capture prefix (e.g. "$") and suffix (e.g. "M", "°")
    var match = original.match(/^([^\d]*)([\d.,]+)(.*)$/);
    if (!match) return;

    var prefix = match[1];
    var numberStr = match[2];
    var suffix = match[3];

    // Determine the thousands/decimal style used (Colombian: "." thousands)
    var usesDotThousands = /\d\.\d{3}/.test(numberStr);
    var target = parseFloat(numberStr.replace(/\./g, "").replace(/,/g, "."));
    if (isNaN(target)) return;

    var duration = 1400;
    var startTime = null;

    function formatNum(value) {
      var rounded = Math.round(value);
      if (usesDotThousands) {
        return rounded.toLocaleString("de-DE"); // dot as thousands separator
      }
      return String(rounded);
    }

    function step(ts) {
      if (startTime === null) startTime = ts;
      var progress = Math.min((ts - startTime) / duration, 1);
      var current = target * easeOutCubic(progress);
      el.textContent = prefix + formatNum(current) + suffix;
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = original; // restore exact original string
      }
    }
    requestAnimationFrame(step);
  }

  var statsSection = document.getElementById("stats");
  if (statsSection && !prefersReduced && "IntersectionObserver" in window) {
    var statObserver = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            statsSection
              .querySelectorAll(".stat-num")
              .forEach(function (numEl) {
                animateCounter(numEl);
              });
            obs.disconnect();
          }
        });
      },
      { threshold: 0.4 }
    );
    statObserver.observe(statsSection);
  }

  /* ---------- 6. Subtle hero parallax ---------- */
  var heroImg = document.querySelector(".hero-bg-img");
  if (heroImg && !prefersReduced) {
    var ticking = false;
    window.addEventListener(
      "scroll",
      function () {
        if (!ticking) {
          window.requestAnimationFrame(function () {
            var offset = window.scrollY * 0.25;
            heroImg.style.transform = "translateY(" + offset + "px)";
            ticking = false;
          });
          ticking = true;
        }
      },
      { passive: true }
    );
  }
})();

/* ============================================================
   IICAM-2026 — Enhanced JavaScript
   Scroll reveals, progress bar, parallax, countdown, nav
   ============================================================ */

// ── Initialize Lucide Icons ──────────────────────────────────
if (window.lucide) {
  window.lucide.createIcons();
}

// ── DOM References ───────────────────────────────────────────
const navToggle = document.querySelector(".nav-toggle");
const siteNav = document.querySelector("#site-nav");
const toTopButton = document.querySelector(".to-top-button");
const navLinks = document.querySelectorAll('.site-nav a[href^="#"]');
const scrollProgress = document.querySelector(".scroll-progress");
const mathFloat = document.querySelector(".math-float");

// ── Inject LinkedIn buttons for committee members ─────────────
function injectLinkedInButtons() {
  try {
    const items = document.querySelectorAll(
      "#committees .committee-accordion li",
    );
    if (!items || items.length === 0) return;

    items.forEach((li) => {
      if (li.querySelector(".linkedin-btn")) return; // avoid duplicates

      const nameEl = li.querySelector("strong");
      if (!nameEl) return;
      const name = nameEl.textContent.trim();
      if (!name) return;

      const a = document.createElement("a");
      a.className = "linkedin-btn";
      a.href = `https://www.linkedin.com/search/results/all/?keywords=${encodeURIComponent(name)}`;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.setAttribute("aria-label", `Search ${name} on LinkedIn`);
      a.innerHTML =
        '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M19 0h-14c-2.8 0-5 2.2-5 5v14c0 2.8 2.2 5 5 5h14c2.8 0 5-2.2 5-5v-14c0-2.8-2.2-5-5-5zm-11 19h-3v-9h3v9zm-1.5-10.3c-1 0-1.6-.7-1.6-1.5 0-.8.6-1.5 1.7-1.5 1.1 0 1.6.7 1.6 1.5 0 .8-.5 1.5-1.7 1.5zm12.5 10.3h-3v-4.8c0-1.2 0-2.7-1.6-2.7-1.6 0-1.8 1.2-1.8 2.6v4.9h-3v-9h2.9v1.2h.1c.4-.7 1.4-1.5 3-1.5 3.2 0 3.9 2.1 3.9 4.8v4.5z"/></svg>';

      const aff = li.querySelector("span");
      if (aff) aff.insertAdjacentElement("afterend", a);
      else li.appendChild(a);
    });
  } catch (err) {
    console.error("injectLinkedInButtons:", err);
  }
}

injectLinkedInButtons();

// ── Custom cursor: smooth follow ───────────────────────────
(function () {
  try {
    function initCursor() {
      let cursor = document.getElementById("custom-cursor");
      if (!cursor) {
        cursor = document.createElement("div");
        cursor.id = "custom-cursor";
        cursor.setAttribute("aria-hidden", "true");
        document.body.appendChild(cursor);
      }

      cursor.style.display = "none";

      let mouseX = window.innerWidth / 2;
      let mouseY = window.innerHeight / 2;
      let posX = mouseX;
      let posY = mouseY;
      let ease = 0.18;
      let visible = false;

      function handleFirstMove(e) {
        mouseX = e.clientX;
        mouseY = e.clientY;
        cursor.style.left = mouseX + "px";
        cursor.style.top = mouseY + "px";
        if (!visible) {
          cursor.style.display = "block";
          visible = true;
          requestAnimationFrame(render);
        }
      }

      window.addEventListener(
        "mousemove",
        (e) => {
          mouseX = e.clientX;
          mouseY = e.clientY;
          if (!visible) handleFirstMove(e);
        },
        { passive: true },
      );

      function render() {
        // ease can be reduced temporarily when hovering to snap faster
        posX += (mouseX - posX) * ease;
        posY += (mouseY - posY) * ease;
        cursor.style.left = posX + "px";
        cursor.style.top = posY + "px";
        requestAnimationFrame(render);
      }

      const interactive =
        "a, button, .button, .site-nav a, .committee-panel li, .hero-actions a, .to-top-button";
      document.querySelectorAll(interactive).forEach((el) => {
        el.addEventListener("pointerenter", () => {
          cursor.classList.add("is-hover");
          // increase easing so the cursor snaps faster to pointer when hovering
          ease = 0.36;
        });
        el.addEventListener("pointerleave", () => {
          cursor.classList.remove("is-hover");
          ease = 0.18;
        });
      });
    }

    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", initCursor);
    } else {
      initCursor();
    }
  } catch (err) {
    console.error("cursor init error", err);
  }
})();

// ── Mobile Navigation Toggle ─────────────────────────────────
if (navToggle && siteNav) {
  navToggle.addEventListener("click", () => {
    const isOpen = siteNav.classList.toggle("is-open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
    // reflect visual state on the toggle button for CSS animation
    navToggle.classList.toggle("is-open", isOpen);
  });

  // Close nav on link click
  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      siteNav.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
    });
  });

  // Close nav on outside click
  document.addEventListener("click", (e) => {
    if (
      !e.target.closest(".main-nav") &&
      siteNav.classList.contains("is-open")
    ) {
      siteNav.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
      navToggle.classList.remove("is-open");
    }
  });

  // Close nav with Escape key
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && siteNav.classList.contains("is-open")) {
      siteNav.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
      navToggle.classList.remove("is-open");
      navToggle.focus();
    }
  });
}

// ── Countdown Timer ──────────────────────────────────────────
const conferenceDate = new Date("2026-11-23T09:00:00+01:00").getTime();
const countdownEls = {
  days: document.getElementById("days"),
  hours: document.getElementById("hours"),
  minutes: document.getElementById("minutes"),
  seconds: document.getElementById("seconds"),
};

function updateCountdown() {
  const now = Date.now();
  const distance = Math.max(0, conferenceDate - now);

  const d = Math.floor(distance / 86400000);
  const h = Math.floor((distance / 3600000) % 24);
  const m = Math.floor((distance / 60000) % 60);
  const s = Math.floor((distance / 1000) % 60);

  if (countdownEls.days) countdownEls.days.textContent = d;
  if (countdownEls.hours)
    countdownEls.hours.textContent = String(h).padStart(2, "0");
  if (countdownEls.minutes)
    countdownEls.minutes.textContent = String(m).padStart(2, "0");
  if (countdownEls.seconds)
    countdownEls.seconds.textContent = String(s).padStart(2, "0");
}

updateCountdown();
setInterval(updateCountdown, 1000);

// ── Back to Top Button ───────────────────────────────────────
if (toTopButton) {
  toTopButton.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

// ── Scroll-Based Updates (throttled) ─────────────────────────
let ticking = false;

function onScroll() {
  if (ticking) return;
  ticking = true;

  requestAnimationFrame(() => {
    const scrollY = window.scrollY;
    const docHeight =
      document.documentElement.scrollHeight - window.innerHeight;

    // Scroll progress bar
    if (scrollProgress && docHeight > 0) {
      const progress = Math.min((scrollY / docHeight) * 100, 100);
      scrollProgress.style.width = progress + "%";
    }

    // Back to top visibility
    if (toTopButton) {
      toTopButton.classList.toggle("is-visible", scrollY > 600);
    }

    // Parallax on floating math symbols (subtle)
    if (mathFloat && !prefersReducedMotion) {
      const factor = scrollY * 0.08;
      mathFloat.style.transform = `translateY(${factor}px)`;
    }

    ticking = false;
  });
}

window.addEventListener("scroll", onScroll, { passive: true });

// ── Scroll Reveal (IntersectionObserver) ─────────────────────
const prefersReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
).matches;

const revealElements = document.querySelectorAll(".reveal");

if (
  "IntersectionObserver" in window &&
  revealElements.length > 0 &&
  !prefersReducedMotion
) {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("revealed");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    {
      rootMargin: "0px 0px -60px 0px",
      threshold: 0.1,
    },
  );

  revealElements.forEach((el) => revealObserver.observe(el));
} else {
  // If no IntersectionObserver or reduced motion, show everything
  revealElements.forEach((el) => el.classList.add("revealed"));
}

// ── Active Nav Link (IntersectionObserver) ────────────────────
const sections = [...document.querySelectorAll("main section[id], header[id]")];

if ("IntersectionObserver" in window && sections.length > 0) {
  const navObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = entry.target.getAttribute("id");
        navLinks.forEach((link) => {
          const isActive = link.getAttribute("href") === `#${id}`;
          link.classList.toggle("is-active", isActive);
        });
      });
    },
    {
      rootMargin: "-40% 0px -40% 0px",
      threshold: 0.01,
    },
  );

  sections.forEach((section) => navObserver.observe(section));
}

// ── Smooth anchor scrolling for nav links ────────────────────
navLinks.forEach((link) => {
  link.addEventListener("click", (e) => {
    const href = link.getAttribute("href");
    if (href && href.startsWith("#")) {
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        if (href === "#dates") {
          target.scrollIntoView({ behavior: "smooth", block: "start" });
          return;
        }

        const targetRect = target.getBoundingClientRect();
        const targetCenter =
          window.scrollY + targetRect.top + targetRect.height / 2;
        const viewportCenter = window.innerHeight / 2;
        const maxScrollTop =
          document.documentElement.scrollHeight - window.innerHeight;
        const nextScrollTop = Math.max(
          0,
          Math.min(targetCenter - viewportCenter, maxScrollTop),
        );

        window.scrollTo({ top: nextScrollTop, behavior: "smooth" });
      }
    }
  });
});

// ── Initial scroll state ─────────────────────────────────────
onScroll();

// Committee cards are static in HTML; no DOM transform needed.

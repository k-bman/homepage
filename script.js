/* =========================================================
   Portfolio — script.js
   Plain JavaScript, no libraries. Every feature is wrapped
   in a small named function so it's easy to follow and edit.
   ========================================================= */

/* ---------- 1. Footer year ---------- */
function setCurrentYear() {
  const yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }
}

/* ---------- 2. Header shadow when scrolled ---------- */
function initHeaderScroll() {
  const header = document.getElementById("site-header");
  if (!header) return;

  const update = () => {
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  };

  window.addEventListener("scroll", update, { passive: true });
  update();
}

/* ---------- 3. Mobile navigation toggle ---------- */
function initMobileNav() {
  const header = document.getElementById("site-header");
  const toggle = header?.querySelector(".nav-toggle");
  const nav = document.getElementById("primary-nav");
  if (!header || !toggle || !nav) return;

  const setOpen = (open) => {
    header.classList.toggle("nav-open", open);
    toggle.setAttribute("aria-expanded", String(open));
  };

  toggle.addEventListener("click", () => {
    setOpen(!header.classList.contains("nav-open"));
  });

  // Close the menu after picking a link
  nav.addEventListener("click", (event) => {
    if (event.target.closest("a")) setOpen(false);
  });

  // Close on Escape
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setOpen(false);
  });

  // Close when clicking outside the header
  document.addEventListener("click", (event) => {
    if (header.classList.contains("nav-open") && !header.contains(event.target)) {
      setOpen(false);
    }
  });

  // Reset when resizing back to desktop
  window.addEventListener("resize", () => {
    if (window.innerWidth > 760) setOpen(false);
  });
}

/* ---------- 4. Reveal elements as they scroll into view ---------- */
function initScrollReveal() {
  const elements = document.querySelectorAll(".reveal");
  if (!elements.length) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!("IntersectionObserver" in window) || reduceMotion) {
    elements.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );

  elements.forEach((el) => observer.observe(el));
}

/* ---------- 5. Highlight the nav link of the section in view ---------- */
function initActiveNav() {
  const links = document.querySelectorAll('.site-nav a[href^="#"]');
  const sections = [...document.querySelectorAll("main section[id]")];
  if (!links.length || !sections.length) return;

  const linkById = new Map();
  links.forEach((link) => {
    linkById.set(link.getAttribute("href").slice(1), link);
  });

  const header = document.getElementById("site-header");
  let activeId = "";
  let lockedId = null;
  let lockToken = 0;
  let lockTimer = null;

  const setActive = (id) => {
    if (id === activeId) return;
    activeId = id;
    links.forEach((link) => {
      link.classList.toggle("is-active", linkById.get(id) === link);
    });
  };

  const headerOffset = () => (header ? header.offsetHeight : 72) + 24;

  // Work out the current section from scroll position alone, so there are no
  // observer race conditions or "blank" moments between sections.
  const updateFromScroll = () => {
    if (lockedId !== null) return;

    if (window.scrollY < 120) {
      setActive("");
      return;
    }

    const line = headerOffset();
    let current = "";
    for (const section of sections) {
      if (section.getBoundingClientRect().top <= line) current = section.id;
      else break;
    }

    // At the very bottom of the page, keep the last section highlighted.
    const atBottom =
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
    if (atBottom) current = sections[sections.length - 1].id;

    setActive(current);
  };

  // Throttle scroll handling to one update per animation frame.
  let ticking = false;
  const requestUpdate = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      updateFromScroll();
    });
  };

  window.addEventListener("scroll", requestUpdate, { passive: true });
  window.addEventListener("resize", requestUpdate, { passive: true });

  const unlock = () => {
    lockedId = null;
    clearTimeout(lockTimer);
    lockTimer = null;
    updateFromScroll();
  };

  // When a nav link is clicked, hold its highlight until the smooth scroll
  // finishes so it doesn't flash through the sections in between.
  linkById.forEach((link, id) => {
    link.addEventListener("click", () => {
      if (!sections.some((section) => section.id === id)) return;

      lockedId = id;
      setActive(id);

      const token = ++lockToken;
      const release = () => {
        if (token !== lockToken) return;
        unlock();
      };

      clearTimeout(lockTimer);
      lockTimer = setTimeout(release, 1200);
      if ("onscrollend" in window) {
        window.addEventListener("scrollend", release, { once: true });
      }
    });
  });

  updateFromScroll();
}

/* ---------- 6. Copy email button ---------- */
function initCopyEmail() {
  const button = document.querySelector(".copy-btn");
  const status = document.querySelector(".copy-status");
  if (!button) return;

  const email = button.dataset.email;
  const label = button.querySelector(".copy-label");
  let resetTimer = null;

  const showStatus = (message, isError = false) => {
    if (!status) return;
    status.textContent = message;
    status.classList.toggle("is-error", isError);
  };

  const showCopyFailed = () => {
    showStatus(`Couldn't copy automatically — my email is ${email}`, true);
  };

  const showCopied = () => {
    button.classList.add("is-copied");
    if (label) label.textContent = "Copied!";
    showStatus("Email copied to your clipboard.");
    clearTimeout(resetTimer);
    resetTimer = setTimeout(() => {
      button.classList.remove("is-copied");
      if (label) label.textContent = "Copy email";
      showStatus("");
    }, 2200);
  };

  // Fallback for browsers / file:// pages without the Clipboard API
  const legacyCopy = (text) => {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.top = "0";
    ta.style.left = "-9999px";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {
      ok = false;
    }
    ta.remove();
    return ok;
  };

  button.addEventListener("click", async () => {
    if (!email) return;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(email);
        showCopied();
      } else if (legacyCopy(email)) {
        showCopied();
      } else {
        showCopyFailed();
      }
    } catch {
      if (legacyCopy(email)) showCopied();
      else showCopyFailed();
    }
  });
}

/* ---------- Run everything once the HTML is ready ---------- */
document.addEventListener("DOMContentLoaded", () => {
  setCurrentYear();
  initHeaderScroll();
  initMobileNav();
  initScrollReveal();
  initActiveNav();
  initCopyEmail();
});

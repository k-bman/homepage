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

/* ---------- 4. Project category filter ---------- */
function initProjectFilter() {
  const buttons = document.querySelectorAll(".filter-btn");
  const cards = document.querySelectorAll(".project-card");
  const status = document.getElementById("filter-status");
  if (!buttons.length || !cards.length) return;

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.dataset.filter;

      // Mark the clicked button as pressed
      buttons.forEach((btn) => {
        btn.setAttribute("aria-pressed", String(btn === button));
      });

      let visibleCount = 0;
      cards.forEach((card) => {
        const matches = filter === "all" || card.dataset.category === filter;
        card.hidden = !matches;
        if (matches) visibleCount += 1;
      });

      // Announce the result to screen readers
      if (status) {
        const label = button.textContent.trim();
        status.textContent =
          filter === "all"
            ? `Showing all ${visibleCount} projects`
            : `Showing ${visibleCount} ${label} project${visibleCount === 1 ? "" : "s"}`;
      }
    });
  });
}

/* ---------- 5. Reveal elements as they scroll into view ---------- */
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

/* ---------- 6. Highlight the nav link of the section in view ---------- */
function initActiveNav() {
  const links = document.querySelectorAll('.site-nav a[href^="#"]');
  const sections = [...document.querySelectorAll("main section[id]")];
  if (!links.length || !sections.length || !("IntersectionObserver" in window)) return;

  const linkById = new Map();
  links.forEach((link) => {
    linkById.set(link.getAttribute("href").slice(1), link);
  });

  const setActive = (id) => {
    links.forEach((link) => link.classList.remove("is-active"));
    const activeLink = linkById.get(id);
    if (activeLink) activeLink.classList.add("is-active");
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) setActive(entry.target.id);
      });
    },
    // A thin band across the middle of the viewport decides the "current" section
    { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
  );

  sections.forEach((section) => observer.observe(section));

  // Clear the highlight when at the very top of the page (hero)
  window.addEventListener(
    "scroll",
    () => {
      if (window.scrollY < 120) setActive("");
    },
    { passive: true }
  );
}

/* ---------- 7. Copy email button ---------- */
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
  initProjectFilter();
  initScrollReveal();
  initActiveNav();
  initCopyEmail();
});

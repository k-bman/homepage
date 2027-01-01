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

/* ---------- Shared scroll frame ---------- */
// Runs every scroll subscriber once per animation frame from one listener.
const scrollTasks = [];
let scrollFrameQueued = false;

function onScrollFrame(task) {
  scrollTasks.push(task);
  if (scrollTasks.length > 1) return;

  window.addEventListener(
    "scroll",
    () => {
      if (scrollFrameQueued) return;
      scrollFrameQueued = true;
      requestAnimationFrame(() => {
        scrollFrameQueued = false;
        scrollTasks.forEach((run) => run());
      });
    },
    { passive: true }
  );
}

/* ---------- 2. Header shadow when scrolled ---------- */
function initHeaderScroll() {
  const header = document.getElementById("site-header");
  if (!header) return;

  const update = () => {
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  };

  onScrollFrame(update);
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
  const isOpen = () => header.classList.contains("nav-open");

  toggle.addEventListener("click", () => {
    setOpen(!isOpen());
  });

  // Close the menu after picking a link, keeping focus on the destination
  nav.addEventListener("click", (event) => {
    const link = event.target.closest("a");
    if (!link) return;
    if (isOpen()) setOpen(false);
    const target = link.hash ? document.getElementById(link.hash.slice(1)) : null;
    if (target) target.focus({ preventScroll: true });
  });

  document.addEventListener("keydown", (event) => {
    if (!isOpen()) return;

    if (event.key === "Escape") {
      setOpen(false);
      toggle.focus();
      return;
    }

    // Keep keyboard focus inside the toggle and the open menu
    if (event.key === "Tab") {
      const focusable = [toggle, ...nav.querySelectorAll("a[href]")];
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      if (event.shiftKey && (active === first || !header.contains(active))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      } else if (!header.contains(active)) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  // Close when clicking outside the header
  document.addEventListener("click", (event) => {
    if (isOpen() && !header.contains(event.target)) {
      setOpen(false);
    }
  });

  // Reset when resizing back to desktop (same breakpoint as styles.css)
  const desktop = window.matchMedia("(min-width: 761px)");
  const closeOnDesktop = (event) => {
    if (event.matches) setOpen(false);
  };
  if (desktop.addEventListener) desktop.addEventListener("change", closeOnDesktop);
  else if (desktop.addListener) desktop.addListener(closeOnDesktop);
}

/* ---------- 4. Reveal elements as they scroll into view ---------- */
function initScrollReveal() {
  document.documentElement.classList.add("reveal-ready");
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
  const links = [...document.querySelectorAll('.site-nav a[href^="#"]')];
  const jumpLinks = [...document.querySelectorAll('a[href^="#"]')];
  const sections = [...document.querySelectorAll("main section[id]")];
  if (!links.length || !sections.length) return;

  const linkById = new Map();
  links.forEach((link) => {
    linkById.set(link.getAttribute("href").slice(1), link);
  });
  const sectionIds = new Set(sections.map((section) => section.id));

  const header = document.getElementById("site-header");
  let activeId = "";
  let lockedId = null;
  let lockToken = 0;
  let lockTimer = null;
  let releaseLock = null;

  const setActive = (id) => {
    if (id === activeId) return;
    activeId = id;
    links.forEach((link) => {
      const isActive = linkById.get(id) === link;
      link.classList.toggle("is-active", isActive);
      if (isActive) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  };

  // Cache layout measurements; refresh on resize/load instead of every frame.
  let headerOffset = 96;
  let pageHeight = 0;
  let sectionTops = [];

  const measure = () => {
    headerOffset = (header ? header.offsetHeight : 72) + 24;
    pageHeight = document.documentElement.scrollHeight;
    sectionTops = sections.map(
      (section) => section.getBoundingClientRect().top + window.scrollY
    );
  };

  // Work out the current section from scroll position alone, so there are no
  // observer race conditions or "blank" moments between sections. A small
  // hysteresis band around each boundary prevents rapid back-and-forth
  // switching (and visible flicker) when trackpad momentum jitters there.
  const HYSTERESIS = 64;

  const idForIndex = (index) => {
    const id = index >= 0 && index < sections.length ? sections[index].id : "";
    return linkById.has(id) ? id : "";
  };

  const updateFromScroll = () => {
    if (lockedId !== null) return;

    if (window.scrollY < 120) {
      setActive("");
      return;
    }

    const line = window.scrollY + headerOffset;
    let rawIndex = 0;
    for (let i = 0; i < sections.length; i++) {
      if (sectionTops[i] <= line) rawIndex = i;
      else break;
    }

    // At the very bottom of the page, keep the last section highlighted.
    const atBottom = window.innerHeight + window.scrollY >= pageHeight - 2;
    if (atBottom) rawIndex = sections.length - 1;

    const activeIndex = sections.findIndex((section) => section.id === activeId);

    if (activeIndex !== -1 && rawIndex !== activeIndex) {
      if (rawIndex > activeIndex) {
        // Scrolling down: wait until the next section is clearly past the line.
        if (line < sectionTops[activeIndex + 1] + HYSTERESIS) return;
      } else {
        // Scrolling up: wait until the current section is clearly below the line.
        if (line >= sectionTops[activeIndex] - HYSTERESIS) return;
      }
    }

    setActive(idForIndex(rawIndex));
  };

  let resizeFrame = 0;
  const measureAndUpdate = () => {
    measure();
    updateFromScroll();
  };
  window.addEventListener(
    "resize",
    () => {
      if (resizeFrame) return;
      resizeFrame = requestAnimationFrame(() => {
        resizeFrame = 0;
        measureAndUpdate();
      });
    },
    { passive: true }
  );
  window.addEventListener("load", measureAndUpdate);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(measureAndUpdate);
  }

  const unlock = () => {
    if (releaseLock) {
      window.removeEventListener("scrollend", releaseLock);
      window.removeEventListener("wheel", releaseLock);
      window.removeEventListener("touchstart", releaseLock);
      window.removeEventListener("keydown", releaseLock);
      releaseLock = null;
    }
    lockedId = null;
    clearTimeout(lockTimer);
    lockTimer = null;
    updateFromScroll();
  };

  // When an in-page link is clicked, hold its highlight until the smooth
  // scroll finishes so it doesn't flash through the sections in between.
  // The lock also releases early if the user takes over scrolling.
  const lockTo = (id) => {
    if (!sectionIds.has(id)) return;
    if (releaseLock) unlock();

    lockedId = id;
    setActive(id);

    const token = ++lockToken;
    releaseLock = (event) => {
      if (token !== lockToken) return;
      if (
        event &&
        event.type === "keydown" &&
        !["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "].includes(event.key)
      ) {
        return;
      }
      unlock();
    };

    clearTimeout(lockTimer);
    lockTimer = setTimeout(releaseLock, 1200);
    window.addEventListener("scrollend", releaseLock, { once: true });
    window.addEventListener("wheel", releaseLock, { passive: true, once: true });
    window.addEventListener("touchstart", releaseLock, { passive: true, once: true });
    window.addEventListener("keydown", releaseLock);
  };

  jumpLinks.forEach((link) => {
    link.addEventListener("click", () => {
      const href = link.getAttribute("href") || "";
      if (href.startsWith("#")) lockTo(href.slice(1));
    });
  });

  measure();
  onScrollFrame(updateFromScroll);
  updateFromScroll();
}

/* ---------- 6. Contact form (Web3Forms) ---------- */
function initContactForm() {
  const form = document.getElementById("contact-form");
  if (!form) return;

  const status = form.querySelector(".form-status");
  const submit = form.querySelector('button[type="submit"]');
  const label = form.querySelector(".submit-label");
  const originalLabel = label ? label.textContent : "Send message";
  let sending = false;

  const showStatus = (message, type = "") => {
    if (!status) return;
    status.textContent = message;
    status.classList.toggle("is-error", type === "error");
    status.classList.toggle("is-success", type === "success");
  };

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (sending) return;

    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    sending = true;
    if (submit) submit.disabled = true;
    if (label) label.textContent = "Sending...";
    showStatus("");

    try {
      const formData = new FormData(form);
      const response = await fetch(form.action, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(Object.fromEntries(formData)),
      });

      let result = null;
      try {
        result = await response.json();
      } catch {
        result = null;
      }

      if (response.ok && result && result.success) {
        form.reset();
        showStatus("Thanks! Your message has been sent. I'll get back to you soon.", "success");
      } else {
        showStatus(
          (result && result.message) ||
            "Something went wrong sending your message. Please try again or email me directly.",
          "error"
        );
      }
    } catch {
      showStatus(
        "Couldn't send your message. Please check your connection and try again, or email me directly.",
        "error"
      );
    } finally {
      sending = false;
      if (submit) submit.disabled = false;
      if (label) label.textContent = originalLabel;
    }
  });
}

/* ---------- Run everything once the HTML is ready ---------- */
document.addEventListener("DOMContentLoaded", () => {
  const run = (init) => {
    try {
      init();
    } catch (error) {
      console.error(error);
    }
  };

  run(setCurrentYear);
  run(initHeaderScroll);
  run(initMobileNav);
  run(initScrollReveal);
  run(initActiveNav);
  run(initContactForm);
});

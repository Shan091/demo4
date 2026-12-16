/* =========================================================
   AARAV MEHTA PORTFOLIO
   All interactions use plain JavaScript. No libraries.
========================================================= */

"use strict";

document.documentElement.classList.add("js");

// Small shortcuts used throughout the file.
const $ = (selector, parent = document) => parent.querySelector(selector);
const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// ---------------------------------------------------------
// Theme switcher
// ---------------------------------------------------------
const themeToggle = $("#themeToggle");
const themeColor = $("#themeColor");

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  const nextTheme = theme === "dark" ? "light" : "dark";
  themeToggle.setAttribute("aria-label", `Switch to ${nextTheme} mode`);
  themeToggle.setAttribute("title", `Switch to ${nextTheme} mode`);
  if (themeColor) {
    themeColor.setAttribute("content", theme === "dark" ? "#0c0912" : "#f4effa");
  }
}

let savedTheme = "dark";
try {
  savedTheme = localStorage.getItem("portfolio-theme") || "dark";
} catch (error) {
  savedTheme = "dark";
}
applyTheme(savedTheme === "light" ? "light" : "dark");

themeToggle.addEventListener("click", () => {
  const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  applyTheme(nextTheme);
  try {
    localStorage.setItem("portfolio-theme", nextTheme);
  } catch (error) {
    // The theme still changes even if storage is blocked.
  }
});

// ---------------------------------------------------------
// Mobile navigation
// ---------------------------------------------------------
const navToggle = $("#navToggle");
const siteNav = $("#primary-nav");
const navLinks = $$(".nav-link");
const desktopQuery = window.matchMedia("(min-width: 1001px)");
const siteHeader = $(".site-header");

function revealHeader() {
  siteHeader.classList.remove("is-hidden");
}

function setMenu(open, focusFirstLink = false) {
  siteNav.classList.toggle("is-open", open);
  navToggle.setAttribute("aria-expanded", String(open));
  navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");

  if (open) revealHeader();

  if (open && focusFirstLink) {
    const firstLink = $("a", siteNav);
    if (firstLink) {
      requestAnimationFrame(() => firstLink.focus());
    }
  }
}

navToggle.addEventListener("click", () => {
  const isOpen = navToggle.getAttribute("aria-expanded") === "true";
  setMenu(!isOpen, !isOpen);
});

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    const wasMobile = !desktopQuery.matches;
    setMenu(false);

    // Keep keyboard focus visible after the mobile menu disappears.
    if (wasMobile) {
      const target = $(link.getAttribute("href"));
      if (target) {
        target.setAttribute("tabindex", "-1");
        target.focus({ preventScroll: true });
      }
    }
  });
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && siteNav.classList.contains("is-open")) {
    setMenu(false);
    navToggle.focus();
  }
});

document.addEventListener("click", (event) => {
  if (!siteNav.classList.contains("is-open")) return;
  if (!siteNav.contains(event.target) && !navToggle.contains(event.target)) {
    setMenu(false);
  }
});

desktopQuery.addEventListener("change", (event) => {
  if (event.matches) setMenu(false);
});

// ---------------------------------------------------------
// Auto-hide header while scrolling down
// ---------------------------------------------------------
const HEADER_HIDE_AFTER = 140;
const HEADER_DOWN_THRESHOLD = 16;
const HEADER_UP_THRESHOLD = 8;
let lastScrollY = Math.max(window.scrollY, 0);
let downwardTravel = 0;
let upwardTravel = 0;
let headerScrollTicking = false;

function updateHeaderVisibility() {
  const currentY = Math.max(window.scrollY, 0);
  const delta = currentY - lastScrollY;
  const menuOpen = siteNav.classList.contains("is-open");

  if (delta > 0) {
    downwardTravel += delta;
    upwardTravel = 0;
  } else if (delta < 0) {
    upwardTravel += Math.abs(delta);
    downwardTravel = 0;
  }

  if (menuOpen || currentY <= HEADER_HIDE_AFTER) {
    revealHeader();
    downwardTravel = 0;
    upwardTravel = 0;
  } else if (downwardTravel >= HEADER_DOWN_THRESHOLD) {
    siteHeader.classList.add("is-hidden");
    downwardTravel = 0;
  } else if (upwardTravel >= HEADER_UP_THRESHOLD) {
    revealHeader();
    upwardTravel = 0;
  }

  lastScrollY = currentY;
  headerScrollTicking = false;
}

window.addEventListener("scroll", () => {
  if (!headerScrollTicking) {
    headerScrollTicking = true;
    requestAnimationFrame(updateHeaderVisibility);
  }
}, { passive: true });

siteHeader.addEventListener("focusin", revealHeader);

// ---------------------------------------------------------
// Active navigation link
// ---------------------------------------------------------
const sections = $$("main section[id]");

function markActiveSection(id) {
  navLinks.forEach((link) => {
    const isActive = link.dataset.nav === id;
    link.classList.toggle("is-active", isActive);
    if (isActive) {
      link.setAttribute("aria-current", "location");
    } else {
      link.removeAttribute("aria-current");
    }
  });
}

if ("IntersectionObserver" in window) {
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) markActiveSection(entry.target.id);
      });
    },
    { rootMargin: "-38% 0px -55% 0px", threshold: 0 }
  );

  sections.forEach((section) => sectionObserver.observe(section));
}

// ---------------------------------------------------------
// Reveal elements on scroll
// ---------------------------------------------------------
const revealItems = $$(".reveal");

// Small stagger inside repeated grids and timelines.
$$(".achievement-grid, .project-grid, .cert-grid, .skills-bento, .timeline").forEach((group) => {
  [...group.children].forEach((child, index) => {
    if (child.classList.contains("reveal")) {
      child.style.setProperty("--reveal-delay", `${Math.min(index, 5) * 60}ms`);
    }
  });
});

if (reduceMotion || !("IntersectionObserver" in window)) {
  revealItems.forEach((item) => item.classList.add("is-visible"));
} else {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
  );

  revealItems.forEach((item) => revealObserver.observe(item));
}

// ---------------------------------------------------------
// Hero typewriter
// ---------------------------------------------------------
const typedText = $("#typedText");
const typedPhrases = ["build.", "solve.", "explore.", "ship."];

if (typedText && !reduceMotion) {
  let phraseIndex = 0;
  let characterIndex = typedPhrases[0].length;
  let deleting = false;

  function typeNext() {
    const phrase = typedPhrases[phraseIndex];

    if (!deleting) {
      characterIndex += 1;
      typedText.textContent = phrase.slice(0, characterIndex);

      if (characterIndex >= phrase.length) {
        deleting = true;
        window.setTimeout(typeNext, 2100);
      } else {
        window.setTimeout(typeNext, 75);
      }
    } else {
      characterIndex -= 1;
      typedText.textContent = phrase.slice(0, characterIndex);

      if (characterIndex <= 0) {
        deleting = false;
        phraseIndex = (phraseIndex + 1) % typedPhrases.length;
        window.setTimeout(typeNext, 280);
      } else {
        window.setTimeout(typeNext, 42);
      }
    }
  }

  window.setTimeout(typeNext, 2600);
}

// ---------------------------------------------------------
// Gentle hero spotlight and card tilt
// ---------------------------------------------------------
const hero = $("#home");
const tiltStage = $(".js-tilt");
const glassBar = $(".nav-container");
const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

if (glassBar && canHover && !reduceMotion) {
  glassBar.addEventListener("pointermove", (event) => {
    const rect = glassBar.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    glassBar.style.setProperty("--glass-x", `${x.toFixed(1)}%`);
    glassBar.style.setProperty("--glass-y", `${y.toFixed(1)}%`);
  });

  glassBar.addEventListener("pointerleave", () => {
    glassBar.style.setProperty("--glass-x", "50%");
    glassBar.style.setProperty("--glass-y", "-8%");
  });
}

if (hero && !reduceMotion) {
  hero.addEventListener("pointermove", (event) => {
    const rect = hero.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    hero.style.setProperty("--pointer-x", `${x}%`);
    hero.style.setProperty("--pointer-y", `${y}%`);
  });
}

if (tiltStage && canHover && !reduceMotion) {
  const buildSurface = $(".build-log", tiltStage);

  tiltStage.addEventListener("pointermove", (event) => {
    const rect = tiltStage.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;

    tiltStage.style.setProperty("--tilt-x", `${(-y * 4).toFixed(2)}deg`);
    tiltStage.style.setProperty("--tilt-y", `${(x * 4).toFixed(2)}deg`);
    tiltStage.style.setProperty("--note-x", `${(x * 9).toFixed(1)}px`);
    tiltStage.style.setProperty("--note-y", `${(y * 6).toFixed(1)}px`);
    tiltStage.style.setProperty("--glow-x", `${((x + 0.5) * 100).toFixed(1)}%`);
    tiltStage.style.setProperty("--glow-y", `${((y + 0.5) * 100).toFixed(1)}%`);
    buildSurface.style.setProperty("--glare-opacity", "0.75");
  });

  tiltStage.addEventListener("pointerleave", () => {
    tiltStage.style.setProperty("--tilt-x", "0deg");
    tiltStage.style.setProperty("--tilt-y", "0deg");
    tiltStage.style.setProperty("--note-x", "0px");
    tiltStage.style.setProperty("--note-y", "0px");
    buildSurface.style.setProperty("--glare-opacity", "0");
  });
}

// ---------------------------------------------------------
// Skills personalization
// ---------------------------------------------------------
const skillsSection = $(".skills");
const editSkillsButton = $("#editSkills");
const resetSkillsButton = $("#resetSkills");
const skillsStatus = $("#skillsStatus");
const skillItems = $$(".skill-item");
const skillStorageKey = "portfolio-hidden-skills";

function readHiddenSkills() {
  try {
    const stored = JSON.parse(localStorage.getItem(skillStorageKey) || "[]");
    return Array.isArray(stored) ? stored : [];
  } catch (error) {
    return [];
  }
}

let hiddenSkills = new Set(readHiddenSkills());

function saveHiddenSkills() {
  try {
    localStorage.setItem(skillStorageKey, JSON.stringify([...hiddenSkills]));
  } catch (error) {
    // Personalization still works for the current page view.
  }
}

function updateSkillsView(announce = false) {
  skillItems.forEach((item) => {
    item.hidden = hiddenSkills.has(item.dataset.skill);
  });

  $$(".skill-card").forEach((card) => {
    const emptyMessage = $(".skills-empty", card);
    const visibleCount = $$(".skill-item", card).filter((item) => !item.hidden).length;
    if (emptyMessage) emptyMessage.hidden = visibleCount > 0;
  });

  const shown = skillItems.filter((item) => !item.hidden).length;
  resetSkillsButton.disabled = hiddenSkills.size === 0;

  if (skillsStatus) {
    skillsStatus.textContent = `${shown} of ${skillItems.length} starter skills shown.`;
  }

  if (announce) {
    showToast("Skill list updated in this browser. Use Reset skills to restore hidden items.");
  }
}

updateSkillsView();

editSkillsButton.addEventListener("click", () => {
  const editing = skillsSection.classList.toggle("is-editing");
  editSkillsButton.setAttribute("aria-pressed", String(editing));
  editSkillsButton.textContent = editing ? "Done editing" : "Personalize";
});

skillItems.forEach((item) => {
  const removeButton = $(".skill-remove", item);
  if (!removeButton) return;

  removeButton.addEventListener("click", () => {
    const key = item.dataset.skill;
    hiddenSkills.add(key);
    saveHiddenSkills();
    updateSkillsView(true);

    // Send focus to the next available remove button if possible.
    const card = item.closest(".skill-card");
    const nextButton = $$(".skill-remove", card).find((button) => !button.closest(".skill-item").hidden);
    (nextButton || editSkillsButton).focus();
  });
});

resetSkillsButton.addEventListener("click", () => {
  hiddenSkills = new Set();
  try {
    localStorage.removeItem(skillStorageKey);
  } catch (error) {
    // No problem if storage is unavailable.
  }
  updateSkillsView();
  showToast("All starter skills restored.");
});

// ---------------------------------------------------------
// Achievement filters
// ---------------------------------------------------------
const achievementButtons = $$(".filter-button");
const achievementCards = $$(".achievement-card");
const achievementGrid = $("#achievementGrid");
const achievementCount = $("#achievementCount");

achievementButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;

    achievementButtons.forEach((item) => {
      const isActive = item === button;
      item.classList.toggle("is-active", isActive);
      item.setAttribute("aria-pressed", String(isActive));
    });

    let visibleCount = 0;
    achievementCards.forEach((card) => {
      const show = filter === "all" || card.dataset.category === filter;
      card.hidden = !show;
      if (show) visibleCount += 1;
    });

    achievementGrid.classList.toggle("is-filtered", filter !== "all");
    achievementCount.textContent =
      filter === "all"
        ? `Showing all ${visibleCount} sample entries`
        : `Showing ${visibleCount} sample ${visibleCount === 1 ? "entry" : "entries"} in this category`;
  });
});

// ---------------------------------------------------------
// Project previews
// ---------------------------------------------------------
const previewDialog = $("#previewDialog");
const previewKicker = $("#previewKicker");
const previewTitle = $("#previewTitle");
const previewBody = $("#previewBody");
const dialogClose = $("[data-dialog-close]");

function escapeHtml(value) {
  const element = document.createElement("div");
  element.textContent = value;
  return element.innerHTML;
}

function openPreview(kicker, title, bodyHtml) {
  previewKicker.textContent = kicker;
  previewTitle.textContent = title;
  previewBody.innerHTML = bodyHtml;
  previewDialog.showModal();
  dialogClose.focus();
}

dialogClose.addEventListener("click", () => previewDialog.close());

previewDialog.addEventListener("click", (event) => {
  if (event.target === previewDialog) previewDialog.close();
});

$$('[data-project-open]').forEach((trigger) => {
  trigger.addEventListener("click", () => {
    const card = trigger.closest(".project-card");
    const title = $("h3", card).textContent.trim();
    const summary = $(".project-summary", card).textContent.trim();
    const meta = $(".project-meta", card).textContent.trim();
    const technologies = $$(".tech-list li", card).map((item) => item.textContent.trim());
    const practice = trigger.dataset.projectPractice || "";

    const techHtml = technologies
      .map((technology) => `<span>${escapeHtml(technology)}</span>`)
      .join("");

    const practiceHtml = practice
      ? `<div class="dialog-block"><h3>What I practised</h3><p>${escapeHtml(practice)}</p></div>`
      : "";

    openPreview(
      "Project preview",
      title,
      `
        <p class="dialog-copy">${escapeHtml(summary)}</p>
        <div class="dialog-block">
          <h3>Project details</h3>
          <p>${escapeHtml(meta)}</p>
          <div class="dialog-tech">${techHtml}</div>
        </div>
        ${practiceHtml}
        <p class="dialog-note">This is a sample project entry. Replace the description, technologies, and card links with your own completed build.</p>
      `
    );
  });
});

// ---------------------------------------------------------
// Certificate preview
// ---------------------------------------------------------
$$("[data-cert-open]").forEach((button) => {
  button.addEventListener("click", () => {
    const card = button.closest(".cert-card");
    const title = $("h3", card).textContent.trim();
    const type = $(".cert-type", card).textContent.trim();
    const issuer = $(".cert-issuer", card).textContent.trim();
    const date = $(".cert-date", card).textContent.trim();

    openPreview(
      "Certificate preview",
      title,
      `
        <div class="certificate-preview">
          <p class="certificate-preview__kicker">Sample certificate placeholder</p>
          <div class="certificate-preview__seal" aria-hidden="true">AM</div>
          <h3>${escapeHtml(title)}</h3>
          <p class="certificate-preview__recipient">Aarav Mehta</p>
          <div class="certificate-preview__meta">
            <span>${escapeHtml(type)}</span>
            <span>${escapeHtml(issuer)}</span>
            <span>${escapeHtml(date)}</span>
          </div>
        </div>
        <p class="dialog-note">This is a design placeholder, not a real certificate. Link a verified PDF or image once you have completed the course.</p>
      `
    );
  });
});

// ---------------------------------------------------------
// Achievement proof preview
// ---------------------------------------------------------
$$(".proof-button").forEach((button) => {
  button.addEventListener("click", () => {
    const card = button.closest(".achievement-card");
    const title = $("h3", card).textContent.trim();
    const category = $(".category-label", card).textContent.trim();
    const date = $(".achievement-date", card).textContent.trim();

    openPreview(
      "Proof preview",
      title,
      `
        <div class="proof-preview">
          <div class="proof-preview__inner">
            <p class="proof-preview__label">Proof placeholder</p>
            <h3>${escapeHtml(title)}</h3>
            <p>${escapeHtml(category)} / ${escapeHtml(date)}</p>
          </div>
        </div>
        <p class="dialog-note">Add a certificate photo, result screenshot, or verified link here after the achievement actually happens.</p>
      `
    );
  });
});

// ---------------------------------------------------------
// Placeholder project links
// ---------------------------------------------------------
$$("[data-placeholder-action]").forEach((button) => {
  button.addEventListener("click", () => {
    const action = button.dataset.placeholderAction;
    const card = button.closest(".project-card");
    const project = card ? $("h3", card).textContent.trim() : "this project";
    const message =
      action === "Live demo"
        ? `Live demo for ${project} is a placeholder. Add your deployed project URL in index.html.`
        : `GitHub repository for ${project} is a placeholder. Add your repository URL in index.html.`;
    showToast(message);
  });
});

// ---------------------------------------------------------
// Resume download
// The student can replace this function with a real PDF link.
// ---------------------------------------------------------
const resumeButton = $("#resumeButton");

resumeButton.addEventListener("click", () => {
  const resumeText = [
    "AARAV MEHTA",
    "BCA first-year student / Sample resume",
    "Pune, India",
    "aarav.mehta@example.com",
    "",
    "PROFILE",
    "A curious BCA first-year exploring programming, problem-solving, and creative digital work.",
    "",
    "EDUCATION",
    "Bachelor of Computer Applications, Sunrise College of Computer Applications",
    "2026 to 2029 (expected). First year.",
    "Higher Secondary, Science with Computer Applications, completed 2026.",
    "",
    "SKILLS",
    "C (exploring), Python (practising), Java (exploring), JavaScript (practising)",
    "HTML, CSS, data structures, OOP, DBMS, Git, VS Code, MySQL, Linux basics",
    "",
    "SAMPLE PROJECTS",
    "Personal portfolio website: HTML, CSS and JavaScript.",
    "Simple calculator: HTML, CSS and JavaScript.",
    "Student record manager: Python.",
    "To-do list application: JavaScript.",
    "Library management system: Python and MySQL.",
    "",
    "NOTE",
    "This is a sample resume generated by the demo portfolio.",
    "Replace it with your real PDF before sharing the portfolio.",
    "",
    "LINKS",
    "GitHub: add your profile URL",
    "LinkedIn: add your profile URL"
  ].join("\n");

  const blob = new Blob([resumeText], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "Aarav-Mehta-Sample-Resume.txt";
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);

  showToast("Sample resume downloaded. Replace it with your real PDF before publishing.");
});

// ---------------------------------------------------------
// Contact form validation
// The form is intentionally not connected to a server.
// ---------------------------------------------------------
const contactForm = $("#contactForm");
const formStatus = $("#formStatus");

const formFields = [
  {
    input: $("#name"),
    error: $("#nameError"),
    validate(value) {
      return value.trim().length >= 2 ? "" : "Enter at least 2 characters.";
    }
  },
  {
    input: $("#email"),
    error: $("#emailError"),
    validate(value) {
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      return emailPattern.test(value.trim()) ? "" : "Enter a valid email address.";
    }
  },
  {
    input: $("#subject"),
    error: $("#subjectError"),
    validate(value) {
      return value.trim().length >= 3 ? "" : "Add a short subject.";
    }
  },
  {
    input: $("#message"),
    error: $("#messageError"),
    validate(value) {
      return value.trim().length >= 10 ? "" : "Write at least 10 characters.";
    }
  }
];

function showFieldError(field, message) {
  field.error.textContent = message;
  field.input.setAttribute("aria-invalid", message ? "true" : "false");
  field.input.closest(".form-field").classList.toggle("is-invalid", Boolean(message));
}

function clearFieldError(field) {
  field.error.textContent = "";
  field.input.setAttribute("aria-invalid", "false");
  field.input.closest(".form-field").classList.remove("is-invalid");
}

formFields.forEach((field) => {
  if (!field.input) return;
  field.input.addEventListener("input", () => {
    clearFieldError(field);
    if (formStatus) formStatus.hidden = true;
  });
});

contactForm.addEventListener("submit", (event) => {
  event.preventDefault();
  let firstInvalid = null;

  formFields.forEach((field) => {
    if (!field.input) return;
    const message = field.validate(field.input.value);
    showFieldError(field, message);
    if (message && !firstInvalid) firstInvalid = field.input;
  });

  if (firstInvalid) {
    formStatus.hidden = true;
    firstInvalid.focus();
    return;
  }

  formStatus.classList.remove("is-error");
  formStatus.textContent =
    "Validation passed. Nothing was sent because this is a static demo. Email aarav.mehta@example.com directly to get in touch.";
  formStatus.hidden = false;
});

// ---------------------------------------------------------
// Back-to-top button
// ---------------------------------------------------------
const backToTop = $("#backToTop");
const backToTopSentinel = $("#backToTopSentinel");
const headerBrand = $(".site-header .brand");

if ("IntersectionObserver" in window) {
  const backToTopObserver = new IntersectionObserver((entries) => {
    const entry = entries[0];
    const shouldShow = !entry.isIntersecting && entry.boundingClientRect.top < 0;

    if (shouldShow) {
      backToTop.hidden = false;
      backToTop.style.animation = "none";
      void backToTop.offsetWidth;
      backToTop.style.animation = "";
    } else {
      backToTop.hidden = true;
    }
  });

  backToTopObserver.observe(backToTopSentinel);
}

backToTop.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  backToTop.hidden = true;
  if (headerBrand) headerBrand.focus({ preventScroll: true });
});

// ---------------------------------------------------------
// Toast messages
// ---------------------------------------------------------
const toast = $("#toast");
let toastTimer;
let toastHideTimer;

function showToast(message) {
  window.clearTimeout(toastTimer);
  window.clearTimeout(toastHideTimer);

  toast.textContent = message;
  toast.hidden = false;
  requestAnimationFrame(() => toast.classList.add("is-visible"));

  toastTimer = window.setTimeout(() => {
    toast.classList.remove("is-visible");
    toastHideTimer = window.setTimeout(() => {
      toast.hidden = true;
    }, 200);
  }, 4200);
}

// ---------------------------------------------------------
// Footer year
// ---------------------------------------------------------
const yearElement = $("#currentYear");
if (yearElement) yearElement.textContent = new Date().getFullYear();

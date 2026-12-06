document.documentElement.classList.add("js-ready");

const header = document.querySelector(".site-header");
const menuToggle = document.querySelector(".menu-toggle");
const menuLabel = document.querySelector("#menu-label");
const navigation = document.querySelector(".main-nav");
const form = document.querySelector("#enquiry-form");

/* 1. Sticky Header on Scroll */
const updateHeaderState = () => {
  if (!header) return;
  header.classList.toggle("scrolled", window.scrollY > 36);
};
window.addEventListener("scroll", updateHeaderState, { passive: true });
updateHeaderState();

/* 2. Accessible Mobile Navigation Drawer */
if (menuToggle && navigation && menuLabel) {
  const closeMenu = () => {
    navigation.classList.remove("open");
    menuToggle.classList.remove("active");
    menuToggle.setAttribute("aria-expanded", "false");
    menuLabel.textContent = "Open menu";
  };

  menuToggle.addEventListener("click", () => {
    const open = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!open));
    menuToggle.classList.toggle("active", !open);
    menuLabel.textContent = open ? "Open menu" : "Close menu";
    navigation.classList.toggle("open", !open);
  });

  navigation.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && navigation.classList.contains("open")) {
      closeMenu();
      menuToggle.focus();
    }
  });
}

/* 3. Purposeful Reveal Animations (Respects Reduced Motion) */
const revealEls = document.querySelectorAll("[data-reveal]");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (revealEls.length) {
  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  } else {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.04, rootMargin: "0px 0px 80px 0px" }
    );
    revealEls.forEach((el) => observer.observe(el));
  }
}

/* 4. Accessible Direction Tabs (Vision / Mission / Philosophy / Core Values) */
document.querySelectorAll("[data-tabs]").forEach((tabGroup) => {
  const buttons = [...tabGroup.querySelectorAll("[role='tab']")];
  const panels = [...tabGroup.querySelectorAll("[role='tabpanel']")];

  const activateTab = (targetBtn) => {
    buttons.forEach((btn) => {
      const selected = btn === targetBtn;
      btn.setAttribute("aria-selected", String(selected));
      btn.tabIndex = selected ? 0 : -1;
    });
    panels.forEach((panel) => {
      panel.hidden = panel.id !== targetBtn.getAttribute("aria-controls");
    });
  };

  buttons.forEach((btn, idx) => {
    btn.addEventListener("click", () => activateTab(btn));
    btn.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        const next = buttons[(idx + 1) % buttons.length];
        activateTab(next);
        next.focus();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        const prev = buttons[(idx - 1 + buttons.length) % buttons.length];
        activateTab(prev);
        prev.focus();
      }
    });
  });
});

/* 5. Capabilities Category Filter & Spotlight Preview */
document.querySelectorAll("[data-filter-group]").forEach((group) => {
  const filterBtns = [...group.querySelectorAll("[data-filter]")];
  const items = [...group.querySelectorAll("[data-category]")];
  const countEl = group.querySelector("[data-filter-count]");

  const applyFilter = (category) => {
    let visibleCount = 0;
    items.forEach((item) => {
      const cats = (item.dataset.category || "").split(" ");
      const show = category === "all" || cats.includes(category);
      item.hidden = !show;
      if (show) visibleCount += 1;
    });
    if (countEl) {
      countEl.textContent = `Showing ${visibleCount} of ${items.length} disciplines`;
    }
    filterBtns.forEach((btn) => {
      const active = btn.dataset.filter === category;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
  };

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => applyFilter(btn.dataset.filter));
  });
});

/* Spotlight updater on homepage capabilities workbench */
const spotlightTitle = document.querySelector("#spotlight-title");
const spotlightDesc = document.querySelector("#spotlight-desc");
const spotlightTag = document.querySelector("#spotlight-tag");
const spotlightOutput = document.querySelector("#spotlight-output");

if (spotlightTitle && spotlightDesc && spotlightTag && spotlightOutput) {
  document.querySelectorAll(".cap-item[data-title]").forEach((card) => {
    const updateSpotlight = () => {
      spotlightTag.textContent = card.dataset.tag || "CORE CAPABILITY";
      spotlightTitle.textContent = card.dataset.title || "";
      spotlightDesc.textContent = card.dataset.desc || "";
      spotlightOutput.textContent = card.dataset.output || "";
    };
    card.addEventListener("mouseenter", updateSpotlight);
    card.addEventListener("focusin", updateSpotlight);
  });
}

/* 6. Client-Side Enquiry Form (Opens Visitor Email Application) */
if (form) {
  const formStatus = document.querySelector("#form-status");

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    formStatus.className = "";
    formStatus.textContent = "";

    const requiredFields = [...form.querySelectorAll("[required]")];
    let firstInvalid = null;
    requiredFields.forEach((field) => {
      const invalid = !field.value.trim() || (field.type === "email" && !field.validity.valid);
      field.classList.toggle("invalid", invalid);
      field.setAttribute("aria-invalid", String(invalid));
      if (invalid && !firstInvalid) firstInvalid = field;
    });

    if (firstInvalid) {
      formStatus.textContent = "Please complete the required fields and enter a valid email.";
      firstInvalid.focus();
      return;
    }

    const data = new FormData(form);
    const subject = encodeURIComponent(`Engineering enquiry — ${data.get("company")}`);
    const body = encodeURIComponent(
      [
        `Name: ${data.get("name")}`,
        `Company: ${data.get("company")}`,
        `Email: ${data.get("email")}`,
        `Phone: ${data.get("phone") || "Not provided"}`,
        `Industry: ${data.get("industry") || "Not specified"}`,
        `Required service: ${data.get("service") || "Not specified"}`,
        "",
        "Project requirements:",
        data.get("requirements")
      ].join("\n")
    );

    formStatus.className = "info";
    formStatus.textContent =
      "Your email application should open with the enquiry prepared. Please send it there; DFRC has not received it yet.";
    window.location.href = `mailto:connectdfrc@gmail.com?subject=${subject}&body=${body}`;
  });

  form.querySelectorAll("input, textarea, select").forEach((field) => {
    const clearInvalid = () => {
      field.classList.remove("invalid");
      field.removeAttribute("aria-invalid");
    };
    field.addEventListener("input", clearInvalid);
    field.addEventListener("change", clearInvalid);
  });
}

/* 7. Dynamic Footer Year */
const year = document.querySelector("#year");
if (year) year.textContent = new Date().getFullYear();

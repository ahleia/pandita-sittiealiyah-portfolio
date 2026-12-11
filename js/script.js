"use strict";

const DATA_URL = "data/portfolio.json"; // relative path: works on GitHub Pages subpath

const $ = (id) => document.getElementById(id);

/* Small helper: create an element safely (uses textContent, never innerHTML) */
function el(tag, props = {}, children = []) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (value === undefined || value === null) continue;
    if (key === "text") node.textContent = value;
    else if (key === "class") node.className = value;
    else node.setAttribute(key, value);
  }
  [].concat(children).forEach((c) => node.append(c));
  return node;
}

/* ---------- Fetch with checks and error handling ---------- */
async function loadPortfolio() {
  const status = $("status");
  const error = $("error");
  status.hidden = false;
  error.hidden = true;
  try {
    const response = await fetch(DATA_URL);
    if (!response.ok) {
      throw new Error(`Server responded with ${response.status} ${response.statusText}`);
    }
    const data = await response.json();
    renderAll(data);
    status.hidden = true;
    $("main").hidden = false;
    initFeatures(data);
  } catch (err) {
    console.error("Portfolio load failed:", err);
    status.hidden = true;
    showError(err);
  }
}

function showError(err) {
  const error = $("error");
  error.replaceChildren(
    el("strong", { text: "The portfolio could not be loaded. " }),
    el("span", { text: `${err.message}. Check that data/portfolio.json exists and is valid JSON. ` }),
    el("button", { type: "button", class: "chip", text: "Try again" })
  );
  error.querySelector("button").addEventListener("click", loadPortfolio);
  error.hidden = false;
}

/* ---------- Rendering (generic; new array items need no code changes) ---------- */
function renderAll(data) {
  const p = data.personalInfo;
  document.title = `${p.fullName} | Portfolio`;
  $("brand").textContent = p.shortName || p.fullName;
  renderHero(p);
  renderAbout(p.about);
  renderSkills(data.skills);
  renderProjects(data.projects);
  renderEducation(data.education);
  renderContact(p, data.socialLinks);
  $("footer").replaceChildren(
    el("p", { text: `© ${new Date().getFullYear()} ${p.fullName}. All rights reserved.` })
  );
}

function renderHero(p) {
  $("hero").replaceChildren(
    el("div", {}, [
      el("p", { class: "role", text: p.title }),
      el("h1", { id: "hero-name", text: p.fullName }),
      el("p", { class: "tagline", text: p.tagline }),
      el("a", { class: "btn", href: p.ctaLink, text: p.ctaText }),
    ]),
    el("img", { src: p.profileImage, alt: p.profileAlt, width: 340, height: 340 })
  );
}

function renderAbout(a) {
  $("about").replaceChildren(
    el("h2", { id: "about-title", text: "About me" }),
    el("div", { class: "about-text" }, a.paragraphs.map((t) => el("p", { text: t })))
  );
}

function renderSkills(skills) {
  $("skills-list").replaceChildren(
    ...skills.map((group) =>
      el("article", { class: "card skill-card" }, [
        el("h3", { text: group.category }),
        el("ul", { class: "tags" }, group.items.map((i) => el("li", { text: i }))),
      ])
    )
  );
}

function renderProjects(projects) {
  $("projects-list").replaceChildren(
    ...projects.map((pr) => {
      const card = el(
        "article",
        { class: "card project", "data-tech": pr.technologies.join("|") },
        [
          el("img", { src: pr.image, alt: pr.imageAlt || pr.title, loading: "lazy", width: 640, height: 360 }),
          el("div", { class: "body" }, [
            el("h3", { text: pr.title }),
            el("p", { text: pr.description }),
            el("ul", { class: "tags" }, pr.technologies.map((t) => el("li", { text: t }))),
            el("a", { class: "btn", href: pr.link, target: "_blank", rel: "noopener noreferrer", text: "View project" }),
          ]),
        ]
      );
      return card;
    })
  );
}

function renderEducation(list) {
  $("education-list").replaceChildren(
    ...list.map((e) =>
      el("article", {}, [
        el("h3", { text: e.institution }),
        el("p", { class: "meta", text: `${e.program} (${e.year})` }),
        el("p", { text: e.description }),
      ])
    )
  );
}

function renderContact(p, links) {
  $("contact-content").replaceChildren(
    el("div", { class: "contact-wrap" }, [
      el("div", {}, [
        el("h3", { text: "Email" }),
        el("p", {}, [el("a", { href: `mailto:${p.email}`, text: p.email })]),
      ]),
      el("div", {}, [
        el("h3", { text: "Find me online" }),
        el("ul", {}, links.map((l) =>
          el("li", {}, [
            document.createTextNode(`${l.name}: `),
            el("a", {
              href: l.url,
              target: "_blank",
              rel: "noopener noreferrer",
              text: l.label || l.url,
            }),
          ])
        )),
      ]),
    ])
  );
}

/* ---------- Interactive features ---------- */
function initFeatures(data) {
  initMenu();
  initTheme();
  initProjectFilter(data.projects);
  initBackToTop();
  initActiveNav();
}

/* 1. Mobile menu */
function initMenu() {
  const btn = $("menu-btn"), nav = $("site-nav");
  const setOpen = (open) => {
    nav.classList.toggle("open", open);
    btn.setAttribute("aria-expanded", String(open));
    btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  };
  btn.addEventListener("click", () => setOpen(!nav.classList.contains("open")));
  nav.addEventListener("click", (e) => { if (e.target.closest("a")) setOpen(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setOpen(false); });
}

/* 2. Dark / light mode (remembered between visits) */
const ICON_SUN = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
const ICON_MOON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
function initTheme() {
  const btn = $("theme-btn");
  const apply = (theme) => {
    document.documentElement.setAttribute("data-theme", theme);
    const dark = theme === "dark";
    btn.innerHTML = dark ? ICON_SUN : ICON_MOON; // constant, trusted SVG markup
    btn.setAttribute("aria-pressed", String(dark));
    btn.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
  };
  let saved = null;
  try { saved = localStorage.getItem("theme"); } catch (_) { /* storage unavailable */ }
  apply(saved || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
  btn.addEventListener("click", () => {
    const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    apply(next);
    try { localStorage.setItem("theme", next); } catch (_) { /* ignore */ }
  });
}

/* 3. Project filter (buttons are built from the technologies in the JSON) */
function initProjectFilter(projects) {
  const box = $("project-filters");
  const techs = ["All", ...new Set(projects.flatMap((p) => p.technologies))];
  box.replaceChildren(...techs.map((t, i) =>
    el("button", { type: "button", class: "chip", "aria-pressed": String(i === 0), "data-filter": t, text: t })
  ));
  box.addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;
    const f = btn.dataset.filter;
    box.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
    document.querySelectorAll("#projects-list .project").forEach((card) => {
      card.hidden = !(f === "All" || card.dataset.tech.split("|").includes(f));
    });
  });
}

/* 4. Back-to-top button */
function initBackToTop() {
  const btn = $("to-top");
  window.addEventListener("scroll", () => { btn.hidden = window.scrollY < 400; }, { passive: true });
  btn.addEventListener("click", () => window.scrollTo({ top: 0 }));
}

/* 5. Active navigation link while scrolling */
function initActiveNav() {
  const links = [...document.querySelectorAll("#site-nav a")];
  const sections = links.map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      links.forEach((a) => {
        const on = a.getAttribute("href") === `#${entry.target.id}`;
        a.classList.toggle("active", on);
        if (on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
      });
    });
  }, { rootMargin: "-40% 0px -55% 0px" });
  sections.forEach((s) => observer.observe(s));
}

document.addEventListener("DOMContentLoaded", loadPortfolio);

// Personal portfolio — vanilla JS, no dependencies, no build step.

const GITHUB_USER = "Hu-Jiexing";

/* ---------- Theme toggle (light / dark, persisted for the session) ---------- */
(function initThemeToggle() {
  const THEME_KEY = "theme";
  const root = document.documentElement;
  const toggle = document.getElementById("theme-toggle");
  if (!toggle) return;

  const icon = toggle.querySelector(".theme-toggle__icon");
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)");

  // The effective theme: an explicit choice if set, otherwise the system default.
  function currentTheme() {
    return root.getAttribute("data-theme") || (prefersDark.matches ? "dark" : "light");
  }

  function syncButton() {
    const isDark = currentTheme() === "dark";
    icon.textContent = isDark ? "☀️" : "🌙";
    toggle.setAttribute("aria-pressed", String(isDark));
    toggle.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
  }

  toggle.addEventListener("click", () => {
    const next = currentTheme() === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try { sessionStorage.setItem(THEME_KEY, next); } catch (e) { /* storage unavailable */ }
    syncButton();
  });

  // If the user hasn't chosen explicitly, follow live system changes.
  prefersDark.addEventListener("change", () => {
    if (!root.hasAttribute("data-theme")) syncButton();
  });

  syncButton();
})();

/* ---------- Current year in footer ---------- */
const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = String(new Date().getFullYear());

/* ---------- Reveal-on-scroll ---------- */
(function initReveal() {
  const items = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("is-visible"));
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { rootMargin: "0px 0px -10% 0px", threshold: 0.1 }
  );
  items.forEach((el) => observer.observe(el));
})();

/* ---------- GitHub repositories ---------- */
function escapeHTML(str) {
  return String(str).replace(/[&<>"']/g, (c) => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]
  ));
}

function repoCard(repo) {
  const desc = repo.description
    ? escapeHTML(repo.description)
    : "<em>No description provided.</em>";
  const lang = repo.language
    ? `<span><span class="dot"></span>${escapeHTML(repo.language)}</span>`
    : "";
  const stars = `<span>&#9733; ${repo.stargazers_count}</span>`;
  return `
    <a class="card repo" href="${escapeHTML(repo.html_url)}" target="_blank" rel="noopener">
      <span class="repo__name">${escapeHTML(repo.name)}</span>
      <p class="repo__desc">${desc}</p>
      <div class="repo__meta">${lang}${stars}</div>
    </a>`;
}

async function loadRepos() {
  const grid = document.getElementById("repos-grid");
  const status = document.getElementById("repos-status");
  if (!grid) return;

  try {
    const res = await fetch(
      `https://api.github.com/users/${GITHUB_USER}/repos?sort=updated&per_page=12`
    );
    if (!res.ok) throw new Error(`GitHub API returned ${res.status}`);

    const repos = await res.json();
    if (!Array.isArray(repos) || repos.length === 0) {
      if (status) status.textContent = "No public repositories to show yet — check back soon.";
      return;
    }

    grid.innerHTML = repos.map(repoCard).join("");
  } catch (err) {
    console.error("Failed to load repositories:", err);
    if (status) {
      status.innerHTML =
        `Couldn't load repositories right now. ` +
        `View them directly on <a href="https://github.com/${GITHUB_USER}" target="_blank" rel="noopener">GitHub</a>.`;
    }
  }
}

loadRepos();

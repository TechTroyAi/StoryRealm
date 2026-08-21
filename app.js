/**
 * StoryRealm - app logic
 * ---------------------
 * Renders the local/mock story graph, tracks simple inventory state
 * (for optional branching), and handles screen transitions + restart.
 *
 * No network calls, no API keys.
 */

(function () {
  "use strict";

  const STORY = window.STORY;

  // ---------- DOM ----------
  const welcomeScreen = document.getElementById("welcome");
  const gameScreen = document.getElementById("game");
  const sceneEl = document.getElementById("scene");
  const startBtn = document.getElementById("startBtn");
  const restartBtnTop = document.getElementById("restartBtnTop");

  // ---------- State ----------
  const state = {
    currentId: null,
    visited: 0,
    inventory: new Set(),
  };

  // ---------- Screen switching ----------
  function showScreen(name) {
    welcomeScreen.classList.toggle("is-active", name === "welcome");
    gameScreen.classList.toggle("is-active", name === "game");
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  // ---------- Rendering ----------
  function renderScene(id) {
    const node = STORY.nodes[id];
    if (!node) {
      renderError("Scene not found: " + id);
      return;
    }

    state.currentId = id;
    state.visited += 1;

    const isEnding = Boolean(node.ending);

    // Build paragraphs
    const bodyHTML = node.paragraphs
      .map((p) => `<p>${escapeHTML(p)}</p>`)
      .join("");

    // Build choices
    let choicesHTML = "";
    if (node.choices && node.choices.length) {
      const visible = node.choices.filter(
        (c) => !c.requires || state.inventory.has(c.requires)
      );
      choicesHTML = `
        <ul class="scene__choices" role="list">
          ${visible
            .map(
              (c, i) => `
            <li>
              <button class="choice" data-next="${escapeAttr(c.next)}" data-item="${escapeAttr(c.item || "")}">
                <span class="choice__marker">${i + 1}</span>
                <span class="choice__text">${escapeHTML(c.text)}</span>
              </button>
            </li>`
            )
            .join("")}
        </ul>`;
    }

    // Ending tag + restart
    let endingHTML = "";
    if (isEnding) {
      endingHTML = `
        <div class="ending__actions">
          <button id="restartBtn" class="btn btn--primary">Play Again</button>
        </div>`;
    }

    // Kicker
    const kicker = isEnding
      ? `<p class="scene__kicker">${escapeHTML(node.ending.label)}</p>`
      : `<p class="scene__kicker">Chapter ${chapterFor(id)}</p>`;

    sceneEl.className = "scene" + (isEnding ? " scene--ending" : "");
    sceneEl.innerHTML = `
      ${kicker}
      <h2 class="scene__title">${escapeHTML(node.title)}</h2>
      <div class="scene__body">${bodyHTML}</div>
      ${choicesHTML}
      ${endingHTML}
      <p class="scene__progress">Scenes visited: ${state.visited} · The Lantern of Eldermist</p>
    `;

    // Wire choice buttons
    sceneEl.querySelectorAll(".choice").forEach((btn) => {
      btn.addEventListener("click", () => {
        const next = btn.getAttribute("data-next");
        const item = btn.getAttribute("data-item");
        if (item) state.inventory.add(item);
        renderScene(next);
      });
    });

    // Wire ending restart
    const restartBtn = document.getElementById("restartBtn");
    if (restartBtn) {
      restartBtn.addEventListener("click", restart);
      // Focus for accessibility / quick Enter to replay
      restartBtn.focus({ preventScroll: true });
    }
  }

  function renderError(msg) {
    sceneEl.className = "scene";
    sceneEl.innerHTML = `
      <p class="scene__kicker">Error</p>
      <h2 class="scene__title">Something went wrong</h2>
      <div class="scene__body"><p>${escapeHTML(msg)}</p></div>
      <div class="ending__actions">
        <button id="restartBtn" class="btn btn--primary">Restart</button>
      </div>`;
    document.getElementById("restartBtn").addEventListener("click", restart);
  }

  // ---------- Helpers ----------
  function chapterFor(id) {
    // Lightweight chapter label based on how deep the player is.
    if (state.visited <= 1) return "One - The Fog";
    if (state.visited <= 3) return "Two - The Climb";
    return "Three - The Light";
  }

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }
  function escapeAttr(str) {
    return escapeHTML(str);
  }

  // ---------- Start / Restart ----------
  function start() {
    state.currentId = STORY.start;
    state.visited = 0;
    state.inventory.clear();
    showScreen("game");
    renderScene(STORY.start);
  }

  function restart() {
    // Brief fade feel: just re-render welcome then start
    showScreen("welcome");
  }

  // ---------- Events ----------
  startBtn.addEventListener("click", start);
  restartBtnTop.addEventListener("click", restart);

  // Keyboard: Enter / Space on welcome starts
  document.addEventListener("keydown", (e) => {
    if (welcomeScreen.classList.contains("is-active")) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        start();
      }
    }
  });
})();

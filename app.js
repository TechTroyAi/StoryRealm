/**
 * StoryRealm - app logic
 * ----------------------
 * Renders the story library, plays a selected branching story, tracks
 * inventory for gated choices, and saves/resumes progress in localStorage.
 *
 * No network calls, no API keys, no third-party runtime dependencies.
 */

(function () {
  "use strict";

  const STORIES = window.STORIES || [];
  const STORY_BY_ID = window.STORY_BY_ID || {};

  const SAVE_PREFIX = "storyrealm:save:";
  const SAVE_VERSION = 1;

  // ---------- DOM ----------
  const libraryScreen = document.getElementById("library");
  const gameScreen = document.getElementById("game");
  const storyGrid = document.getElementById("storyGrid");
  const sceneEl = document.getElementById("scene");
  const gameBrand = document.getElementById("gameBrand");
  const libraryBtn = document.getElementById("libraryBtn");
  const restartBtnTop = document.getElementById("restartBtnTop");
  const progressFill = document.getElementById("progressFill");
  const saveToast = document.getElementById("saveToast");

  // ---------- State ----------
  const state = {
    story: null,
    currentId: null,
    visited: 0,
    inventory: new Set(),
    history: [],
  };

  let toastTimer = null;

  /* ======================================================================
     Storage - defensive so the app still works with storage disabled
     ====================================================================== */

  function storageAvailable() {
    try {
      const k = "storyrealm:test";
      window.localStorage.setItem(k, "1");
      window.localStorage.removeItem(k);
      return true;
    } catch (err) {
      return false;
    }
  }

  const HAS_STORAGE = storageAvailable();

  function saveKey(storyId) {
    return SAVE_PREFIX + storyId;
  }

  function readSave(storyId) {
    if (!HAS_STORAGE) return null;
    try {
      const raw = window.localStorage.getItem(saveKey(storyId));
      if (!raw) return null;
      const data = JSON.parse(raw);
      if (!data || data.version !== SAVE_VERSION) return null;

      const story = STORY_BY_ID[storyId];
      // Drop saves that point at scenes which no longer exist.
      if (!story || !story.nodes[data.currentId]) return null;

      return data;
    } catch (err) {
      return null;
    }
  }

  function writeSave() {
    if (!HAS_STORAGE || !state.story) return;
    try {
      const node = state.story.nodes[state.currentId];
      const data = {
        version: SAVE_VERSION,
        storyId: state.story.id,
        currentId: state.currentId,
        visited: state.visited,
        inventory: Array.from(state.inventory),
        history: state.history.slice(-100),
        sceneTitle: node ? node.title : "",
        finished: Boolean(node && node.ending),
        updatedAt: Date.now(),
      };
      window.localStorage.setItem(saveKey(state.story.id), JSON.stringify(data));
    } catch (err) {
      /* Quota or privacy mode - progress just will not persist. */
    }
  }

  function clearSave(storyId) {
    if (!HAS_STORAGE) return;
    try {
      window.localStorage.removeItem(saveKey(storyId));
    } catch (err) {
      /* no-op */
    }
  }

  /* ======================================================================
     Library
     ====================================================================== */

  function renderLibrary() {
    storyGrid.innerHTML = STORIES.map(function (story) {
      const save = readSave(story.id);
      const total = Object.keys(story.nodes).length;

      let statusHTML = "";
      if (save && save.finished) {
        statusHTML =
          '<p class="card__status card__status--done">Finished - ' +
          escapeHTML(save.sceneTitle) +
          "</p>";
      } else if (save) {
        statusHTML =
          '<p class="card__status">In progress - ' +
          escapeHTML(save.sceneTitle) +
          " &middot; " +
          save.visited +
          " of " +
          total +
          " scenes</p>";
      }

      const primaryLabel = save
        ? save.finished
          ? "Play again"
          : "Resume"
        : "Begin";

      const secondaryHTML = save
        ? '<button class="btn btn--ghost btn--sm" data-action="restart" data-story="' +
          escapeAttr(story.id) +
          '">Start over</button>'
        : "";

      return (
        '<li class="card" style="--card-accent: ' +
        escapeAttr(story.accent) +
        '">' +
        '<div class="card__cover">' +
        '<img src="' +
        escapeAttr(story.cover) +
        '" alt="Cover art for ' +
        escapeAttr(story.title) +
        '" loading="lazy" width="800" height="1200" />' +
        (save && !save.finished ? '<span class="card__badge">Saved</span>' : "") +
        "</div>" +
        '<div class="card__body">' +
        '<h2 class="card__title">' +
        escapeHTML(story.title) +
        "</h2>" +
        '<p class="card__tagline">' +
        escapeHTML(story.tagline) +
        "</p>" +
        '<p class="card__blurb">' +
        escapeHTML(story.blurb) +
        "</p>" +
        '<ul class="card__tags" role="list">' +
        story.tags
          .map(function (t) {
            return "<li>" + escapeHTML(t) + "</li>";
          })
          .join("") +
        "</ul>" +
        statusHTML +
        '<div class="card__actions">' +
        '<button class="btn btn--primary btn--sm" data-action="play" data-story="' +
        escapeAttr(story.id) +
        '">' +
        primaryLabel +
        "</button>" +
        secondaryHTML +
        "</div>" +
        "</div>" +
        "</li>"
      );
    }).join("");

    storyGrid.querySelectorAll("button[data-story]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const id = btn.getAttribute("data-story");
        const action = btn.getAttribute("data-action");
        if (action === "restart") {
          clearSave(id);
          startStory(id, { fresh: true });
        } else {
          startStory(id, { fresh: false });
        }
      });
    });
  }

  /* ======================================================================
     Screens
     ====================================================================== */

  function showScreen(name) {
    libraryScreen.classList.toggle("is-active", name === "library");
    gameScreen.classList.toggle("is-active", name === "game");
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  function goLibrary() {
    if (state.story) writeSave();
    state.story = null;
    document.documentElement.style.removeProperty("--accent");
    renderLibrary();
    showScreen("library");
  }

  /* ======================================================================
     Play
     ====================================================================== */

  function startStory(storyId, opts) {
    const story = STORY_BY_ID[storyId];
    if (!story) return;

    state.story = story;
    document.documentElement.style.setProperty("--accent", story.accent);
    gameBrand.textContent = story.title;

    const save = opts && opts.fresh ? null : readSave(storyId);

    if (save && !save.finished) {
      state.currentId = save.currentId;
      state.visited = save.visited || 0;
      state.inventory = new Set(save.inventory || []);
      state.history = save.history || [];
      showScreen("game");
      renderScene(state.currentId, { resumed: true, countVisit: false });
      return;
    }

    state.currentId = story.start;
    state.visited = 0;
    state.inventory = new Set();
    state.history = [];
    clearSave(storyId);
    showScreen("game");
    renderScene(story.start, { countVisit: true });
  }

  function renderScene(id, opts) {
    const options = opts || {};
    const story = state.story;
    const node = story && story.nodes[id];

    if (!node) {
      renderError("Scene not found: " + id);
      return;
    }

    state.currentId = id;
    if (options.countVisit !== false) {
      state.visited += 1;
      if (state.history[state.history.length - 1] !== id) state.history.push(id);
    }

    const isEnding = Boolean(node.ending);
    const totalNodes = Object.keys(story.nodes).length;

    const bodyHTML = node.paragraphs
      .map(function (p) {
        return "<p>" + inlineFormat(p) + "</p>";
      })
      .join("");

    let choicesHTML = "";
    if (node.choices && node.choices.length) {
      const visible = node.choices.filter(function (c) {
        return !c.requires || state.inventory.has(c.requires);
      });
      choicesHTML =
        '<ul class="scene__choices" role="list">' +
        visible
          .map(function (c, i) {
            return (
              "<li>" +
              '<button class="choice" data-next="' +
              escapeAttr(c.next) +
              '" data-item="' +
              escapeAttr(c.item || "") +
              '">' +
              '<span class="choice__marker">' +
              (i + 1) +
              "</span>" +
              '<span class="choice__text">' +
              escapeHTML(c.text) +
              "</span>" +
              "</button>" +
              "</li>"
            );
          })
          .join("") +
        "</ul>";
    }

    let endingHTML = "";
    if (isEnding) {
      endingHTML =
        '<div class="ending__actions">' +
        '<button id="replayBtn" class="btn btn--primary">Play again</button>' +
        '<button id="libraryBtnEnd" class="btn btn--ghost">Back to library</button>' +
        "</div>";
    }

    const kicker = isEnding
      ? '<p class="scene__kicker">' + escapeHTML(node.ending.label) + "</p>"
      : '<p class="scene__kicker">Chapter ' +
        escapeHTML(node.chapter || "One") +
        "</p>";

    const resumedHTML = options.resumed
      ? '<p class="scene__resumed">Resumed where you left off</p>'
      : "";

    const inventoryHTML = state.inventory.size
      ? '<p class="scene__inventory">Carrying: ' +
        Array.from(state.inventory)
          .map(function (i) {
            return "<span>" + escapeHTML(itemLabel(i)) + "</span>";
          })
          .join(" ") +
        "</p>"
      : "";

    sceneEl.className = "scene" + (isEnding ? " scene--ending" : "");
    sceneEl.innerHTML =
      resumedHTML +
      kicker +
      '<h2 class="scene__title">' +
      escapeHTML(node.title) +
      "</h2>" +
      '<div class="scene__body">' +
      bodyHTML +
      "</div>" +
      inventoryHTML +
      choicesHTML +
      endingHTML +
      '<p class="scene__progress">Scenes visited: ' +
      state.visited +
      " &middot; " +
      escapeHTML(story.title) +
      "</p>";

    const pct = Math.min(100, Math.round((state.visited / totalNodes) * 100));
    progressFill.style.width = (isEnding ? 100 : pct) + "%";

    sceneEl.querySelectorAll(".choice").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const next = btn.getAttribute("data-next");
        const item = btn.getAttribute("data-item");
        if (item) state.inventory.add(item);
        renderScene(next, { countVisit: true });
      });
    });

    const replayBtn = document.getElementById("replayBtn");
    if (replayBtn) {
      replayBtn.addEventListener("click", function () {
        startStory(story.id, { fresh: true });
      });
      replayBtn.focus({ preventScroll: true });
    }

    const libEnd = document.getElementById("libraryBtnEnd");
    if (libEnd) libEnd.addEventListener("click", goLibrary);

    writeSave();
    if (!options.resumed && !isEnding && state.visited > 1) flashSaved();
  }

  function renderError(msg) {
    sceneEl.className = "scene";
    sceneEl.innerHTML =
      '<p class="scene__kicker">Error</p>' +
      '<h2 class="scene__title">Something went wrong</h2>' +
      '<div class="scene__body"><p>' +
      escapeHTML(msg) +
      "</p></div>" +
      '<div class="ending__actions">' +
      '<button id="libraryBtnEnd" class="btn btn--primary">Back to library</button>' +
      "</div>";
    document.getElementById("libraryBtnEnd").addEventListener("click", goLibrary);
  }

  function flashSaved() {
    if (!HAS_STORAGE) return;
    saveToast.textContent = "Progress saved";
    saveToast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      saveToast.classList.remove("is-visible");
    }, 1600);
  }

  /* ======================================================================
     Helpers
     ====================================================================== */

  const ITEM_LABELS = {
    ember: "Mora's ember",
    shard: "Lantern shard",
    asin: "Salt and ginger",
    kwintas: "String of green beads",
    galang: "Given respect",
  };

  function itemLabel(id) {
    return ITEM_LABELS[id] || id;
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

  /**
   * Escape first, then allow a tiny, fixed set of inline markers.
   * Because escaping happens before this, story text can never inject HTML.
   */
  function inlineFormat(str) {
    return escapeHTML(str)
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/\*([^*]+)\*/g, "<em>$1</em>");
  }

  /* ======================================================================
     Events
     ====================================================================== */

  libraryBtn.addEventListener("click", goLibrary);

  restartBtnTop.addEventListener("click", function () {
    if (state.story) startStory(state.story.id, { fresh: true });
  });

  // Number keys pick a choice; Escape returns to the library.
  document.addEventListener("keydown", function (e) {
    if (!gameScreen.classList.contains("is-active")) return;

    if (e.key === "Escape") {
      goLibrary();
      return;
    }

    const n = parseInt(e.key, 10);
    if (!isNaN(n) && n >= 1 && n <= 9) {
      const buttons = sceneEl.querySelectorAll(".choice");
      if (buttons[n - 1]) {
        e.preventDefault();
        buttons[n - 1].click();
      }
    }
  });

  // Save on the way out, so a mid-scene close still keeps your place.
  window.addEventListener("beforeunload", function () {
    if (state.story) writeSave();
  });

  // ---------- Boot ----------
  renderLibrary();
  showScreen("library");
})();

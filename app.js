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
  const SRAUDIO = window.SRAudio || null;

  const SAVE_PREFIX = "storyrealm:save:";
  const SAVE_VERSION = 1;
  const ENDINGS_KEY = "storyrealm:endings:v1";

  /**
   * Tone badges, ordered by emotional weight. The order of this array is the
   * order entries are grouped in the journal.
   */
  const TONES = [
    { id: "hopeful", label: "Hopeful" },
    { id: "triumphant", label: "Triumphant" },
    { id: "bittersweet", label: "Bittersweet" },
    { id: "mysterious", label: "Mysterious" },
    { id: "sorrowful", label: "Tragic" },
    { id: "tragic", label: "Tragic" },
    { id: "bleak", label: "Bleak" },
    { id: "fail", label: "FAIL" },
  ];

  const TONE_BY_ID = TONES.reduce(function (m, t) {
    m[t.id] = t;
    return m;
  }, {});

  function toneOrder(id) {
    const i = TONES.findIndex(function (t) {
      return t.id === id;
    });
    return i === -1 ? TONES.length : i;
  }

  function toneLabel(id) {
    return TONE_BY_ID[id] ? TONE_BY_ID[id].label : id;
  }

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
  const unlockToast = document.getElementById("unlockToast");
  const trophyBtn = document.getElementById("trophyBtn");
  const trophyDot = document.getElementById("trophyDot");
  const journalEl = document.getElementById("journal");
  const journalBody = document.getElementById("journalBody");
  const journalClose = document.getElementById("journalClose");
  const audioBtn = document.getElementById("audioBtn");
  const audioBtnLib = document.getElementById("audioBtnLib");
  const soundToast = document.getElementById("soundToast");
  const sagaBtn = document.getElementById("sagaBtn");
  const sagaDrawer = document.getElementById("sagaDrawer");
  const sagaBackdrop = document.getElementById("sagaBackdrop");
  const sagaPanel = sagaDrawer ? sagaDrawer.querySelector(".sagadrawer__panel") : null;
  const sagaDrawerTitle = document.getElementById("sagaDrawerTitle");
  const sagaList = document.getElementById("sagaList");
  const sagaClose = document.getElementById("sagaClose");
  const sagaLocked = document.getElementById("sagaLocked");
  const SAGA_HINT_KEY = "storyrealm:saga-hint:v1";

  let journalStory = null;
  let unlockTimer = null;
  let soundToastTimer = null;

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
     Endings journal
     Shape: { version: 1, entries: { "<storyId>:<nodeId>": { at, seen } } }
     ====================================================================== */

  function readEndings() {
    const empty = { version: 1, entries: {} };
    if (!HAS_STORAGE) return empty;
    try {
      const raw = window.localStorage.getItem(ENDINGS_KEY);
      if (!raw) return empty;
      const data = JSON.parse(raw);
      if (!data || data.version !== 1 || typeof data.entries !== "object") {
        return empty;
      }
      return { version: 1, entries: data.entries || {} };
    } catch (err) {
      return empty;
    }
  }

  function writeEndings(data) {
    if (!HAS_STORAGE) return;
    try {
      window.localStorage.setItem(ENDINGS_KEY, JSON.stringify(data));
    } catch (err) {
      /* no-op */
    }
  }

  /**
   * True if the player has unlocked at least one ending in each of the three
   * Mactan saga POVs before Pigafetta (datu, babaylan, humabon). Used to grant
   * the saga_complete flag that unlocks the E7 saga-finale ending.
   */
  function mactanSagaComplete() {
    const data = readEndings();
    const sagaIds = ["datu", "babaylan", "humabon"];
    return sagaIds.every(function (id) {
      return Object.keys(data.entries).some(function (key) {
        return key.indexOf(id + ":") === 0;
      });
    });
  }

  function endingKey(storyId, nodeId) {
    return storyId + ":" + nodeId;
  }

  /** Returns true if this ending was newly unlocked (not already recorded). */
  function unlockEnding(storyId, nodeId) {
    const data = readEndings();
    const key = endingKey(storyId, nodeId);
    if (data.entries[key]) return false;
    data.entries[key] = { at: Date.now(), seen: false };
    writeEndings(data);
    return true;
  }

  function isUnlocked(storyId, nodeId) {
    return Boolean(readEndings().entries[endingKey(storyId, nodeId)]);
  }

  /** All ending node ids for a story, in authored order. */
  function endingIdsFor(story) {
    return Object.keys(story.nodes).filter(function (id) {
      return Boolean(story.nodes[id].ending);
    });
  }

  function endingCounts(story) {
    const data = readEndings();
    const ids = endingIdsFor(story);
    const found = ids.filter(function (id) {
      return Boolean(data.entries[endingKey(story.id, id)]);
    }).length;
    return { found: found, total: ids.length };
  }

  /** Unlocked but not yet opened in the journal - drives the trophy dot. */
  function unreadCount(story) {
    const data = readEndings();
    return endingIdsFor(story).filter(function (id) {
      const e = data.entries[endingKey(story.id, id)];
      return e && !e.seen;
    }).length;
  }

  function markStorySeen(story) {
    const data = readEndings();
    let touched = false;
    endingIdsFor(story).forEach(function (id) {
      const e = data.entries[endingKey(story.id, id)];
      if (e && !e.seen) {
        e.seen = true;
        touched = true;
      }
    });
    if (touched) writeEndings(data);
  }

  function formatDate(ts) {
    try {
      return new Date(ts).toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    } catch (err) {
      return "";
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

      // Endings counter + journal link, always shown.
      const counts = endingCounts(story);
      const unread = unreadCount(story);
      const endingsHTML =
        '<div class="card__endings">' +
        '<button class="card__journal" data-action="journal" data-story="' +
        escapeAttr(story.id) +
        '">' +
        '<span class="card__trophy" aria-hidden="true">&#127942;</span>' +
        "Endings: " +
        counts.found +
        " / " +
        counts.total +
        (unread ? '<span class="card__newdot" aria-hidden="true"></span>' : "") +
        "</button>" +
        "</div>";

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
        endingsHTML +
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

    wireArtFallbacks(storyGrid);

    storyGrid.querySelectorAll("button[data-story]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const id = btn.getAttribute("data-story");
        const action = btn.getAttribute("data-action");
        if (action === "restart") {
          clearSave(id);
          startStory(id, { fresh: true });
        } else if (action === "journal") {
          openJournal(STORY_BY_ID[id]);
        } else {
          startStory(id, { fresh: false });
        }
      });
    });
  }

  /* ======================================================================
     Journal rendering
     ====================================================================== */

  /**
   * Build an art element, or a CSS gradient placeholder when the image is
   * absent or fails to load. Art must never block the page.
   */
  function placeholderHTML(title) {
    return (
      '<div class="art-placeholder"><span>' +
      escapeHTML(title || "") +
      "</span></div>"
    );
  }

  function artHTML(src, alt, cls, titleForPlaceholder) {
    if (!src) return placeholderHTML(titleForPlaceholder);
    return (
      '<img class="' +
      cls +
      '" src="' +
      escapeAttr(src) +
      '" alt="' +
      escapeAttr(alt || "") +
      '" loading="lazy" decoding="async" data-fallback="' +
      escapeAttr(titleForPlaceholder || "") +
      '" />'
    );
  }

  /**
   * Swap any art image that fails to load for a CSS gradient placeholder.
   * Wired programmatically rather than with an inline onerror attribute, so
   * it survives a strict Content-Security-Policy.
   */
  function wireArtFallbacks(root) {
    if (!root) return;
    root.querySelectorAll("img[data-fallback]").forEach(function (img) {
      function swap() {
        if (!img.parentNode) return;
        const div = document.createElement("div");
        div.innerHTML = placeholderHTML(img.getAttribute("data-fallback"));
        img.parentNode.replaceChild(div.firstChild, img);
      }
      img.addEventListener("error", swap);
      // Catch images that already failed before this listener attached.
      if (img.complete && img.naturalWidth === 0) swap();
    });
  }

  function openJournal(story) {
    journalStory = story;
    const data = readEndings();
    const ids = endingIdsFor(story).sort(function (a, b) {
      return (
        toneOrder(story.nodes[a].ending.tone) -
        toneOrder(story.nodes[b].ending.tone)
      );
    });
    const counts = endingCounts(story);
    const pct = counts.total
      ? Math.round((counts.found / counts.total) * 100)
      : 0;

    const listHTML = ids
      .map(function (id) {
        const node = story.nodes[id];
        const ending = node.ending;
        const rec = data.entries[endingKey(story.id, id)];
        const tone = ending.tone;

        if (!rec) {
          // Locked: silhouette, no title, no art, hint only.
          return (
            '<li class="entry entry--locked" data-node="' +
            escapeAttr(id) +
            '" tabindex="0" role="button" aria-label="Undiscovered ending">' +
            '<div class="entry__seal">?</div>' +
            '<div class="entry__main">' +
            '<p class="entry__title entry__title--locked">???</p>' +
            '<p class="entry__hint">' +
            escapeHTML(ending.hint || "Keep playing to discover this ending.") +
            "</p>" +
            "</div>" +
            "</li>"
          );
        }

        return (
          '<li class="entry entry--found tone-' +
          escapeAttr(tone) +
          '" data-node="' +
          escapeAttr(id) +
          '" tabindex="0" role="button">' +
          '<div class="entry__thumb">' +
          artHTML(ending.art, ending.label, "entry__img", ending.label) +
          "</div>" +
          '<div class="entry__main">' +
          '<span class="badge badge--' +
          escapeAttr(tone) +
          '">' +
          escapeHTML(toneLabel(tone)) +
          "</span>" +
          '<p class="entry__title">' +
          escapeHTML(ending.label) +
          "</p>" +
          '<p class="entry__recap">' +
          escapeHTML(ending.recap || "") +
          "</p>" +
          '<p class="entry__date">Found ' +
          escapeHTML(formatDate(rec.at)) +
          "</p>" +
          "</div>" +
          "</li>"
        );
      })
      .join("");

    journalBody.innerHTML =
      '<header class="journal__head">' +
      '<h2 class="journal__title">Endings Journal</h2>' +
      '<p class="journal__story">' +
      escapeHTML(story.title) +
      "</p>" +
      '<p class="journal__count">' +
      counts.found +
      " of " +
      counts.total +
      " endings discovered</p>" +
      '<div class="journal__bar"><div class="journal__fill" style="width:' +
      pct +
      '%"></div></div>' +
      "</header>" +
      '<ul class="journal__list" role="list">' +
      listHTML +
      "</ul>";

    wireArtFallbacks(journalBody);

    // Detail view on tap: art + recap only for found, hint only for locked.
    journalBody.querySelectorAll(".entry").forEach(function (el) {
      function open() {
        const id = el.getAttribute("data-node");
        showEntryDetail(story, id);
      }
      el.addEventListener("click", open);
      el.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          open();
        }
      });
    });

    markStorySeen(story);
    updateTrophy();

    journalEl.classList.add("is-open");
    journalEl.setAttribute("aria-hidden", "false");
    journalClose.focus({ preventScroll: true });
  }

  function showEntryDetail(story, id) {
    const ending = story.nodes[id].ending;
    const unlocked = isUnlocked(story.id, id);

    if (!unlocked) {
      journalBody.innerHTML =
        '<div class="detail detail--locked">' +
        '<div class="entry__seal detail__seal">?</div>' +
        '<h2 class="detail__title">Undiscovered</h2>' +
        '<p class="detail__hint">' +
        escapeHTML(ending.hint || "") +
        "</p>" +
        '<button class="btn btn--ghost" data-back="1">Back to journal</button>' +
        "</div>";
    } else {
      const rec = readEndings().entries[endingKey(story.id, id)];
      journalBody.innerHTML =
        '<div class="detail tone-' +
        escapeAttr(ending.tone) +
        '">' +
        '<div class="detail__art">' +
        artHTML(ending.art, ending.label, "detail__img", ending.label) +
        "</div>" +
        '<span class="badge badge--' +
        escapeAttr(ending.tone) +
        '">' +
        escapeHTML(toneLabel(ending.tone)) +
        "</span>" +
        '<h2 class="detail__title">' +
        escapeHTML(ending.label) +
        "</h2>" +
        '<p class="detail__recap">' +
        escapeHTML(ending.recap || "") +
        "</p>" +
        '<p class="detail__date">First found ' +
        escapeHTML(formatDate(rec ? rec.at : Date.now())) +
        "</p>" +
        '<p class="detail__note">Replay the story to read this ending in full.</p>' +
        '<button class="btn btn--ghost" data-back="1">Back to journal</button>' +
        "</div>";
    }

    wireArtFallbacks(journalBody);

    const back = journalBody.querySelector("[data-back]");
    if (back) {
      back.addEventListener("click", function () {
        openJournal(story);
      });
      back.focus({ preventScroll: true });
    }
  }

  function closeJournal() {
    journalEl.classList.remove("is-open");
    journalEl.setAttribute("aria-hidden", "true");
    journalStory = null;
    renderLibrary();
    updateTrophy();
  }

  function updateTrophy() {
    if (!state.story) return;
    const n = unreadCount(state.story);
    trophyDot.classList.toggle("is-visible", n > 0);
    trophyBtn.setAttribute(
      "aria-label",
      n > 0 ? "Endings journal, " + n + " new" : "Endings journal"
    );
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
    if (journalEl.classList.contains("is-open")) {
      journalEl.classList.remove("is-open");
      journalEl.setAttribute("aria-hidden", "true");
      journalStory = null;
    }
    state.story = null;
    if (SRAUDIO) SRAUDIO.stopAmbient();
    closeSagaDrawer();
    if (sagaBtn) sagaBtn.classList.remove("is-visible");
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
    updateTrophy();
    updateSagaButton();

    const save = opts && opts.fresh ? null : readSave(storyId);

    if (save && !save.finished) {
      state.currentId = save.currentId;
      state.visited = save.visited || 0;
      state.inventory = new Set(save.inventory || []);
      state.history = save.history || [];
      grantSagaFlag(story, state.inventory);
      showScreen("game");
      renderScene(state.currentId, { resumed: true, countVisit: false });
      if (SRAUDIO && !SRAUDIO.isMuted()) SRAUDIO.playAmbient(story.id);
      return;
    }

    state.currentId = story.start;
    state.visited = 0;
    state.inventory = new Set();
    state.history = [];
    grantSagaFlag(story, state.inventory);
    clearSave(storyId);
    showScreen("game");
    renderScene(story.start, { countVisit: true });
    if (SRAUDIO && !SRAUDIO.isMuted()) SRAUDIO.playAmbient(story.id);
  }

  /**
   * For the Pigafetta saga finale, grant the saga_complete flag at start if the
   * player has already finished the three earlier Mactan POVs. The E7 choice on
   * the_battle requires this flag. No-op for every other story.
   */
  function grantSagaFlag(story, inventory) {
    if (!story || story.id !== "pigafetta") return;
    if (mactanSagaComplete()) inventory.add("saga_complete");
  }

  /* ======================================================================
     Saga sidebar - multi-POV navigation drawer
     ====================================================================== */

  const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"];

  /** Stories that share the same `series` string, ordered by `seriesOrder`. */
  function seriesStories(series) {
    return STORIES.filter(function (s) {
      return s.series && s.series === series;
    }).sort(function (a, b) {
      return (a.seriesOrder || 0) - (b.seriesOrder || 0);
    });
  }

  function sagaPortraitFallback(story) {
    const initials = (story.sagaInitials || story.title)
      .split(/\s+/)
      .map(function (w) { return w.charAt(0); })
      .slice(0, 2)
      .join("");
    return initials.toUpperCase();
  }

  function hasSagaHint() {
    try {
      return window.localStorage.getItem(SAGA_HINT_KEY) === "true";
    } catch (err) {
      return true;
    }
  }

  function markSagaHint() {
    try {
      window.localStorage.setItem(SAGA_HINT_KEY, "true");
    } catch (err) {
      /* no-op */
    }
  }

  /** Show the hamburger only for series stories; pulse it on first visit. */
  function updateSagaButton() {
    if (!sagaBtn || !state.story) return;
    const inSeries = Boolean(state.story.series);
    sagaBtn.classList.toggle("is-visible", inSeries);
    sagaBtn.setAttribute("aria-hidden", inSeries ? "false" : "true");
    sagaBtn.setAttribute("tabindex", inSeries ? "0" : "-1");
    if (inSeries && !hasSagaHint() && !state._sagaHinted) {
      sagaBtn.classList.add("is-pulsing");
      window.setTimeout(function () {
        sagaBtn.classList.remove("is-pulsing");
      }, 2000);
      state._sagaHinted = true;
      markSagaHint();
    }
  }

  /**
   * Keep the hamburger's accessible name in sync with the drawer state:
   * "Open story menu" when closed, "Close story menu" when open.
   */
  function reflectSagaAria() {
    if (!sagaBtn) return;
    const open = Boolean(sagaDrawer && sagaDrawer.classList.contains("is-open"));
    sagaBtn.setAttribute("aria-label", open ? "Close story menu" : "Open story menu");
    sagaBtn.setAttribute("title", open ? "Close story menu" : "Open story menu");
    sagaBtn.setAttribute("aria-expanded", open ? "true" : "false");
  }

  function openSagaDrawer() {
    if (!sagaDrawer || !state.story || !state.story.series) return;
    const series = state.story.series;
    const stories = seriesStories(series);

    sagaDrawerTitle.textContent = series;
    sagaList.innerHTML = stories
      .map(function (s, i) {
        const counts = endingCounts(s);
        const active = state.story && state.story.id === s.id;
        const portraitSrc = s.portrait ? "covers/portraits/" + s.portrait + ".jpg" : "";
        let portraitHTML;
        if (portraitSrc) {
          portraitHTML = '<div class="sagaentry__portrait"><img src="' +
            escapeAttr(portraitSrc) + '" alt="Portrait of ' + escapeAttr(s.sagaName || s.title) +
            '" loading="lazy" decoding="async" onerror="this.style.display=\'none\';this.parentNode.classList.add(\'sagaentry__portrait--initials\');this.parentNode.textContent=\'' +
            escapeAttr(sagaPortraitFallback(s)) + '\';" /></div>';
        } else {
          portraitHTML = '<div class="sagaentry__portrait sagaentry__portrait--initials">' +
            escapeAttr(sagaPortraitFallback(s)) + "</div>";
        }
        return (
          '<li>' +
          '<button class="sagaentry' + (active ? " is-active" : "") + '" data-sagastory="' +
          escapeAttr(s.id) + '">' +
          '<span class="sagaentry__num" aria-hidden="true">' + (ROMAN[i] || (i + 1)) + "</span>" +
          portraitHTML +
          '<span class="sagaentry__meta">' +
          '<span class="sagaentry__name">' + escapeAttr(s.sagaName || s.title) + "</span>" +
          '<span class="sagaentry__title">' + escapeAttr(s.title) + "</span>" +
          '<span class="sagaentry__count">' + counts.found + " / " + counts.total + " found</span>" +
          "</span>" +
          "</button>" +
          "</li>"
        );
      })
      .join("");

    // Fifth locked frame: navigates to the saga finale (E7) when complete.
    const complete = mactanSagaComplete();
    sagaLocked.classList.toggle("is-unlocked", complete);
    sagaLocked.setAttribute("aria-disabled", complete ? "false" : "true");

    sagaDrawer.classList.add("is-open");
    sagaDrawer.setAttribute("aria-hidden", "false");
    reflectSagaAria();
    if (sagaPanel) sagaPanel.focus({ preventScroll: true });

    // Wire entry clicks.
    sagaList.querySelectorAll("[data-sagastory]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const id = btn.getAttribute("data-sagastory");
        closeSagaDrawer();
        startStory(id, { fresh: false });
      });
    });
  }

  function closeSagaDrawer() {
    if (!sagaDrawer) return;
    sagaDrawer.classList.remove("is-open");
    sagaDrawer.setAttribute("aria-hidden", "true");
    reflectSagaAria();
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

    // Tell the ambient bed which scene mood is active (optional node field).
    // Beds that do not care about moods simply ignore it.
    if (SRAUDIO) SRAUDIO.setMood(node.mood || "");

    const isEnding = Boolean(node.ending);
    const isFail = isEnding && node.ending.tone === "fail";
    const totalNodes = Object.keys(story.nodes).length;

    // Record the choice that led here, so a FAIL can bounce back to it.
    if (isEnding) {
      const fresh = unlockEnding(story.id, id);
      if (fresh) flashUnlock(node.ending.label);
      // Ambient SFX per ending type. One subtle sound, never spammy.
      // A node-level `sfx` cue overrides the default (e.g. the ghost SFX).
      if (SRAUDIO) {
        if (node.sfx) {
          SRAUDIO.playSfx(node.sfx);
        } else if (isFail) {
          SRAUDIO.playSfx("fail");
        } else if (node.ending.tone === "mysterious") {
          SRAUDIO.playSfx("secret");
        } else if (fresh) {
          SRAUDIO.playSfx("unlock");
        }
      }
      updateTrophy();
    } else if (SRAUDIO && node.sfx) {
      // A scene-level cue on a non-ending node (e.g. the ghost appears).
      SRAUDIO.playSfx(node.sfx);
    }

    const bodyHTML = node.paragraphs
      .map(function (p) {
        return "<p>" + inlineFormat(p) + "</p>";
      })
      .join("");

    let choicesHTML = "";
    const visibleChoices = node.choices
      ? node.choices.filter(function (c) {
          return gateMatches(c.requires);
        })
      : [];

    /*
     * Loop safety net: if this is a non-ending scene and EVERY available
     * choice (after requires-filtering) would send the player back to a
     * scene already on their current path, the graph data has trapped them
     * in a cycle. Do not render the trap; offer a way out instead. The
     * shipped graphs should never hit this (the validation harness checks
     * for cycles), so a warning here means new story data has regressed.
     */
    if (
      !isEnding &&
      visibleChoices.length &&
      visibleChoices.every(function (c) {
        return state.history.indexOf(c.next) !== -1;
      })
    ) {
      const loopNext = visibleChoices[0].next;
      const loopFrom = state.history.indexOf(loopNext);
      const cyclePath = state.history.slice(loopFrom).concat([loopNext]);
      console.warn(
        "[StoryRealm] scene loop trap at " +
          story.id +
          "/" +
          id +
          ": " +
          cyclePath.join(" -> ")
      );
      choicesHTML =
        '<p class="scene__loopnote" role="alert">' +
        "This path loops back - try a different direction." +
        "</p>" +
        '<div class="ending__actions">' +
        '<button id="loopRestartBtn" class="btn btn--primary">Restart story</button>' +
        '<button id="loopLibraryBtn" class="btn btn--ghost">Back to stories</button>' +
        "</div>";
    } else if (node.choices && node.choices.length) {
      choicesHTML =
        '<ul class="scene__choices" role="list">' +
        visibleChoices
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
    if (isFail) {
      // Hybrid retry: bounce straight back to the scene that offered the choice.
      endingHTML =
        '<div class="ending__actions">' +
        '<button id="retryBtn" class="btn btn--primary btn--retry">Retry</button>' +
        '<button id="libraryBtnEnd" class="btn btn--ghost">Back to Stories</button>' +
        "</div>";
    } else if (isEnding) {
      endingHTML =
        '<div class="ending__actions">' +
        '<button id="replayBtn" class="btn btn--primary">Play again</button>' +
        '<button id="journalBtnEnd" class="btn btn--ghost">Open journal</button>' +
        '<button id="libraryBtnEnd" class="btn btn--ghost">Back to library</button>' +
        "</div>";
    }

    // Key scene art sits above the title. Ending art doubles as key art.
    const artSrc = node.art || (isEnding ? node.ending.art : "");
    const artBlock = artSrc
      ? '<figure class="scene__art' +
        (isFail ? " scene__art--fail" : "") +
        '">' +
        artHTML(
          artSrc,
          node.artAlt || node.title,
          "scene__img",
          isEnding ? node.ending.label : node.title
        ) +
        "</figure>"
      : "";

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

    sceneEl.className =
      "scene" + (isEnding ? " scene--ending" : "") + (isFail ? " scene--fail" : "");
    sceneEl.innerHTML =
      resumedHTML +
      artBlock +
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

    wireArtFallbacks(sceneEl);

    sceneEl.querySelectorAll(".choice").forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (SRAUDIO) SRAUDIO.playSfx("choice");
        const next = btn.getAttribute("data-next");
        const item = btn.getAttribute("data-item");
        grantItems(item);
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

    // FAIL retry returns to the exact scene that offered the failing choice.
    const retryBtn = document.getElementById("retryBtn");
    if (retryBtn) {
      retryBtn.addEventListener("click", function () {
        const target = node.ending.retry || story.start;
        renderScene(target, { countVisit: false });
      });
      retryBtn.focus({ preventScroll: true });
    }

    // Loop safety net: the fallback buttons shown instead of a trapped
    // choice list (see the loop check above).
    const loopRestartBtn = document.getElementById("loopRestartBtn");
    if (loopRestartBtn) {
      loopRestartBtn.addEventListener("click", function () {
        startStory(story.id, { fresh: true });
      });
      loopRestartBtn.focus({ preventScroll: true });
    }
    const loopLibraryBtn = document.getElementById("loopLibraryBtn");
    if (loopLibraryBtn) loopLibraryBtn.addEventListener("click", goLibrary);

    const journalEnd = document.getElementById("journalBtnEnd");
    if (journalEnd) {
      journalEnd.addEventListener("click", function () {
        openJournal(story);
      });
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

  /** Non-blocking toast, roughly 3 seconds, for a newly unlocked ending. */
  function flashUnlock(label) {
    if (!unlockToast) return;
    unlockToast.innerHTML =
      '<span class="unlock__icon" aria-hidden="true">&#9733;</span>' +
      '<span class="unlock__text"><strong>New ending unlocked</strong>' +
      '<span class="unlock__label">' +
      escapeHTML(label) +
      "</span></span>";
    unlockToast.classList.add("is-visible");
    window.clearTimeout(unlockTimer);
    unlockTimer = window.setTimeout(function () {
      unlockToast.classList.remove("is-visible");
    }, 3000);
  }

  /* ======================================================================
     Audio UI: speaker buttons, mute toggle, tiny toast
     ====================================================================== */

  function reflectSoundButtons() {
    if (!SRAUDIO) return;
    const m = SRAUDIO.isMuted();
    const glyph = m ? "\uD83D\uDD07" : "\uD83D\uDD0A"; // muted / unmuted speaker
    [audioBtn, audioBtnLib].forEach(function (btn) {
      if (!btn) return;
      const el = btn.querySelector(".iconbtn__glyph");
      if (el) el.textContent = glyph;
      btn.setAttribute("aria-pressed", m ? "false" : "true");
      btn.setAttribute("title", m ? "Unmute sound" : "Mute sound");
      btn.setAttribute("aria-label", m ? "Unmute sound" : "Mute sound");
    });
  }

  function showSoundToast(msg) {
    if (!soundToast) return;
    soundToast.textContent = msg;
    soundToast.classList.add("is-visible");
    window.clearTimeout(soundToastTimer);
    soundToastTimer = window.setTimeout(function () {
      soundToast.classList.remove("is-visible");
    }, 1500);
  }

  function toggleSound() {
    if (!SRAUDIO) return;
    SRAUDIO.init();
    const nextMuted = !SRAUDIO.isMuted();
    SRAUDIO.setMuted(nextMuted);
    reflectSoundButtons();
    showSoundToast(nextMuted ? "Sound off" : "Sound on");
    if (nextMuted) {
      SRAUDIO.stopAmbient();
    } else if (state.story) {
      SRAUDIO.playAmbient(state.story.id);
    }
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
    diwata_bond: "The sea diwata's bond",
    anting_anting: "An anting-anting",
    has_salt: "Salt from the kitchen",
    sago_blessed: "Blessed sago",
    marta_tasted: "The knowledge of a hunger",
    marta_knows_liza_knows: "The truth between mother and daughter",
    clara_saw_liza: "Clara has seen you",
    clara_knows_albularyo: "Clara knows about the albularyo",
    kardo_pendant: "The bronze pendant",
    clara_doubt_seen: "A flicker of doubt",
    brass_key: "The brass lighthouse key",
    lighthouse_key: "The brass lighthouse key from the island",
    marco_alive: "Marco",
    ysay_alive: "Ysay",
    bok_alive: "Bok",
    lia_alive: "Lia",
    sinag_warning: "The babaylan's warning",
    cold_start: "A cold start",
    juana_believes: "Juana's true faith",
    purposely_convert: "A calculated conversion",
    warned_lapulapu: "Lapu-Lapu was warned",
    humabon_joins: "Humabon will join the fight",
    humabon_watches: "Humabon will watch",
    humabon_flees: "Humabon will flee",
    humabon_helps: "Humabon will send warriors",
    humabon_helped_landing: "Humabon sent warriors to the rescue",
    humabon_held: "Humabon held position",
    journal: "A leather journal",
    anito_charm: "A small carved anito",
    sinag_words: "The babaylan's untranslated words",
    cartographer_eye: "A cartographer's eye",
    warned_mactan: "Mactan was warned",
    chronicle_crown: "Faithful to the Crown",
    chronicle_truth: "Faithful to the truth",
    chronicle_people: "Faithful to the people",
    chronicle_god: "Faithful to God",
    saga_complete: "Every road walked",
  };

  function itemLabel(id) {
    return ITEM_LABELS[id] || id;
  }

  /**
   * Grant the item(s) carried by a choice. A choice may carry several items
   * separated by commas or spaces (e.g. "sago_blessed, marta_tasted").
   */
  function grantItems(raw) {
    if (!raw) return;
    String(raw)
      .split(/[\s,]+/)
      .forEach(function (id) {
        id = id.trim();
        if (id) state.inventory.add(id);
      });
  }

  /**
   * Decide whether a choice's `requires` gate currently passes.
   *   - whitespace-free single id            -> "has item"
   *   - leading "!"                          -> "does not have item"
   *   - comma separates AND groups
   *   - pipe separates OR alternatives within a group
   * Examples: "has_salt", "!marta_tasted", "sago_blessed, !marta_tasted",
   *           "clara_knows_albularyo | clara_saw_liza".
   */
  function gateMatches(requires) {
    if (!requires) return true;
    return String(requires)
      .split(",")
      .map(function (g) {
        return g.trim();
      })
      .filter(Boolean)
      .every(function (group) {
        return group
          .split("|")
          .map(function (t) {
            return t.trim();
          })
          .filter(Boolean)
          .some(function (term) {
            if (term.charAt(0) === "!") {
              return !state.inventory.has(term.slice(1));
            }
            return state.inventory.has(term);
          });
      });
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

  trophyBtn.addEventListener("click", function () {
    if (state.story) openJournal(state.story);
  });

  journalClose.addEventListener("click", closeJournal);

  if (audioBtn) audioBtn.addEventListener("click", toggleSound);
  if (audioBtnLib) audioBtnLib.addEventListener("click", toggleSound);

  // Saga sidebar.
  if (sagaBtn) {
    sagaBtn.addEventListener("click", function () {
      if (sagaDrawer && sagaDrawer.classList.contains("is-open")) {
        closeSagaDrawer();
      } else {
        openSagaDrawer();
      }
    });
  }
  if (sagaClose) sagaClose.addEventListener("click", closeSagaDrawer);
  if (sagaBackdrop) sagaBackdrop.addEventListener("click", closeSagaDrawer);

  /*
   * Saga sidebar - edge-swipe on touch devices (vanilla touch events).
   * Swiping RIGHT from the left ~30px of the screen opens the drawer;
   * swiping LEFT (or tapping the backdrop, handled above) closes it.
   * The gesture needs ~60px of horizontal travel and under ~40px of
   * vertical travel, so ordinary page scrolling never triggers it.
   * Listeners stay passive: the page must keep scrolling normally.
   */
  const SWIPE_EDGE_PX = 30;
  const SWIPE_MIN_DX = 60;
  const SWIPE_MAX_DY = 40;
  let sagaTouch = null;

  function sagaSwipeAvailable() {
    return Boolean(
      state.story &&
        state.story.series &&
        gameScreen.classList.contains("is-active") &&
        !journalEl.classList.contains("is-open")
    );
  }

  document.addEventListener(
    "touchstart",
    function (e) {
      sagaTouch = null;
      if (!sagaSwipeAvailable()) return;
      const t = e.changedTouches && e.changedTouches[0];
      if (!t) return;
      sagaTouch = {
        x: t.clientX,
        y: t.clientY,
        open: sagaDrawer.classList.contains("is-open"),
      };
    },
    { passive: true }
  );

  document.addEventListener(
    "touchmove",
    function (e) {
      if (!sagaTouch) return;
      const t = e.changedTouches && e.changedTouches[0];
      if (!t) return;
      const dx = t.clientX - sagaTouch.x;
      const dy = t.clientY - sagaTouch.y;
      // Vertical-first movement is a scroll attempt: give up on the gesture.
      if (Math.abs(dy) > SWIPE_MAX_DY && Math.abs(dx) < SWIPE_MIN_DX) {
        sagaTouch = null;
      }
    },
    { passive: true }
  );

  document.addEventListener(
    "touchend",
    function (e) {
      if (!sagaTouch) return;
      const start = sagaTouch;
      sagaTouch = null;
      const t = e.changedTouches && e.changedTouches[0];
      if (!t) return;
      const dx = t.clientX - start.x;
      const dy = t.clientY - start.y;
      if (Math.abs(dy) > SWIPE_MAX_DY) return; // this was a scroll
      if (!start.open) {
        // Open only from a swipe that began at the left screen edge.
        if (start.x <= SWIPE_EDGE_PX && dx >= SWIPE_MIN_DX) openSagaDrawer();
      } else if (dx <= -SWIPE_MIN_DX) {
        closeSagaDrawer();
      }
    },
    { passive: true }
  );

  document.addEventListener("touchcancel", function () {
    sagaTouch = null;
  }, { passive: true });
  if (sagaLocked) {
    sagaLocked.addEventListener("click", function () {
      if (!mactanSagaComplete()) {
        sagaLocked.classList.add("is-shaking");
        window.setTimeout(function () {
          sagaLocked.classList.remove("is-shaking");
        }, 450);
        return;
      }
      closeSagaDrawer();
      startStory("pigafetta", { fresh: false });
    });
  }

  // Click the backdrop to dismiss.
  journalEl.addEventListener("click", function (e) {
    if (e.target === journalEl) closeJournal();
  });

  // Number keys pick a choice; Escape returns to the library.
  document.addEventListener("keydown", function (e) {
    if (journalEl.classList.contains("is-open")) {
      if (e.key === "Escape") {
        e.preventDefault();
        closeJournal();
      }
      return;
    }

    if (sagaDrawer && sagaDrawer.classList.contains("is-open")) {
      if (e.key === "Escape") {
        e.preventDefault();
        closeSagaDrawer();
      }
      return;
    }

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
  reflectSoundButtons();
})();

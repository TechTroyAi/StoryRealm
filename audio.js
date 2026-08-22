/**
 * StoryRealm - audio system
 * -------------------------
 * A lightweight Web Audio API ambient + SFX synthesizer. It needs no audio
 * files and no external services; every sound is generated in the browser.
 *
 * The whole system is strictly optional and fails soft. If AudioContext is
 * unavailable (some private modes, old browsers) or throws for any reason,
 * the game keeps working silently. Nothing here can break the story.
 *
 * Exposes window.SRAudio:
 *   init()          - call on the first user gesture (mobile autoplay rule)
 *   setMuted(bool)  - mute/unmute, persisted to localStorage
 *   isMuted()       - current mute state
 *   playAmbient(id) - start/switch the looping bed for a story id
 *   stopAmbient()   - fade the bed out (e.g. returning to the picker)
 *   playSfx(name)   - a UI cue or an event one-shot (see the SFX map)
 *   setMood(mood)   - tell the running bed which scene mood is active
 *                     (e.g. "battle", "drive", "feast"). Beds that care
 *                     retune themselves; beds that do not ignore it.
 *   setTheme(name)  - alias for playAmbient, kept for the spec
 *
 * Volume buses: ambient bed ~0.2, event SFX ~0.15, UI cues ~0.1, all under
 * one mute master. Every one-shot uses a short attack/release envelope and
 * beds crossfade over about 1.4 seconds. prefers-reduced-motion skips the
 * pulsing drum/heartbeat trains entirely (a steady quiet drone is used
 * instead) and shallows the slow LFOs.
 *
 * Event SFX names (one per scene cue, wired from story.js via node.sfx):
 *   shared:  bell waves door rustle whisper splash drum gong sword arrow
 *            chant thunder wind wingbeat heartbeat creak tsinelas cannon
 *            quill page
 *   story-specific: rain-heavy jeepney churchbell (whitelady),
 *            outrigger jungle-night bone (isla), crowd (humabon),
 *            ship-creak ship-bell (pigafetta)
 *
 * No-emo-dash rule applies: comments use hyphens only.
 */

(function () {
  "use strict";

  var PREF_KEY = "storyrealm:audio:v1";
  var AC = window.AudioContext || window.webkitAudioContext;

  var MASTER_AMBIENT = 0.2; // ambient bed volume
  var MASTER_SFX = 0.15; // event one-shot volume
  var MASTER_UI = 0.1; // UI cue volume (choice clicks, unlocks)
  var FADE_TIME = 1.4; // seconds to fade between beds

  var REDUCED_MOTION =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var ctx = null;
  var masterGain = null;
  var ambientGain = null;
  var sfxGain = null;
  var uiGain = null;

  var muted = true; // default muted on first visit
  var currentBed = null; // active bed controller
  var currentBedId = null;
  var currentMood = ""; // scene mood of the node being shown

  var noiseCache = {};

  // Read the persisted preference (default: muted).
  function readPref() {
    try {
      var raw = window.localStorage.getItem(PREF_KEY);
      if (!raw) return { muted: true };
      var data = JSON.parse(raw);
      if (data && typeof data.muted === "boolean") return { muted: data.muted };
    } catch (err) {
      /* private mode or bad JSON - fall through */
    }
    return { muted: true };
  }

  function writePref() {
    try {
      window.localStorage.setItem(PREF_KEY, JSON.stringify({ muted: muted }));
    } catch (err) {
      /* no-op */
    }
  }

  /* ======================================================================
     Boot / context
     ====================================================================== */

  function init() {
    if (ctx || !AC) return;
    try {
      ctx = new AC();
      masterGain = ctx.createGain();
      masterGain.gain.value = muted ? 0 : 1;
      masterGain.connect(ctx.destination);

      ambientGain = ctx.createGain();
      ambientGain.gain.value = MASTER_AMBIENT;
      ambientGain.connect(masterGain);

      sfxGain = ctx.createGain();
      sfxGain.gain.value = MASTER_SFX;
      sfxGain.connect(masterGain);

      uiGain = ctx.createGain();
      uiGain.gain.value = MASTER_UI;
      uiGain.connect(masterGain);

      // Some browsers start suspended until a gesture produces audio.
      if (ctx.state === "suspended" && ctx.resume) {
        var p = ctx.resume();
        if (p && p.catch) p.catch(function () {});
      }
    } catch (err) {
      ctx = null; // pretend there is no audio at all
    }
  }

  // Auto-init on the very first user gesture anywhere in the app.
  function bootOnGesture() {
    function handler() {
      init();
      removeGesture();
    }
    function removeGesture() {
      ["pointerdown", "keydown", "touchstart"].forEach(function (ev) {
        document.removeEventListener(ev, handler, true);
      });
    }
    ["pointerdown", "keydown", "touchstart"].forEach(function (ev) {
      document.addEventListener(ev, handler, true);
    });
  }

  /* ======================================================================
     Mute
     ====================================================================== */

  function isMuted() {
    return muted;
  }

  function setMuted(b) {
    muted = Boolean(b);
    writePref();
    if (!ctx || !masterGain) return;
    var t = ctx.currentTime;
    try {
      masterGain.gain.cancelScheduledValues(t);
      // Quick but not instant, so it never clicks.
      masterGain.gain.setTargetAtTime(muted ? 0 : 1, t, 0.08);
    } catch (err) {
      /* no-op */
    }
  }

  /* ======================================================================
     Noise helpers (brown / pink / white)
     ====================================================================== */

  function noiseBuffer(type) {
    if (!ctx) return null;
    if (noiseCache[type]) return noiseCache[type];
    var len = Math.floor(ctx.sampleRate * 2);
    var buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    var data = buffer.getChannelData(0);

    if (type === "brown") {
      var last = 0;
      for (var i = 0; i < len; i++) {
        var w = Math.random() * 2 - 1;
        last = (last + 0.02 * w) / 1.02;
        data[i] = last * 3.5;
      }
    } else if (type === "pink") {
      var b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (var j = 0; j < len; j++) {
        var wh = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + wh * 0.0555179;
        b1 = 0.99332 * b1 + wh * 0.0750759;
        b2 = 0.969 * b2 + wh * 0.153852;
        b3 = 0.8665 * b3 + wh * 0.3104856;
        b4 = 0.55 * b4 + wh * 0.5329522;
        b5 = -0.7616 * b5 - wh * 0.016898;
        data[j] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + wh * 0.5362) * 0.11;
        b6 = wh * 0.115926;
      }
    } else {
      for (var k = 0; k < len; k++) data[k] = Math.random() * 2 - 1;
    }

    noiseCache[type] = buffer;
    return buffer;
  }

  // Looping noise source routed through a lowpass filter.
  function noiseLoop(type, freq, q) {
    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer(type);
    src.loop = true;
    var filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = freq;
    filter.Q.value = q || 0.7;
    src.connect(filter);
    return { src: src, filter: filter };
  }

  // A slow sine LFO that modulates a parameter for a "living" bed.
  function slowLFO(rate, depth, param) {
    var osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.value = rate;
    var g = ctx.createGain();
    g.gain.value = depth;
    osc.connect(g);
    g.connect(param);
    osc.start();
    return { osc: osc, gain: g };
  }

  /*
   * Recurring scheduler with a fresh random interval each tick, so bells
   * and gongs never settle into a mechanical grid. Returns a cancel
   * function; beds call it in stop().
   */
  function scheduleRandom(fn, minMs, maxMs) {
    var timer = null;
    var stopped = false;
    function next() {
      var lo = typeof minMs === "function" ? minMs() : minMs;
      var hi = typeof maxMs === "function" ? maxMs() : maxMs;
      return lo + Math.floor(Math.random() * Math.max(1, hi - lo));
    }
    function tick() {
      if (stopped) return;
      try {
        fn();
      } catch (err) {
        /* never let audio break the game */
      }
      timer = window.setTimeout(tick, next());
    }
    timer = window.setTimeout(tick, next());
    return function cancel() {
      stopped = true;
      window.clearTimeout(timer);
    };
  }

  /*
   * A scheduled "lub-dub" heartbeat for the beds that want a real pulse
   * instead of tremolo. setBpm() retunes the next beat; dispose() stops it.
   * Under prefers-reduced-motion no thumps are scheduled at all (pulsing
   * drums are skipped), so the beds fall back to their steady drone layer.
   */
  function makeHeartbeat(freq, bedGain) {
    var stopped = false;
    var timer = null;
    var bpm = 60;
    var vol = 1;

    function thump(when, f, peak, dur) {
      var osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(f * 1.55, when);
      osc.frequency.exponentialRampToValueAtTime(f, when + 0.05);
      var g = ctx.createGain();
      g.gain.setValueAtTime(0, when);
      g.gain.linearRampToValueAtTime(peak, when + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
      osc.connect(g);
      g.connect(bedGain);
      osc.start(when);
      osc.stop(when + dur + 0.05);
    }

    function beat() {
      if (stopped) return;
      var t = ctx.currentTime + 0.02;
      thump(t, freq, 0.085 * vol, 0.24); // lub
      thump(t + 0.17, freq * 0.92, 0.055 * vol, 0.19); // dub
      timer = window.setTimeout(beat, (60 / bpm) * 1000);
    }

    if (!REDUCED_MOTION) beat();

    return {
      setBpm: function (nextBpm, nextVol) {
        if (typeof nextBpm === "number" && nextBpm > 0) bpm = nextBpm;
        if (typeof nextVol === "number") vol = nextVol;
      },
      dispose: function () {
        stopped = true;
        window.clearTimeout(timer);
      },
    };
  }

  // A low brass-like swell (attack ~1.2 s, release ~2.5 s), used by the
  // battle-flavoured beds and a few event cues.
  function hornSwell(dest, when, dur, gainVal) {
    var g = ctx.createGain();
    g.gain.setValueAtTime(0, when);
    g.gain.linearRampToValueAtTime(gainVal, when + 1.2);
    g.gain.setValueAtTime(gainVal, when + Math.max(1.3, dur - 2.5));
    g.gain.linearRampToValueAtTime(0.0001, when + dur);
    var filt = ctx.createBiquadFilter();
    filt.type = "lowpass";
    filt.frequency.value = 460;
    filt.connect(g);
    g.connect(dest);
    var oscs = [98.0, 147.0].map(function (f) {
      var osc = ctx.createOscillator();
      osc.type = "sawtooth";
      osc.frequency.value = f;
      osc.connect(filt);
      osc.start(when);
      osc.stop(when + dur + 0.1);
      return osc;
    });
    return { gain: g, oscs: oscs };
  }

  /*
   * A bell with inharmonic FM partials (carrier + fast modulator), used for
   * the church-like tones. Much more "metal" than a plain sine chime.
   */
  function fmBell(dest, when, freq, gainVal, dur, ratio, index) {
    var carrier = ctx.createOscillator();
    carrier.type = "sine";
    carrier.frequency.value = freq;
    var mod = ctx.createOscillator();
    mod.type = "sine";
    mod.frequency.value = freq * (ratio || 2.76);
    var modGain = ctx.createGain();
    modGain.gain.setValueAtTime(freq * (index || 1.2), when);
    modGain.gain.exponentialRampToValueAtTime(freq * 0.02, when + dur * 0.6);
    mod.connect(modGain);
    modGain.connect(carrier.frequency);
    var g = ctx.createGain();
    g.gain.setValueAtTime(0, when);
    g.gain.linearRampToValueAtTime(gainVal, when + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    carrier.connect(g);
    g.connect(dest);
    carrier.start(when);
    mod.start(when);
    carrier.stop(when + dur + 0.1);
    mod.stop(when + dur + 0.1);
  }

  /* ======================================================================
     Ambient beds
     Each builder returns { start, stop }. The bed owns its own gain so
     crossfading between beds is smooth without touching the shared faders.
     ====================================================================== */

  function fadeTarget(param, t, value, ramp) {
    param.cancelScheduledValues(t);
    param.setValueAtTime(param.value || 0, t);
    param.linearRampToValueAtTime(value, t + (ramp || 0.8));
  }

  function scheduleRecurring(fn, ms) {
    var timer = window.setInterval(fn, ms);
    return timer;
  }

  // A short, very quiet sine bell (fog bell / gong / prayer chime).
  function chime(freq, when, gainVal, dur, type, dest) {
    var osc = ctx.createOscillator();
    osc.type = type || "sine";
    osc.frequency.value = freq;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0, when);
    g.gain.linearRampToValueAtTime(gainVal, when + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    osc.connect(g);
    g.connect(dest || ambientGain);
    osc.start(when);
    osc.stop(when + dur + 0.1);
  }

  function eldermistBed() {
    var nodes = [];
    var cancels = [];
    var bedGain = ctx.createGain();
    bedGain.gain.value = 0;
    bedGain.connect(ambientGain);

    // Low fog wind: brown noise through a moving lowpass.
    var wind = noiseLoop("brown", 340, 0.6);
    var windGain = ctx.createGain();
    windGain.gain.value = 0.55;
    wind.filter.connect(windGain);
    windGain.connect(bedGain);
    nodes.push(wind.src);
    var windLfo = slowLFO(0.07, REDUCED_MOTION ? 40 : 110, wind.filter.frequency);
    nodes.push(windLfo.osc);

    // Water laps at the foot of the cliff: pink noise, slow swell.
    var laps = noiseLoop("pink", 460, 0.8);
    var lapsGain = ctx.createGain();
    lapsGain.gain.value = 0.22;
    laps.filter.connect(lapsGain);
    lapsGain.connect(bedGain);
    nodes.push(laps.src);
    var lapsLfo = slowLFO(0.15, REDUCED_MOTION ? 40 : 90, laps.filter.frequency);
    nodes.push(lapsLfo.osc);
    var lapsGainLfo = slowLFO(0.15, REDUCED_MOTION ? 0.04 : 0.1, lapsGain.gain);
    nodes.push(lapsGainLfo.osc);

    // Sub-60 Hz drone that breathes: the bay itself, humming.
    var pulse = ctx.createOscillator();
    pulse.type = "sine";
    pulse.frequency.value = 54;
    var pulseGain = ctx.createGain();
    pulseGain.gain.value = 0.07;
    pulse.connect(pulseGain);
    pulseGain.connect(bedGain);
    nodes.push(pulse);
    var pulseLfo = slowLFO(0.05, REDUCED_MOTION ? 0.015 : 0.03, pulseGain.gain);
    nodes.push(pulseLfo.osc);

    // Distant lighthouse bell every 18-25 seconds, never on a grid.
    cancels.push(
      scheduleRandom(function () {
        chime(392.0, ctx.currentTime + 0.02, 0.045, 2.8, "sine", bedGain);
        chime(587.33, ctx.currentTime + 0.05, 0.02, 2.0, "sine", bedGain);
      }, 18000, 25000)
    );

    return {
      start: function () {
        fadeTarget(bedGain.gain, ctx.currentTime, 1, 1.0);
        wind.src.start();
        laps.src.start();
        pulse.start();
      },
      stop: function () {
        var t = ctx.currentTime;
        fadeTarget(bedGain.gain, t, 0, FADE_TIME);
        cancels.forEach(function (cancel) {
          cancel();
        });
        nodes.forEach(function (n) {
          if (n.stop) {
            try {
              n.stop(t + FADE_TIME + 0.2);
            } catch (err) {
              /* already stopped */
            }
          }
        });
      },
    };
  }

  function mangrovesBed() {
    var nodes = [];
    var timers = [];
    var cancels = [];
    var bedGain = ctx.createGain();
    bedGain.gain.value = 0;
    bedGain.connect(ambientGain);

    // Water lapping: pink noise through a slow LFO on a lowpass + gain.
    var water = noiseLoop("pink", 620, 0.8);
    var waterGain = ctx.createGain();
    waterGain.gain.value = 0.5;
    water.filter.connect(waterGain);
    waterGain.connect(bedGain);
    nodes.push(water.src);
    var waterLfo = slowLFO(0.12, REDUCED_MOTION ? 60 : 160, water.filter.frequency);
    nodes.push(waterLfo.osc);
    var waterGainLfo = slowLFO(0.12, REDUCED_MOTION ? 0.05 : 0.12, waterGain.gain);
    nodes.push(waterGainLfo.osc);

    // Cricket-like high random chirps: a very high sine that pips.
    function chirp() {
      var osc = ctx.createOscillator();
      osc.type = "sine";
      var base = 3200 + Math.random() * 1200;
      osc.frequency.setValueAtTime(base, ctx.currentTime + 0.02);
      osc.frequency.linearRampToValueAtTime(base * 1.15, ctx.currentTime + 0.06);
      var g = ctx.createGain();
      g.gain.setValueAtTime(0, ctx.currentTime);
      g.gain.linearRampToValueAtTime(0.018, ctx.currentTime + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.05);
      osc.connect(g);
      g.connect(bedGain);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.08);
    }
    timers.push(
      scheduleRecurring(function () {
        if (!currentBed || currentBedId !== "mangroves") return;
        chirp();
      }, REDUCED_MOTION ? 1600 : 900 + Math.floor(Math.random() * 900))
    );

    // Soft gong every ~30 seconds (28-34), the uneasy ceremonial pulse.
    cancels.push(
      scheduleRandom(function () {
        chime(130.81, ctx.currentTime + 0.02, 0.045, 4.5, "sine", bedGain);
        chime(196.0, ctx.currentTime + 0.08, 0.022, 3.5, "sine", bedGain);
      }, 28000, 34000)
    );

    // Bamboo wind chime: a small cluster of high wood-ish tones, sparse.
    cancels.push(
      scheduleRandom(
        function () {
          var count = 2 + Math.floor(Math.random() * 3);
          for (var i = 0; i < count; i++) {
            var freq = [1567.98, 1760.0, 2093.0, 2349.32][
              Math.floor(Math.random() * 4)
            ];
            chime(
              freq,
              ctx.currentTime + 0.02 + i * (0.09 + Math.random() * 0.09),
              0.016,
              1.4,
              "triangle",
              bedGain
            );
          }
        },
        14000,
        22000
      )
    );

    // Single soft gong on start.
    function gong() {
      chime(130.81, ctx.currentTime + 0.02, 0.06, 4.5, "sine", bedGain);
      chime(196.0, ctx.currentTime + 0.08, 0.03, 3.5, "sine", bedGain);
    }

    return {
      start: function () {
        fadeTarget(bedGain.gain, ctx.currentTime, 1, 1.0);
        water.src.start();
        gong();
      },
      stop: function () {
        var t = ctx.currentTime;
        fadeTarget(bedGain.gain, t, 0, FADE_TIME);
        timers.forEach(function (tm) {
          window.clearInterval(tm);
        });
        cancels.forEach(function (cancel) {
          cancel();
        });
        try {
          water.src.stop(t + FADE_TIME + 0.2);
          waterLfo.osc.stop(t + FADE_TIME + 0.2);
          waterGainLfo.osc.stop(t + FADE_TIME + 0.2);
        } catch (err) {
          /* already stopped */
        }
      },
    };
  }

  function datuBed() {
    var nodes = [];
    var timers = [];
    var cancels = [];
    var bedGain = ctx.createGain();
    bedGain.gain.value = 0;
    bedGain.connect(ambientGain);

    // Ocean waves: brown noise through a slow LFO on filter and gain.
    var waves = noiseLoop("brown", 460, 0.7);
    var wavesGain = ctx.createGain();
    wavesGain.gain.value = 0.5;
    waves.filter.connect(wavesGain);
    wavesGain.connect(bedGain);
    nodes.push(waves.src);
    var wavesLfo = slowLFO(0.09, REDUCED_MOTION ? 70 : 150, waves.filter.frequency);
    nodes.push(wavesLfo.osc);
    var wavesGainLfo = slowLFO(0.09, REDUCED_MOTION ? 0.06 : 0.14, wavesGain.gain);
    nodes.push(wavesGainLfo.osc);

    // War-drum heartbeat: a scheduled lub-dub that starts near 60 BPM and
    // rises (in tempo and weight) as the story tension rises. Skipped
    // entirely under prefers-reduced-motion.
    var heartbeat = makeHeartbeat(56, bedGain);
    heartbeat.setBpm(60, 0.85);

    // Tension rises with the node mood: council 0.35, tense 0.6, battle 1.
    var TENSION = { council: 0.35, tense: 0.6, battle: 1 };
    var tension = 0;

    // Low horn swells; sparse while calm, tighter and louder near battle.
    cancels.push(
      scheduleRandom(
        function () {
          hornSwell(bedGain, ctx.currentTime + 0.02, 4.5, 0.03 + tension * 0.03);
        },
        26000,
        40000
      )
    );

    // Bamboo click on the stronger beats, a few times a minute.
    timers.push(
      scheduleRecurring(function () {
        if (!currentBed || currentBedId !== "datu") return;
        var t = ctx.currentTime;
        var osc = ctx.createOscillator();
        osc.type = "triangle";
        osc.frequency.value = 700 + Math.random() * 300;
        var g = ctx.createGain();
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(0.04, t + 0.005);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
        var filt = ctx.createBiquadFilter();
        filt.type = "highpass";
        filt.frequency.value = 900;
        osc.connect(filt);
        filt.connect(g);
        g.connect(bedGain);
        osc.start(t);
        osc.stop(t + 0.08);
      }, REDUCED_MOTION ? 7000 : 5200 + Math.floor(Math.random() * 2600))
    );

    return {
      start: function () {
        fadeTarget(bedGain.gain, ctx.currentTime, 1, 1.0);
        waves.src.start();
      },
      setMood: function (mood) {
        var next = TENSION[mood];
        tension = typeof next === "number" ? next : 0;
        // ~60 BPM calm, ~82 tense, ~96 at the battle, heavier each step.
        heartbeat.setBpm(60 + tension * 36, 0.7 + tension * 0.7);
      },
      stop: function () {
        var t = ctx.currentTime;
        fadeTarget(bedGain.gain, t, 0, FADE_TIME);
        timers.forEach(function (tm) {
          window.clearInterval(tm);
        });
        cancels.forEach(function (cancel) {
          cancel();
        });
        heartbeat.dispose();
        try {
          waves.src.stop(t + FADE_TIME + 0.2);
          wavesLfo.osc.stop(t + FADE_TIME + 0.2);
          wavesGainLfo.osc.stop(t + FADE_TIME + 0.2);
        } catch (err) {
          /* already stopped */
        }
      },
    };
  }

  function babaylanBed() {
    var nodes = [];
    var timers = [];
    var bedGain = ctx.createGain();
    bedGain.gain.value = 0;
    bedGain.connect(ambientGain);

    // Detuned pad/drone - three oscillators through one lowpass.
    var padGain = ctx.createGain();
    padGain.gain.value = 0.55;
    var padFilter = ctx.createBiquadFilter();
    padFilter.type = "lowpass";
    padFilter.frequency.value = 620;
    padFilter.Q.value = 1.1;
    padFilter.connect(padGain);
    padGain.connect(bedGain);
    nodes.push(padFilter);

    var padFreqlfo = slowLFO(0.05, REDUCED_MOTION ? 40 : 90, padFilter.frequency);
    nodes.push(padFreqlfo.osc);

    // Low wind under the pad: brown noise, very quiet, barely moving.
    var wind = noiseLoop("brown", 210, 0.7);
    var windGain = ctx.createGain();
    windGain.gain.value = 0.22;
    wind.filter.connect(windGain);
    windGain.connect(bedGain);
    nodes.push(wind.src);
    var windLfo = slowLFO(0.045, REDUCED_MOTION ? 25 : 55, wind.filter.frequency);
    nodes.push(windLfo.osc);

    [110.0, 110.6, 221.0].forEach(function (f, i) {
      var osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.value = f;
      var g = ctx.createGain();
      g.gain.value = i === 2 ? 0.35 : 0.6;
      osc.connect(g);
      g.connect(padFilter);
      nodes.push(osc);
    });

    // Soft gong resonance that swells every 20-30 seconds.
    timers.push(
      scheduleRecurring(function () {
        if (!currentBed || currentBedId !== "babaylan") return;
        var t = ctx.currentTime;
        var osc = ctx.createOscillator();
        osc.type = "sine";
        osc.frequency.value = 98.0;
        var g = ctx.createGain();
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(0.05, t + 0.6);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 8);
        osc.connect(g);
        g.connect(bedGain);
        osc.start(t);
        osc.stop(t + 8.2);
      }, REDUCED_MOTION ? 25000 : 20000 + Math.floor(Math.random() * 9000))
    );

    // A whispered attack/decay chime on key moments (soft, sparse).
    timers.push(
      scheduleRecurring(function () {
        if (!currentBed || currentBedId !== "babaylan") return;
        var t = ctx.currentTime;
        var osc = ctx.createOscillator();
        osc.type = "sine";
        osc.frequency.setValueAtTime(660, t);
        osc.frequency.linearRampToValueAtTime(880, t + 1.6);
        var g = ctx.createGain();
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(0.012, t + 0.4);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 2.2);
        var filt = ctx.createBiquadFilter();
        filt.type = "bandpass";
        filt.frequency.value = 1200;
        filt.Q.value = 6;
        osc.connect(filt);
        filt.connect(g);
        g.connect(bedGain);
        osc.start(t);
        osc.stop(t + 2.4);
      }, REDUCED_MOTION ? 26000 : 21000 + Math.floor(Math.random() * 8000))
    );

    return {
      start: function () {
        fadeTarget(bedGain.gain, ctx.currentTime, 1, 1.2);
        nodes.forEach(function (n) {
          if (n.start) {
            try {
              n.start();
            } catch (err) {
              /* already started */
            }
          }
        });
      },
      stop: function () {
        var t = ctx.currentTime;
        fadeTarget(bedGain.gain, t, 0, FADE_TIME);
        timers.forEach(function (tm) {
          window.clearInterval(tm);
        });
        nodes.forEach(function (n) {
          if (n.stop) {
            try {
              n.stop(t + FADE_TIME + 0.2);
            } catch (err) {
              /* already stopped */
            }
          }
        });
      },
    };
  }

  function manananggalBed() {
    var nodes = [];
    var timers = [];
    var bedGain = ctx.createGain();
    bedGain.gain.value = 0;
    bedGain.connect(ambientGain);

    // Dry night wind: brown noise through a higher, thinner lowpass.
    var wind = noiseLoop("brown", 420, 0.7);
    var windGain = ctx.createGain();
    windGain.gain.value = 0.42;
    wind.filter.connect(windGain);
    windGain.connect(bedGain);
    nodes.push(wind.src);
    var windLfo = slowLFO(0.05, REDUCED_MOTION ? 40 : 90, wind.filter.frequency);
    nodes.push(windLfo.osc);

    // Slow heartbeat 50-70 BPM. The tempo drifts on its own every few
    // seconds, the way a scared heart never holds one speed. Skipped
    // entirely under prefers-reduced-motion.
    var heartbeat = makeHeartbeat(52, bedGain);
    heartbeat.setBpm(56, 0.8);
    var hbDrift = scheduleRandom(
      function () {
        heartbeat.setBpm(50 + Math.random() * 20);
      },
      7000,
      12000
    );

    // Occasional creak / wood sound: a short filtered tone that squeaks.
    timers.push(
      scheduleRecurring(function () {
        if (!currentBed || currentBedId !== "manananggal") return;
        var t = ctx.currentTime;
        var osc = ctx.createOscillator();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(220 + Math.random() * 120, t);
        osc.frequency.linearRampToValueAtTime(180, t + 0.12);
        var filt = ctx.createBiquadFilter();
        filt.type = "bandpass";
        filt.frequency.value = 900;
        filt.Q.value = 8;
        var g = ctx.createGain();
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(0.02, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
        osc.connect(filt);
        filt.connect(g);
        g.connect(bedGain);
        osc.start(t);
        osc.stop(t + 0.5);
      }, REDUCED_MOTION ? 14000 : 9000 + Math.floor(Math.random() * 6000))
    );

    // Distant dog howl, sparse and soft - a slow, rising-then-falling sine.
    timers.push(
      scheduleRecurring(function () {
        if (!currentBed || currentBedId !== "manananggal") return;
        var t = ctx.currentTime;
        var osc = ctx.createOscillator();
        osc.type = "sine";
        osc.frequency.setValueAtTime(320, t);
        osc.frequency.linearRampToValueAtTime(460, t + 0.8);
        osc.frequency.linearRampToValueAtTime(300, t + 1.9);
        var g = ctx.createGain();
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(0.012, t + 0.3);
        g.gain.linearRampToValueAtTime(0.008, t + 1.2);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 2.0);
        var filt = ctx.createBiquadFilter();
        filt.type = "lowpass";
        filt.frequency.value = 1400;
        osc.connect(filt);
        filt.connect(g);
        g.connect(bedGain);
        osc.start(t);
        osc.stop(t + 2.1);
      }, REDUCED_MOTION ? 30000 : 22000 + Math.floor(Math.random() * 9000))
    );

    return {
      start: function () {
        fadeTarget(bedGain.gain, ctx.currentTime, 1, 1.2);
        wind.src.start();
      },
      stop: function () {
        var t = ctx.currentTime;
        fadeTarget(bedGain.gain, t, 0, FADE_TIME);
        timers.forEach(function (tm) {
          window.clearInterval(tm);
        });
        hbDrift();
        heartbeat.dispose();
        try {
          wind.src.stop(t + FADE_TIME + 0.2);
          windLfo.osc.stop(t + FADE_TIME + 0.2);
        } catch (err) {
          /* already stopped */
        }
      },
    };
  }

  function whiteladyBed() {
    var nodes = [];
    var timers = [];
    var bedGain = ctx.createGain();
    bedGain.gain.value = 0;
    bedGain.connect(ambientGain);

    // Rain on a tin roof: brown/pink noise through a soft lowpass with a slow
    // LFO, so it hammers a little unevenly like rain on metal.
    var rain = noiseLoop("pink", 720, 0.6);
    var rainGain = ctx.createGain();
    rainGain.gain.value = 0.6;
    rain.filter.connect(rainGain);
    rainGain.connect(bedGain);
    nodes.push(rain.src);
    var rainLfo = slowLFO(0.11, REDUCED_MOTION ? 60 : 150, rain.filter.frequency);
    nodes.push(rainLfo.osc);
    var rainGainLfo = slowLFO(0.13, REDUCED_MOTION ? 0.04 : 0.09, rainGain.gain);
    nodes.push(rainGainLfo.osc);

    // Faint engine hum, only in vehicle scenes (mood "drive"). A low
    // sawtooth through a lowpass; silent on foot scenes by default.
    var engine = ctx.createOscillator();
    engine.type = "sawtooth";
    engine.frequency.value = 55;
    var engineGain = ctx.createGain();
    engineGain.gain.value = 0;
    var engineFilter = ctx.createBiquadFilter();
    engineFilter.type = "lowpass";
    engineFilter.frequency.value = 260;
    engine.connect(engineFilter);
    engineFilter.connect(engineGain);
    engineGain.connect(bedGain);
    nodes.push(engine);
    var engineLfo = slowLFO(0.4, 0, engineGain.gain); // depth set per mood
    nodes.push(engineLfo.osc);
    var DRIVE_HUM = 0.055;

    // Distant thunder every 25-40 seconds: a very low, quiet rumble swell.
    timers.push(
      scheduleRecurring(function () {
        if (!currentBed || currentBedId !== "whitelady") return;
        var t = ctx.currentTime;
        var osc = ctx.createOscillator();
        osc.type = "sine";
        osc.frequency.setValueAtTime(34, t);
        var g = ctx.createGain();
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(0.05, t + 0.4);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 3.0);
        var filt = ctx.createBiquadFilter();
        filt.type = "lowpass";
        filt.frequency.value = 180;
        osc.connect(filt);
        filt.connect(g);
        g.connect(bedGain);
        osc.start(t);
        osc.stop(t + 3.2);
      }, REDUCED_MOTION ? 40000 : 25000 + Math.floor(Math.random() * 15000))
    );

    // A soft 3-note pentatonic motif every 15-20 seconds (a quiet kalimba).
    var PENTA = [392.0, 440.0, 523.25];
    timers.push(
      scheduleRecurring(function () {
        if (!currentBed || currentBedId !== "whitelady") return;
        var t = ctx.currentTime;
        for (var i = 0; i < PENTA.length; i++) {
          var osc = ctx.createOscillator();
          osc.type = "triangle";
          osc.frequency.value = PENTA[i];
          var g = ctx.createGain();
          g.gain.setValueAtTime(0, t + i * 0.14);
          g.gain.linearRampToValueAtTime(0.02, t + i * 0.14 + 0.02);
          g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.14 + 1.4);
          osc.connect(g);
          g.connect(bedGain);
          osc.start(t + i * 0.14);
          osc.stop(t + i * 0.14 + 1.6);
        }
      }, REDUCED_MOTION ? 20000 : 15000 + Math.floor(Math.random() * 5000))
    );

    return {
      start: function () {
        fadeTarget(bedGain.gain, ctx.currentTime, 0.85, 1.4);
        rain.src.start();
        engine.start();
      },
      setMood: function (mood) {
        // Vehicle scenes hum; walking scenes let the rain take over alone.
        var t = ctx.currentTime;
        var target = mood === "drive" ? DRIVE_HUM : 0;
        engineLfo.gain.gain.value = mood === "drive" ? (REDUCED_MOTION ? 0.008 : 0.018) : 0;
        try {
          engineGain.gain.cancelScheduledValues(t);
          engineGain.gain.setTargetAtTime(target, t, 0.5);
        } catch (err) {
          /* no-op */
        }
      },
      stop: function () {
        var t = ctx.currentTime;
        fadeTarget(bedGain.gain, t, 0, FADE_TIME);
        timers.forEach(function (tm) {
          window.clearInterval(tm);
        });
        try {
          rain.src.stop(t + FADE_TIME + 0.2);
          engine.stop(t + FADE_TIME + 0.2);
          rainLfo.osc.stop(t + FADE_TIME + 0.2);
          rainGainLfo.osc.stop(t + FADE_TIME + 0.2);
          engineLfo.osc.stop(t + FADE_TIME + 0.2);
        } catch (err) {
          /* already stopped */
        }
      },
    };
  }

  function islaBed() {
    var nodes = [];
    var timers = [];
    var cancels = [];
    var bedGain = ctx.createGain();
    bedGain.gain.value = 0;
    bedGain.connect(ambientGain);

    // Distant ocean: brown noise through a slow lowpass LFO, less dense than
    // the whitelady rain so it reads as a far-off sea behind the jungle.
    var sea = noiseLoop("brown", 380, 0.7);
    var seaGain = ctx.createGain();
    seaGain.gain.value = 0.4;
    sea.filter.connect(seaGain);
    seaGain.connect(bedGain);
    nodes.push(sea.src);
    var seaLfo = slowLFO(0.05, REDUCED_MOTION ? 40 : 90, sea.filter.frequency);
    nodes.push(seaLfo.osc);
    var seaGainLfo = slowLFO(0.08, REDUCED_MOTION ? 0.04 : 0.09, seaGain.gain);
    nodes.push(seaGainLfo.osc);

    // Low sub-bass drone ~45 Hz that slowly swells every 30-45 seconds.
    var drone = ctx.createOscillator();
    drone.type = "sine";
    drone.frequency.value = 45;
    var droneGain = ctx.createGain();
    droneGain.gain.value = 0.06;
    drone.connect(droneGain);
    droneGain.connect(bedGain);
    nodes.push(drone);
    var droneLfo = slowLFO(0.03, REDUCED_MOTION ? 0.012 : 0.03, droneGain.gain);
    nodes.push(droneLfo.osc);

    // Night jungle insects: scattered high chirps, quiet.
    timers.push(
      scheduleRecurring(function () {
        if (!currentBed || currentBedId !== "isla") return;
        var t = ctx.currentTime;
        var osc = ctx.createOscillator();
        osc.type = "sine";
        var base = 3800 + Math.random() * 1800;
        osc.frequency.setValueAtTime(base, t + 0.02);
        osc.frequency.linearRampToValueAtTime(base * 1.12, t + 0.04);
        var g = ctx.createGain();
        g.gain.setValueAtTime(0, t + 0.01);
        g.gain.linearRampToValueAtTime(0.012, t + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
        osc.connect(g);
        g.connect(bedGain);
        osc.start(t + 0.01);
        osc.stop(t + 0.06);
      }, REDUCED_MOTION ? 1800 : 700 + Math.floor(Math.random() * 1200))
    );

    // A single wooden percussion tick every 12-20 seconds (hollow log/bamboo),
    // deliberately off-rhythm: the jitter is the point.
    timers.push(
      scheduleRecurring(function () {
        if (!currentBed || currentBedId !== "isla") return;
        var t = ctx.currentTime;
        var osc = ctx.createOscillator();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(220 + Math.random() * 90, t);
        var g = ctx.createGain();
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(0.03, t + 0.004);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
        var filt = ctx.createBiquadFilter();
        filt.type = "bandpass";
        filt.frequency.value = 700;
        filt.Q.value = 4;
        osc.connect(filt);
        filt.connect(g);
        g.connect(bedGain);
        osc.start(t);
        osc.stop(t + 0.2);
      }, REDUCED_MOTION ? 20000 : 12000 + Math.floor(Math.random() * 8000))
    );

    // Occasional night bird: a two-note descending chirp, sparse and far.
    cancels.push(
      scheduleRandom(
        function () {
          var t = ctx.currentTime + 0.02;
          [
            [2800, 2100, 0],
            [2400, 1850, 0.26],
          ].forEach(function (note) {
            var osc = ctx.createOscillator();
            osc.type = "sine";
            osc.frequency.setValueAtTime(note[0], t + note[2]);
            osc.frequency.linearRampToValueAtTime(note[1], t + note[2] + 0.16);
            var g = ctx.createGain();
            g.gain.setValueAtTime(0, t + note[2]);
            g.gain.linearRampToValueAtTime(0.016, t + note[2] + 0.03);
            g.gain.exponentialRampToValueAtTime(0.0001, t + note[2] + 0.2);
            osc.connect(g);
            g.connect(bedGain);
            osc.start(t + note[2]);
            osc.stop(t + note[2] + 0.24);
          });
        },
        18000,
        30000
      )
    );

    return {
      start: function () {
        fadeTarget(bedGain.gain, ctx.currentTime, 0.85, 1.4);
        sea.src.start();
        drone.start();
      },
      stop: function () {
        var t = ctx.currentTime;
        fadeTarget(bedGain.gain, t, 0, FADE_TIME);
        timers.forEach(function (tm) {
          window.clearInterval(tm);
        });
        cancels.forEach(function (cancel) {
          cancel();
        });
        try {
          sea.src.stop(t + FADE_TIME + 0.2);
          drone.stop(t + FADE_TIME + 0.2);
          seaLfo.osc.stop(t + FADE_TIME + 0.2);
          seaGainLfo.osc.stop(t + FADE_TIME + 0.2);
          droneLfo.osc.stop(t + FADE_TIME + 0.2);
        } catch (err) {
          /* already stopped */
        }
      },
    };
  }

  function humabonBed() {
    var nodes = [];
    var cancels = [];
    var bedGain = ctx.createGain();
    bedGain.gain.value = 0;
    bedGain.connect(ambientGain);

    // Low ocean waves: brown noise through a slow lowpass LFO, calm and wide.
    var waves = noiseLoop("brown", 320, 0.7);
    var wavesGain = ctx.createGain();
    wavesGain.gain.value = 0.42;
    waves.filter.connect(wavesGain);
    wavesGain.connect(bedGain);
    nodes.push(waves.src);
    var wavesLfo = slowLFO(0.07, REDUCED_MOTION ? 40 : 100, waves.filter.frequency);
    nodes.push(wavesLfo.osc);
    var wavesGainLfo = slowLFO(0.09, REDUCED_MOTION ? 0.04 : 0.10, wavesGain.gain);
    nodes.push(wavesGainLfo.osc);

    // Distant crowd chatter: a continuous filtered-noise layer that swells
    // for the sandugo / baptism / feast scenes (mood "feast").
    var crowd = noiseLoop("white", 900, 0.8);
    crowd.filter.type = "bandpass";
    crowd.filter.Q.value = 0.7;
    var crowdGain = ctx.createGain();
    crowdGain.gain.value = 0.012;
    crowd.filter.connect(crowdGain);
    crowdGain.connect(bedGain);
    nodes.push(crowd.src);
    var crowdLfo = slowLFO(0.3, REDUCED_MOTION ? 0.003 : 0.006, crowdGain.gain);
    nodes.push(crowdLfo.osc);

    // Gong pulse that speeds toward the battle: ~8-12 s calm, ~5-7 s tense,
    // ~3-4.5 s once the fighting starts.
    var gongMin = 8000;
    var gongMax = 12000;
    function gongPulse() {
      var t = ctx.currentTime;
      chime(110.0, t + 0.02, 0.05, 3.5, "sine", bedGain);
      chime(165.0, t + 0.05, 0.025, 2.8, "triangle", bedGain);
    }
    cancels.push(
      scheduleRandom(
        gongPulse,
        function () {
          return gongMin;
        },
        function () {
          return gongMax;
        }
      )
    );

    // Bamboo-flute-like tones: a pentatonic tone with vibrato. Sparse on a
    // timer, and played once immediately on a "decision" scene.
    var FUTE = [392.0, 440.0, 523.25, 587.33];
    function fluteTone(delay) {
      var t = ctx.currentTime + (delay || 0.02);
      var osc = ctx.createOscillator();
      osc.type = "triangle";
      var base = FUTE[Math.floor(Math.random() * FUTE.length)];
      osc.frequency.setValueAtTime(base, t);
      var vib = ctx.createOscillator();
      vib.frequency.value = 5.0;
      var vibGain = ctx.createGain();
      vibGain.gain.value = 6.0;
      vib.connect(vibGain);
      vibGain.connect(osc.frequency);
      var g = ctx.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.022, t + 0.5);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 2.2);
      var filt = ctx.createBiquadFilter();
      filt.type = "lowpass";
      filt.frequency.value = 1400;
      osc.connect(filt);
      filt.connect(g);
      g.connect(bedGain);
      osc.start(t);
      vib.start(t);
      osc.stop(t + 2.3);
      vib.stop(t + 2.3);
    }
    cancels.push(
      scheduleRandom(
        function () {
          fluteTone(0.02);
        },
        14000,
        20000
      )
    );

    // Mood handling: feast, decision, tense, battle.
    var hornAt = null;
    function setMood(mood) {
      var t = ctx.currentTime;
      // Crowd swells at the ceremonies and the feast.
      try {
        crowdGain.gain.cancelScheduledValues(t);
        crowdGain.gain.setTargetAtTime(mood === "feast" ? 0.038 : 0.012, t, 0.6);
      } catch (err) {
        /* no-op */
      }
      // Gong tempo: tense tightens, battle doubles the pace.
      if (mood === "battle") {
        gongMin = 3000;
        gongMax = 4500;
      } else if (mood === "tense") {
        gongMin = 5000;
        gongMax = 7000;
      } else {
        gongMin = 8000;
        gongMax = 12000;
      }
      // A flute tone the moment a decision scene opens.
      if (mood === "decision") fluteTone(0.1);
      // One low horn as the battle begins.
      if (mood === "battle" && hornAt !== "battle") {
        hornAt = "battle";
        hornSwell(bedGain, t + 0.05, 5.5, 0.035);
      } else if (mood !== "battle") {
        hornAt = mood;
      }
    }

    return {
      start: function () {
        fadeTarget(bedGain.gain, ctx.currentTime, 0.8, 1.4);
        waves.src.start();
        crowd.src.start();
      },
      setMood: setMood,
      stop: function () {
        var t = ctx.currentTime;
        fadeTarget(bedGain.gain, t, 0, FADE_TIME);
        cancels.forEach(function (cancel) {
          cancel();
        });
        try {
          waves.src.stop(t + FADE_TIME + 0.2);
          crowd.src.stop(t + FADE_TIME + 0.2);
          wavesLfo.osc.stop(t + FADE_TIME + 0.2);
          wavesGainLfo.osc.stop(t + FADE_TIME + 0.2);
          crowdLfo.osc.stop(t + FADE_TIME + 0.2);
        } catch (err) {
          /* already stopped */
        }
      },
    };
  }

  function pigafettaBed() {
    var nodes = [];
    var cancels = [];
    var bedGain = ctx.createGain();
    bedGain.gain.value = 0;
    bedGain.connect(ambientGain);

    // Distant ocean, calmer and further away than other sea beds.
    var sea = noiseLoop("brown", 280, 0.7);
    var seaGain = ctx.createGain();
    seaGain.gain.value = 0.34;
    sea.filter.connect(seaGain);
    seaGain.connect(bedGain);
    nodes.push(sea.src);
    var seaLfo = slowLFO(0.04, REDUCED_MOTION ? 30 : 70, sea.filter.frequency);
    nodes.push(seaLfo.osc);
    var seaGainLfo = slowLFO(0.07, REDUCED_MOTION ? 0.03 : 0.07, seaGain.gain);
    nodes.push(seaGainLfo.osc);

    // Ship creaks: a slow low oscillator bend every 10-20 seconds.
    cancels.push(
      scheduleRandom(
        function () {
          var t = ctx.currentTime;
          var osc = ctx.createOscillator();
          osc.type = "sawtooth";
          osc.frequency.setValueAtTime(70 + Math.random() * 40, t);
          osc.frequency.linearRampToValueAtTime(55, t + 0.35);
          var filt = ctx.createBiquadFilter();
          filt.type = "bandpass";
          filt.frequency.value = 320;
          filt.Q.value = 6;
          var g = ctx.createGain();
          g.gain.setValueAtTime(0, t);
          g.gain.linearRampToValueAtTime(0.018, t + 0.03);
          g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
          osc.connect(filt);
          filt.connect(g);
          g.connect(bedGain);
          osc.start(t);
          osc.stop(t + 1.0);
        },
        10000,
        20000
      )
    );

    // Quill on parchment: a short filtered noise scratch, very quiet.
    cancels.push(
      scheduleRandom(
        function () {
          var t = ctx.currentTime;
          var src = ctx.createBufferSource();
          src.buffer = noiseBuffer("white");
          var filt = ctx.createBiquadFilter();
          filt.type = "bandpass";
          filt.frequency.value = 2600;
          filt.Q.value = 8;
          var g = ctx.createGain();
          g.gain.setValueAtTime(0, t);
          g.gain.linearRampToValueAtTime(0.04, t + 0.01);
          g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
          src.connect(filt);
          filt.connect(g);
          g.connect(bedGain);
          src.start(t);
          src.stop(t + 0.25);
        },
        3500,
        7000
      )
    );

    // Church-bell FM tone every 30-40 seconds, two inharmonic strikes.
    cancels.push(
      scheduleRandom(
        function () {
          var t = ctx.currentTime + 0.02;
          fmBell(bedGain, t, 523.25, 0.035, 2.8, 2.76, 1.4);
          fmBell(bedGain, t + 0.05, 784.0, 0.018, 2.4, 2.4, 1.1);
        },
        30000,
        40000
      )
    );

    /*
     * Battle layer (mood "battle"): a quiet timpani pulse plus a slowly
     * rising dissonant pad (two detuned saws a semitone apart). The pad
     * takes about eight seconds to fully arrive; leaving the battle mood
     * fades it back out. The timpani train is skipped under
     * prefers-reduced-motion, the pad is not.
     */
    var battleGain = ctx.createGain();
    battleGain.gain.value = 0;
    battleGain.connect(bedGain);

    var padFilter = ctx.createBiquadFilter();
    padFilter.type = "lowpass";
    padFilter.frequency.value = 400;
    padFilter.Q.value = 1.2;
    padFilter.connect(battleGain);
    [196.0, 207.65, 392.0, 415.3].forEach(function (f, i) {
      var osc = ctx.createOscillator();
      osc.type = "sawtooth";
      osc.frequency.value = f;
      var g = ctx.createGain();
      g.gain.value = i < 2 ? 0.5 : 0.22;
      osc.connect(g);
      g.connect(padFilter);
      nodes.push(osc);
    });

    var timpaniOn = false;
    var timpaniTimer = null;
    function timpaniHit() {
      if (!timpaniOn) return;
      var t = ctx.currentTime + 0.02;
      var osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(82, t);
      osc.frequency.linearRampToValueAtTime(61, t + 0.22);
      var g = ctx.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.07, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
      osc.connect(g);
      g.connect(battleGain);
      osc.start(t);
      osc.stop(t + 0.4);
      timpaniTimer = window.setTimeout(timpaniHit, 740 + Math.floor(Math.random() * 60));
    }

    function setMood(mood) {
      var t = ctx.currentTime;
      var battle = mood === "battle";
      try {
        battleGain.gain.cancelScheduledValues(t);
        if (battle) {
          // Rise slowly into the dissonance, then hold.
          battleGain.gain.setValueAtTime(battleGain.gain.value || 0.0001, t);
          battleGain.gain.linearRampToValueAtTime(1, t + 8);
          if (!timpaniOn && !REDUCED_MOTION) {
            timpaniOn = true;
            timpaniHit();
          }
        } else {
          battleGain.gain.setTargetAtTime(0, t, 1.6);
          timpaniOn = false;
          window.clearTimeout(timpaniTimer);
        }
      } catch (err) {
        /* no-op */
      }
    }

    return {
      start: function () {
        fadeTarget(bedGain.gain, ctx.currentTime, 0.75, 1.4);
        nodes.forEach(function (n) {
          if (n.start && n._autostart !== false) {
            try {
              n.start();
            } catch (err) {
              /* already started */
            }
          }
        });
      },
      setMood: setMood,
      stop: function () {
        var t = ctx.currentTime;
        fadeTarget(bedGain.gain, t, 0, FADE_TIME);
        cancels.forEach(function (cancel) {
          cancel();
        });
        timpaniOn = false;
        window.clearTimeout(timpaniTimer);
        nodes.forEach(function (n) {
          if (n.stop) {
            try {
              n.stop(t + FADE_TIME + 0.2);
            } catch (err) {
              /* already stopped */
            }
          }
        });
      },
    };
  }

  var THEMES = {
    eldermist: eldermistBed,
    mangroves: mangrovesBed,
    datu: datuBed,
    babaylan: babaylanBed,
    manananggal: manananggalBed,
    whitelady: whiteladyBed,
    isla: islaBed,
    humabon: humabonBed,
    pigafetta: pigafettaBed,
  };

  /* ======================================================================
     Ambient control (public)
     ====================================================================== */

  function playAmbient(storyId) {
    if (!ctx) return;
    if (muted) return; // never start sound while muted
    if (currentBedId === storyId && currentBed) return;
    var builder = THEMES[storyId];
    if (!builder) return;
    stopAmbient();
    currentBedId = storyId;
    try {
      currentBed = builder();
      currentBed.start();
      // A scene mood may already be set (app.js renders the node before it
      // starts the bed). Apply it so the bed opens in the right shape.
      if (currentMood && currentBed.setMood) {
        currentBed.setMood(currentMood);
      }
    } catch (err) {
      currentBed = null;
      currentBedId = null;
    }
  }

  function stopAmbient() {
    if (currentBed) {
      try {
        currentBed.stop();
      } catch (err) {
        /* no-op */
      }
      currentBed = null;
    }
    currentBedId = null;
    currentMood = ""; // back to the picker: no scene mood is active
  }

  /*
   * Tell the running bed which scene mood app.js just rendered (from the
   * optional node `mood` field in story.js, e.g. "battle", "drive",
   * "feast", "decision"). Stored so the next bed starts with it applied.
   */
  function setMood(mood) {
    currentMood = mood ? String(mood) : "";
    if (currentBed && typeof currentBed.setMood === "function") {
      try {
        currentBed.setMood(currentMood);
      } catch (err) {
        /* never let audio break the game */
      }
    }
  }

  /* ======================================================================
     SFX one-shots
     Two destination buses: uiGain (~0.1) for interface cues (choice,
     unlock, fail, secret) and sfxGain (~0.15) for diegetic event sounds.
     Everything has a short attack/release envelope so nothing clicks.
     ====================================================================== */

  function toneEnv(freq, start, dur, gainVal, type, dest) {
    var osc = ctx.createOscillator();
    osc.type = type || "sine";
    osc.frequency.value = freq;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0, start);
    g.gain.linearRampToValueAtTime(gainVal, start + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    osc.connect(g);
    g.connect(dest || uiGain);
    osc.start(start);
    osc.stop(start + dur + 0.1);
  }

  function sfxChoice() {
    var t = ctx.currentTime;
    toneEnv(440, t, 0.09, 0.14, "triangle", uiGain);
    toneEnv(660, t + 0.05, 0.08, 0.1, "sine", uiGain);
  }

  function sfxUnlock() {
    var t = ctx.currentTime;
    // Soft two-note chime.
    toneEnv(523.25, t, 0.5, 0.12, "sine", uiGain);
    toneEnv(659.25, t + 0.18, 0.7, 0.11, "sine", uiGain);
  }

  function sfxFail() {
    var t = ctx.currentTime;
    // Short descending muted tone - tasteful, not cartoony.
    var osc = ctx.createOscillator();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(300, t);
    osc.frequency.exponentialRampToValueAtTime(140, t + 0.6);
    var filt = ctx.createBiquadFilter();
    filt.type = "lowpass";
    filt.frequency.setValueAtTime(700, t);
    filt.frequency.exponentialRampToValueAtTime(220, t + 0.6);
    var g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.1, t + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
    osc.connect(filt);
    filt.connect(g);
    g.connect(sfxGain);
    osc.start(t);
    osc.stop(t + 0.75);
  }

  function sfxSecret() {
    var t = ctx.currentTime;
    // Slow rising shimmer: a gliding sine over a whisper of noise.
    var osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(520, t);
    osc.frequency.exponentialRampToValueAtTime(1560, t + 2.2);
    var g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.05, t + 0.3);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 2.4);
    osc.connect(g);
    g.connect(uiGain);
    osc.start(t);
    osc.stop(t + 2.5);

    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer("pink");
    var filt = ctx.createBiquadFilter();
    filt.type = "bandpass";
    filt.frequency.value = 2400;
    filt.Q.value = 4;
    var ng = ctx.createGain();
    ng.gain.setValueAtTime(0, t);
    ng.gain.linearRampToValueAtTime(0.02, t + 0.5);
    ng.gain.exponentialRampToValueAtTime(0.0001, t + 2.2);
    src.connect(filt);
    filt.connect(ng);
    ng.connect(uiGain);
    src.start(t);
    src.stop(t + 2.3);
  }

  function sfxPage() {
    var t = ctx.currentTime;
    // Soft paper-like swish: very short, very quiet filtered noise.
    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer("pink");
    var filt = ctx.createBiquadFilter();
    filt.type = "bandpass";
    filt.frequency.setValueAtTime(1400, t);
    filt.frequency.exponentialRampToValueAtTime(900, t + 0.2);
    filt.Q.value = 1.2;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.05, t + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
    src.connect(filt);
    filt.connect(g);
    g.connect(sfxGain);
    src.start(t);
    src.stop(t + 0.25);
  }

  function sfxWingbeat() {
    var t = ctx.currentTime;
    // A soft pair of low, breathy thumps - wings, not a bird, not loud.
    for (var i = 0; i < 2; i++) {
      var when = t + i * 0.18;
      var osc = ctx.createOscillator();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(90, when);
      osc.frequency.linearRampToValueAtTime(70, when + 0.1);
      var g = ctx.createGain();
      g.gain.setValueAtTime(0, when);
      g.gain.linearRampToValueAtTime(0.05, when + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, when + 0.16);
      var filt = ctx.createBiquadFilter();
      filt.type = "lowpass";
      filt.frequency.value = 500;
      osc.connect(filt);
      filt.connect(g);
      g.connect(sfxGain);
      osc.start(when);
      osc.stop(when + 0.2);
    }
  }

  function sfxGhost() {
    var t = ctx.currentTime;
    // A soft upward whole-tone shimmer, very quiet - the apparition.
    var osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(440, t);
    osc.frequency.linearRampToValueAtTime(494, t + 1.2);
    var g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.045, t + 0.3);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 2.4);
    var filt = ctx.createBiquadFilter();
    filt.type = "lowpass";
    filt.frequency.value = 1600;
    osc.connect(filt);
    filt.connect(g);
    g.connect(sfxGain);
    osc.start(t);
    osc.stop(t + 2.5);

    // A whisper of breath under the tone.
    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer("pink");
    var nf = ctx.createBiquadFilter();
    nf.type = "bandpass";
    nf.frequency.value = 2200;
    nf.Q.value = 5;
    var ng = ctx.createGain();
    ng.gain.setValueAtTime(0, t);
    ng.gain.linearRampToValueAtTime(0.012, t + 0.4);
    ng.gain.exponentialRampToValueAtTime(0.0001, t + 2.0);
    src.connect(nf);
    nf.connect(ng);
    ng.connect(sfxGain);
    src.start(t);
    src.stop(t + 2.1);
  }

  function sfxSplash() {
    var t = ctx.currentTime;
    // A short filtered-noise burst with a quick decay - water, not a wave.
    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer("white");
    var filt = ctx.createBiquadFilter();
    filt.type = "bandpass";
    filt.frequency.setValueAtTime(1200, t);
    filt.frequency.exponentialRampToValueAtTime(400, t + 0.3);
    filt.Q.value = 0.8;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.12, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);
    src.connect(filt);
    filt.connect(g);
    g.connect(sfxGain);
    src.start(t);
    src.stop(t + 0.45);
  }

  function sfxQuill() {
    var t = ctx.currentTime;
    // A short scratch of a quill on parchment.
    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer("white");
    var filt = ctx.createBiquadFilter();
    filt.type = "bandpass";
    filt.frequency.setValueAtTime(2600, t);
    filt.frequency.exponentialRampToValueAtTime(1800, t + 0.12);
    filt.Q.value = 8;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.05, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
    src.connect(filt);
    filt.connect(g);
    g.connect(sfxGain);
    src.start(t);
    src.stop(t + 0.22);
  }

  /* ----------------------------------------------------------------------
     Event SFX, one per scene cue. All wired from story.js via node.sfx,
     all connected to sfxGain, all quiet, all enveloped.
     ---------------------------------------------------------------------- */

  // A single shared helper: a colored-noise swish with attack + release,
  // its filter sweeping freqA -> freqB -> freqA across the duration.
  function noiseSwish(when, dur, attack, gainVal, noiseColor, freqA, freqB, q) {
    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer(
      noiseColor === "white" ? "white" : noiseColor === "pink" ? "pink" : "brown"
    );
    var filt = ctx.createBiquadFilter();
    filt.type = "lowpass";
    filt.frequency.setValueAtTime(freqA, when);
    filt.frequency.linearRampToValueAtTime(freqB, when + dur * 0.5);
    filt.frequency.linearRampToValueAtTime(freqA, when + dur);
    filt.Q.value = q || 0.8;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0, when);
    g.gain.linearRampToValueAtTime(gainVal, when + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    src.connect(filt);
    filt.connect(g);
    g.connect(sfxGain);
    src.start(when);
    src.stop(when + dur + 0.05);
    return { src: src, filter: filt, gain: g };
  }

  // eldemist/eldermist: the lighthouse bell, one deep stroke.
  function sfxBell() {
    var t = ctx.currentTime + 0.02;
    toneEnv(329.63, t, 2.8, 0.16, "sine", sfxGain);
    toneEnv(495.88, t + 0.015, 2.0, 0.06, "sine", sfxGain);
    toneEnv(1318.5, t + 0.01, 0.9, 0.02, "sine", sfxGain);
  }

  // eldemist/mangroves/humabon: a wave gathering and spending itself.
  function sfxWaves() {
    var t = ctx.currentTime + 0.02;
    noiseSwish(t, 2.6, 0.7, 0.2, "brown", 240, 560, 0.7);
    toneEnv(58, t + 0.35, 1.6, 0.08, "sine", sfxGain);
  }

  // eldemist: a heavy wooden door thudding open with a creak.
  function sfxDoor() {
    var t = ctx.currentTime + 0.02;
    var osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(88, t);
    osc.frequency.linearRampToValueAtTime(52, t + 0.14);
    var g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.16, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
    osc.connect(g);
    g.connect(sfxGain);
    osc.start(t);
    osc.stop(t + 0.35);
    // Creak on the hinge above the thud.
    var cr = ctx.createOscillator();
    cr.type = "sawtooth";
    cr.frequency.setValueAtTime(215, t + 0.1);
    cr.frequency.linearRampToValueAtTime(150, t + 0.55);
    var cf = ctx.createBiquadFilter();
    cf.type = "bandpass";
    cf.frequency.value = 480;
    cf.Q.value = 7;
    var cg = ctx.createGain();
    cg.gain.setValueAtTime(0, t + 0.1);
    cg.gain.linearRampToValueAtTime(0.05, t + 0.16);
    cg.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
    cr.connect(cf);
    cf.connect(cg);
    cg.connect(sfxGain);
    cr.start(t + 0.1);
    cr.stop(t + 0.65);
  }

  // mangroves/isla: leaves and fronds moving, three soft flutters.
  function sfxRustle() {
    var t = ctx.currentTime + 0.02;
    for (var i = 0; i < 3; i++) {
      noiseSwish(t + i * 0.16, 0.22, 0.03, 0.07 + i * 0.015, "white", 2400, 3400, 0.9);
    }
  }

  // mangroves/isla: something almost says a word.
  function sfxWhisper() {
    var t = ctx.currentTime + 0.02;
    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer("pink");
    var filt = ctx.createBiquadFilter();
    filt.type = "bandpass";
    filt.frequency.setValueAtTime(900, t);
    filt.frequency.linearRampToValueAtTime(1700, t + 0.6);
    filt.frequency.linearRampToValueAtTime(700, t + 1.5);
    filt.Q.value = 3;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.05, t + 0.35);
    g.gain.linearRampToValueAtTime(0.03, t + 1.0);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.6);
    src.connect(filt);
    filt.connect(g);
    g.connect(sfxGain);
    src.start(t);
    src.stop(t + 1.7);
  }

  // datu: one war drum struck hard.
  function sfxDrum() {
    var t = ctx.currentTime + 0.02;
    var osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(96, t);
    osc.frequency.exponentialRampToValueAtTime(52, t + 0.22);
    var g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.22, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.42);
    osc.connect(g);
    g.connect(sfxGain);
    osc.start(t);
    osc.stop(t + 0.5);
    noiseSwish(t, 0.12, 0.01, 0.05, "brown", 300, 500, 1);
  }

  // datu/babaylan/humabon: a struck gong, long decay.
  function sfxGong() {
    var t = ctx.currentTime + 0.02;
    toneEnv(98.0, t, 3.2, 0.16, "sine", sfxGain);
    toneEnv(147.0, t + 0.02, 2.4, 0.08, "triangle", sfxGain);
    toneEnv(219.5, t + 0.02, 1.6, 0.045, "sine", sfxGain);
  }

  // datu: steel on steel, an FM clash.
  function sfxSword() {
    var t = ctx.currentTime + 0.02;
    [
      [2200, 0],
      [1380, 0.09],
    ].forEach(function (strike) {
      var carrier = ctx.createOscillator();
      carrier.type = "sine";
      carrier.frequency.value = strike[0];
      var mod = ctx.createOscillator();
      mod.type = "sine";
      mod.frequency.value = strike[0] * 3.1;
      var modGain = ctx.createGain();
      modGain.gain.setValueAtTime(strike[0] * 1.6, t + strike[1]);
      modGain.gain.exponentialRampToValueAtTime(strike[0] * 0.05, t + strike[1] + 0.16);
      mod.connect(modGain);
      modGain.connect(carrier.frequency);
      var hp = ctx.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.value = 1100;
      var g = ctx.createGain();
      g.gain.setValueAtTime(0, t + strike[1]);
      g.gain.linearRampToValueAtTime(0.09, t + strike[1] + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t + strike[1] + 0.2);
      carrier.connect(hp);
      hp.connect(g);
      g.connect(sfxGain);
      carrier.start(t + strike[1]);
      mod.start(t + strike[1]);
      carrier.stop(t + strike[1] + 0.25);
      mod.stop(t + strike[1] + 0.25);
    });
  }

  // datu/humabon: an arrow leaving the string, a thin passing hiss.
  function sfxArrow() {
    var t = ctx.currentTime + 0.02;
    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer("white");
    var filt = ctx.createBiquadFilter();
    filt.type = "bandpass";
    filt.frequency.setValueAtTime(500, t);
    filt.frequency.linearRampToValueAtTime(2600, t + 0.28);
    filt.frequency.linearRampToValueAtTime(650, t + 0.55);
    filt.Q.value = 2.4;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.12, t + 0.2);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.58);
    src.connect(filt);
    filt.connect(g);
    g.connect(sfxGain);
    src.start(t);
    src.stop(t + 0.62);
  }

  // babaylan: two low voices in unison-fifth, formant-filtered.
  function sfxChant() {
    var t = ctx.currentTime + 0.02;
    [
      [174.6, 0],
      [261.6, 0.28],
    ].forEach(function (voice) {
      var osc = ctx.createOscillator();
      osc.type = "sawtooth";
      osc.frequency.value = voice[0];
      var vib = ctx.createOscillator();
      vib.frequency.value = 5.2;
      var vibGain = ctx.createGain();
      vibGain.gain.value = 3.5;
      vib.connect(vibGain);
      vibGain.connect(osc.frequency);
      var band = ctx.createBiquadFilter();
      band.type = "bandpass";
      band.frequency.value = 620;
      band.Q.value = 2.2;
      var lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 1500;
      var g = ctx.createGain();
      g.gain.setValueAtTime(0, t + voice[1]);
      g.gain.linearRampToValueAtTime(0.05, t + voice[1] + 0.5);
      g.gain.setValueAtTime(0.05, t + voice[1] + 1.4);
      g.gain.exponentialRampToValueAtTime(0.0001, t + voice[1] + 2.4);
      osc.connect(band);
      band.connect(lp);
      lp.connect(g);
      g.connect(sfxGain);
      osc.start(t + voice[1]);
      vib.start(t + voice[1]);
      osc.stop(t + voice[1] + 2.5);
      vib.stop(t + voice[1] + 2.5);
    });
  }

  // babaylan/whitelady: distant thunder, a low swell and rumble.
  function sfxThunder() {
    var t = ctx.currentTime + 0.02;
    noiseSwish(t, 3.0, 0.3, 0.16, "brown", 130, 240, 0.8);
    var osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(44, t + 0.1);
    osc.frequency.linearRampToValueAtTime(31, t + 2.2);
    var g = ctx.createGain();
    g.gain.setValueAtTime(0, t + 0.1);
    g.gain.linearRampToValueAtTime(0.14, t + 0.5);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 2.6);
    osc.connect(g);
    g.connect(sfxGain);
    osc.start(t + 0.1);
    osc.stop(t + 2.7);
  }

  // babaylan: a gust that arrives and passes.
  function sfxWind() {
    var t = ctx.currentTime + 0.02;
    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer("brown");
    var filt = ctx.createBiquadFilter();
    filt.type = "bandpass";
    filt.frequency.setValueAtTime(300, t);
    filt.frequency.linearRampToValueAtTime(880, t + 1.1);
    filt.frequency.linearRampToValueAtTime(340, t + 2.2);
    filt.Q.value = 1.3;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.12, t + 0.9);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 2.2);
    src.connect(filt);
    filt.connect(g);
    g.connect(sfxGain);
    src.start(t);
    src.stop(t + 2.3);
  }

  // manananggal: one loud heartbeat, close and slow.
  function sfxHeartbeat() {
    var t = ctx.currentTime + 0.02;
    [
      [0, 1.6, 0.3, 0.26],
      [0.19, 1.45, 0.22, 0.2],
    ].forEach(function (beat) {
      var osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(58 * beat[1], t + beat[0]);
      osc.frequency.exponentialRampToValueAtTime(52, t + beat[0] + 0.06);
      var g = ctx.createGain();
      g.gain.setValueAtTime(0, t + beat[0]);
      g.gain.linearRampToValueAtTime(beat[2] * 0.9, t + beat[0] + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + beat[0] + beat[3]);
      osc.connect(g);
      g.connect(sfxGain);
      osc.start(t + beat[0]);
      osc.stop(t + beat[0] + beat[3] + 0.05);
    });
  }

  // manananggal: the house or the branch under a settling weight.
  function sfxCreak() {
    var t = ctx.currentTime + 0.02;
    var osc = ctx.createOscillator();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(250, t);
    osc.frequency.linearRampToValueAtTime(105, t + 0.7);
    var filt = ctx.createBiquadFilter();
    filt.type = "bandpass";
    filt.frequency.value = 680;
    filt.Q.value = 9;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.06, t + 0.05);
    g.gain.linearRampToValueAtTime(0.03, t + 0.4);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.78);
    osc.connect(filt);
    filt.connect(g);
    g.connect(sfxGain);
    osc.start(t);
    osc.stop(t + 0.85);
  }

  // manananggal: tsinelas scuffing on packed earth, twice, soft.
  function sfxTsinelas() {
    var t = ctx.currentTime + 0.02;
    noiseSwish(t, 0.16, 0.03, 0.06, "pink", 1100, 1700, 1.6);
    noiseSwish(t + 0.22, 0.16, 0.03, 0.05, "pink", 1000, 1500, 1.6);
  }

  // whitelady: the rain suddenly hammering.
  function sfxRainHeavy() {
    var t = ctx.currentTime + 0.02;
    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer("pink");
    var hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 500;
    var lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 3600;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.2, t + 0.8);
    g.gain.setValueAtTime(0.2, t + 1.8);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 3.2);
    src.connect(hp);
    hp.connect(lp);
    lp.connect(g);
    g.connect(sfxGain);
    src.start(t);
    src.stop(t + 3.3);
  }

  // whitelady: the jeepney engine coughing up through its gears.
  function sfxJeepney() {
    var t = ctx.currentTime + 0.02;
    [
      [52, 0],
      [104, 0],
    ].forEach(function (part) {
      var osc = ctx.createOscillator();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(part[0], t);
      osc.frequency.setValueAtTime(part[0], t + 1.2);
      osc.frequency.linearRampToValueAtTime(part[0] * 1.12, t + 1.55);
      var lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 320;
      var g = ctx.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.09, t + 0.35);
      g.gain.setValueAtTime(0.09, t + 1.6);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 2.4);
      osc.connect(lp);
      lp.connect(g);
      g.connect(sfxGain);
      osc.start(t);
      osc.stop(t + 2.5);
    });
  }

  // whitelady: the parish church bell, bright and FM-partialled.
  function sfxChurchbell() {
    var t = ctx.currentTime + 0.02;
    fmBell(sfxGain, t, 587.33, 0.12, 3.0, 2.76, 1.5);
    fmBell(sfxGain, t + 0.02, 880.0, 0.06, 2.2, 2.4, 1.2);
    fmBell(sfxGain, t + 0.03, 1174.7, 0.035, 1.6, 3.1, 1.1);
  }

  // isla: paddles knocking a wooden outrigger, three strokes.
  function sfxOutrigger() {
    var t = ctx.currentTime + 0.02;
    [0, 0.5, 1.05].forEach(function (at, i) {
      // splash of the blade
      var src = ctx.createBufferSource();
      src.buffer = noiseBuffer("white");
      var filt = ctx.createBiquadFilter();
      filt.type = "bandpass";
      filt.frequency.setValueAtTime(1000 - i * 90, t + at);
      filt.frequency.exponentialRampToValueAtTime(420, t + at + 0.24);
      filt.Q.value = 0.9;
      var g = ctx.createGain();
      g.gain.setValueAtTime(0, t + at);
      g.gain.linearRampToValueAtTime(0.09, t + at + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + at + 0.3);
      src.connect(filt);
      filt.connect(g);
      g.connect(sfxGain);
      src.start(t + at);
      src.stop(t + at + 0.34);
      // knock on the wood
      toneEnv(310 - i * 20, t + at + 0.05, 0.09, 0.07, "triangle", sfxGain);
    });
  }

  // isla: the jungle speaking at once, a burst of scattered chirps.
  function sfxJungleNight() {
    var t = ctx.currentTime + 0.02;
    var count = 6 + Math.floor(Math.random() * 3);
    for (var i = 0; i < count; i++) {
      var at = i * (0.12 + Math.random() * 0.09);
      var base = 3400 + Math.random() * 1800;
      var osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(base, t + at);
      osc.frequency.linearRampToValueAtTime(base * 1.12, t + at + 0.035);
      var g = ctx.createGain();
      g.gain.setValueAtTime(0, t + at);
      g.gain.linearRampToValueAtTime(0.045, t + at + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + at + 0.055);
      osc.connect(g);
      g.connect(sfxGain);
      osc.start(t + at);
      osc.stop(t + at + 0.07);
    }
  }

  // isla: dry bones clattering, five short high wood clicks.
  function sfxBone() {
    var t = ctx.currentTime + 0.02;
    for (var i = 0; i < 5; i++) {
      var at = i * (0.08 + Math.random() * 0.1);
      var osc = ctx.createOscillator();
      osc.type = "triangle";
      osc.frequency.value = 1900 + Math.random() * 800;
      var filt = ctx.createBiquadFilter();
      filt.type = "bandpass";
      filt.frequency.value = 2100;
      filt.Q.value = 5;
      var g = ctx.createGain();
      g.gain.setValueAtTime(0, t + at);
      g.gain.linearRampToValueAtTime(0.09, t + at + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t + at + 0.06);
      osc.connect(filt);
      filt.connect(g);
      g.connect(sfxGain);
      osc.start(t + at);
      osc.stop(t + at + 0.08);
    }
  }

  // humabon: a crowd murmuring and swelling.
  function sfxCrowd() {
    var t = ctx.currentTime + 0.02;
    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer("white");
    var filt = ctx.createBiquadFilter();
    filt.type = "bandpass";
    filt.frequency.setValueAtTime(760, t);
    filt.frequency.linearRampToValueAtTime(980, t + 1.2);
    filt.Q.value = 0.6;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.11, t + 0.9);
    g.gain.setValueAtTime(0.11, t + 1.5);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 2.6);
    src.connect(filt);
    filt.connect(g);
    g.connect(sfxGain);
    src.start(t);
    src.stop(t + 2.7);
  }

  // humabon/pigafetta: a ship cannon, one deep overcharged boom.
  function sfxCannon() {
    var t = ctx.currentTime + 0.02;
    var osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(46, t);
    osc.frequency.exponentialRampToValueAtTime(27, t + 0.8);
    var g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.26, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.2);
    osc.connect(g);
    g.connect(sfxGain);
    osc.start(t);
    osc.stop(t + 1.3);
    noiseSwish(t, 1.5, 0.015, 0.2, "brown", 105, 200, 0.7);
  }

  // pigafetta: the hull working, two slow bends.
  function sfxShipCreak() {
    var t = ctx.currentTime + 0.02;
    [
      [95, 70, 0],
      [82, 61, 0.5],
    ].forEach(function (bend) {
      var osc = ctx.createOscillator();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(bend[0], t + bend[2]);
      osc.frequency.linearRampToValueAtTime(bend[1], t + bend[2] + 0.38);
      var filt = ctx.createBiquadFilter();
      filt.type = "bandpass";
      filt.frequency.value = 300;
      filt.Q.value = 7;
      var g = ctx.createGain();
      g.gain.setValueAtTime(0, t + bend[2]);
      g.gain.linearRampToValueAtTime(0.07, t + bend[2] + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0001, t + bend[2] + 0.45);
      osc.connect(filt);
      filt.connect(g);
      g.connect(sfxGain);
      osc.start(t + bend[2]);
      osc.stop(t + bend[2] + 0.5);
    });
  }

  // pigafetta: the ship's bell, two bright strikes.
  function sfxShipBell() {
    var t = ctx.currentTime + 0.02;
    [0, 0.42].forEach(function (at, i) {
      fmBell(sfxGain, t + at, 880.0, 0.1 - i * 0.02, 1.8, 2.76, 1.3);
      fmBell(sfxGain, t + at + 0.01, 1318.5, 0.04 - i * 0.008, 1.3, 2.4, 1.0);
    });
  }

  var SFX = {
    // UI cues (uiGain)
    choice: sfxChoice,
    unlock: sfxUnlock,
    fail: sfxFail,
    secret: sfxSecret,
    // Event cues (sfxGain), wired from node.sfx in story.js
    page: sfxPage,
    wingbeat: sfxWingbeat,
    ghost: sfxGhost,
    splash: sfxSplash,
    quill: sfxQuill,
    bell: sfxBell,
    waves: sfxWaves,
    door: sfxDoor,
    rustle: sfxRustle,
    whisper: sfxWhisper,
    drum: sfxDrum,
    gong: sfxGong,
    sword: sfxSword,
    arrow: sfxArrow,
    chant: sfxChant,
    thunder: sfxThunder,
    wind: sfxWind,
    heartbeat: sfxHeartbeat,
    creak: sfxCreak,
    tsinelas: sfxTsinelas,
    "rain-heavy": sfxRainHeavy,
    jeepney: sfxJeepney,
    churchbell: sfxChurchbell,
    outrigger: sfxOutrigger,
    "jungle-night": sfxJungleNight,
    bone: sfxBone,
    crowd: sfxCrowd,
    cannon: sfxCannon,
    "ship-creak": sfxShipCreak,
    "ship-bell": sfxShipBell,
  };

  function playSfx(name) {
    if (!ctx || muted) return;
    var fn = SFX[name];
    if (!fn) return;
    try {
      fn();
    } catch (err) {
      /* never let audio break the game */
    }
  }

  /* ======================================================================
     Public API
     ====================================================================== */

  muted = readPref().muted;

  window.SRAudio = {
    init: init,
    setMuted: setMuted,
    isMuted: isMuted,
    playAmbient: playAmbient,
    stopAmbient: stopAmbient,
    playSfx: playSfx,
    setMood: setMood,
    setTheme: playAmbient,
  };

  bootOnGesture();
})();

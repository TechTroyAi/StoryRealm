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
 *   init()         - call on the first user gesture (mobile autoplay rule)
 *   setMuted(bool) - mute/unmute, persisted to localStorage
 *   isMuted()      - current mute state
 *   playAmbient(id)- start/switch the looping bed for a story id
 *   stopAmbient()  - fade the bed out (e.g. returning to the picker)
 *   playSfx(name)  - "choice" | "unlock" | "fail" | "secret" | "page" |
 *                    "wingbeat" | "ghost" | "splash" | "quill"
 *   setTheme(name) - alias for playAmbient, kept for the spec
 *
 * No-emo-dash rule applies: comments use hyphens only.
 */

(function () {
  "use strict";

  var PREF_KEY = "storyrealm:audio:v1";
  var AC = window.AudioContext || window.webkitAudioContext;

  var MASTER_AMBIENT = 0.25; // ambient bed volume
  var MASTER_SFX = 0.15; // one-shot sfx volume
  var FADE_TIME = 1.4; // seconds to fade between beds

  var REDUCED_MOTION =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var ctx = null;
  var masterGain = null;
  var ambientGain = null;
  var sfxGain = null;

  var muted = true; // default muted on first visit
  var currentBed = null; // active bed controller
  var currentBedId = null;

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
    var timers = [];
    var bedGain = ctx.createGain();
    bedGain.gain.value = 0;
    bedGain.connect(ambientGain);

    // Low wind: brown noise through a moving lowpass.
    var wind = noiseLoop("brown", 340, 0.6);
    var windGain = ctx.createGain();
    windGain.gain.value = 0.55;
    wind.filter.connect(windGain);
    windGain.connect(bedGain);
    nodes.push(wind.src);
    var windLfo = slowLFO(0.07, REDUCED_MOTION ? 40 : 110, wind.filter.frequency);
    nodes.push(windLfo.osc);

    // Soft slow pulse around 60Hz that breathes.
    var pulse = ctx.createOscillator();
    pulse.type = "sine";
    pulse.frequency.value = 60;
    var pulseGain = ctx.createGain();
    pulseGain.gain.value = 0.06;
    pulse.connect(pulseGain);
    pulseGain.connect(bedGain);
    nodes.push(pulse);
    var pulseLfo = slowLFO(0.6, REDUCED_MOTION ? 0.015 : 0.03, pulseGain.gain);
    nodes.push(pulseLfo.osc);

    // Distant fog-bell roughly every 18 seconds.
    timers.push(
      scheduleRecurring(function () {
        if (!currentBed || currentBedId !== "eldermist") return;
        chime(523.25, ctx.currentTime + 0.02, 0.05, 2.6, "sine", bedGain);
      }, REDUCED_MOTION ? 18000 : 18000 + Math.floor(Math.random() * 3000))
    );

    return {
      start: function () {
        fadeTarget(bedGain.gain, ctx.currentTime, 1, 1.0);
        wind.src.start();
        pulse.start();
      },
      stop: function () {
        var t = ctx.currentTime;
        fadeTarget(bedGain.gain, t, 0, FADE_TIME);
        timers.forEach(function (tm) {
          window.clearInterval(tm);
        });
        try {
          wind.src.stop(t + FADE_TIME + 0.2);
          pulse.stop(t + FADE_TIME + 0.2);
          windLfo.osc.stop(t + FADE_TIME + 0.2);
          pulseLfo.osc.stop(t + FADE_TIME + 0.2);
        } catch (err) {
          /* already stopped */
        }
      },
    };
  }

  function mangrovesBed() {
    var nodes = [];
    var timers = [];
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

    // Low drum heartbeat ~50-70 BPM.
    var heartbeat = ctx.createOscillator();
    heartbeat.type = "sine";
    heartbeat.frequency.value = 55;
    var hbGain = ctx.createGain();
    hbGain.gain.value = 0.08;
    heartbeat.connect(hbGain);
    hbGain.connect(bedGain);
    nodes.push(heartbeat);
    var hbLfo = slowLFO(0.55, REDUCED_MOTION ? 0.02 : 0.04, hbGain.gain);
    nodes.push(hbLfo.osc);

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
        heartbeat.start();
      },
      stop: function () {
        var t = ctx.currentTime;
        fadeTarget(bedGain.gain, t, 0, FADE_TIME);
        timers.forEach(function (tm) {
          window.clearInterval(tm);
        });
        try {
          waves.src.stop(t + FADE_TIME + 0.2);
          heartbeat.stop(t + FADE_TIME + 0.2);
          wavesLfo.osc.stop(t + FADE_TIME + 0.2);
          wavesGainLfo.osc.stop(t + FADE_TIME + 0.2);
          hbLfo.osc.stop(t + FADE_TIME + 0.2);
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

    // Low night wind: brown noise, moving lowpass, very quiet.
    var wind = noiseLoop("brown", 260, 0.7);
    var windGain = ctx.createGain();
    windGain.gain.value = 0.45;
    wind.filter.connect(windGain);
    windGain.connect(bedGain);
    nodes.push(wind.src);
    var windLfo = slowLFO(0.05, REDUCED_MOTION ? 40 : 90, wind.filter.frequency);
    nodes.push(windLfo.osc);

    // Slow heartbeat ~45-55 BPM that breathes.
    var heartbeat = ctx.createOscillator();
    heartbeat.type = "sine";
    heartbeat.frequency.value = 50;
    var hbGain = ctx.createGain();
    hbGain.gain.value = 0.07;
    heartbeat.connect(hbGain);
    hbGain.connect(bedGain);
    nodes.push(heartbeat);
    var hbLfo = slowLFO(0.5, REDUCED_MOTION ? 0.02 : 0.04, hbGain.gain);
    nodes.push(hbLfo.osc);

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
        heartbeat.start();
      },
      stop: function () {
        var t = ctx.currentTime;
        fadeTarget(bedGain.gain, t, 0, FADE_TIME);
        timers.forEach(function (tm) {
          window.clearInterval(tm);
        });
        try {
          wind.src.stop(t + FADE_TIME + 0.2);
          heartbeat.stop(t + FADE_TIME + 0.2);
          windLfo.osc.stop(t + FADE_TIME + 0.2);
          hbLfo.osc.stop(t + FADE_TIME + 0.2);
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

    // Faint engine hum: a low sawtooth through a lowpass, barely there.
    var engine = ctx.createOscillator();
    engine.type = "sawtooth";
    engine.frequency.value = 55;
    var engineGain = ctx.createGain();
    engineGain.gain.value = 0.05;
    var engineFilter = ctx.createBiquadFilter();
    engineFilter.type = "lowpass";
    engineFilter.frequency.value = 260;
    engine.connect(engineFilter);
    engineFilter.connect(engineGain);
    engineGain.connect(bedGain);
    nodes.push(engine);
    var engineLfo = slowLFO(0.4, REDUCED_MOTION ? 0.008 : 0.018, engineGain.gain);
    nodes.push(engineLfo.osc);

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

    // A single wooden percussion tick every 12-20 seconds (hollow log/bamboo).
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
    var timers = [];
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

    // Deep rhythmic gong pulse every 8-12 seconds (sine + triangle, long decay).
    timers.push(
      scheduleRecurring(function () {
        if (!currentBed || currentBedId !== "humabon") return;
        var t = ctx.currentTime;
        chime(110.0, t + 0.02, 0.05, 3.5, "sine", bedGain);
        chime(165.0, t + 0.05, 0.025, 2.8, "triangle", bedGain);
      }, REDUCED_MOTION ? 12000 : 8000 + Math.floor(Math.random() * 4000))
    );

    // Bamboo-flute-like tones: a short pentatonic motif with vibrato, sparse.
    var FUTE = [392.0, 440.0, 523.25, 587.33];
    timers.push(
      scheduleRecurring(function () {
        if (!currentBed || currentBedId !== "humabon") return;
        var t = ctx.currentTime;
        var osc = ctx.createOscillator();
        osc.type = "triangle";
        var base = FUTE[Math.floor(Math.random() * FUTE.length)];
        osc.frequency.setValueAtTime(base, t + 0.02);
        // slow vibrato via a low-frequency LFO on the oscillator frequency
        var vib = ctx.createOscillator();
        vib.frequency.value = 5.0;
        var vibGain = ctx.createGain();
        vibGain.gain.value = 6.0;
        vib.connect(vibGain);
        vibGain.connect(osc.frequency);
        var g = ctx.createGain();
        g.gain.setValueAtTime(0, t + 0.02);
        g.gain.linearRampToValueAtTime(0.022, t + 0.5);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 2.2);
        var filt = ctx.createBiquadFilter();
        filt.type = "lowpass";
        filt.frequency.value = 1400;
        osc.connect(filt);
        filt.connect(g);
        g.connect(bedGain);
        osc.start(t + 0.02);
        vib.start(t + 0.02);
        osc.stop(t + 2.3);
        vib.stop(t + 2.3);
      }, REDUCED_MOTION ? 22000 : 14000 + Math.floor(Math.random() * 6000))
    );

    // Distant crowd chatter: filtered white noise through a bandpass, sparse.
    timers.push(
      scheduleRecurring(function () {
        if (!currentBed || currentBedId !== "humabon") return;
        var t = ctx.currentTime;
        var src = ctx.createBufferSource();
        src.buffer = noiseBuffer("white");
        var filt = ctx.createBiquadFilter();
        filt.type = "bandpass";
        filt.frequency.value = 900;
        filt.Q.value = 0.8;
        var g = ctx.createGain();
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(0.008, t + 0.3);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
        src.connect(filt);
        filt.connect(g);
        g.connect(bedGain);
        src.start(t);
        src.stop(t + 1.5);
      }, REDUCED_MOTION ? 30000 : 18000 + Math.floor(Math.random() * 9000))
    );

    return {
      start: function () {
        fadeTarget(bedGain.gain, ctx.currentTime, 0.8, 1.4);
        waves.src.start();
      },
      stop: function () {
        var t = ctx.currentTime;
        fadeTarget(bedGain.gain, t, 0, FADE_TIME);
        timers.forEach(function (tm) {
          window.clearInterval(tm);
        });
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

  function pigafettaBed() {
    var nodes = [];
    var timers = [];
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
    timers.push(
      scheduleRecurring(function () {
        if (!currentBed || currentBedId !== "pigafetta") return;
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
      }, REDUCED_MOTION ? 20000 : 10000 + Math.floor(Math.random() * 10000))
    );

    // Quill on parchment: a short filtered noise scratch, very quiet.
    timers.push(
      scheduleRecurring(function () {
        if (!currentBed || currentBedId !== "pigafetta") return;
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
      }, REDUCED_MOTION ? 6000 : 3500 + Math.floor(Math.random() * 3500))
    );

    // A single church-bell-like tone every 30-40 seconds (two sine partials).
    timers.push(
      scheduleRecurring(function () {
        if (!currentBed || currentBedId !== "pigafetta") return;
        var t = ctx.currentTime;
        chime(523.25, t + 0.02, 0.035, 2.8, "sine", bedGain);
        chime(784.0, t + 0.05, 0.02, 2.4, "sine", bedGain);
      }, REDUCED_MOTION ? 40000 : 30000 + Math.floor(Math.random() * 10000))
    );

    return {
      start: function () {
        fadeTarget(bedGain.gain, ctx.currentTime, 0.75, 1.4);
        sea.src.start();
      },
      stop: function () {
        var t = ctx.currentTime;
        fadeTarget(bedGain.gain, t, 0, FADE_TIME);
        timers.forEach(function (tm) {
          window.clearInterval(tm);
        });
        try {
          sea.src.stop(t + FADE_TIME + 0.2);
          seaLfo.osc.stop(t + FADE_TIME + 0.2);
          seaGainLfo.osc.stop(t + FADE_TIME + 0.2);
        } catch (err) {
          /* already stopped */
        }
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
  }

  /* ======================================================================
     SFX one-shots (connected to sfxGain)
     ====================================================================== */

  function toneEnv(freq, start, dur, gainVal, type) {
    var osc = ctx.createOscillator();
    osc.type = type || "sine";
    osc.frequency.value = freq;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0, start);
    g.gain.linearRampToValueAtTime(gainVal, start + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    osc.connect(g);
    g.connect(sfxGain);
    osc.start(start);
    osc.stop(start + dur + 0.1);
  }

  function sfxChoice() {
    var t = ctx.currentTime;
    toneEnv(440, t, 0.09, 0.14, "triangle");
    toneEnv(660, t + 0.05, 0.08, 0.1, "sine");
  }

  function sfxUnlock() {
    var t = ctx.currentTime;
    // Soft two-note chime.
    toneEnv(523.25, t, 0.5, 0.12, "sine");
    toneEnv(659.25, t + 0.18, 0.7, 0.11, "sine");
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
    g.connect(sfxGain);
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
    ng.connect(sfxGain);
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

  var SFX = {
    choice: sfxChoice,
    unlock: sfxUnlock,
    fail: sfxFail,
    secret: sfxSecret,
    page: sfxPage,
    wingbeat: sfxWingbeat,
    ghost: sfxGhost,
    splash: sfxSplash,
    quill: sfxQuill,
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
    setTheme: playAmbient,
  };

  bootOnGesture();
})();

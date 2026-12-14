// The UI owns the user's preference and decides when the garden is visible.
;(() => {
  'use strict';

  // Each band has a centre frequency, Q, level and stereo position.
  const beds = {
    spring: [[380, .85, .071, -.33], [1220, 1.7, .036, .29], [3500, 1, .011, -.24]],
    summer: [[510, .74, .069, .3], [1800, 2, .018, -.37], [3450, 18, .022, .12]],
    autumn: [[295, .8, .067, -.24], [1350, 1, .028, .3], [4400, 1.1, .017, -.32]],
    winter: [[160, .71, .13, .26], [377, 3, .06, -.26], [995, .85, .016, .2]],
    geeker: [[265, .85, .068, -.24], [980, 1.6, .023, .21]],
    hacker: [[138, 1, .11, .17], [550, 2, .046, -.24], [1230, 4, .018, .24]]
  };
  const mood = {
    morning: [6100, .94], day: [7800, 1], sunset: [4600, .86], night: [3150, .74]
  };
  const random = (min, max) => min + Math.random() * (max - min);
  let theme = 'spring', time = 'day', volume = .5, active = false, enabled = false;
  let ctx, noise, tone, master, scene, sleepTimer, nextRipple = 0;

  function init() {
    const Context = window.AudioContext || window.webkitAudioContext;
    ctx = new Context({ latencyHint: 'playback' });
    master = ctx.createGain();
    master.gain.value = 0;
    tone = ctx.createBiquadFilter();
    tone.type = 'lowpass';
    tone.Q.value = -3;
    tone.connect(master).connect(ctx.destination);

    // Share one small noise buffer. Each layer reads at its own rate and offset.
    noise = ctx.createBuffer(1, 6 * 22050, 22050);
    const samples = noise.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = random(-1, 1);
  }

  function breeze(hz, q) {
    const source = ctx.createBufferSource();
    source.buffer = noise;
    source.loop = true;
    source.playbackRate.value = random(.92, 1.08);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = hz;
    filter.Q.value = q;
    source.connect(filter);
    return { source, output: filter };
  }

  function sine(hz) {
    const source = ctx.createOscillator();
    source.frequency.value = hz;
    return { source, output: source };
  }

  function channel(output, bus, pan) {
    const gain = ctx.createGain();
    const stereo = ctx.createStereoPanner();
    stereo.pan.value = pan;
    output.connect(gain).connect(stereo).connect(bus);
    return gain.gain;
  }

  // Keep short accents on the audio clock, including their release tails.
  function accent(bus, voice, start, peak, attack, decay, pan, endHz) {
    const gain = channel(voice.output, bus, pan);
    gain.setValueAtTime(0, start);
    gain.linearRampToValueAtTime(peak, start + attack);
    gain.exponentialRampToValueAtTime(.00001, start + attack + decay);
    if (endHz) {
      const pitch = voice.source.frequency;
      pitch.setValueAtTime(pitch.value, start);
      pitch.exponentialRampToValueAtTime(endHz, start + attack + decay * .24);
    }
    voice.source.start(start, random(0, 5));
    voice.source.stop(start + attack + decay);
  }

  const details = {
    spring(bus, at, pan) {
      for (let i = 0; i < 5; i++) {
        const hz = random(520, 1080);
        accent(bus, sine(hz), at + i * random(.06, .16), .004, .012, .12, pan, hz * 1.35);
      }
      return random(1.4, 4.8);
    },
    summer(bus, at, pan) {
      const hz = random(2650, 3400);
      for (let i = 0; i < 4; i++) {
        accent(bus, breeze(hz + 15 * i, 40), at + i * .082, .11, .016, .091, pan);
      }
      return random(1, 3.5);
    },
    autumn(bus, at, pan) {
      for (let i = 0; i < 8; i++) {
        accent(bus, breeze(random(2200, 5700), 2), at + i * .067,
          random(.014, .044), random(.01, .06), .29, pan * (1 - i / 10));
      }
      return random(3, 8);
    },
    geeker(bus, at, pan) {
      for (let i = 0; i < 2; i++) {
        const start = at + i * .124;
        accent(bus, breeze(1100, 2), start, .035, .005, .068, pan);
        accent(bus, sine(random(215, 265)), start, .009, .003, .073, pan, 132);
      }
      return random(18, 42);
    }
  };

  function beginScene(name) {
    const bus = ctx.createGain();
    bus.connect(tone);
    bus.gain.value = 0;
    bus.gain.setTargetAtTime(1, ctx.currentTime, .24);
    const sources = [];

    function layer({ source, output }, level, pan) {
      const gain = channel(output, bus, pan);
      gain.value = level;
      const drift = sine(random(.05, .21)).source;
      const depth = ctx.createGain();
      depth.gain.value = level * (source.buffer ? .36 : .13);
      drift.connect(depth).connect(gain);
      source.start(ctx.currentTime, random(0, 5));
      drift.start();
      sources.push(source, drift);
    }

    for (const [hz, q, level, pan] of beds[name]) layer(breeze(hz, q), level, pan);
    if (name === 'geeker') {
      layer(sine(110), .009, -.12);
      layer(sine(164.9), .005, .15);
    }
    if (name === 'hacker') {
      layer(sine(73.4), .012, -.08);
      layer(sine(146.95), .006, .13);
    }

    let timer;
    function schedule(delay) {
      if (!details[name]) return;
      timer = setTimeout(() => {
        schedule(details[name](bus, ctx.currentTime + .04, random(-.55, .55)));
      }, delay * 1000);
    }
    schedule(name === 'geeker' ? random(10, 22) : random(.8, 2.4));
    return {
      name,
      stop() {
        clearTimeout(timer);
        const now = ctx.currentTime;
        bus.gain.setTargetAtTime(0, now, .08);
        bus.gain.setValueAtTime(0, now + .65);
        for (const source of sources) source.stop(now + .65);
        sources[0].onended = () => bus.disconnect();
      }
    };
  }

  function audible() {
    return enabled && active && volume > 0;
  }

  function sync() {
    if (!ctx || ctx.state === 'closed') return;
    clearTimeout(sleepTimer);
    const now = ctx.currentTime;
    const [cutoff, level] = mood[time];
    master.gain.cancelScheduledValues(now);
    if (!audible()) {
      master.gain.setTargetAtTime(0, now, .035);
      master.gain.setValueAtTime(0, now + .28);
      scene?.stop();
      scene = null;
      sleepTimer = setTimeout(() => {
        if (!audible() && ctx.state === 'running') {
          // A visitor may have returned while the audio thread was suspending.
          ctx.suspend().then(() => {
            if (audible()) return ctx.resume();
          }).catch(() => {});
        }
      }, 750);
      return;
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
    tone.frequency.setTargetAtTime(cutoff, now, .2);
    master.gain.setTargetAtTime(volume * level, now, .055);
    if (scene?.name !== theme) {
      scene?.stop();
      scene = beginScene(theme);
    }
  }

  window.gardenSound = {
    get enabled() { return enabled; },
    async enable() {
      try {
        if (!ctx || ctx.state === 'closed') {
          scene?.stop();
          scene = null;
          nextRipple = 0;
          init();
        }
        enabled = true;
        await ctx.resume();
        if (enabled) sync();
        return enabled;
      } catch {
        enabled = false;
        return false;
      }
    },
    disable() {
      enabled = false;
      sync();
    },
    update(options = {}) {
      const unchanged = theme === (options.theme ?? theme) && time === (options.time ?? time)
        && volume === (options.volume ?? volume) && active === (options.active ?? active);
      if (unchanged) return;
      if (Object.hasOwn(beds, options.theme)) theme = options.theme;
      if (Object.hasOwn(mood, options.time)) time = options.time;
      if (Number.isFinite(options.volume)) volume = Math.max(0, Math.min(1, options.volume));
      if (typeof options.active === 'boolean') active = options.active;
      sync();
    },
    ripple() {
      if (!audible() || !ctx || ctx.state !== 'running' || ctx.currentTime < nextRipple) return;
      const now = ctx.currentTime + .01;
      nextRipple = now + .16;
      const hz = random(405, 535);
      accent(tone, sine(hz), now, .039, .009, .32, -.16, hz * 1.85);
      accent(tone, sine(hz * 1.48), now + .07, .016, .008, .28, .21, hz * 2.3);
    }
  };
})();
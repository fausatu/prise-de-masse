// Rythme des séances. Tout est fabriqué par l'app, note par note : aucun fichier, aucun morceau existant, donc aucun droit.
// Niveaux : 0 on souffle, 1 on travaille, 2 dernière série
const RYTHME = (() => {
  const hz = (n) => 440 * 2 ** ((n - 69) / 12);
  const STYLES = {
    afro: { bpm: 108, acc: [[57, 60, 64, 67], [53, 57, 60, 64], [48, 55, 60, 64], [55, 59, 62, 66]] },
    club: { bpm: 124, acc: [[57, 60, 64, 69], [53, 57, 60, 65], [48, 55, 60, 64], [55, 59, 62, 67]] }
  };
  STYLES.afro.acc[3] = [52, 55, 59, 62];
  const souffles = new WeakMap();
  const souffle = (c) => { let b = souffles.get(c); if (!b) { b = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; souffles.set(c, b); } return b; };
  const env = (c, o, t, v, d, a = 0.003) => { const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); g.connect(o); return g; };
  const ton = (c, o, t, f, v, d, type = 'sine', f2 = 0, dt = 0.05, coupe = 0) => { const x = c.createOscillator(); x.type = type; x.frequency.setValueAtTime(f, t); if (f2) x.frequency.exponentialRampToValueAtTime(f2, t + dt); let s = env(c, o, t, v, d); if (coupe) { const q = c.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = coupe; q.connect(s); s = q; } x.connect(s); x.start(t); x.stop(t + d + 0.05); };
  const bruit = (c, o, t, v, d, type, f) => { const x = c.createBufferSource(), q = c.createBiquadFilter(); x.buffer = souffle(c); q.type = type; q.frequency.value = f; x.connect(q).connect(env(c, o, t, v, d, 0.001)); x.start(t, Math.random() * 0.5); x.stop(t + d + 0.05); };
  const caisse = (c, o, t, v = 0.9) => { ton(c, o, t, 150, v, 0.28, 'sine', 46, 0.09); bruit(c, o, t, v * 0.15, 0.012, 'highpass', 2500); };
  const clap = (c, o, t, v = 0.4) => { for (const d of [0, 0.012, 0.024]) bruit(c, o, t + d, v, d ? 0.14 : 0.02, 'bandpass', 1700); };

  // Joue un seizième de mesure. n : numéro du pas depuis le début, exo : change la suite d'accords, roule : relance avant de reprendre
  function pas(c, o, style, n, t, niv, exo = 0, roule = false) {
    const s = STYLES[style], i = n % 16, m = Math.floor(n / 16), a = s.acc[(m + exo) % 4], b = a[0] > 54 ? a[0] - 24 : a[0] - 12, d = 15 / s.bpm, fin = m % 4 === 3;
    if (roule) bruit(c, o, t, 0.12 + (i % 4) * 0.05, 0.07, 'bandpass', 1500 + i * 80);
    if (!niv) {
      if (i === 0) a.forEach((x) => ton(c, o, t, hz(x), 0.07, d * 14, 'triangle', 0, 0, 900));
      if (i % 4 === 2) bruit(c, o, t, 0.05, 0.04, 'highpass', 8000);
      if (i === 0 || i === 10) ton(c, o, t, hz(b), 0.3, 0.4);
      return;
    }
    if (style === 'afro') {
      if (i % 4 === 0) caisse(c, o, t, i % 8 ? 0.6 : 0.85);
      if ([3, 6, 12].includes(i) || (fin && i === 14)) clap(c, o, t, i === 12 ? 0.42 : 0.24);
      bruit(c, o, t, [0.11, 0.05, 0.14, 0.06][i % 4], 0.045, 'highpass', 7000);
      const k = { 0: 0, 3: 0, 6: 7, 10: 12, 11: 0, 14: 7 }[i];
      if (k != null) ton(c, o, t, hz(b + k) * 1.5, 0.55, 0.26, 'sine', hz(b + k), 0.05);
      if ([2, 5, 8, 13].includes(i)) a.slice(1).forEach((x) => ton(c, o, t, hz(x), 0.09, 0.2, 'triangle', 0, 0, 2400));
      const me = { 0: 12, 3: 15, 6: 19, 8: 17, 11: 15, 14: 10 }[i];
      if (me != null && (niv > 1 || m % 4 > 1)) { ton(c, o, t, hz(57 + me), 0.16, 0.22); ton(c, o, t, hz(69 + me), 0.05, 0.08); }
    } else {
      if (i % 4 === 0) caisse(c, o, t);
      if (i % 8 === 4 || (fin && i > 13)) clap(c, o, t, 0.36);
      if (i % 4 === 2) bruit(c, o, t, 0.2, 0.09, 'highpass', 7500); else bruit(c, o, t, 0.05, 0.03, 'highpass', 9000);
      if (i % 4) ton(c, o, t, hz(b), 0.34, 0.13, 'sawtooth', 0, 0, i % 4 === 2 ? 700 : 380);
      if ([0, 3, 6, 10, 13].includes(i)) a.forEach((x, z) => ton(c, o, t, hz(x) * (z % 2 ? 1.004 : 0.996), 0.065, 0.2, 'sawtooth', 0, 0, niv > 1 ? 3200 : 1700));
      if (niv > 1 || m % 4 > 1) ton(c, o, t, hz(a[[0, 2, 1, 3][i % 4]] + 12), 0.05, 0.11, 'square', 0, 0, 2600);
    }
  }

  let bus = null, ctx = null, tic = 0, n = 0, suivant = 0, e = null;
  const sortie = (c) => { const g = c.createGain(), f = c.createGain(), k = c.createDynamicsCompressor(); k.threshold.value = -16; k.ratio.value = 12; k.attack.value = 0.002; f.gain.value = 0.85; g.connect(k).connect(f).connect(c.destination); return g; };
  function avance() {
    if (!e || ctx.state !== 'running') return;
    if (suivant < ctx.currentTime) suivant = ctx.currentTime + 0.05;
    while (suivant < ctx.currentTime + 0.35) {
      const reste = e.fin ? (e.fin - Date.now()) / 1000 - (suivant - ctx.currentTime) : 99;
      pas(ctx, bus, e.style, n, suivant, e.niv, e.exo, reste < 2.2);
      n++; suivant += 15 / STYLES[e.style].bpm;
    }
  }
  return {
    STYLES, pas, sortie,
    // Baisse la musique pendant que la voix parle
    baisse: (oui) => { if (bus) bus.gain.setTargetAtTime(oui ? 0.25 : 0.8, ctx.currentTime, 0.1); },
    // Avec le rythme, l'app prend le son du téléphone. Sinon elle laisse la musique déjà lancée ailleurs et ajoute juste ses bips.
    mode: (style) => { try { if (navigator.audioSession) navigator.audioSession.type = STYLES[style] ? 'playback' : 'ambient'; } catch {} },
    // etat : { style, niv, exo, fin } ou null pour couper
    regle(c, etat) {
      if (!c || !etat || !STYLES[etat.style]) { if (e) { bus.gain.setTargetAtTime(0, ctx.currentTime, 0.08); const b = bus; setTimeout(() => b.disconnect(), 700); } clearInterval(tic); tic = 0; e = bus = null; return; }
      if (e?.style !== etat.style) n = 0;
      e = etat; ctx = c;
      if (!bus) { bus = sortie(c); bus.gain.value = 0.8; n = 0; suivant = c.currentTime + 0.05; tic = setInterval(avance, 100); avance(); }
    }
  };
})();
// Voix française du téléphone ou de l'ordi, la plus naturelle disponible. Sans voix française, rien ne parle.
const VOIX = (() => {
  const s = window.speechSynthesis; let fin = 0, depart = 0, dite = null, ouverte = false;
  const note = (v) => (/premium|enhanced|natural|améliorée/i.test(v.name + v.voiceURI) ? 4 : 0) + (/audrey|aur[ée]lie|marie|thomas|google/i.test(v.name) ? 2 : 0) + (/^fr[-_]FR/i.test(v.lang) ? 1 : 0);
  const rend = () => { clearTimeout(fin); dite = null; RYTHME.baisse(false); };
  // Le téléphone ne laisse parler qu'après un toucher : une phrase vide pendant le toucher suffit
  const ouvre = () => { try { if (ouverte || navigator.userActivation?.isActive === false) return; ouverte = true; const u = new SpeechSynthesisUtterance(' '); u.volume = 0; s.speak(u); } catch {} };
  const parle = (t) => {
    try {
      const l = s.getVoices(), v = l.filter((x) => /^fr/i.test(x.lang)).sort((a, b) => note(b) - note(a))[0]; if (l.length && !v) return rend();
      const u = new SpeechSynthesisUtterance(t); if (v) u.voice = v; u.lang = v ? v.lang : 'fr-FR'; u.rate = 1.05;
      dite = u; u.onend = u.onerror = () => { if (dite === u) rend(); }; clearTimeout(fin); fin = setTimeout(rend, 3000 + t.length * 90); s.speak(u);
    } catch { rend(); }
  };
  return {
    ouvre,
    // Une phrase lancée juste après une autre, ou pendant un bip, perd son début : on laisse un court silence avant.
    // patiente : attend la fin de la phrase en cours au lieu de la couper
    dis(t, patiente) {
      ouvre(); clearTimeout(depart);
      if (!patiente && dite) { try { s.cancel(); } catch {} clearTimeout(fin); dite = null; }
      let tours = 0; const essaie = () => {
        if (patiente && dite) { depart = setTimeout(essaie, 400); return; }
        if (s?.speaking && tours++ < 5) { depart = setTimeout(essaie, 100); return; }
        if (s?.speaking || s?.pending) { try { s.cancel(); } catch {} depart = setTimeout(() => parle(t), 300); return; }
        parle(t);
      };
      if (!patiente) RYTHME.baisse(true); depart = setTimeout(essaie, 450);
    },
    coupe() { clearTimeout(depart); try { if (s.speaking || s.pending) s.cancel(); } catch {} rend(); }
  };
})();

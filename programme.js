// Programme au sol. À charger après corps.js. Remplace exosDe, SEANCES et duree.
// Matériel d'un exercice : 0 rien, 1 sac porté, 2 élastique, 3 sac tenu à la main (à la place de l'élastique).
// [nom, muscle affiché, répétitions de départ, unité, matériel, zones du corps, cadrage, consigne]
Object.assign(EXOS, {
  pont1: ['Pont une jambe', 'Fesses et arrière des cuisses', 8, 'par jambe', 0, ['fe', 'is'], 'c', 'Une jambe tendue, pousse sur le talon.'],
  mollet1: ['Mollets une jambe', 'Mollets', 10, 'par jambe', 0, ['mo'], 't', 'Un doigt au mur pour tenir.'],
  pompes: ['Pompes', 'Arrière des bras et poitrine', 6, 'fois', 0, ['tr'], 'a', 'Corps droit, mains sous les épaules.'],
  superman: ['Superman', 'Bas du dos et fesses', 10, 'fois', 0, ['do', 'fe'], 'ba', 'Lève un peu, regarde le sol.'],
  matin: ['Flexion du buste', 'Arrière des cuisses et bas du dos', 10, 'fois', 1, ['is', 'fe'], 'c', 'Dos plat, recule les fesses.'],
  developpe: ['Développé élastique', 'Épaules', 10, 'fois', 2, ['ep', 'tr'], 'a', 'Pousse vers le haut, ventre serré.'],
  deadbug: ['Dead bug', 'Abdos du haut et du bas', 8, 'par jambe', 0, ['ah', 'ab'], 'b', 'Bas du dos collé au sol.']
});
Object.assign(MOUV, {
  pont1: [[62, 248, 95, 254, 188, 254, 228.6, 207.1, 248, 266, 272, 266, 241, 223, 295, 192, 303, 170, 135.6, 273.4, 176, 262], [62, 248, 95, 252, 182, 206, 244, 204.1, 248, 266, 272, 266, 237, 177, 292, 148, 300, 126, 135.2, 272.1, 176, 262]],
  mollet1: [[198, 18, 195, 48, 195, 142.6, 202, 204.2, 197, 266, 221, 266, 205, 203.7, 150, 232, 140, 254, 191.5, 92.9, 200, 134], [198, 3, 195, 33, 195, 127.6, 202, 189.2, 197, 251, 221, 266, 205, 188.7, 150, 217, 140, 239, 191.5, 77.9, 200, 119]],
  pompes: [[282, 166, 252, 180, 162, 208.6, 103, 227.3, 44, 246, 50, 268, 103, 227.3, 44, 246, 50, 268, 249, 224.9, 256, 266], [289, 222, 258, 232, 163.6, 238, 101.8, 242, 40, 246, 46, 268, 101.8, 242, 40, 246, 46, 268, 222, 240, 256, 266]],
  superman: [[312, 243, 283, 251, 190, 254, 128, 256, 66, 258, 44, 266, 128, 256, 66, 258, 44, 266, 327, 257, 369, 261], [309, 214, 281, 229, 190, 254, 129, 243, 69, 227, 46, 220, 129, 243, 69, 227, 46, 220, 324, 217, 364, 205]],
  matin: [[198, 18, 195, 48, 195, 142.6, 202, 204.2, 197, 266, 221, 266, 198.1, 204.5, 190, 266, 214, 266, 204, 92, 209, 51], [276, 88, 247, 103, 165, 150, 192.3, 205.7, 178, 266, 202, 266, 189.2, 207.1, 170, 266, 194, 266, 214, 134, 254, 118]],
  developpe: [[198, 18, 195, 48, 195, 142.6, 202, 204.2, 197, 266, 221, 266, 198.1, 204.5, 190, 266, 214, 266, 208, 91, 222, 52], [198, 18, 195, 48, 195, 142.6, 202, 204.2, 197, 266, 221, 266, 198.1, 204.5, 190, 266, 214, 266, 206, 4, 209, -37]],
  deadbug: [[62, 248, 95, 254, 190, 254, 192, 192, 254, 192, 258, 170, 192, 192, 254, 192, 258, 170, 96, 209, 98, 168], [62, 248, 95, 254, 190, 254, 250, 239, 312, 233, 318, 211, 192, 192, 254, 192, 258, 170, 96, 209, 98, 168]]
});
EXOS.pique[1] = 'Épaules';
// Exercices complets : le bas et le haut du corps en même temps
Object.assign(EXOS, {
  squatdev: ['Squat poussé', 'Cuisses et épaules', 10, 'fois', 2, ['cu', 'fe', 'ep', 'tr'], 'a', 'Remonte en poussant vers le haut.'],
  fentecurl: ['Fentes et curl', 'Cuisses et avant des bras', 8, 'par jambe', 2, ['cu', 'fe', 'bi'], 'a', 'Recule un pied, plie les bras en remontant.']
});
MOUV.squatdev = [MOUV.squat[1].slice(0, 18).concat(MOUV.developpe[0].slice(18).map((v, i) => v + MOUV.squat[1][2 + i % 2] - MOUV.developpe[0][2 + i % 2])), MOUV.developpe[1]];
MOUV.fentecurl = [MOUV.fente[0].slice(0, 18).concat(MOUV.curl[1].slice(18)), MOUV.fente[1]];
// Secondes par répétition quand ce n'est pas 3
const LENTS = { squatdev: 4, fentecurl: 4 };

// Échauffement et étirements de fin de séance. [mouvement, nom, zone affichée, secondes, zones du corps, consigne]
const CHAUFFE = [['jack', 'Jumping jacks', 'Tout le corps', 60, ['ep', 'cu', 'mo'], 'Saute en ouvrant bras et jambes, à ton rythme.']];
const ETIRE = [
  ['etcuisse', 'Quadriceps debout', 'Cuisse gauche', 20, ['cu'], 'Talon vers la fesse, une main au mur.'],
  ['etcuisse', 'Quadriceps debout', 'Cuisse droite', 20, ['cu'], 'Talon vers la fesse, une main au mur.'],
  ['etjambe', 'Pince debout', 'Arrière des cuisses et mollets', 30, ['is', 'mo'], 'Penche-toi, genoux un peu souples.'],
  ['etventre', 'Cobra', 'Abdos', 30, ['ah', 'ab'], 'Pousse sur les mains, hanches au sol.'],
  ['etdos', "Posture de l'enfant", 'Dos et épaules', 30, ['do', 'ep'], 'Fesses sur les talons, bras loin devant.']
];
const REPOS_CHAUFFE = 30; // secondes pour souffler entre l'échauffement et le premier exercice
const PLACE = 5; // secondes pour s'installer avant l'échauffement et chaque étirement
// Deux étirements par séance, selon ce qu'elle travaille. Même ordre que les séances, au sol comme en salle
const ETIRE_DE = [['etcuisse', 'etdos'], ['etjambe', 'etdos'], ['etcuisse', 'etventre'], ['etjambe', 'etdos'], ['etcuisse', 'etdos']];
const etireDe = (j) => ETIRE.filter((x) => ETIRE_DE[j].includes(x[0]));
const dureeAutour = (j) => [...CHAUFFE, ...etireDe(j)].reduce((s, x) => s + x[3] + PLACE, REPOS_CHAUFFE);
Object.assign(MOUV, {
  etcuisse: [[198, 18, 195, 48, 195, 142.6, 192, 204, 172, 148, 163, 128, 202, 204.2, 197, 266, 221, 266, 184, 97, 174, 141], [198, 18, 195, 48, 195, 142.6, 188, 204, 168, 146, 159, 126, 202, 204.2, 197, 266, 221, 266, 182, 96, 170, 139]],
  etjambe: [[268, 212, 248, 190, 175, 147, 192.3, 205.7, 184, 266, 208, 266, 189.2, 207.1, 178, 266, 202, 266, 254, 232, 238, 258], [262, 222, 243, 199, 175, 147, 192.3, 205.7, 184, 266, 208, 266, 189.2, 207.1, 178, 266, 202, 266, 252, 238, 232, 262]],
  etventre: [[290, 180, 268, 203, 190, 254, 128, 258, 66, 262, 44, 268, 128, 258, 66, 262, 44, 268, 254, 238, 268, 266], [277, 164, 260, 192, 190, 254, 128, 258, 66, 262, 44, 268, 128, 258, 66, 262, 44, 268, 254, 234, 268, 266]],
  etdos: [[268, 252, 240, 244, 152, 224, 201, 262, 139, 264, 118, 268, 201, 262, 139, 264, 118, 268, 281, 258, 322, 266], [270, 258, 241, 249, 150, 226, 201, 262, 139, 264, 118, 268, 201, 262, 139, 264, 118, 268, 285, 260, 327, 267]]
});

// Suite plus dure quand un exercice est au maximum : élastique tenu plus court, puis descente lente, ou les deux.
// En plus de la forme habituelle, ces exercices ont en 9e le mouvement à montrer, et en 10e ce qui change, écrit au-dessus du personnage.
Object.assign(EXOS, {
  matine: ['Soulevé de terre', 'Arrière des cuisses et bas du dos', 10, 'fois', 2, ['is', 'fe', 'do'], 'c', "Dos plat, recule les fesses, tiens l'élastique court.", 'matine', ''],
  gainage1: ['Gainage un pied levé', 'Abdos du haut et du bas', 20, 'secondes', 0, ['ah', 'ab'], 'b', 'Lève un pied, change à la moitié du temps.', 'gainage1', 'change de pied à la moitié']
});
MOUV.matine = [MOUV.matin[0].slice(0, 18).concat(MOUV.fente[0].slice(18)), MOUV.matin[1].slice(0, 18).concat([243, 147, 247, 189])];
MOUV.gainage1 = MOUV.gainage.map((m) => m.map((v, i) => v - ({ 13: 8, 15: 24, 17: 24 }[i] || 0)));
const geste = (id) => EXOS[id]?.[8] || id;
const COURT = 'élastique court', LENT = 'descente en 3 s';
const plusDur = (id, base, mots) => { const e = EXOS[base].slice(0, 8); e[7] = [mots.includes(COURT) ? "Tiens l'élastique plus bas." : '', mots.includes(LENT) ? 'Descends en 3 secondes.' : ''].filter(Boolean).join(' '); EXOS[id] = [...e, geste(base), mots.join(', ')]; };
for (const x of ['rowing', 'curl', 'developpe', 'squatdev', 'fentecurl']) { plusDur(x + 'c', x, [COURT]); plusDur(x + 'l', x, [COURT, LENT]); }
for (const x of ['matine', 'pompes', 'mollet1', 'pont1', 'crunch', 'jambes', 'inverse', 'deadbug', 'superman', 'pique', 'squat', 'fente']) plusDur(x + 'l', x, [LENT]);
for (const x in EXOS) if (EXOS[x][9]?.includes(LENT)) LENTS[x] = (LENTS[geste(x)] || 3) + 2;

// Répétitions de départ [débute, reprend, continue], maximum, pas, version plus dure.
// Maximum bas exprès : on passe à plus dur plutôt que d'allonger la séance, qui reste vers 15 min avec 2 tours
const PALIERS = {
  fente: [8, 10, 12, 12, 1], squat: [10, 15, 15, 18, 1], matin: [10, 10, 12, 12, 1],
  pont: [12, 15, 15, 18, 1, 'pont1'], pont1: [6, 8, 8, 10, 1], mollet: [15, 20, 20, 20, 1, 'mollet1'], mollet1: [8, 10, 10, 12, 1],
  rowing: [10, 12, 15, 15, 1], curl: [10, 12, 15, 15, 1], superman: [8, 10, 12, 12, 1],
  pompe: [6, 8, 10, 12, 1, 'pompes'], pompes: [5, 5, 6, 10, 1], pique: [5, 8, 10, 12, 1], developpe: [8, 10, 12, 12, 1], squatdev: [8, 10, 12, 12, 1], fentecurl: [6, 8, 10, 10, 1],
  crunch: [10, 15, 15, 18, 1], jambes: [8, 12, 12, 15, 1], inverse: [8, 12, 12, 15, 1], deadbug: [6, 8, 10, 10, 1], gainage: [20, 30, 40, 45, 5],
  // les suites plus dures
  rowingc: [8, 10, 12, 15, 1], rowingl: [6, 8, 8, 10, 1], curlc: [8, 10, 12, 15, 1], curll: [6, 8, 8, 10, 1], developpec: [6, 8, 10, 12, 1], developpel: [5, 6, 8, 8, 1],
  squatdevc: [6, 8, 10, 12, 1], squatdevl: [5, 6, 8, 8, 1], fentecurlc: [5, 6, 8, 9, 1], fentecurll: [4, 5, 6, 6, 1], matine: [8, 10, 12, 12, 1], matinel: [6, 6, 8, 8, 1],
  pompesl: [4, 5, 6, 8, 1], mollet1l: [6, 8, 8, 8, 1], pont1l: [5, 6, 6, 7, 1], crunchl: [8, 10, 10, 12, 1], jambesl: [6, 8, 8, 10, 1], inversel: [6, 8, 8, 10, 1], deadbugl: [4, 5, 6, 6, 1],
  supermanl: [5, 6, 8, 8, 1], piquel: [4, 5, 6, 8, 1], squatl: [6, 8, 10, 10, 1], fentel: [5, 6, 6, 7, 1], gainage1: [15, 20, 30, 45, 5]
};
for (const x of ['rowing', 'curl', 'developpe', 'squatdev', 'fentecurl']) { PALIERS[x][5] = x + 'c'; PALIERS[x + 'c'][5] = x + 'l'; }
for (const x of ['matine', 'pompes', 'mollet1', 'pont1', 'crunch', 'jambes', 'inverse', 'deadbug', 'superman', 'pique', 'squat', 'fente']) PALIERS[x][5] = x + 'l';
PALIERS.matin[5] = 'matine'; PALIERS.gainage[5] = 'gainage1';
const moinsDur = (v) => Object.keys(PALIERS).find((x) => PALIERS[x][5] === v);
const ABDOS = ['crunch', 'jambes', 'inverse', 'deadbug', 'gainage'];
// Chaque séance touche tout le corps, donc chaque zone revient au moins 2 fois dès 2 séances par semaine.
// [nom, exercices, abdos ajoutés si « Dessiner mes abdos »]
const PROGRAMME = [
  ['Cuisses et dos', ['fentecurl', 'rowing', 'pompe', 'mollet', 'deadbug'], 'inverse'],
  ['Fesses et épaules', ['pont', 'rowing', 'squatdev', 'mollet', 'gainage'], 'crunch'],
  ['Cuisses et bras', ['squatdev', 'curl', 'pompe', 'mollet', 'jambes'], 'crunch'],
  ['Fesses et dos', ['matin', 'rowing', 'pique', 'fentecurl', 'deadbug'], 'inverse'],
  ['Cuisses et épaules', ['squatdev', 'rowing', 'curl', 'mollet', 'gainage'], 'crunch']
];
// Au sol, un tour de moins qu'en salle, sans descendre sous 2
const seriesDe = (r) => (enTours(r) ? [2, 2, 3] : [2, 3, 4])[r.niv] || 3;

// Remplace un exercice selon le matériel et le niveau
function adapte(id, r) {
  const el = r.mat.includes('elastique'), sac = r.mat.includes('sac');
  if (id === 'rowing' && !el && !sac) return 'superman';
  if (id === 'curl' && !el && !sac) return 'pique';
  if (id === 'squatdev' && !el) return 'squat';
  if (id === 'fentecurl' && !el) return 'fente';
  if (id === 'pique' && el) return 'developpe'; // l'élastique est une longue bande
  if (id === 'matin' && r.niv === 0) return 'pont';
  return id;
}
// « Je continue » commence sur la version sans les genoux ou sur une jambe, jamais sur une suite plus dure
const depart = (id, r) => { const d = PALIERS[id][5], v = r.niv === 2 && d && !EXOS[d][8] ? d : id; return { v, r: PALIERS[v][r.niv] }; };
const sansElastique = (v, r) => !!EXOS[v][8] && EXOS[v][4] === 2 && !r.mat.includes('elastique');
function etat(id, r) {
  let t = (r.prog || {})[id] || depart(id, r);
  while (sansElastique(t.v, r)) { const v = moinsDur(t.v); t = { v, r: PALIERS[v][3] }; }
  return t;
}

// Au sol, on enchaîne en tours : une série de chaque exercice, puis on recommence. En salle, toutes les séries d'une machine à la suite.
const enTours = (r) => r.lieu !== 'salle';
// Repos après une série, selon l'effort de l'exercice : 0 léger (abdos, mollets), 1 moyen (une zone), 2 fort (plusieurs grandes zones).
// Au sol c'est court, car chaque muscle se repose pendant les autres exercices. En salle, la série suivante reprend le même muscle.
const FORTS = ['squatdev', 'fentecurl', 'fente', 'squat', 'matin', 'pont1', 'presse', 'tirage', 'rame', 'poitrine', 'epaulem'], LEGERS = [...ABDOS, 'mollet', 'mollet1'];
const effort = (id) => { const g = { matine: 'matin', gainage1: 'gainage' }[geste(id)] || geste(id); return FORTS.includes(g) ? 2 : LEGERS.includes(g) ? 0 : 1; };
const TOUR = 30; // au moins 30 s entre deux tours
const souffle = (id, r, tour) => enTours(r) ? Math.max([15, 20, 30][effort(id)], tour ? TOUR : 0) : [30, 45, 60][effort(id)];
// Répartit les abdos entre les autres exercices, pour qu'une zone se repose pendant qu'une autre travaille
function alterne(l) {
  const a = l.filter((x) => ABDOS.includes(x)), b = l.filter((x) => !ABDOS.includes(x)), o = [];
  b.forEach((x, i) => { o.push(x); while (a.length && o.filter((y) => ABDOS.includes(y)).length < Math.floor((i + 1) * (l.length - b.length) / b.length)) o.push(a.shift()); });
  return [...o, ...a];
}

// Exercices de la séance j. Même forme que l'ancien exosDe, [id, exo], avec l'emplacement suivi en 3e
function exosPour(j, r) {
  const s = programme(r)[j], l = r.obj.includes(1) ? [...s[1], s[2]] : s[1];
  return (enTours(r) ? alterne(l) : l).map((x) => {
    const p = adapte(x, r), t = etat(p, r), e = [...EXOS[t.v]];
    e[2] = t.r;
    if (e[4] === 2 && !r.mat.includes('elastique')) { e[4] = 3; if (p === 'curl') e[7] = 'Coudes contre le corps.'; }
    if (e[4] === 1 && !r.mat.includes('sac')) e[4] = 0;
    return [t.v, e, p];
  });
}
// Durée en minutes, arrondie à 5. 3 s par répétition, les repos, et en salle 15 s pour s'installer à chaque machine
function dureePour(j, r) {
  const l = exosPour(j, r), n = seriesDe(r);
  const der = l[l.length - 1][0];
  let s = (enTours(r) ? (n - 1) * (souffle(der, r, true) - souffle(der, r)) : l.length * 15) - souffle(der, r);
  for (const [v] of l) s += n * souffle(v, r);
  s += dureeAutour(j);
  for (const [v, e] of l) s += n * (e[3] === 'secondes' ? e[2] : e[2] * (LENTS[v] || 3) * (e[3] === 'par jambe' ? 2 : 1));
  return Math.max(5, Math.round(s / 300) * 5);
}
// Après la séance. avis : 0 trop dur, 1 bien, 2 facile. finis : emplacements dont toutes les séries sont faites.
// Renvoie { prog, kg } à enregistrer dans les réglages. Sans avis, ne pas appeler.
function apres(j, r, finis, avis) {
  const prog = { ...(r.prog || {}) }, kg = { ...(r.kg || {}) };
  for (const [v, e, p] of exosPour(j, r)) {
    const [, , , max, pas, dur] = PALIERS[v], min = PALIERS[v][r.niv], t = { v, r: e[2] }, poids = [1, 3, 4].includes(e[4]), k = kgDe(v, { kg }), q = kgPas(v);
    if (avis === 0) {
      if (t.r - pas >= min) t.r -= pas;
      else if (poids && k > q) kg[v] = k - q;
      else if (v !== p) { t.v = moinsDur(v); t.r = PALIERS[t.v][3]; }
      else t.r = Math.max(e[3] === 'secondes' ? 10 : 3, t.r - pas);
    } else if (finis.includes(p)) {
      const monte = avis === 2 || r.obj.includes(0) || (r.obj.includes(1) && ABDOS.includes(p));
      if (!monte) continue;
      if (t.r < max) t.r = Math.min(max, t.r + pas * avis);
      else if (poids && k < (e[4] === 4 ? 200 : 10)) { kg[v] = k + q; t.r = min; }
      else if (dur && !sansElastique(dur, r)) { t.v = dur; t.r = PALIERS[dur][r.niv]; }
    } else continue;
    prog[p] = t;
  }
  return { prog, kg };
}

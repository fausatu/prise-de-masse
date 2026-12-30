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

// Répétitions de départ [débute, reprend, continue], maximum, pas, version plus dure
const PALIERS = {
  fente: [8, 10, 12, 15, 1], squat: [10, 15, 15, 20, 1], matin: [10, 10, 12, 15, 1],
  pont: [12, 15, 15, 20, 1, 'pont1'], pont1: [6, 8, 8, 15, 1], mollet: [15, 20, 20, 25, 1, 'mollet1'], mollet1: [8, 10, 10, 20, 1],
  rowing: [10, 12, 15, 20, 1], curl: [10, 12, 15, 20, 1], superman: [8, 10, 12, 15, 1],
  pompe: [6, 8, 10, 15, 1, 'pompes'], pompes: [5, 5, 6, 15, 1], pique: [5, 8, 10, 15, 1], developpe: [8, 10, 12, 15, 1],
  crunch: [10, 15, 15, 25, 1], jambes: [8, 12, 12, 20, 1], inverse: [8, 12, 12, 20, 1], deadbug: [6, 8, 10, 14, 1], gainage: [20, 30, 40, 60, 5]
};
const ABDOS = ['crunch', 'jambes', 'inverse', 'deadbug', 'gainage'];
// Chaque séance touche tout le corps, donc chaque zone revient au moins 2 fois dès 2 séances par semaine.
// [nom, exercices, abdos ajoutés si « Dessiner mes abdos »]
const PROGRAMME = [
  ['Cuisses et dos', ['fente', 'rowing', 'pompe', 'mollet', 'deadbug'], 'inverse'],
  ['Fesses et épaules', ['pont', 'rowing', 'pique', 'mollet', 'gainage'], 'crunch'],
  ['Cuisses et bras', ['squat', 'curl', 'pique', 'crunch', 'jambes'], 'gainage'],
  ['Fesses et dos', ['matin', 'rowing', 'pompe', 'mollet', 'deadbug'], 'crunch'],
  ['Cuisses et épaules', ['fente', 'curl', 'pique', 'crunch', 'inverse'], 'gainage']
];
const seriesDe = (r) => [2, 3, 4][r.niv] || 3;

// Remplace un exercice selon le matériel et le niveau
function adapte(id, r) {
  const el = r.mat.includes('elastique'), sac = r.mat.includes('sac');
  if (id === 'rowing' && !el && !sac) return 'superman';
  if (id === 'curl' && !el && !sac) return 'pompe';
  if (id === 'pique' && el && r.elLong) return 'developpe'; // seulement si l'élastique est une longue bande
  if (id === 'matin' && r.niv === 0) return 'pont';
  return id;
}
const depart = (id, r) => { const v = r.niv === 2 && PALIERS[id][5] || id; return { v, r: PALIERS[v][r.niv] }; };
const etat = (id, r) => (r.prog || {})[id] || depart(id, r);

// Exercices de la séance j. Même forme que l'ancien exosDe, [id, exo], avec l'emplacement suivi en 3e
function exosPour(j, r) {
  const s = programme(r)[j], l = r.obj.includes(1) ? [...s[1], s[2]] : s[1];
  return l.map((x) => {
    const p = adapte(x, r), t = etat(p, r), e = [...EXOS[t.v]];
    e[2] = t.r;
    if (e[4] === 2 && !r.mat.includes('elastique')) { e[4] = 3; if (p === 'curl') e[7] = 'Coudes contre le corps.'; }
    if (e[4] === 1 && !r.mat.includes('sac')) e[4] = 0;
    return [t.v, e, p];
  });
}
// Durée en minutes, arrondie à 5. 3 s par répétition, 60 s de repos, 15 s pour se placer
function dureePour(j, r) {
  let s = 0;
  for (const [, e] of exosPour(j, r)) s += seriesDe(r) * ((e[3] === 'secondes' ? e[2] : e[2] * 3 * (e[3] === 'par jambe' ? 2 : 1)) + 60) + 15;
  return Math.max(5, Math.round((s - 60) / 300) * 5);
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
      else if (v !== p) { t.v = p; t.r = PALIERS[p][3]; }
      else t.r = Math.max(v === 'gainage' ? 10 : 3, t.r - pas);
    } else if (finis.includes(p)) {
      const monte = avis === 2 || r.obj.includes(0) || (r.obj.includes(1) && ABDOS.includes(p));
      if (!monte) continue;
      if (t.r < max) t.r = Math.min(max, t.r + pas * avis);
      else if (poids && k < (e[4] === 4 ? 200 : 10)) { kg[v] = k + q; t.r = min; }
      else if (dur) { t.v = dur; t.r = PALIERS[dur][r.niv]; }
    } else continue;
    prog[p] = t;
  }
  return { prog, kg };
}

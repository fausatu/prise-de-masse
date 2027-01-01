{
/* ---------- outils ---------- */
const $ = (s) => document.querySelector(s), app = $('#app');
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const p2 = (n) => String(n).padStart(2, '0'), hm = (m) => p2(Math.floor(m / 60) % 24) + ':' + p2(m % 60);
const cle = (d) => d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
const jour = (k) => { const [a, m, j] = k.split('-').map(Number); return new Date(a, m - 1, j, 12); };
const plusJ = (k, n) => { const d = jour(k); d.setDate(d.getDate() + n); return cle(d); };
const ecart = (a, b) => Math.round((jour(b) - jour(a)) / 864e5);
const JS = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'], MS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const nomJ = (k) => JS[jour(k).getDay()], dateC = (k) => { const d = jour(k); return (d.getDate() === 1 ? '1er' : d.getDate()) + ' ' + MS[d.getMonth()]; };
const lundi = (k) => plusJ(k, -((jour(k).getDay() + 6) % 7));
const eur = (n) => n.toFixed(2).replace('.', ',') + ' €';
// La journée change à 4 h du matin, pour les dîners tardifs
const auj = () => cle(new Date(Date.now() - 4 * 36e5));
const mnt = () => { const d = new Date(), m = d.getHours() * 60 + d.getMinutes(); return m < 240 ? m + 1440 : m; };
const trait = (d, s = 24, w = 2.4) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const IC = { photo: 'M4 8h3.2l1.6-2.5h6.4L16.8 8H20a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 20 19H4a1.5 1.5 0 0 1-1.5-1.5v-8A1.5 1.5 0 0 1 4 8zM12 9.8a3.4 3.4 0 1 0 0 6.8 3.4 3.4 0 0 0 0-6.8z', plus: 'M5 12h14M12 5v14', moins: 'M5 12h14', ok: 'M5 12.5l4.5 4.5L19 7.5', gauche: 'M15 5l-7 7 7 7', droite: 'M9 5l7 7-7 7', non: 'M5 5l14 14M19 5L5 19', coeur: 'M12 20.5C5 15.5 2.8 11.8 2.8 8.6 2.8 5.8 4.9 4 7.2 4c2 0 3.7 1.1 4.8 3 1.1-1.9 2.8-3 4.8-3 2.3 0 4.4 1.8 4.4 4.6 0 3.2-2.2 6.9-9.2 11.9z', heure: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3.5 2', note: 'M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z', poids: 'M8 12h8M5.5 7v10M8 6v12M16 6v12M18.5 7v10M3 10.5v3M21 10.5v3' };
const rond = (ic, a, lab, v = '') => `<button class="rond" data-a="${a}" data-v="${esc(v)}" aria-label="${esc(lab)}">${trait(IC[ic])}</button>`;
const bt = (t, a, v = '', c = '', x = '') => `<button class="b ${c}" data-a="${a}" data-v="${esc(v)}" ${x}>${t}</button>`;
const coche = `<span class="ok">${trait(IC.ok, 16, 4)}</span>`;
const croix = `<span class="ok" role="img" aria-label="Sauté">${trait(IC.non, 12, 4.5)}</span>`;
let tNote; const note = (t) => { const n = $('#note'); n.textContent = t; n.hidden = false; clearTimeout(tNote); tNote = setTimeout(() => { n.hidden = true; }, 3500); };

/* ---------- données enregistrées : D[id] = un document ---------- */
const B = window.BASE, ref = B.ref, assets = B.assets; let D = {}, pret = false;
const file = {}, enCours = {};
const lis = (id) => D[id] || {};
async function vide(id) {
  if (enCours[id]) return; enCours[id] = true;
  while (id in file) {
    const v = file[id]; delete file[id];
    for (let i = 0; ; i++) {
      try { v === null ? await ref(id).delete() : await ref(id).set(v); break; }
      catch (e) { if (i < 2) { await new Promise((r) => setTimeout(r, 700 + Math.random() * 900)); continue; } note('Pas enregistré. Vérifie ta connexion et réessaie.'); console.error(e); break; }
    }
  }
  enCours[id] = false;
}
function garde(id, v) {
  if (v === null) delete D[id]; else D[id] = JSON.parse(JSON.stringify(v));
  cache.k = ''; cache.sem = {};
  file[id] = v === null ? null : D[id]; vide(id); if (id !== 'budget') rappelle();
}
const modif = (id, f) => { const o = JSON.parse(JSON.stringify(lis(id))); f(o); garde(id, o); };
// pd et dej : heures par défaut en minutes. 7 h 30 reste à confirmer. pdt : petit déj des jours de retour tardif, réglé dans l'app, sinon pareil que pd
const R = () => ({ obj: [], n: 3, niv: 1, mat: ['elastique', 'sac'], pd: 450, dej: 750, st: {}, kg: {}, ...lis('reglages') });
const J = (k) => ({ m: {}, ...lis('j-' + k) });

/* ---------- plats ---------- */
const perso = () => Object.keys(D).filter((k) => k.startsWith('pl-')).map((k) => ({ q: [], e: [], i: [], o: '50% 50%', t: 'aime', ...D[k], id: k }));
const tous = () => [...PLATS, ...perso()], plat = (id) => tous().find((p) => p.id === id);
const ASSIETTE = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><path fill="#57514b" d="M0 0h80v80H0z"/><circle cx="40" cy="40" r="28" fill="#fff"/><circle cx="40" cy="40" r="19" fill="none" stroke="#beb6ac" stroke-width="2"/></svg>');
const img = (p) => p.photo ? B.photo(p.photo) || ASSIETTE : p.id === 'autre' || p.id.startsWith('pl-') ? ASSIETTE : 'img/' + (p.im || p.id) + '.jpg';
const im = (p, c = '') => `<img ${c} src="${esc(img(p))}" alt="" style="object-position:${esc(p.o)}">`;
const statut = (p) => R().st[p.id] || p.t;
// Jours de retour tardif, jours fériés et heures de retour : dans la base, jamais dans le code
const H = () => ({ tard: [], ferie: [], tot: 1080, soir: 1260, ...lis('horaires') });
const tard = (k) => H().tard.includes(k), maison = (k) => H().ferie.includes(k) || [0, 6].includes(jour(k).getDay());
const retour = (k) => J(k).ret ?? (tard(k) ? H().soir : H().tot);

// Objectifs choisis au départ, dans l'ordre de OBJ
const veut = (i) => R().obj.includes(i), TROISF = 2, VARIE = 3;
// Temps de cuisine permis. « Manger 3 fois » : 20 minutes au plus en semaine, 10 les soirs de retour tardif
const maxi = (k, s) => s === 'pd' ? (maison(k) ? 999 : 10) : s === 'grig' ? 999 : s === 'din' && tard(k) ? (veut(TROISF) ? 10 : 15) : veut(TROISF) && !maison(k) ? 20 : 999;
// « Varier » : ce qui se ressemble d'un repas à l'autre, l'aliment principal puis le féculent
const PRINC = ['poulet', 'poisson', 'hache', 'steak', 'thon', 'lentilles', 'chiches', 'rouges', 'oeufs'], FEC = ['riz', 'pates', 'frites', 'plantain', 'semoule', 'pain'];
const pareil = (a, b) => { const x = (l) => l.some((g) => a.i.includes(g) && b.i.includes(g)); return (a.id === b.id ? 9 : 0) + (x(PRINC) ? 2 : 0) + (x(FEC) ? 1 : 0); };
// Le menu avance jour après jour depuis une date fixe : il évite les plats des derniers repas
const DEBUT = '2026-12-28', cache = { k: '', j: [], sem: {} };
function menu(k) {
  const n = Math.max(0, ecart(DEBUT, k)), sig = JSON.stringify([R().st, veut(TROISF), veut(VARIE), perso().map((p) => [p.id, p.s, p.m, p.i])]);
  if (cache.k !== sig) { cache.k = sig; cache.j = []; cache.vu = {}; cache.der = []; }
  const pool = (s) => { const a = tous().filter((p) => p.s.includes(s) && statut(p) === 'aime'); return a.length ? a : PLATS.filter((p) => p.s.includes(s) && p.t === 'aime'); };
  const P = { p: pool('p'), r: pool('r'), g: pool('g') };
  for (let i = cache.j.length; i <= n; i++) {
    const kk = plusJ(DEBUT, i), o = {};
    // Un plat revu il y a longtemps passe devant ; avec « Varier », un plat qui ressemble aux 3 derniers repas recule
    const gene = (p) => veut(VARIE) ? cache.der.reduce((a, q, z) => a + pareil(p, q) * (z + 1) * 0.35, 0) : 0;
    const prend = (s, f, x) => { let l = P[s].filter(f); if (!l.length) l = P[s]; const c = l.map((p, z) => [p, (cache.vu[p.id] ?? -99 + ((z * 7) % 5)), s === 'r' ? gene(p) : 0]).sort((a, b) => (a[1] + a[2]) - (b[1] + b[2]))[0][0]; cache.vu[c.id] = i + x; if (s !== 'g') cache.der = [...cache.der, c].slice(-3); return c.id; };
    o.pd = prend('p', (p) => p.m <= maxi(kk, 'pd'), 0); o.dej = prend('r', (p) => p.m <= maxi(kk, 'dej'), 0.1); o.grig = prend('g', (p) => p.id !== o.pd, 0.2);
    o.din = prend('r', (p) => p.id !== o.dej && p.m <= maxi(kk, 'din'), 0.3); cache.j.push(o);
  }
  return cache.j[n];
}
const NS = { pd: 'Petit déj', dej: 'Déjeuner', din: 'Dîner', grig: 'Je grignote' }, TROIS = ['pd', 'dej', 'din'];
const CMD = { id: 'cmd', n: 'Commandé', m: 0, q: [], e: [], i: [], o: '50% 50%' };
const repas = (k, s) => { const m = J(k).m[s] || {}, id = m.p || menu(k)[s]; return { p: id === 'cmd' ? { ...CMD } : id === 'autre' ? { ...CMD, id, n: m.n || 'Autre repas' } : plat(id) || plat(menu(k)[s]), ok: !!m.ok, non: !!m.non && !m.ok }; };
// Le plat retenu et 3 autres, dans un ordre fixe : on voit lequel est pris
const options = (k, s) => {
  const pris = repas(k, s).p.id, base = menu(k)[s], jour3 = ['pd', 'dej', 'din', 'grig'].filter((x) => x !== s).map((x) => repas(k, x).p.id), c = { pd: 'p', grig: 'g' }[s] || 'r';
  const l = tous().filter((p) => statut(p) === 'aime' && p.s.includes(c) && p.id !== base && !jour3.includes(p.id) && (s === 'pd' || p.m <= maxi(k, s))), d = Math.max(0, ecart(DEBUT, k)) * 3;
  const o = [base, ...l.map((_, i) => l[(i + d) % l.length].id)].slice(0, 5); if (pris !== 'cmd' && !o.includes(pris)) o[0] = pris;
  return o;
};
const ronds = (nom, l, pris, a, v = '') => `<div class="choisis" role="radiogroup" aria-label="${nom}">${l.map((p) => `<button role="radio" aria-checked="${p.id === pris}" aria-label="${esc(p.n)}" data-a="${a}" data-v="${v}${p.id}">${im(p)}</button>`).join('')}</div>`;
// Après un repas sauté, rien à cuisiner. Dehors : ce qui s'achète tout prêt. À la maison : 3 minutes au plus. Le plus nourrissant d'abord, ce qui est déjà mangé en dernier
const grignotes = (k, s, dehors) => {
  const vus = [...TROIS, 'grig'].filter((x) => repas(k, x).ok).map((x) => repas(k, x).p.id), rang = (p) => (vus.includes(p.id) ? 9 : 0) + (p.id === 'sap' && s === 'dej' ? 0 : p.id === 'avo' ? 1 : 2);
  const l = tous().filter((p) => statut(p) === 'aime' && (dehors ? p.d : p.s.includes('g') && p.m <= 3)).sort((a, b) => rang(a) - rang(b)).slice(0, 5);
  return l.length ? l : [plat('yo')];
};
// « Je cuisine » reste en mémoire pour ce repas : l'app ne propose plus d'autres plats et demande s'il est mangé
const cuit = (k, s) => { const m = J(k).m[s] || {}; return k === auj() && !!m.c && !m.ok && !m.non; };
const rangee = (k, s) => { const r = repas(k, s); return r.ok || k < auj() || cuit(k, s) ? '' : ronds(NS[s], options(k, s).map(plat), r.p.id, 'choisis', `${k}|${s}|`); };
const imR = (p) => p.id === 'cmd' ? '<img src="img/fri.jpg" alt="" style="object-position:70% 50%">' : im(p);
// Un autre plat efface « Je cuisine »
const poseRepas = (k, s, v) => modif('j-' + k, (o) => { o.m = o.m || {}; o.m[s] = { ...(o.m[s] || {}), ...('p' in v ? { c: undefined } : {}), ...v }; });

/* ---------- séances ---------- */
const series = () => seriesDe(R()), duree = (j) => dureePour(j, R());
// Les jours de séance d'une semaine, bien espacés. o : jour → séance, suite : la séance qui vient après cette semaine
function semaine(l) {
  if (cache.sem[l]) return cache.sem[l];
  const js = [...Array(7)].map((_, i) => plusJ(l, i)), n = R().n, { depuis = '' } = R(), o = {}; let c = js.map((_, i) => i).filter((i) => !tard(js[i])), { suite: x = 0, repos } = l > DEBUT ? semaine(plusJ(l, -7)) : {};
  // Semaine d'inscription : elle part de la première séance faite, sinon du jour d'inscription. Le nombre choisi est gardé tant qu'il reste assez de jours, même à la suite.
  // À espacement égal, le repos passe d'abord avant le lundi suivant, puis après la première séance
  const debut = js.indexOf(depuis) > 0;
  if (debut) {
    const fait = js.findIndex(faite), d = js.indexOf(depuis), de = fait < 0 ? d : fait;
    c = js.map((_, i) => i).filter((i) => i === fait || i >= de && c.includes(i));
  } else if (js[6] < depuis) c = [];
  // La semaine d'après : lundi libre si l'inscription finit par une séance le dimanche, et jamais trois jours de suite si on peut
  const libre = repos && c[0] === 0 && c.length > n; if (libre) c = c.slice(1);
  let best = null; const essai = (a, i) => {
    if (a.length === Math.min(n, c.length)) { const g = a.map((y, z) => (z ? y - a[z - 1] : (debut || libre ? 7 : y + 7) - a[a.length - 1])).concat(libre ? a[0] + 1 : []), s = Math.min(...g) * 10 - g.reduce((q, y) => q + y * y, 0) / 10 + (debut || libre ? g[0] / 50 + (g[1] || 0) / 500 : 0) - (libre && a.some((y) => a.includes(y + 1) && a.includes(y + 2)) ? 0.5 : 0); if (!best || s > best.s) best = { s, a: [...a] }; return; }
    for (; i < (debut && !a.length ? 1 : c.length); i++) essai([...a, c[i]], i + 1);
  }; if (c.length) essai([], 0);
  // Chaque séance faite, même un jour sans séance, fait avancer la suite : les jours prévus restent, sans refaire la même
  js.forEach((k, i) => { if (faite(k)) x = (seance(k) + 1) % n; else if (best?.a.includes(i)) { o[k] = x; x = (x + 1) % n; } });
  return (cache.sem[l] = { o, suite: x, repos: debut && !!best?.a.includes(6) });
}
const seance = (k) => { const s = J(k).s; return s ? (s.v === 2 ? s.j : 0) : semaine(lundi(k)).o[k]; }, faite = (k) => !!J(k).s;
const heureS = (k) => maison(k) ? 1110 : Math.max(1110, retour(k) + 20);
const petitDej = (t) => (t ? R().pdt : null) ?? R().pd;
const heure = (k, s) => s === 'pd' ? petitDej(tard(k)) : s === 'dej' ? R().dej : s === 'grig' ? (maison(k) ? 990 : retour(k) + 10) : seance(k) != null ? heureS(k) + duree(seance(k)) + 5 : maison(k) ? 1170 : retour(k) + 10;
const peint = (z) => { const l = z.map((x) => (x === 'br' ? 'bi' : x)); return CORPS_SVG.replace(/class="z z-(\w+)"/g, (m, x) => (l.includes(x) ? `class="z on"` : m)); };

/* ---------- navigation ---------- */
const mqO = matchMedia('(min-width: 1000px)'), ordi = () => mqO.matches; mqO.addEventListener('change', () => pret && dessine());
const taille = () => { const z = ordi() ? Math.max(0.7, Math.min(1.5, innerWidth / 1440, innerHeight / 900)) : 1, s = app.style; if (z === 1) { s.zoom = ''; s.removeProperty('--vh'); s.removeProperty('--vw'); } else { s.zoom = z; s.setProperty('--vh', innerHeight / z / 100 + 'px'); s.setProperty('--vw', document.documentElement.clientWidth / z / 100 + 'px'); } };
addEventListener('resize', taille); taille();
let V = { v: 'jour' }; const pile = [];
const va = (v, o = {}) => { pile.push(V); if (pile.length > 30) pile.shift(); V = { v, ...o }; dessine(); scrollTo(0, 0); };
const retourne = () => { V = pile.pop() || { v: 'jour' }; dessine(); scrollTo(0, 0); };
// Sur ordi, le menu dit déjà le nom de la page
const nav = (on) => `<nav aria-label="Pages">${[['jour', 'Jour'], ['seance', 'Séance'], ...(ordi() ? [['plats', 'Plats']] : []), ['semaine', 'Semaine'], ['courses', 'Courses'], ['photos', 'Photos']].map(([v, t]) => `<button data-a="nav" data-v="${v}" ${v === on ? 'aria-current="page"' : ''}>${t}</button>`).join('')}${ordi() ? rond('heure', 'va', 'Mes heures', 'heures') : ''}</nav>`;
const deuxH = (k) => ordi() ? `<p>${dateC(k)}</p>` : rond('coeur', 'va', 'Mes plats', 'plats') + rond('heure', 'va', 'Mes heures', 'heures');
// Un repas compte à partir de l'inscription : le premier jour, seulement si son heure n'était pas déjà passée
const compte = (k, s) => { const { depuis = '', depuisM } = R(); return k > depuis || k === depuis && depuisM != null && heure(k, s) >= depuisM; };
// Sauté : marqué à la main, ou tout seul 2 h 30 après l'heure (le lendemain pour le dîner). Un plat en cuisine attend la réponse jusqu'au repas suivant
const limite = (k, s) => Math.max(heure(k, s) + 150, cuit(k, s) ? heure(k, s === 'pd' ? 'dej' : 'din') : 0);
const oublie = (k, s) => !repas(k, s).ok && compte(k, s) && (k < auj() || k === auj() && s !== 'din' && mnt() >= limite(k, s));
const rate = (k, s) => repas(k, s).non || oublie(k, s);
const rep = (k, s) => { const r = repas(k, s), sauté = rate(k, s); return `<button class="repas ${r.ok ? 'mange' : ''}" data-a="plat" data-v="${k}|${s}" aria-label="${NS[s]}, ${esc(r.p.n)}${r.ok ? ', mangé' : ''}"><span class="im">${imR(r.p)}${r.ok ? coche : ''}</span><span><h3>${NS[s]}</h3><p ${sauté ? 'class="rate"' : ''}>${sauté ? 'Sauté' : esc(r.p.n)}</p></span></button>`; };

/* ---------- pages ---------- */
const P = {}, btAutre = (k, s) => bt("J'ai mangé autre chose", 'autre', k + '|' + s);
// Deux boutons au plus à l'écran : le reste s'ouvre avec « Autre »
const btPlus = (k, s, l) => bt('Autre', 'plus', k + '|' + s + '|' + l), PLUS = { flemme: "J'ai la flemme", plat: 'Autre plat', cmd: 'Je commande', sansCmd: 'Annuler la commande', autre: "J'ai mangé autre chose", saute: "Je l'ai sauté", passaute: 'Finalement non', pascuisine: 'Je ne cuisine plus' };
// Repas différent de celui prévu : un plat de la liste, ou juste un nom qui reste sur ce jour-là
P.autre = () => {
  const { k, s } = V, c = s === 'pd' ? 'p' : 'r', pris = repas(k, s).p, saute = rate(k, s), rang = (p) => (p.id === pris.id ? 0 : p.s.includes(c) ? 1 : 2);
  const l = tous().filter((p) => ['aime', 'essai', 'avis'].includes(statut(p)) && (saute || p.id !== pris.id)).sort((a, b) => rang(a) - rang(b));
  return ['jour', `<div class="tete">${rond('gauche', 'retour', 'Retour')}<h1>J'ai mangé</h1></div><div class="libre"><label for="mn">${NS[s]}<input id="mn" type="text" maxlength="40" autocomplete="off" enterkeyhint="done" placeholder="Kebab" value="${esc(V.n)}"></label>${bt("C'est bon", 'libre', '', 'fort')}</div><div class="grille">${l.map((p) => `<button class="tuile" data-a="noteplat" data-v="${p.id}">${im(p)}<h3>${esc(p.n)}</h3></button>`).join('')}</div>`];
};
P.jour = () => {
  const k = V.k || auj(), a = k === auj(), t = a ? mnt() : k < auj() ? 9999 : 0, sc = seance(k), aFaire = sc != null && !faite(k);
  const reste = TROIS.filter((s) => !repas(k, s).ok); let s = reste.find((x) => !repas(k, x).non && (x === 'din' || t < limite(k, x))), saute = null;
  const enCuisine = s && cuit(k, s);
  if (a && !enCuisine) saute = reste.find((x) => x !== 'din' && rate(k, x) && t < heure(k, x) + 330 && t < heure(k, s || 'din') - 60);
  const tete = `<div class="tete">${V.k ? rond('gauche', 'retour', 'Retour') : ''}<h1>${nomJ(k)}</h1>${deuxH(k)}</div>`, titre = (l, c = '') => `<div class="ligne"><p class="${c}">${l}</p>${ordi() ? '' : `<p>${dateC(k)}</p>`}</div>`;
  const autres = (x) => `<div class="duo">${TROIS.filter((y) => y !== x).map((y) => rep(k, y)).join('')}</div>`;
  const grig = repas(k, 'grig'), nc = liste().l.length;
  const extra = `<div class="duo"><button class="mini" data-a="plat" data-v="${k}|grig"><h3>Je grignote</h3><p>${grig.ok ? 'Mangé' : esc(grig.p.n)}</p></button>${phDue(k) ? `<button class="mini" data-a="va" data-v="prendre"><h3>Ma photo</h3><p>À prendre</p></button>` : `<button class="mini" data-a="nav" data-v="courses"><h3>Courses</h3><p>${nc ? nc + ' produit' + (nc > 1 ? 's' : '') : 'Rien à prendre'}</p></button>`}</div>`;
  if (k < auj() || !s && !aFaire) { const d = plusJ(k, 1), r = repas(d, 'pd'), n = 3 - reste.length; return ['jour', tete + titre(k < auj() || n < 3 ? 'Journée finie' : "C'est fait") + `<div class="duree"><p class="geant">${n}</p><p class="unite">repas mangé${n > 1 ? 's' : ''}</p></div><div class="duo">${TROIS.map((y) => rep(k, y)).join('')}</div>` + `<button class="plat" data-a="plat" data-v="${d}|pd">${imR(r.p)}<span class="et"><h2>${esc(r.p.n)}</h2><p>${a ? 'Demain' : nomJ(d)}, petit déj</p></span></button>`, 1]; }
  if (saute) { const dehors = !maison(k) && t < retour(k), l = grignotes(k, saute, dehors), p = l.find((x) => x.id === V.gr) || l[0]; return ['jour', tete + titre(NS[saute] + ' sauté', 'rate') + '<p class="geant mot">Grignote</p>' + autres(saute) + `<div class="plat">${im(p)}<div class="et"><h2>${esc(p.n)}</h2><p>${esc((dehors ? p.d : p.q).join(', '))}</p></div></div>${l.length > 1 ? ronds('À grignoter', l, p.id, 'grignote') : ''}<div class="boutons">${bt('Je mange ça', 'rattrape', saute + '|' + p.id, 'fort')}${bt("J'ai déjà mangé", 'autre', k + '|' + saute)}</div>`, 1]; }
  if (enCuisine) { const { p } = repas(k, s); return ['jour', tete + titre(NS[s] + ' en cuisine') + '<p class="geant mot">Mangé ?</p>' + autres(s) + `<button class="plat" data-a="plat" data-v="${k}|${s}">${imR(p)}<span class="et"><h2>${esc(p.n)}</h2><p>${NS[s]}</p></span></button><div class="boutons">${bt("J'ai mangé", 'mange', k + '|' + s, 'fort')}${btPlus(k, s, 'pascuisine,autre,saute')}</div>`, 1]; }
  s = s || 'din'; const r = repas(k, s), soir = s === 'din';
  if (soir) {
    const chez = maison(k), pm = `<div class="pm">${rond('plus', 'ret', 'Rentrer 10 minutes plus tard', k + '|10')}${rond('moins', 'ret', 'Rentrer 10 minutes plus tôt', k + '|-10')}</div>`;
    const h = chez ? titre(sc == null ? 'Pas de séance' : faite(k) ? 'Séance faite' : 'Séance à') + `<p class="geant">${sc != null && !faite(k) ? hm(heureS(k)) : hm(heure(k, 'din')) }</p>` : titre(tard(k) && J(k).ret == null ? 'À la maison au plus tard à' : 'À la maison à') + `<div class="duree"><p class="geant">${hm(retour(k))}</p>${pm}</div>`;
    const cmd = r.p.id === 'cmd', bs = r.ok ? '' : cmd ? bt("J'ai mangé", 'mange', k + '|din', 'fort') + bt('Annuler', 'sansCmd', k) : bt('Je cuisine', 'cuisine', k + '|din', 'fort') + bt('Je commande', 'cmd', k) + bt('Flemme', 'flemme', k + '|din'), tot = !a || r.ok || t < heure(k, 'din');
    const h2 = chez && (sc == null || faite(k)) ? h.replace(/(<p class="">)[^<]*/, `$1${sc == null ? 'Pas de séance, dîner à' : 'Séance faite, dîner à'}`) : h;
    if (aFaire && k >= auj()) return ['jour', tete + h2 + autres('din') + extra + `<div class="plat soir"><img class="nb" src="img/halt.jpg" alt=""><button class="seance" data-a="seance" data-v="${k}"><p class="t">${hm(heureS(k))}</p><h2>Séance</h2><p>${programme(R())[sc][0]}</p></button><button class="et" data-a="plat" data-v="${k}|din"><h3>Dîner</h3><p class="petit">${esc(r.p.n)}${r.ok ? ', mangé' : r.non ? ', sauté' : r.p.m ? ', ' + r.p.m + ' min' : ''}</p></button>${imR(r.p).replace('<img', `<img class="diner" data-a="plat" data-v="${k}|din"`)}</div><div class="boutons">${bt("Je m'entraîne", 'seance', k, 'fort')}${tot ? bt("J'ai la flemme", 'flemme', k + '|din') : btPlus(k, 'din', 'flemme,autre')}</div>`, 1];
    return ['jour', tete + h2 + autres('din') + extra + `<button class="plat" data-a="plat" data-v="${k}|din">${imR(r.p)}<span class="et"><h2>${esc(r.p.n)}</h2><p>Dîner${r.ok ? ', mangé' : r.p.m ? ', ' + r.p.m + ' minutes' : ''}</p></span></button>${rangee(k, 'din')}<div class="boutons">${tot ? bs : cmd ? bt("J'ai mangé", 'mange', k + '|din', 'fort') + btPlus(k, 'din', 'autre,sansCmd') : bt('Je cuisine', 'cuisine', k + '|din', 'fort') + btPlus(k, 'din', 'cmd,flemme,autre')}</div>`, 1];
  }
  return ['jour', tete + titre(NS[s] + ' prêt en') + `<div class="duree"><p class="geant">${r.p.m}</p><p class="unite">minutes</p></div>` + autres(s) + `<button class="plat" data-a="plat" data-v="${k}|${s}">${imR(r.p)}<span class="et"><h2>${esc(r.p.n)}</h2><p>${NS[s]}</p></span></button>${rangee(k, s)}<div class="boutons">${r.p.id === 'cmd' ? bt("J'ai mangé", 'mange', k + '|' + s, 'fort') : bt('Je cuisine', 'cuisine', k + '|' + s, 'fort')}${a && t >= heure(k, s) ? btPlus(k, s, 'flemme,autre,saute') : bt("J'ai la flemme", 'flemme', k + '|' + s)}</div>`, 1];
};
P.plat = () => {
  const r = V.k ? repas(V.k, V.s) : null, p = V.id ? plat(V.id) : r.p; if (!p) return P.plats();
  const f = V.f || [], st = statut(p), fut = V.k && V.k > auj(), peut = V.k && !fut && !r.ok && V.s !== 'grig' && !oublie(V.k, V.s);
  return ['jour', `<div class="haut">${imR(p)}${ordi() ? '' : rond('gauche', 'retour', 'Retour')}</div>${V.k ? rangee(V.k, V.s) : ''}${ordi() ? `<div class="tete">${rond('gauche', 'retour', 'Retour')}<h1>${esc(p.n)}</h1></div>` : `<h1>${esc(p.n)}</h1>`}` + (V.k && !fut && V.s !== 'grig' && rate(V.k, V.s) ? `<p class="rate">${NS[V.s]} sauté</p>` : '') + (['cmd', 'autre'].includes(p.id) ? '' : `<div class="recette"><div><p class="geant">${p.m}</p><p class="unite">minutes</p></div><ul>${p.q.map((q) => `<li>${esc(q)}</li>`).join('')}</ul></div><div class="etapes">${p.e.map((e, i) => `<button class="etape" data-a="etape" data-v="${i}" aria-pressed="${!!f[i]}"><span class="t">${i + 1}</span>${esc(e)}</button>`).join('')}</div>`) +
    `<div class="boutons bas">${V.k ? (r.ok ? bt('Finalement non', 'pasmange', V.k + '|' + V.s) + (V.s === 'grig' ? '' : btAutre(V.k, V.s)) : (fut ? '' : bt("J'ai mangé", 'mange', V.k + '|' + V.s, 'fort')) + (fut || V.s === 'grig' ? bt('Autre plat', 'flemme', V.k + '|' + V.s + '|tout') : btPlus(V.k, V.s, (cuit(V.k, V.s) ? 'pascuisine,autre' : 'autre,plat') + (peut ? r.non ? ',passaute' : ',saute' : '')))) : st === 'jamais' ? bt('Remettre', 'st', p.id + '|' + (p.t === 'gouter' ? 'gouter' : 'aime'), 'fort') : bt('Je le veux ce soir', 'cesoir', p.id, 'fort') + bt('Plus jamais', 'st', p.id + '|jamais')}</div>` + (p.id.startsWith('pl-') && !V.k ? bt('Supprimer ce plat', 'suppPlat', p.id) : ''), 1];
};
const choixFlemme = () => { const s = V.s === 'pd' ? 'p' : V.s === 'grig' ? 'g' : 'r', b = tous().filter((p) => statut(p) === 'aime' && p.id !== repas(V.k, V.s).p.id); let l = V.tout ? b.filter((p) => p.s.includes(s)) : b.filter((p) => p.m <= 10); return (l.length ? l : b).sort((a, z) => (z.s.includes(s) - a.s.includes(s)) || a.m - z.m); };
P.flemme = () => {
  const l = choixFlemme(), p = l[(V.i || 0) % l.length];
  return ['jour', `<div class="tete">${rond('gauche', 'retour', 'Retour')}<h1>${V.tout ? 'Autre plat' : "J'ai la flemme"}</h1></div><div class="duree"><p class="geant">${p.m}</p><p class="unite">minutes</p></div><button class="plat" data-a="voir" data-v="${p.id}">${im(p)}<span class="et"><h2>${esc(p.n)}</h2><p>${esc(p.q.join(', '))}</p></span></button><div class="boutons">${ordi() ? bt('Un autre plat', 'suivant') : rond('non', 'suivant', 'Un autre plat').replace('class="rond"', 'class="b" style="flex:0 0 64px;display:grid;place-items:center"')}${V.s !== 'pd' && V.s !== 'grig' ? bt('Je commande', 'cmd', V.k + '|' + V.s) : ''}${bt('Je fais ça', 'prends', p.id, 'fort')}</div>`, 1];
};
P.plats = () => {
  const g = V.g || 'aime', l = tous().filter((p) => g === 'gouter' ? ['gouter', 'essai', 'avis'].includes(statut(p)) : statut(p) === g).sort((a, b) => (b.f || 0) - (a.f || 0));
  return ['jour', `${ordi() ? '' : `<div class="tete">${rond('gauche', 'retour', 'Retour')}<h1>Mes plats</h1></div>`}<div class="onglets">${[['aime', "J'aime"], ['gouter', 'À goûter'], ['jamais', 'Jamais']].map(([v, t]) => `<button data-a="onglet" data-v="${v}" aria-pressed="${v === g}">${t}</button>`).join('')}</div><div class="grille">${g === 'jamais' ? '<div class="vide"><h3>Saumon</h3></div>' : ''}${l.map((p) => `<button class="tuile" data-a="${g === 'gouter' ? 'gout' : 'voir'}" data-v="${p.id}">${im(p)}${g === 'gouter' && statut(p) !== 'gouter' ? '<span class="tag">Prévu</span>' : p.f ? '<span class="tag">Fer</span>' : ''}<h3>${esc(p.n)}</h3></button>`).join('')}</div>${g === 'aime' ? bt('Ajouter un plat', 'ajout', '', 'fort') : ''}`];
};
P.gout = () => {
  const p = plat(V.id), s = statut(p), autre = tous().find((x) => x.id !== p.id && ['essai', 'avis'].includes(statut(x)));
  return ['jour', `<div class="tete">${rond('gauche', 'retour', 'Retour')}<h1>On goûte ?</h1></div>${ordi() ? `<div class="duree"><p class="geant">${p.m}</p><p class="unite">minutes</p></div>` : ''}<button class="plat" data-a="voir" data-v="${p.id}">${im(p)}<span class="et"><h2>${esc(p.n)}</h2><p>${esc(p.a || p.m + ' minutes')}</p></span></button>${p.f ? '<p>Riche en fer</p>' : ''}${s === 'gouter' ? (autre ? `<p class="petit">Un nouveau à la fois. Goûte d'abord ${esc(autre.n)}.</p>` : '') + `<div class="boutons">${bt('Pas pour moi', 'st', p.id + '|jamais')}${bt('Je goûte', 'goute', p.id, 'fort', autre ? 'disabled' : '')}</div>` : `<h2>C'est prévu</h2><div class="boutons">${bt("Je change d'avis", 'pasgoute', p.id)}</div>`}`, 1];
};
P.heures = () => {
  const r = R(), l = [['pd', 'Petit déj', r.pd], ['pdt', 'Petit déj, retour tard', petitDej(1)], ['dej', 'Déjeuner', r.dej]];
  return ['jour', `<div class="tete">${rond('gauche', 'retour', 'Retour')}<h1>Mes heures</h1></div>${l.map(([k, t, h]) => `<div class="reg"><div><h3>${t}</h3><p>${hm(h)}</p></div>${rond('moins', 'heure', t + ', 15 minutes plus tôt', k + '|-15')}${rond('plus', 'heure', t + ', 15 minutes plus tard', k + '|15')}</div>`).join('')}<div class="reg"><div><h3>Séances</h3><p><b>${r.n}</b> par semaine</p></div>${rond('moins', 'nb', 'Une séance de moins', -1)}${rond('plus', 'nb', 'Une séance de plus', 1)}</div><div class="outils">${bt('Musique et voix', 'va', 'son')}${bt('Rappels', 'va', 'rappels')}${bt('Refaire les questions du début', 'debut')}${bt('Me déconnecter', 'sortir')}</div><details><summary>Crédits photos</summary>Unsplash. Trois images créées avec l'IA de Canva. Wikimedia Commons, images recadrées. CC BY 2.0 : Shixart1985, jeffreyw, jules (stone-soup). CC BY-SA 2.0 : FitTasteTic. CC BY-SA 3.0 : Eleassar, Michael J. Bennett, Schwäbin, Jonathunder. CC BY 4.0 : Missvain, Gordana Adzieva. CC BY-SA 4.0 : Стефанија Видовски, Тиверополник, S.C.J.Perera. CC BY 2.0 : Krista, Josefine Stenudd. CC BY-SA 2.5 : Carstor, Rainer Zenz. CC BY-SA 3.0 : Tiia Monto, Jina Lee. CC BY-SA 4.0 : Silar, Filo gèn'. CC0 : stevepb. Et aussi Shisma, E4024, Dira0101, Mutney, Faisal Ahammad, Federica Diliberto, Aboukam, Krzysztof Golik, Monali.mishra, AilinParsa, Bukky658, TrainSimFan, Edithobayaa1, Kalamuh 045, MagdaBarascu, Acabashi, ABDERRAHMANE benamer, Arnaud 25, pita pita granada, Horacio Cambeiro, Calliopejen1.</details>`];
};

P.son = () => ['jour', `<div class="tete">${rond('gauche', 'retour', 'Retour')}<h1>Musique et voix</h1></div><div class="raps">${[['musique', 'Musique', musique(), musique() ? 'Afro et club, au hasard' : 'Tu mets la tienne'], ['voix', 'Voix', voix(), "Elle te guide et t'encourage"]].map(([a, t, on, p]) => `<button class="reg" role="switch" aria-checked="${on}" data-a="${a}"><div><h3>${t}</h3><p>${p}</p></div><span class="inter"></span></button>`).join('')}</div>`];
/* rappels : l'app calcule les 3 prochaines semaines, le serveur les envoie même quand elle est fermée */
const RAP = [['pd', 'Petit déj'], ['dej', 'Déjeuner'], ['grig', 'Je grignote'], ['seance', 'Séance'], ['din', 'Dîner'], ['photo', 'Ma photo'], ['point', 'Courses'], ['relance', 'Me relancer']];
const rap = (k) => (R().rap || {})[k] !== false;
let etatR = null, motR = '', tR;
const vaR = () => B.rappels.etat().then((e) => { etatR = e; if (V.v === 'rappels') dessine(); });
P.rappels = () => {
  if (etatR === null) vaR();
  const on = etatR === 'oui', m = motR || { non: "Ajoute l'app à ton écran d'accueil pour recevoir les rappels.", bloque: "Les notifications sont bloquées dans les réglages de ton appareil." }[etatR] || '';
  return ['jour', `<div class="tete">${rond('gauche', 'retour', 'Retour')}<h1>Rappels</h1></div>${etatR === 'pas' ? bt('Activer les rappels', 'rapOn', '', 'fort bphoto" style="flex:none') : ''}${m ? `<p role="status">${m}</p>` : ''}<div class="raps">${RAP.map(([k, t]) => `<button class="reg" role="switch" aria-checked="${rap(k)}" data-a="rap" data-v="${k}"><h3>${t}</h3><span class="inter"></span></button>`).join('')}</div>${on ? `<div class="outils">${bt('Envoyer un essai', 'rapEssai')}${bt('Tout arrêter', 'rapOff')}</div>` : ''}`];
};
function prochains() {
  const l = [], n = Date.now(), pose = (id, k, m, titre, texte, lien) => { const d = jour(k); d.setHours(0, m, 0, 0); if (+d > n) l.push({ id: id + '-' + k, quand: d.toISOString(), titre, texte, lien: './?' + lien }); };
  for (let i = 0; i < 21; i++) {
    const k = plusJ(auj(), i), sc = seance(k), fini = faite(k);
    for (const s of ['pd', 'dej', 'grig', 'din']) {
      const r = repas(k, s), h = heure(k, s), li = `k=${k}&s=${s}`; if (r.ok || r.non) continue;
      if (s === 'grig' && heure(k, 'din') - h < 30) continue; // le dîner arrive juste après
      if (rap(s)) pose(s, k, h, NS[s], r.p.n, li);
      if (rap(s) && rap('relance') && s !== 'grig') pose('re-' + s, k, h + 30, 'Tu as mangé ?', r.p.n, li);
    }
    if (rap('point') && jour(k).getDay() === 0 && COU().point !== k) pose('point', k, 690, 'Il te reste quoi ?', 'Pour tes courses', 'v=point');
    if (rap('seance') && sc != null && !fini) pose('seance', k, heureS(k) - 15, 'Séance dans 15 minutes', programme(R())[sc][0], 'v=seance');
  }
  if (rap('photo')) { const p = photos(), d = p.length ? plusJ(p[p.length - 1].d, 14) : [...Array(7)].map((_, i) => plusJ(auj(), i)).find((k) => jour(k).getDay() === 0); if (d) pose('photo', d < auj() ? auj() : d, 660, 'Ma photo', '', 'v=prendre'); }
  return l;
}
let derR = '';
const rappelle = () => { clearTimeout(tR); tR = setTimeout(async () => { if (!pret || !D.reglages?.fait) return; try { const l = prochains(), sig = JSON.stringify(l); if (sig === derR) return; await B.rappels.pose(l); derR = sig; } catch (e) { console.error(e); } }, 1500); };
// Une notif touchée ouvre directement le repas, la séance, la photo ou le point des courses
const ouvre = (l) => { const q = new URLSearchParams(String(l).split('?')[1] || ''), k = q.get('k'), s = q.get('s'), v = q.get('v'); if (S) return; if (/^\d{4}-\d\d-\d\d$/.test(k || '') && NS[s]) { pile.length = 0; pile.push({ v: 'jour' }); V = { v: 'plat', k, s }; } else if (['seance', 'prendre', 'point'].includes(v)) { pile.length = 0; pile.push({ v: 'jour' }); V = { v }; } else return; if (pret) dessine(); };
navigator.serviceWorker?.addEventListener('message', (e) => e.data?.lien && ouvre(e.data.lien));

/* séance en cours */
let S = null, anim = 0, son = null, veille = null, demandeV = false;
// Écran allumé pendant la séance. Le téléphone reprend la main dès qu'on quitte l'app un instant : on redemande au retour et à chaque changement d'écran
const enSeance = () => !!S && S.v !== 'fin' && V.v === 'seance';
const eveille = () => {
  if (!enSeance()) { const w = veille; veille = null; w?.release().catch(() => {}); return; }
  if (document.hidden || demandeV || veille && !veille.released || !navigator.wakeLock) return;
  demandeV = true; navigator.wakeLock.request('screen').then((w) => { veille = w; demandeV = false; if (!enSeance()) eveille(); }, () => { demandeV = false; });
};
const bip = (f = 880) => { try { const o = son.createOscillator(), g = son.createGain(); o.frequency.value = f; g.gain.setValueAtTime(0.25, son.currentTime); g.gain.exponentialRampToValueAtTime(0.001, son.currentTime + 0.5); o.connect(g).connect(son.destination); o.start(); o.stop(son.currentTime + 0.5); } catch {} };
// Réglages : musique (afro ou club, au hasard à chaque séance) et voix, séparées. Musique coupée : on garde celle du téléphone
const musique = () => { const r = R(); return r.musique ?? r.son !== 'moi'; }, voix = () => R().voix !== false;
const sonDe = () => musique() ? S?.style || 'afro' : 'moi', auHasard = () => Math.random() < 0.5 ? 'afro' : 'club';
let essaiSon = 0, reposSon = 0;
const dortSon = () => { clearTimeout(reposSon); reposSon = setTimeout(() => { try { son?.suspend(); } catch {} }, 1000); };
const ouvreSon = () => { clearTimeout(reposSon); RYTHME.mode(sonDe()); if (voix()) VOIX.ouvre(); try { son = son || new (window.AudioContext || window.webkitAudioContext)(); son.resume(); } catch {} };
// La voix : au début d'un exercice le nom et la consigne, puis seulement le nom aux séries suivantes. Un peu après, ce qui vient ensuite
let mot = Math.floor(Math.random() * MOTS.length), annonce = 0;
const ditExo = () => {
  const [id, e] = S.l[S.i], der = !suivantDe(); S.vus = S.vus || {}; clearTimeout(annonce);
  const neuf = !S.vus[id]; S.vus[id] = 1;
  VOIX.dis([neuf ? consigne(id, e) : `${e[0]}, ${nombre(e)}.`, der ? DERNIERE : ''].join(' ').trim());
  const x = suivantDe(); if (!x || x[0] === id) return;
  annonce = setTimeout(() => { if (S && V.v === 'seance' && voix() && S.v !== 'repos') VOIX.dis(ensuite(x, e), true); }, neuf ? 14000 : 7000);
};
const encourage = () => {
  if (!S || V.v !== 'seance' || !voix()) { clearTimeout(annonce); if (S) S.dit = ''; return VOIX.coupe(); }
  const ou = S.v === 'fin' ? 'fin' : S.k != null ? 'k' + S.k + S.g[S.k][0] : S.v === 'repos' ? 'r' + S.faites : `e${S.i}-${S.n}`; if (S.dit === ou) return; S.dit = ou; clearTimeout(annonce);
  if (S.v === 'fin') VOIX.dis(FINIE);
  else if (S.k != null) { const [id, , zone] = S.g[S.k], deja = S.k && S.g[S.k - 1][0] === id; VOIX.dis(S.g === CHAUFFE ? DIT[id] : (S.k ? '' : ETIREMENTS + ' ') + (deja ? zone + '.' : DIT[id])); }
  else if (S.v === 'repos') { if (!S.faites) VOIX.dis(ensuite(S.l[0], [])); else if (S.faites % 3 === 0) VOIX.dis(MOTS[mot++ % MOTS.length]); else VOIX.coupe(); }
  else ditExo();
};
const rythme = () => { encourage(); clearTimeout(essaiSon); RYTHME.regle(son, S && V.v === 'seance' && S.v !== 'fin' && musique() ? { style: sonDe(), niv: S.v === 'repos' || S.v === 'pause' || S.k != null && S.g !== CHAUFFE ? 0 : S.n + 1 >= series() ? 2 : 1, exo: S.i, fin: S.v === 'repos' ? S.fin : 0 } : null); if (!S || S.v === 'fin') dortSon(); };
// Séance en cours gardée sur le téléphone : si l'app se ferme, elle rouvre au même exercice pendant 1 h
const COPIE = 'pdm-seance';
const gardeSeance = () => { try { if (!S) return localStorage.removeItem(COPIE); const { j, i, n, faites, t, style, c, vus, v, k, re } = S; localStorage.setItem(COPIE, JSON.stringify({ j, i, n, faites, t, style, c, vus, k, re, fin: v === 'fin', ch: S.g === CHAUFFE, ids: S.l.map((x) => x[0]), a: Date.now() })); } catch {} };
const reprendSeance = () => {
  try {
    const { ids, a, ch, fin, ...s } = JSON.parse(localStorage.getItem(COPIE)) || {}; if (!ids || !D.reglages?.fait || Date.now() - a > 36e5 || s.re > 2) return;
    // Réglages changés entre-temps : les exercices ne sont plus les mêmes, on ne reprend pas
    const l = exosPour(s.j, R()); if (l.map((x) => x[0]).join() !== ids.join() || s.t !== enTours(R()) || s.n >= series()) return;
    const g = ch ? CHAUFFE : etireDe(s.j); S = { ...s, l, g, v: 'exo', re: (s.re || 0) + 1 };
    if (fin) S.v = 'fin'; else if (s.k != null) { S.v = 'place'; S.fin = Date.now() + PLACE * 1000; }
    pile.length = 0; pile.push({ v: 'jour' }); V = { v: 'seance' };
  } catch { S = null; }
};
const seanceVue = () => { const k = auj(); if (V.k && !faite(V.k)) return seance(V.k) ?? 0; for (let i = 0; i < 8; i++) { const d = plusJ(k, i); if (seance(d) != null && !faite(d)) return seance(d); } return 0; };
P.seance = () => {
  if (S) return S.v === 'fin' ? P.fin() : S.k != null ? P.etire() : P.exo();
  const j = seanceVue(), l = exosPour(j, R()), et = etireDe(j).filter((x, i, t) => !i || x[0] !== t[i - 1][0]), [c] = CHAUFFE;
  return ['seance', `<div class="seance"><h1>${programme(R())[j][0]}</h1><div class="gros"><p class="geant">${duree(j)}</p><p class="unite">minutes</p><p class="geant">${series()}</p><p class="unite">séries</p></div><div class="cartes"><div class="bande"><div><h3>Échauffement</h3><p>${c[1]}, 1 minute</p></div>${vignette(c[0])}</div><div class="tuiles">${l.map(([id, e]) => `<div>${vignette(id)}<b>${combien(e)}</b><h3>${e[0]}</h3></div>`).join('')}</div><h3 class="et">Étirements</h3><div class="etirs">${et.map((x) => `<div>${vignette(x[0])}<p>${x[1]}</p></div>`).join('')}</div></div>${bt('Je commence', 'go', j, 'fort')}</div>`];
};
const combien = (e) => e[3] === 'secondes' ? e[2] + ' s' : 'x' + e[2] + (e[3] === 'par jambe' ? ' <small>par jambe</small>' : '');
const traits = (n, k) => `<span class="traits">${[...Array(n)].map((_, i) => `<i class="${i < k ? 'fait' : i === k ? 'la' : ''}"></i>`).join('')}</span>`;
// Écran d'exercice sur téléphone : le chiffre, le personnage, un seul bouton
const epure = (o) => `<div class="epure"><div class="barres">${o.barres}</div><div class="haut2">${o.recule}${o.stop}</div><h1 class="${o.long}">${o.nom}</h1><div class="gros">${o.fois ? '<p class="fois">x</p>' : ''}<p class="geant" id="nb">${o.nb}</p>${o.sec ? '<p class="fois">s</p>' : ''}<p class="unite">${o.unite}</p></div><div class="scene">${o.mot ? `<h3>${o.mot}</h3>` : ''}${o.z ? `<div class="corps">${peint(o.z)}</div>` : ''}<div class="fig" id="fig">${FIG_SVG}</div></div>${o.bas}</div>`;
P.exo = () => {
  const [id, e] = S.l[S.i], sec = e[3] === 'secondes', kg = kgDe(id, R()), rs = Math.max(0, Math.ceil((S.fin - Date.now()) / 1000));
  const nb = S.v === 'pause' ? S.reste : S.v === 'pret' || S.v === 'tient' ? rs : e[2], long = e[0].length > 16 ? 'long' : '', recule = S.i || (S.t && S.n) ? rond('gauche', 'exo', 'Exercice précédent', -1) : '', la = S.t ? S.i : S.n, L = S.l.length;
  const fort = bt(sec ? { exo: 'Je démarre', pret: 'Annuler', tient: 'Pause', pause: 'Je reprends' }[S.v] || 'Je démarre' : suivantDe() ? 'Suivant' : 'Terminé', sec ? 'temps' : 'serie', '', 'fort'), poids = [1, 3, 4].includes(e[4]), kilos = String(kg).replace('.', ',') + ' kg', confirme = e[4] === 4 && (R().kg || {})[id] == null, moins = rond('moins', 'kg', 'Moins lourd', id + '|-1'), plus = rond('plus', 'kg', 'Plus lourd', id + '|1');
  const page = !ordi() ? epure({ barres: S.t ? [...Array(series())].map((_, n) => traits(L, S.i + (S.n - n) * L)).join('') : traits(series(), S.n), recule, stop: rond('non', 'stop', 'Arrêter'), nom: e[0], long, nb, sec: sec && S.v !== 'pret', fois: !sec, unite: S.v === 'pret' ? 'prépare-toi' : e[3] === 'par jambe' ? e[3] : '', mot: e[9], z: e[5], bas: (poids ? `<div class="kg">${moins}<div><h2>${kilos}</h2>${confirme ? '<p>à confirmer</p>' : ''}</div>${plus}</div>` : '') + fort })
    : `<div class="tete titre"><h2>${e[0]}</h2>${recule}</div><div class="compte"><div><p class="geant" id="nb">${nb}</p><p class="unite">${S.v === 'pret' ? 'prépare-toi' : e[3].replace('fois', 'répétitions')}</p></div><div class="corps">${peint(e[5])}</div></div><div class="fig" id="fig">${FIG_SVG}</div><p>${e[7]}</p><div class="series">${traits(S.t ? L : series(), la)}<span>Série ${S.n + 1} sur ${series()}</span></div>` +
      `<div class="poids">${poids ? `<h2>${kilos}</h2><p>${e[4] === 4 ? confirme ? 'à confirmer' : 'sur la machine' : 'dans ton sac'}</p>${moins}${plus}` : e[4] === 2 ? `<div><h3>Élastique</h3><p>${geste(id) === 'fentecurl' ? 'Sous le pied avant' : 'Pieds écartés, plus dur'}</p></div>` : ''}</div><div class="boutons">${bt('Arrêter', 'stop')}${fort}</div>`;
  if (S.v !== 'repos') return ['seance', page, 1];
  const [, x] = S.l[S.i], go = S.faites ? 'Je reprends' : 'Je commence', c = `<h1 style="font-size:58px">Souffle</h1><p class="t n">${rs}</p><h2>${x[0]}</h2><p>Série ${S.n + 1} sur ${series()}, ${combien(x)}</p>${x[9] ? `<p>${x[9][0].toUpperCase() + x[9].slice(1)}</p>` : ''}<div class="boutons" style="margin-top:18px">${bt(go, 'reprend', '', 'noir')}</div>`;
  return ['seance', `<div class="repos"><div class="c dessus" aria-hidden="true">${c.replace('<button', '<button tabindex="-1"')}</div><div class="fond" id="fond"><div class="c">${c}</div></div>${''}</div><button id="reprendre" class="b noir" data-a="reprend" style="position:fixed;z-index:9;left:max(20px,calc(50% - 260px));right:max(20px,calc(50% - 260px));bottom:max(20px,env(safe-area-inset-bottom))">${go}</button>`];
};
P.etire = () => {
  const [id, nom, zone, , z, aide] = S.g[S.k], place = S.v === 'place', rs = Math.max(0, Math.ceil((S.fin - Date.now()) / 1000));
  const sortir = S.g !== CHAUFFE ? ['Finir', 'finetire'] : ['Arrêter', 'stop'];
  if (!ordi()) return ['seance', epure({ barres: traits(S.g.length, S.k), recule: '', stop: rond('non', sortir[1], sortir[0]), nom, long: nom.length > 16 ? 'long' : '', nb: rs, sec: !place, unite: place ? 'prépare-toi' : '', z: S.g !== CHAUFFE && z, mot: id === 'etcuisse' ? zone : '', bas: bt('Passer', 'passe', '', 'fort') }), 1];
  return ['seance', `<div class="tete titre"><h2>${nom}</h2></div><div class="compte"><div><p class="geant" id="nb">${rs}</p><p class="unite">${place ? 'prépare-toi' : 'secondes'}</p></div><div class="corps">${peint(z)}</div></div><div class="fig" id="fig">${FIG_SVG}</div><p>${aide}</p><div class="series">${traits(S.g.length, S.k)}</div><div class="poids"><p>${id === 'etcuisse' ? zone : S.g !== CHAUFFE ? 'Respire' : 'Échauffement'}</p></div><div class="boutons">${bt(...sortir)}${bt('Passer', 'passe', '', 'fort')}</div>`, 1];
};
P.fin = () => ['seance', `<h1>Séance finie</h1><p class="geant" style="font-size:min(60vw,300px)">${S.faites}</p><h2 style="color:var(--abricot)">séries faites</h2><p>${programme(R())[S.j][0]}</p><div class="boutons bas">${['Trop dur', 'Bien', 'Facile'].map((t, i) => bt(t, 'avis', i, i === 1 ? 'fort' : '')).join('')}</div>`];
// Passe à la série suivante. Faux quand la séance est finie
const avance = () => {
  const l = S.l.length, n = series();
  if (S.t) { if (S.i + 1 < l) S.i++; else if (S.n + 1 < n) { S.i = 0; S.n++; } else return false; }
  else if (S.n + 1 < n) S.n++; else if (S.i + 1 < l) { S.i++; S.n = 0; } else return false;
  return true;
};
// L'exercice qui vient après, ou rien si c'est la toute dernière série
const suivantDe = () => S.t ? S.l[S.i + 1] || (S.n + 1 < series() ? S.l[0] : null) : S.n + 1 < series() ? S.l[S.i] : S.l[S.i + 1] || null;
const finit = () => { S.v = 'fin'; bip(990); dessine(); };
// Échauffement ou étirement suivant. Après le dernier : premier exercice, ou fin de la séance
const etire = (k, passe) => { if (k >= S.g.length) { if (S.g !== CHAUFFE) return finit(); S.k = null; mk = 0; if (passe) S.v = 'exo'; else { S.v = 'repos'; S.r = REPOS_CHAUFFE; S.fin = Date.now() + S.r * 1000; } return dessine(); } S.k = k; S.v = 'place'; S.fin = Date.now() + PLACE * 1000; mk = 0; dessine(); };
// Les séries sont enregistrées avant les étirements : les passer ne fait rien perdre
const termine = () => { bip(990); const k = auj(); modif('j-' + k, (o) => { o.m = o.m || {}; o.s = { v: 2, j: S.j, nom: programme(R())[S.j][0], series: S.faites, a: Date.now() }; }); S.g = etireDe(S.j); etire(0); };
// Flèche de gauche : l'exercice d'avant, sans perdre la série en cours
const recule = () => {
  if (S.i) { S.i--; if (!S.t) S.n = 0; } else if (S.t && S.n) { S.n--; S.i = S.l.length - 1; }
  S.v = 'exo'; mk = 0; dessine();
};
const suiteSerie = () => {
  S.re = 0; S.faites++; const [id, , pl] = S.l[S.i]; S.c = S.c || {}; S.c[pl] = (S.c[pl] || 0) + 1; bip(660); if (!avance()) return termine();
  S.r = souffle(id, R(), S.t && !S.i); S.v = 'repos'; S.fin = Date.now() + S.r * 1000; dessine();
};
let mk = 0, av = 0; const calme = matchMedia('(prefers-reduced-motion: reduce)');
// Le personnage en 3D arrive après l'app. Tant qu'il se charge la place reste vide, et s'il ne s'ouvre pas on garde le dessin
let P3 = null, etat3 = 0; const VUES = new Map();
const POSES = { squatdev: 0, squat: 1, curl: 1, jack: 1, crunch: 1, rowing: 1, fente: 1, pont: 1, pont1: 1, superman: 1, matin: 1, jambes: 0.45, deadbug: 1, curlp: 1, tricepsp: 1, legcurl: 0.6, rame: 1, mollet: 1, mollet1: 1, matine: 1 }, ALLURE = { squatdev: 4600, fentecurl: 4000 };
// Descente lente : 3 s pour descendre, 2 s pour le reste. Ces mouvements descendent en allant vers leur 2e position
const lent = (id) => !!EXOS[id]?.[9]?.includes(LENT), BAISSE = ['squat', 'fente', 'fentecurl', 'matin', 'matine', 'pompes', 'deadbug', 'pique'];
const allure = (id) => lent(id) ? LENTS[id] * 1000 : P3 && ALLURE[geste(id)];
const temps = (id, m) => { if (!lent(id)) return m; const a = BAISSE.includes(geste(id)) ? 3000 / allure(id) : 1 - 3000 / allure(id); return m < a ? m / a / 2 : 0.5 + (m - a) / (1 - a) / 2; };
const sans3 = (e) => { if (e) console.error(e); etat3 = 3; P3 = null; document.body.classList.remove('vient3'); if (pret && V.v === 'seance' && !S) dessine(); };
function charge3() {
  if (etat3) return; etat3 = 1; document.body.classList.add('vient3'); setTimeout(() => etat3 === 1 && document.body.classList.remove('vient3'), 6000);
  Promise.all([import('./perso3d.js'), import('./corps3d.js')]).then(([m, c]) => { P3 = m.creePerso(c.default); etat3 = 2; document.body.classList.remove('vient3'); if (V.v === 'seance' && !S) cadre(); }).catch(sans3);
}
const donne3 = (id0, e, q) => { const id = geste(id0), [A, B] = MOUV[id] || [MOUV.mollet[0], MOUV.mollet[0]], z = e[5] || [...CHAUFFE, ...ETIRE].find((x) => x[0] === id)?.[4] || []; return { A, B, q, id, zones: z.map((x) => x === 'br' ? 'bi' : x), elast: e[4] === 2, sac: e[4] === 1 || e[4] === 3 ? e[4] : 0 }; };
const toile = (l, h) => { const c = document.createElement('canvas'), r = Math.min(2, devicePixelRatio || 1); c.width = Math.round(l * r); c.height = Math.round(h * r); c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'Le mouvement'); return c; };
// L'exercice animé, 30 images par seconde au plus pour ménager la batterie
let vu3 = 0;
function bouge3(f, id, e, q, t) {
  const b = f.getBoundingClientRect(), r = Math.min(2, devicePixelRatio || 1), l = Math.round(b.width * r), h = Math.round(b.height * r); if (!l || !h) return;
  let c = f.querySelector('canvas'), neuf = !c; if (neuf) { c = toile(b.width, b.height); f.replaceChildren(c); }
  if (c.width !== l || c.height !== h) { c.width = l; c.height = h; neuf = true; }
  if (!neuf && t - vu3 < 30) return; vu3 = t;
  const s = f.parentNode.querySelector('.corps')?.getBoundingClientRect(), coin = s?.width && f.closest('.epure') ? [(b.right - s.left + 6) / b.width, Math.min(0.7, (s.bottom - b.top + 6) / b.height)] : null;
  const miroir = S.k != null && /gauche/i.test(S.g[S.k][2] || ''), mot = f.parentNode.querySelector(':scope > h3')?.offsetHeight || 0; c.style.transform = miroir ? 'scaleX(-1)' : ''; // l'autre jambe
  P3.peint(c, { ...donne3(id, e, q), bas: true, coin, miroir, haut0: f.closest('.epure') ? mot / b.height : 0 });
}
// Place le personnage. q : de 0, début du mouvement, à 1, fin du mouvement
function bougeFig(f, id0, e, q) {
  const id = geste(id0), [A, B] = MOUV[id] || [], o = id === 'jack' ? saute(q) : pose(A.map((v, i) => v + (B[i] - v) * q), e, id);
  if (e[4] === 3) o.bm = 1;
  f._l = f._l || [...f.querySelectorAll('[data-d],[data-t],[data-o],[data-w]')];
  for (const n of f._l) { const d = n.dataset; if (d.d) n.setAttribute('d', o[d.d]); if (d.t) n.setAttribute('transform', o[d.t]); if (d.o) n.setAttribute('opacity', o[d.o]); if (d.w) n.setAttribute('stroke-width', o[d.w]); }
}
// Petites images de la page Séance : le personnage immobile, cadré au plus près
const vignette = (id) => FIG_SVG.replace('<svg', `<svg data-vig="${id}"`);
function cadre() {
  charge3(); const l = seanceVue(), exos = Object.fromEntries(exosPour(l, R()).map(([id, e]) => [id, e]));
  app.querySelectorAll('[data-vig]').forEach((f) => {
    const id = f.dataset.vig; if (P3) { const b = f.getBoundingClientRect(), e = exos[id] || [], k = [id, e[4], b.width, b.height, devicePixelRatio].join(); if (!b.width || !b.height) return; try { let c = VUES.get(k); if (!c) { c = toile(b.width, b.height); if (!P3.photo(c, donne3(id, e, POSES[geste(id)] ?? 0))) throw new Error('image vide'); VUES.set(k, c); } if (c.isConnected) { const d = toile(b.width, b.height); d.getContext('2d').drawImage(c, 0, 0); c = d; } f.replaceWith(c); return; } catch (x) { sans3(x); return; } }
    bougeFig(f, id, exos[id] || [], id === 'jack' ? 0.75 : 0.15); f.querySelector(':scope > rect')?.remove();
    const m = f.getScreenCTM()?.inverse(); if (!m) return; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const n of f.querySelectorAll('path,rect,circle,line')) { const c = n.getBoundingClientRect(); if (!c.width && !c.height || n.closest('[opacity="0"]')) continue; const a = new DOMPoint(c.left, c.top).matrixTransform(m), b = new DOMPoint(c.right, c.bottom).matrixTransform(m); x0 = Math.min(x0, a.x); y0 = Math.min(y0, a.y); x1 = Math.max(x1, b.x); y1 = Math.max(y1, b.y); }
    if (x1 > x0) f.setAttribute('viewBox', [x0, y0, x1 - x0, y1 - y0].map((v) => v.toFixed(1)).join(' '));
  });
}
function boucle(t) {
  anim = 0; if (!S || V.v !== 'seance' || S.v === 'fin') return;
  const dt = Math.min(100, t - av); av = t; if (!calme.matches) mk = (mk + dt / (S.k != null && S.g === CHAUFFE ? 1200 : S.k == null && allure(S.l[S.i][0]) || 3000)) % 1;
  const g = $('#fig'), f = g?.querySelector('svg'); if (g) { const [id, e] = S.k != null ? [S.g[S.k][0], []] : S.l[S.i], q = calme.matches ? 1 : (1 - Math.cos((S.k == null ? temps(id, mk) : mk) * 2 * Math.PI)) / 2; if (P3) { try { bouge3(g, id, e, q, t); } catch (x) { g.innerHTML = FIG_SVG; sans3(x); } } else if (f) bougeFig(f, id, e, q); }
  if (['repos', 'pret', 'tient', 'place', 'etire'].includes(S.v)) {
    const r = (S.fin - Date.now()) / 1000, n = Math.max(0, Math.ceil(r));
    if (S.v === 'repos') { document.querySelectorAll('.repos .n').forEach((x) => { if (x.textContent !== String(n)) x.textContent = n; }); const g = $('#fond'); if (g) g.style.clipPath = `inset(${Math.min(100, Math.max(0, r / S.r * 100)).toFixed(1)}% 0 0 0)`; }
    else { const x = $('#nb'); if (x && x.textContent !== String(n)) { x.textContent = n; if (n && n < 4) bip(520); } }
    if (r <= 0) { if (S.v === 'repos') { S.v = 'exo'; bip(); dessine(); } else if (S.v === 'place') { S.v = 'etire'; S.fin = Date.now() + S.g[S.k][3] * 1000; bip(); dessine(); } else if (S.v === 'etire') { bip(660); etire(S.k + 1); } else if (S.v === 'pret') { S.v = 'tient'; S.fin = Date.now() + S.l[S.i][1][2] * 1000; bip(); dessine(); } else suiteSerie(); }
  }
  tourne();
}
const tourne = () => { if (!anim) anim = requestAnimationFrame(boucle); };

P.semaine = () => {
  const l = plusJ(lundi(auj()), 7 * (V.d || 0)), js = [...Array(7)].map((_, i) => plusJ(l, i)), sc = js.filter((k) => seance(k) != null), f = js.filter(faite).length, m = js.reduce((a, k) => a + TROIS.filter((s) => repas(k, s).ok).length, 0);
  // Le numéro est à côté de chaque jour : en haut, le mois suffit. Le menu dit déjà « Semaine »
  const mois = [...new Set([js[0], js[6]].map((k) => MS[jour(k).getMonth()]))].join(' et '), mange = m ? m + ' repas mangé' + (m > 1 ? 's' : '') : '', num = (k) => dateC(k).split(' ')[0], fl = rond('gauche', 'sem', 'Semaine précédente', -1) + rond('droite', 'sem', 'Semaine suivante', 1);
  return ['semaine', `<div class="duree"><p class="geant">${f}</p><p class="unite">${f > 1 ? 'séances faites' : 'séance faite'}<br> sur ${sc.length}</p></div><div class="tete mois"><div><h2>${mois}</h2><p>${mange}</p></div>${fl}</div><div class="sem">${js.map((k) => `<button class="jour ${k === auj() ? 'auj' : ''}" data-a="unjour" data-v="${k}"><span class="d"><h3>${nomJ(k)} <b>${num(k)}</b></h3><p>${maison(k) ? 'À la maison' : 'Retour ' + hm(retour(k))}</p></span>${seance(k) != null ? `<span class="h ${faite(k) ? 'fait' : ''}">${trait(IC.poids, 26, 2.2)}${ordi() ? (faite(k) ? 'Faite' : 'Séance') : ''}</span>` : ''}${TROIS.map((s) => { const r = repas(k, s), non = !r.ok && rate(k, s); return `<span class="im ${non ? 'saut' : ''}">${imR(r.p)}${r.ok ? coche : non ? croix : ''}</span>`; }).join('')}</button>`).join('')}</div>`];
};

/* courses : ce qu'il faut pour aujourd'hui et les 2 jours suivants */
const COU = () => ({ c: {}, stock: {}, achats: {}, plus: {}, reste: {}, ...lis('courses') });
const besoins = (n) => {
  const b = new Set();
  for (let i = 0; i < n; i++) { const k = plusJ(auj(), i); for (const s of ['pd', 'dej', 'grig', 'din']) { const r = repas(k, s); if (r.ok || r.non || r.p.id === 'cmd') continue; for (const g of r.p.i) b.add(g); } }
  return [...b];
};
// Chez moi : payé il y a moins longtemps que sa durée estimée, ou confirmé au dernier point (`reste` : jusqu'à quelle date)
const tientJ = (g) => ING[g]?.[2] || 7;
const chezMoi = (g, c) => { const d = c.stock[g]; return !!d && ecart(d, auj()) < tientJ(g) || (c.reste[g] || '') > auj(); };
// Le point rapide : ce qu'il reste vraiment. Sur téléphone, il s'ouvre par une notif, le dimanche à 11 h 30, sans bouton. Sur ordi, pas de notif : une case dans Courses, du dimanche jusqu'à ce qu'il soit fait. On demande ce que l'app croit encore là et ce qui servira d'ici le prochain point
const POINT = 7, pointDu = () => (COU().point || '') < plusJ(auj(), -jour(auj()).getDay());
const aVoir = () => { const c = COU(), la = [...new Set([...Object.keys(c.stock), ...Object.keys(c.reste)])].filter((g) => chezMoi(g, c)); return [...new Set([...la, ...besoins(POINT + 2)])]; };
function liste() {
  const c = COU(), l = besoins(3).filter((g) => !chezMoi(g, c)).map((g) => ({ g, n: ING[g]?.[0] || g, p: ING[g]?.[1] || 0, ac: ING[g]?.[3], x: !!c.c[g] }));
  // Budget lu dans l'app budget. On retire les courses payées ici qui ne sont pas encore parties.
  const mois = auj().slice(0, 7), b0 = D.budget?.m === mois ? D.budget : null, dep = Object.values(c.achats).filter((a) => a.d.startsWith(mois) && !a.e).reduce((a, x) => a + x.t, 0);
  const bud = b0 ? { r: b0.reste - dep, sur: b0.sur } : null;
  return { l, bud, tot: l.reduce((a, x) => a + x.p, 0), pris: l.filter((x) => x.x) };
}
P.courses = () => {
  const { l, bud, tot, pris } = liste(), r = bud?.r;
  return ['courses', `<div class="duree"><p class="geant">${tot.toFixed(2).replace('.', ',')}</p><p class="unite">euros</p></div><div class="infos">${bud ? `<div class="barre" role="img" aria-label="Ce qu'il reste du budget courses"><i style="width:${Math.max(0, Math.min(100, r / (bud.sur || 1) * 100))}%"></i></div><p>${r >= 0 ? 'Il te reste ' + eur(r) + ' sur ' + eur(bud.sur) : 'Tu as dépassé de ' + eur(-r)}</p>` : ''}<p class="petit">Prix estimés, pour 3 jours</p></div><div class="achats">${ordi() && pointDu() ? `<button class="achat point" data-a="va" data-v="point"><div><h3>Il te reste quoi ?</h3><p>Le point de la semaine</p></div>${trait(IC.droite)}</button>` : ''}${l.length ? `<button class="achat tout" data-a="toutcoche" aria-label="Tout cocher" aria-pressed="${pris.length === l.length}"><div><h3>Tout</h3></div><span>${pris.length} sur ${l.length}</span><span class="c">${trait(IC.ok, 20, 3.4)}</span></button>` + l.map((x) => `<button class="achat" data-a="coche" data-v="${esc(x.g)}" aria-pressed="${x.x}">${ING[x.g] ? `<img src="img/i-${x.g}.jpg" alt="">` : `<img src="${ASSIETTE}" alt="">`}<div><h3>${esc(x.n)}</h3></div>${x.p ? `<span>${x.ac ? '~' : ''}${eur(x.p)}</span>` : ''}<span class="c">${trait(IC.ok, 20, 3.4)}</span></button>`).join('') : '<div class="vide"><h2>Tu as tout</h2></div>'}</div>${l.length ? `<div class="boutons">${bt('Payer', 'payer', '', 'fort', pris.length ? '' : 'disabled')}</div>` : ''}`];
};

// Rien n'est coché d'avance. Ce qui n'est pas choisi est fini, et revient dans la liste si un repas en a besoin
P.point = () => {
  if (!V.l && COU().point === auj()) { V = { v: 'courses' }; return P.courses(); } // déjà fait aujourd'hui
  const l = V.l = V.l || aVoir(), x = V.x = V.x || [];
  return ['courses', `<div class="tete">${rond('gauche', 'retour', 'Retour')}<h1>Il te reste quoi ?</h1></div><div class="achats reste">${l.map((g) => `<button class="tuile" data-a="reste" data-v="${esc(g)}" aria-pressed="${x.includes(g)}"><img src="${ING[g] ? `img/i-${g}.jpg` : ASSIETTE}" alt=""><span class="c">${trait(IC.ok, 18, 3.4)}</span><h3>${esc(ING[g]?.[0] || g)}</h3></button>`).join('')}</div><div class="boutons">${bt(x.length ? "C'est tout" : 'Plus rien', 'pointe', '', x.length ? 'fort' : '')}</div>`];
};

/* photos */
const photos = () => Object.keys(D).filter((k) => k.startsWith('ph-')).map((k) => ({ k, d: k.slice(3), id: D[k].id })).sort((a, b) => (a.d < b.d ? -1 : 1));
const phDue = (k) => { const l = photos(); return k === auj() && (l.length ? ecart(l[l.length - 1].d, k) >= 14 : jour(k).getDay() === 0); };
const blob = (p) => B.photo(p.id);
const vueP = (p, c = '') => { const u = blob(p); return u ? `<img ${c} src="${u}" alt="Photo du ${dateP(p.d)}" loading="lazy" draggable="false">` : ''; };
const dateP = (k) => dateC(k) + (k.slice(0, 4) === auj().slice(0, 4) ? '' : ' ' + k.slice(0, 4)), ageP = (p, a) => { const n = ecart(a.d, p.d); return n ? n + ' jour' + (n > 1 ? 's' : '') : 'Début'; };
// Toutes les photos, la plus récente d'abord
P.photos = () => {
  const l = photos(), a = l[0], z = l[l.length - 1];
  if (!l.length) return ['photos', `<h1>Une photo toutes les 2 semaines</h1><p>Pour voir ton évolution</p>${sil()}${bt('Prendre ma première photo', 'va', 'prendre', 'fort bphoto" style="flex:none')}`];
  // La case pour prendre la photo n'apparaît que le jour prévu, et reste là tant qu'elle n'est pas prise
  const due = phDue(auj()), nb = l.length + due, base = due ? auj() : z.d, col = nb < 3 ? 3 : 4, cases = due ? `<button class="prise" data-a="photographie">${trait(IC.photo, 44, 1.8)}<span><b>Ma photo</b>Aujourd'hui</span></button>` : '';
  // Sur ordi, la dernière rangée se complète avec les prochaines dates
  const venir = ordi() ? [...Array((col - nb % col) % col)].map((_, i) => `<div class="venir">${sil()}<span><b>${dateP(plusJ(base, 14 * (i + 1)))}</b>${i || due ? 'Ensuite' : 'Prochaine photo'}</span></div>`).join('') : '';
  return ['photos', `<div class="duree"><p class="geant">${l.length}</p><p class="unite">photo${l.length > 1 ? 's' : ''}<br><span class="dep">depuis le ${dateP(a.d)}</span></p></div>${venir || due ? '' : `<p class="petit">Prochaine photo le ${dateC(plusJ(z.d, 14))}</p>`}<div class="galerie${col < 4 ? ' peu' : ''}">${cases}${[...l].reverse().map((p) => `<button data-a="ouvrePhoto" data-v="${p.k}">${vueP(p)}<span><b>${dateP(p.d)}</b>${ageP(p, a)}</span></button>`).join('')}${venir}</div>${l.length > 1 ? `<div class="boutons">${bt('Comparer', 'compare', '', 'bphoto')}</div>` : ''}`, 1];
};
// Une photo en grand, entière. On passe de l'une à l'autre avec les flèches ou en glissant
P.laphoto = () => {
  const l = photos(), i = l.findIndex((p) => p.k === V.p), p = l[i]; if (!p) return P.photos();
  return ['photos', `<div class="tete">${rond('gauche', 'retour', 'Retour')}<h1>${dateP(p.d)}</h1></div><div class="vue">${vueP(p)}${i ? rond('gauche', 'photo', 'Photo précédente', l[i - 1].k) : ''}${l[i + 1] ? rond('droite', 'photo', 'Photo suivante', l[i + 1].k) : ''}<span class="tag">${ageP(p, l[0])}</span></div><div class="boutons">${bt('Supprimer', 'suppPhoto', p.k, 'bphoto')}${l.length > 1 ? bt('Comparer', 'compare', p.k, 'fort bphoto') : ''}</div>`, 1];
};
// La première photo contre celle choisie
P.compare = () => {
  const l = photos(), a = l[0], b = l.slice(1).find((p) => p.k === V.p) || l[l.length - 1]; if (l.length < 2) return P.photos();
  const n = ecart(a.d, b.d);
  return ['photos', `<div class="tete">${rond('gauche', 'retour', 'Retour')}<h1>${n} jour${n > 1 ? 's' : ''}</h1></div><div class="comp" style="--v:50%">${vueP(b)}${vueP(a, 'class="av"')}<i></i><span class="tag" style="left:10px">${dateP(a.d)}</span><span class="tag" style="right:10px">${dateP(b.d)}</span><input id="glisse" type="range" min="0" max="100" value="50" aria-label="Comparer les deux photos"></div><div class="mini-photos">${l.slice(1).map((p) => `<button data-a="photo" data-v="${p.k}" aria-pressed="${p.k === b.k}" aria-label="${dateP(p.d)}">${vueP(p)}</button>`).join('')}</div>`, 1];
};
let doigt = null;
app.addEventListener('touchstart', (e) => { const t = e.touches[0]; doigt = e.touches.length === 1 && e.target.closest('.vue') ? [t.clientX, t.clientY] : null; }, { passive: true });
app.addEventListener('touchend', (e) => { if (!doigt) return; const t = e.changedTouches[0], x = t.clientX - doigt[0], y = t.clientY - doigt[1]; doigt = null; if (Math.abs(x) < 50 || Math.abs(x) < 1.5 * Math.abs(y)) return; const l = photos(), p = l[l.findIndex((q) => q.k === V.p) + (x < 0 ? 1 : -1)]; if (p) X.photo(p.k); });
const sil = () => '<div class="sil"><svg viewBox="0 0 200 260" role="img" aria-label="Silhouette pour te placer"><g fill="none" stroke="#f2ae7b" stroke-width="2.5" stroke-dasharray="9 7" stroke-linecap="round"><circle cx="100" cy="62" r="32"/><path d="M84 94v14C56 114 36 122 32 150L22 258M116 94v14c28 6 48 14 52 42l10 108"/></g></svg></div>';
P.prendre = () => ['photos', `<div class="tete">${rond('gauche', 'retour', 'Retour')}<h1 style="font-size:38px">${dateC(auj())}</h1></div>${sil()}<h2>Toujours pareil</h2><p>Même endroit, même lumière</p>${bt('Prendre la photo', 'photographie', '', 'fort bphoto" style="flex:none')}`];
async function compresse(f, c = 1400) { const u = URL.createObjectURL(f), i = new Image(); i.src = u; await i.decode(); const e = Math.min(1, c / Math.max(i.naturalWidth, i.naturalHeight)), cv = document.createElement('canvas'); cv.width = Math.round(i.naturalWidth * e); cv.height = Math.round(i.naturalHeight * e); cv.getContext('2d').drawImage(i, 0, 0, cv.width, cv.height); URL.revokeObjectURL(u); return new Promise((r, j) => cv.toBlob((b) => (b ? r(b) : j(new Error('image'))), 'image/jpeg', 0.85)); }
let pour = null; $('#fichier').addEventListener('change', async (e) => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  note("J'enregistre ta photo"); try { const a = await assets.upload(await compresse(f)); if (pour === 'plat') { A.photo = a.id; dessine(); } else { const k = 'ph-' + auj(), v = D[k]?.id; garde(k, { id: a.id, a: Date.now() }); if (v) assets.delete(v).catch(() => {}); V = { v: 'photos' }; dessine(); } note('Photo enregistrée'); }
  catch (x) { console.error(x); note("La photo n'est pas passée. Essaie avec une autre."); }
});

/* première ouverture */
const OBJ = ['Prendre du muscle', 'Dessiner mes abdos', 'Manger 3 fois par jour', 'Varier mes plats'], NIV = [['Je débute', 'Jamais ou presque jamais fait'], ['Je reprends', "J'ai déjà eu un bon rythme"], ['Je continue', "Je m'entraîne chaque semaine"]], MAT = [['elastique', 'Élastique long'], ['sac', 'Sac à dos']], LIEU = [['sol', 'Au sol'], ['salle', 'Machines']];
let Q = null; const Q0 = () => { const r = R(); return r.fait ? { e: 0, obj: r.obj, n: r.n, niv: r.niv, mat: r.mat, lieu: r.lieu || 'sol' } : { e: 0, obj: [], n: 0, niv: null, mat: [], lieu: null }; };
P.debut = () => {
  Q = Q || Q0(); const i = Q.e, ph = [['riz', ''], ['planche', 'nb'], ['tapis', 'nb'], ['halt', 'nb']][i], bout = (t, a, on, s, un) => `<button data-a="q" data-v="${a}" aria-pressed="${on}"><span><h3>${t}</h3>${s ? `<p style="font-size:16px">${s}</p>` : ''}</span><span class="case ${un ? 'un' : ''}">${on ? trait(IC.ok, 18, 4) : ''}</span></button>`;
  const c = [() => `<div class="choix">${OBJ.map((t, z) => bout(t, 'obj|' + z, Q.obj.includes(z))).join('')}</div>`, () => `<div class="duree"><p class="geant" style="font-size:min(62vw,270px)">${Q.n}</p><div class="pm">${rond('plus', 'q', 'Une séance de plus', 'n|1')}${rond('moins', 'q', 'Une séance de moins', 'n|-1')}</div></div><h2 style="color:var(--abricot)">par semaine</h2>`, () => `<div class="choix">${NIV.map(([t, s], z) => bout(t, 'niv|' + z, Q.niv === z, s, 1)).join('')}</div>`, () => `<div class="choix duo">${LIEU.map(([v, t]) => bout(t, 'lieu|' + v, Q.lieu === v, '', 1)).join('')}</div>${Q.lieu === 'sol' ? `<div class="choix duo">${MAT.map(([v, t]) => bout(t, 'mat|' + v, Q.mat.includes(v))).join('')}</div>` : ''}`][i]();
  return ['', `<div class="haut" style="height:min(34dvh,300px)"><img class="${ph[1]}" src="img/${ph[0]}.jpg" alt=""><div class="pas">${[0, 1, 2, 3].map((z) => `<i class="${z <= i ? 'on' : ''}"></i>`).join('')}</div><h1>${['Ton objectif', 'Tes séances', 'Ton niveau', 'Ton matériel'][i]}</h1></div>${ordi() && i % 3 !== 1 && i < 3 ? `<p class="combien">${i ? 'Un seul choix' : 'Plusieurs choix'}</p>` : ''}${c}<div class="boutons bas">${i ? bt('Retour', 'q', 'e|-1', '', 'style="flex:0 0 110px"') : ''}${bt(i < 3 ? 'Suivant' : "C'est parti", 'q', 'e|1', 'fort', [Q.obj.length, Q.n, Q.niv != null, Q.lieu][i] ? '' : 'disabled')}</div>`];
};

/* feuilles : avis, paiement, ajout de plat, confirmation */
let F = null, A = {};
const feuille = () => {
  const av = pret && !S && V.v === 'jour' && !F && tous().find((p) => statut(p) === 'avis');
  if (av) return `${im(av)}<h2>${esc(av.n)}</h2><p>Tu en remanges ?</p><div class="boutons">${bt('Non', 'st', av.id + '|jamais')}${bt('Oui', 'st', av.id + '|aime', 'fort')}</div>`;
  if (!F) return ''; if (F.t === 'oui') return `<h2>${F.q}</h2><div class="boutons">${bt('Annuler', 'ferme')}${bt(F.b, 'oui', '', 'fort')}</div>`;
  if (F.t === 'plus') return `<h2>${NS[F.s]}</h2>${F.l.map((x) => bt(PLUS[x], 'puis', x)).join('')}${bt('Retour', 'ferme', '', 'nu')}`;
  if (F.t === 'payer') return `<h2>Payer</h2><label for="paye">Montant en euros<input id="paye" inputmode="decimal" autocomplete="off" value="${esc(F.val)}"></label><div class="boutons">${bt('Annuler', 'ferme')}${bt("C'est bon", 'paye', '', 'fort')}</div>`;
  return `<h2>Ajouter un plat</h2><label for="an">Nom du plat<input id="an" type="text" maxlength="40" autocomplete="off" value="${esc(A.n)}"></label><label for="am">Minutes<input id="am" inputmode="numeric" maxlength="3" value="${esc(A.m)}"></label><label for="ai">Ingrédients, séparés par des virgules<input id="ai" type="text" maxlength="200" autocomplete="off" value="${esc(A.i)}"></label><div class="onglets" style="background:var(--nuit)">${[['p', 'Matin'], ['r', 'Repas'], ['g', 'Grignoter']].map(([v, t]) => `<button data-a="amom" data-v="${v}" aria-pressed="${(A.s || 'r') === v}">${t}</button>`).join('')}</div>${assets ? bt(A.photo ? 'Photo ajoutée' : 'Ajouter une photo', 'aphoto') : ''}<div class="boutons">${bt('Annuler', 'ferme')}${bt('Ajouter', 'aok', '', 'fort')}</div>`;
};

/* ---------- affichage ---------- */
let attente = false, vue = null;
// Sur téléphone, seule la liste défile dans Semaine et Courses : elle reste où on l'a laissée, et aujourd'hui se voit en arrivant
const defile = () => app.querySelector('.sem, .achats');
function replace() {
  const l = defile(); vue = l && V; if (!l) return;
  const a = l.querySelector('.auj');
  l.scrollTop = V.y ?? (a ? a.offsetTop + a.offsetHeight - l.clientHeight : 0);
}
function dessine() {
  if (!pret) return; attente = false;
  if (vue) { const l = defile(); if (l) vue.y = l.scrollTop; }
  if (!D.reglages?.fait && V.v !== 'debut') V = { v: 'debut' };
  const [on, h, large] = (P[V.v] || P.jour)(), f = feuille(), foc = document.activeElement?.dataset?.a ? [document.activeElement.dataset.a, document.activeElement.dataset.v] : null;
  const pg = V.v === 'seance' && S ? (S.v === 'fin' ? 'fin' : 'exo') : V.v, ici = V.v === 'plats' || V.v === 'gout' || V.v === 'plat' && V.id ? 'plats' : ['heures', 'son'].includes(V.v) ? '' : on;
  app.className = (V.v === 'debut' ? 'debut ' : '') + (large ? 'large' : '') + (ordi() ? ` o-${pg}` + (/geant">\d\d:/.test(h) ? ' hm' : '') + (h.includes('plat soir') ? ' o-soir' : '') : '');
  app.innerHTML = `<main>${h}</main>${on ? nav(ordi() ? ici : on) : ''}${f ? `<div class="feuille" role="dialog" aria-modal="true"><div>${f}</div></div>` : ''}`;
  replace();
  if (foc) [...app.querySelectorAll('[data-a]')].find((b) => b.dataset.a === foc[0] && b.dataset.v === foc[1])?.focus({ preventScroll: true });
  if (V.v === 'seance' && !S) cadre();
  if (S) charge3(); eveille(); gardeSeance(); rythme(); if (S && V.v === 'seance') { av = performance.now(); tourne(); }
}
const douce = () => { if (app.contains(document.activeElement) && document.activeElement.matches('input')) attente = true; else if (!(S && V.v === 'seance')) dessine(); };
app.addEventListener('focusout', () => setTimeout(() => attente && douce(), 0));
app.addEventListener('input', (e) => { const t = e.target; if (t.id === 'glisse') t.parentNode.style.setProperty('--v', t.value + '%'); if (t.id === 'paye') F.val = t.value; if (t.id === 'mn') V.n = t.value; if (t.id === 'an') A.n = t.value; if (t.id === 'am') A.m = t.value; if (t.id === 'ai') A.i = t.value; });

/* ---------- actions ---------- */
const st = (id, v) => modif('reglages', (o) => { o.st = { ...(o.st || {}), [id]: v }; });
const momentDe = (p) => p.s.includes('r') ? 'din' : p.s.includes('p') ? 'pd' : 'grig';
const X = {
  nav: (v) => { pile.length = 0; V = { v }; if (S?.v === 'fin') S = null; dessine(); scrollTo(0, 0); }, va: (v) => va(v), retour: retourne,
  plat: (v) => { const [k, s] = v.split('|'); va('plat', { k, s }); }, voir: (id) => va('plat', { id }), gout: (id) => va('gout', { id }), onglet: (g) => { V.g = g; dessine(); },
  // Un jour à venir, on regarde seulement la recette
  cuisine: (v) => { const [k, s] = v.split('|'); if (k === auj()) poseRepas(k, s, { p: repas(k, s).p.id, c: 1 }); X.plat(v); },
  pascuisine: (v) => { const [k, s] = v.split('|'); poseRepas(k, s, { c: undefined }); dessine(); },
  etape: (i) => { V.f = V.f || []; V.f[i] = !V.f[i]; dessine(); },
  mange: (v) => { const [k, s] = v.split('|'), p = repas(k, s).p; poseRepas(k, s, { p: p.id, ok: 1, non: 0, c: J(k).m[s]?.c }); if (statut(p) === 'essai') st(p.id, 'avis'); X.apresRepas(); },
  apresRepas: () => { V = pile.length && V.v !== 'jour' && pile.find((x) => x.v === 'jour') || { v: 'jour' }; pile.length = 0; dessine(); scrollTo(0, 0); },
  plus: (v) => { const [k, s, l] = v.split('|'); F = { t: 'plus', k, s, l: l.split(',') }; dessine(); }, puis: (x) => { const v = F.k + '|' + F.s; F = null; x === 'plat' ? X.flemme(v + '|tout') : X[x](v); },
  autre: (v) => { const [k, s] = v.split('|'); va('autre', { k, s }); },
  // Le plat à goûter prévu là n'a pas été mangé : il redevient « À goûter »
  noteplat: (id, n = '') => { const { k, s } = V, e = R().essai, x = e && e.k === k && e.s === s ? J(k).m[s]?.p : ''; if (x && x !== id && R().st[x] === 'essai') st(x, 'gouter'); poseRepas(k, s, { p: id, n }); X.mange(k + '|' + s); note("C'est noté"); },
  libre: () => { const n = (V.n || '').trim().replace(/\s+/g, ' '), nu = (x) => x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/œ/g, 'oe'); if (!n) return note('Écris ce que tu as mangé'); const p = tous().find((x) => nu(x.n) === nu(n)); X.noteplat(p ? p.id : 'autre', p ? '' : n); },
  saute: (v) => { const [k, s] = v.split('|'); poseRepas(k, s, { ok: 0, non: 1, c: undefined }); V = { v: 'jour', ...(k === auj() ? {} : { k }) }; if (k === auj()) pile.length = 0; dessine(); scrollTo(0, 0); },
  passaute: (v) => { const [k, s] = v.split('|'); poseRepas(k, s, { non: 0 }); dessine(); },
  pasmange: (v) => { const [k, s] = v.split('|'); poseRepas(k, s, { ok: 0, ...(J(k).m[s]?.p === 'autre' ? { p: '', n: '' } : {}) }); dessine(); },
  grignote: (id) => { V.gr = id; dessine(); }, rattrape: (v) => { const [s, id] = v.split('|'); poseRepas(auj(), s, { p: id }); X.mange(auj() + '|' + s); },
  ret: (v) => { const [k, d] = v.split('|'); modif('j-' + k, (o) => { o.m = o.m || {}; o.ret = Math.min(1420, Math.max(900, retour(k) + +d)); }); dessine(); },
  cmd: (v) => { const [k, s = 'din'] = v.split('|'); poseRepas(k, s, { p: 'cmd', non: 0 }); V = { v: 'jour', ...(k === auj() ? {} : { k }) }; dessine(); }, sansCmd: (v) => { poseRepas(v.split('|')[0], 'din', { p: '' }); dessine(); },
  flemme: (v) => { const [k, s, t] = v.split('|'); va('flemme', { k, s, tout: !!t, i: 0 }); }, suivant: () => { V.i = (V.i || 0) + 1; dessine(); },
  prends: (id) => { poseRepas(V.k, V.s, { p: id }); V = { v: 'plat', k: V.k, s: V.s }; dessine(); scrollTo(0, 0); },
  choisis: (v) => { const [k, s, id] = v.split('|'); poseRepas(k, s, { p: id }); if (V.v === 'plat') V.f = []; dessine(); },
  st: (v) => { const [id, s] = v.split('|'); st(id, s); if (V.v === 'jour') return dessine(); V = { v: 'plats', g: s === 'aime' ? 'aime' : s }; dessine(); },
  cesoir: (id) => { const p = plat(id), s = momentDe(p), k = s === 'pd' ? plusJ(auj(), 1) : auj(); poseRepas(k, s, { p: id, ok: 0, non: 0 }); note(s === 'pd' ? 'Prévu demain matin' : "Prévu aujourd'hui"); V = { v: 'jour' }; pile.length = 0; dessine(); },
  goute: (id) => { const p = plat(id), s = momentDe(p); let k = plusJ(auj(), 1); if (s === 'din') while (tard(k)) k = plusJ(k, 1); poseRepas(k, s, { p: id }); modif('reglages', (o) => { o.st = { ...(o.st || {}), [id]: 'essai' }; o.essai = { k, s }; }); note('Prévu ' + nomJ(k).toLowerCase() + ' ' + dateC(k)); dessine(); },
  pasgoute: (id) => { const e = R().essai; if (e && J(e.k).m[e.s]?.p === id && !J(e.k).m[e.s].ok) poseRepas(e.k, e.s, { p: '' }); st(id, 'gouter'); dessine(); },
  rap: (k) => { modif('reglages', (o) => { o.rap = { ...(o.rap || {}), [k]: !rap(k) }; }); dessine(); },
  rapOn: async () => { motR = ''; try { if (await B.rappels.active()) { derR = ''; rappelle(); } } catch (e) { console.error(e); motR = "Ça n'a pas marché. Vérifie ton internet et réessaie."; } vaR(); },
  rapOff: async () => { motR = ''; try { await B.rappels.arrete(); } catch { motR = "Ça n'a pas marché. Vérifie ton internet et réessaie."; } vaR(); },
  rapEssai: async () => { try { motR = await B.rappels.essai() ? 'Essai envoyé' : "L'essai n'est pas parti. Arrête les rappels, puis réactive-les."; } catch { motR = "Ça n'a pas marché. Vérifie ton internet et réessaie."; } dessine(); },
  sortir: () => { F = { t: 'oui', q: 'Te déconnecter ?', b: 'Me déconnecter', f: () => B.sortir() }; dessine(); },
  heure: (v) => { const [k, d] = v.split('|'); modif('reglages', (o) => { o[k] = Math.max(300, Math.min(960, (k === 'pdt' ? petitDej(1) : R()[k]) + +d)); }); dessine(); },
  nb: (d) => { modif('reglages', (o) => { o.n = Math.max(1, Math.min(5, R().n + +d)); }); dessine(); }, debut: () => { Q = null; va('debut'); },
  q: (v) => { const [k, x] = v.split('|'); if (k === 'n') Q.n = Math.max(1, Math.min(5, Q.n + +x)); else if (k === 'niv') Q.niv = +x; else if (k === 'lieu') Q.lieu = x; else if (k === 'e') { if (Q.e === 3 && +x > 0) { modif('reglages', (o) => { if (o.niv !== Q.niv) o.prog = {}; Object.assign(o, { obj: Q.obj, n: Q.n, niv: Q.niv, mat: Q.mat, lieu: Q.lieu, fait: 1 }); if (!o.depuis) { o.depuis = auj(); o.depuisM = mnt(); } }); Q = null; V = { v: 'jour' }; pile.length = 0; } else Q.e += +x; scrollTo(0, 0); } else { const y = k === 'obj' ? +x : x; Q[k] = Q[k].includes(y) ? Q[k].filter((z) => z !== y) : [...Q[k], y]; } dessine(); },
  seance: (k) => { pile.push(V); V = { v: 'seance', k }; dessine(); scrollTo(0, 0); },
  musique: () => { const v = !musique(); modif('reglages', (o) => { o.musique = v; }); ouvreSon(); dessine(); if (v) { RYTHME.regle(son, { style: auHasard(), niv: 2, exo: 0, fin: 0 }); essaiSon = setTimeout(() => { RYTHME.regle(null); dortSon(); }, 5000); } },
  voix: () => { const v = !voix(); modif('reglages', (o) => { o.voix = v; }); dessine(); if (v) VOIX.dis(MOTS[0]); },
  go: (j) => { S = { v: 'exo', j: +j, l: exosPour(+j, R()), i: 0, n: 0, faites: 0, t: enTours(R()), g: CHAUFFE, style: auHasard() }; ouvreSon(); etire(0); scrollTo(0, 0); },
  exo: recule, passe: () => etire(S.k + 1, 1), finetire: finit, serie: suiteSerie, reprend: () => { S.v = 'exo'; dessine(); },
  temps: () => { if (S.v === 'pret') S.v = 'exo'; else if (S.v === 'tient') { S.reste = Math.max(1, Math.ceil((S.fin - Date.now()) / 1000)); S.v = 'pause'; } else if (S.v === 'pause') { S.fin = Date.now() + S.reste * 1000; S.v = 'tient'; } else { S.v = 'pret'; S.fin = Date.now() + 3000; } dessine(); },
  stop: () => { F = { t: 'oui', q: 'Arrêter la séance ?', b: 'Arrêter', f: () => { S = null; } }; dessine(); }, avis: (a) => { if (S?.v !== 'fin') return; const x = apres(S.j, R(), Object.keys(S.c || {}).filter((p) => S.c[p] >= series()), +a), t = { 0: 'Plus doux la prochaine fois', 2: 'Un peu plus la prochaine fois' }[a]; modif('reglages', (o) => { o.prog = x.prog; o.kg = x.kg; }); X.finseance(); if (t) note(t); }, finseance: () => { S = null; pile.length = 0; V = { v: 'jour' }; dessine(); scrollTo(0, 0); },
  kg: (v) => { const [id, d] = v.split('|'); modif('reglages', (o) => { o.kg = { ...(o.kg || {}), [id]: Math.max(kgPas(id), Math.min(KGM[id] ? 200 : 40, kgDe(id, o) + d * kgPas(id))) }; }); dessine(); },
  sem: (d) => { V = { v: 'semaine', d: (V.d || 0) + +d }; dessine(); }, unjour: (k) => va('jour', k === auj() ? {} : { k }),
  coche: (g) => { modif('courses', (o) => { o.c = o.c || {}; if (o.c[g]) delete o.c[g]; else o.c[g] = 1; }); dessine(); }, toutcoche: () => { const { l, pris } = liste(), non = pris.length === l.length; modif('courses', (o) => { o.c = o.c || {}; l.forEach((x) => { if (non) delete o.c[x.g]; else o.c[x.g] = 1; }); }); dessine(); },
  reste: (g) => { V.x = V.x.includes(g) ? V.x.filter((y) => y !== g) : [...V.x, g]; dessine(); },
  pointe: () => {
    const { l, x } = V, f = () => { modif('courses', (o) => {
      const c = { c: {}, stock: {}, reste: {}, ...o };
      // Confirmé : compté chez moi jusqu'au prochain point, moins longtemps pour le frais. Une date d'achat plus longue reste valable
      l.forEach((g) => { if (x.includes(g)) { c.reste[g] = plusJ(auj(), Math.min(POINT, tientJ(g))); delete c.c[g]; } else { delete c.stock[g]; delete c.reste[g]; } });
      Object.assign(o, c, { point: auj() });
    }); pile.length = 0; V = { v: 'courses' }; scrollTo(0, 0); note('Liste à jour'); };
    if (x.length) { f(); dessine(); } else { F = { t: 'oui', q: 'Il ne te reste rien ?', b: 'Plus rien', f }; dessine(); }
  },
  payer: () => { F = { t: 'payer', val: liste().pris.reduce((a, x) => a + x.p, 0).toFixed(2).replace('.', ',') }; dessine(); $('#paye').select(); },
  paye: () => { const t = parseFloat(String(F.val).replace(',', '.')); if (!(t >= 0 && t < 1000)) return note('Écris un montant, par exemple 12,50'); const l = liste().pris; modif('courses', (o) => { o.stock = o.stock || {}; o.achats = o.achats || {}; l.forEach((x) => { o.stock[x.g] = auj(); if (o.reste) delete o.reste[x.g]; }); o.c = {}; o.achats['a' + Date.now()] = { d: auj(), t: Math.round(t * 100) / 100 }; }); F = null; dessine(); relie(); },
  ouvrePhoto: (k) => va('laphoto', { p: k }), compare: (k) => va('compare', { p: k }), photo: (k) => { V.p = k; dessine(); }, photographie: () => { pour = 'moi'; $('#fichier').click(); },
  suppPhoto: (k) => { F = { t: 'oui', q: 'Supprimer cette photo ?', b: 'Supprimer', f: () => { const id = D[k]?.id; garde(k, null); V = { v: 'photos' }; if (id) assets?.delete(id).catch(() => {}); } }; dessine(); },
  ajout: () => { F = { t: 'ajout' }; A = { n: '', m: '', i: '', s: 'r' }; dessine(); }, amom: (v) => { A.s = v; dessine(); }, aphoto: () => { pour = 'plat'; $('#fichier').click(); },
  aok: () => { const n = (A.n || '').trim(), m = parseInt(A.m, 10); if (!n) return note('Donne un nom à ton plat'); if (/saumon/i.test(n + A.i)) return note('Le saumon est dans « Jamais »'); if (!(m > 0 && m < 300)) return note('Écris les minutes, par exemple 15'); const l = (A.i || '').split(',').map((x) => x.trim()).filter(Boolean).slice(0, 12), c = (x) => Object.keys(ING).find((g) => ING[g][0].toLowerCase() === x.toLowerCase()) || x; garde('pl-' + Date.now().toString(36), { n, m, s: A.s || 'r', q: l, i: l.map(c), e: [], t: 'aime', ...(A.photo ? { photo: A.photo } : {}) }); F = null; dessine(); note('Plat ajouté'); },
  suppPlat: (id) => { F = { t: 'oui', q: 'Supprimer ce plat ?', b: 'Supprimer', f: () => { garde(id, null); V = { v: 'plats' }; } }; dessine(); },
  oui: () => { const f = F.f; F = null; f(); dessine(); }, ferme: () => { F = null; dessine(); }
};
document.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (b && !son && enSeance()) ouvreSon(); if (b && !b.disabled && X[b.dataset.a]) X[b.dataset.a](b.dataset.v); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && F) X.ferme(); if (e.key === 'Enter' && e.target.id === 'paye') X.paye(); if (e.key === 'Enter' && e.target.id === 'mn') X.libre(); });
setInterval(() => { if (pret && V.v === 'jour' && !F) douce(); }, 60000);
document.addEventListener('visibilitychange', () => { if (document.hidden) RYTHME.regle(null); if (!document.hidden && pret) { if (S) { eveille(); try { son?.resume(); } catch {} rythme(); } else douce(); } });

/* ---------- liaison avec l'app budget : même base, lecture du reste et envoi des courses payées ---------- */
async function relie() {
  try {
    for (const [id, a] of Object.entries(COU().achats)) if (!a.e && a.t > 0) { await B.achat(id, a); modif('courses', (o) => { if (o.achats?.[id]) o.achats[id].e = 1; }); }
    const m = auj().slice(0, 7), b = await B.budget(m);
    if (b && Number.isFinite(b.reste) && Number.isFinite(b.sur)) { D.budget = { m, reste: b.reste, sur: b.sur }; if (V.v === 'courses' && !F) dessine(); }
  } catch (e) { console.error(e); }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && pret) { relie(); rappelle(); if (V.v === 'rappels') vaR(); } });

/* ---------- démarrage ---------- */
ouvre(location.search); if (location.search) history.replaceState(null, '', './');
B.ecoute((n) => {
  for (const k of new Set([...Object.keys(file), ...Object.keys(enCours).filter((x) => enCours[x])])) { if (k in D) n[k] = D[k]; else delete n[k]; }
  if (D.budget) n.budget = D.budget; D = n; cache.k = ''; cache.sem = {};
  if (!pret) { pret = true; reprendSeance(); dessine(); relie(); rappelle(); } else { douce(); rappelle(); }
}, () => pret && !S && douce());
B.demarre();
}

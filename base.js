// Connexion, sauvegarde, photos et rappels. app.js passe par window.BASE.
{
const $ = (s) => document.querySelector(s), { url, cle, push } = window.CONFIG, T = 'pdm_documents', BP = 'prise-de-masse';
const sb = window.supabase.createClient(url, cle, { auth: { storageKey: 'prise-de-masse-connexion', detectSessionInUrl: false } });
const verif = ({ data, error }) => { if (error) throw error; return data; };
let uid = null, surDonnees = () => {}, surPhoto = () => {}, tour = 0, mt;

async function charge() {
  const n = ++tour, m = {};
  for (let i = 0; ; i += 1000) { const l = verif(await sb.from(T).select('id,donnees').order('id').range(i, i + 999)); for (const x of l) m[x.id] = x.donnees; if (l.length < 1000) break; }
  if (n === tour && uid) { try { localStorage.setItem('pdm-copie', JSON.stringify({ uid, m })); } catch {} surDonnees(m); }
}
const recharge = () => { if (!uid) return; clearTimeout(mt); mt = setTimeout(() => charge().catch((e) => console.error(e)), 250); };

// Photos : dossier privé, liens valables 1 h et redemandés avant la fin
const liens = new Map(); let att = new Set(), pt;
async function demande() {
  const l = [...att]; att = new Set(); if (!l.length || !uid) return;
  const { data } = await sb.storage.from(BP).createSignedUrls(l.map((c) => uid + '/' + c), 3600);
  l.forEach((c, i) => liens.set(c, { u: data?.[i]?.signedUrl || '', t: Date.now() })); surPhoto();
}

// Rappels
const peut = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const octets = (t) => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), (x) => x.charCodeAt(0));
const inscrit = async () => peut ? (await navigator.serviceWorker.getRegistration())?.pushManager.getSubscription() : null;
async function abonne() {
  const r = await navigator.serviceWorker.ready, s = await r.pushManager.getSubscription() || await r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: octets(push) }), k = s.toJSON();
  verif(await sb.from('pdm_abonnements').upsert({ endpoint: k.endpoint, p256dh: k.keys.p256dh, auth: k.keys.auth }, { onConflict: 'endpoint' }));
}
async function arrete() { const s = await inscrit(); if (!s) return; verif(await sb.from('pdm_abonnements').delete().eq('endpoint', s.endpoint)); await s.unsubscribe(); }

window.BASE = {
  ecoute(f, g) { surDonnees = (m) => { f(m); finOuverture(); }; surPhoto = g; },
  ref: (id) => ({
    set: async (donnees) => { verif(await sb.from(T).upsert({ id, donnees }, { onConflict: 'proprietaire,id' })); },
    delete: async () => { verif(await sb.from(T).delete().eq('id', id)); } }),
  photo(c) { if (!c) return ''; const x = liens.get(c); if (!x || Date.now() - x.t > 3e6) { att.add(c); clearTimeout(pt); pt = setTimeout(() => demande().catch(() => {}), 30); } return x?.u || ''; },
  assets: {
    upload: async (f) => { const c = crypto.randomUUID() + '.jpg'; verif(await sb.storage.from(BP).upload(uid + '/' + c, f, { contentType: 'image/jpeg' })); return { id: c }; },
    delete: async (c) => { verif(await sb.storage.from(BP).remove([uid + '/' + c])); } },
  budget: async (mois) => verif(await sb.rpc('pdm_budget', { p_mois: mois })),
  // Même forme que les dépenses notées dans l'app budget
  achat: async (id, a) => { verif(await sb.from('documents').upsert({ collection: 'paiements', id: 'm' + id, donnees: { cat: 'courses', nom: 'Courses', rep: 0, date: a.d, mois: a.d.slice(0, 7), paye: true, montant: a.t } }, { onConflict: 'proprietaire,collection,id', ignoreDuplicates: true })); },
  rappels: {
    peut, etat: async () => (!peut ? 'non' : Notification.permission === 'denied' ? 'bloque' : Notification.permission === 'granted' && await inscrit().catch(() => null) ? 'oui' : 'pas'),
    active: async () => { if (await Notification.requestPermission() !== 'granted') return false; await abonne(); return true; }, arrete,
    pose: async (l) => { verif(await sb.rpc('pdm_pose_rappels', { p_liste: l })); },
    essai: async () => { await abonne(); const { data, error } = await sb.functions.invoke('prise-de-masse', { body: {} }); if (error) throw error; return data.recus > 0; } },
  sortir: async () => { await arrete().catch(() => {}); await sb.auth.signOut({ scope: 'local' }); }
};

// L'ouverture reste le temps de son animation, puis part dès que l'app est prête
const ouv = $('.ouverture'); let parti = false;
const finOuverture = () => { if (parti) return; parti = true; setTimeout(() => { ouv.classList.add('part'); setTimeout(() => ouv.remove(), 300); }, Math.max(0, 1200 - performance.now())); };
setTimeout(finOuverture, 6000);
const porte = (on) => { $('#porte').hidden = !on; $('#app').hidden = on; if (on) finOuverture(); };
async function entre(s) {
  if (uid === s.user.id) return; uid = s.user.id; porte(false);
  // Réseau absent ou lent : on montre la dernière copie gardée sur l'appareil
  let vu = false; const copie = () => { if (vu) return; vu = true; try { const c = JSON.parse(localStorage.getItem('pdm-copie')); if (c?.uid === uid) return surDonnees(c.m); } catch {} const p = $('.attente p'); if (p) p.textContent = 'Pas de connexion'; };
  setTimeout(copie, navigator.onLine ? 4000 : 0); charge().then(() => { vu = true; }).catch((e) => { console.error(e); copie(); });
  inscrit().then((x) => x && abonne()).catch(() => {});
  sb.channel('pdm').on('postgres_changes', { event: '*', schema: 'public', table: T }, recharge).subscribe((e) => { if (e === 'SUBSCRIBED') recharge(); });
}
window.BASE.demarre = () => {
  sb.auth.onAuthStateChange((e, s) => { if (s) setTimeout(() => entre(s)); else if (uid) { localStorage.removeItem('pdm-copie'); location.replace('./'); } else porte(true); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) recharge(); }); addEventListener('online', recharge);
};
$('#porte').onsubmit = async (e) => {
  e.preventDefault(); $('#po-ok').disabled = true; $('#po-ok').textContent = 'Connexion…'; $('#po-e').textContent = '';
  const { error } = await sb.auth.signInWithPassword({ email: $('#po-m').value.trim(), password: $('#po-p').value });
  $('#po-ok').disabled = false; $('#po-ok').textContent = 'Me connecter'; $('#po-p').value = '';
  if (error) $('#po-e').textContent = error.status === 400 ? 'E-mail ou mot de passe incorrect.' : 'Connexion impossible. Vérifie ton internet et réessaie.';
};
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
}

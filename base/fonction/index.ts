// Envoie les rappels de « Prise de masse ». Deux appels possibles :
// - le minuteur de la base (en-tête x-minuteur) : envoie ce qui est dû ;
// - la personne connectée : envoie un essai sur ses propres appareils.
import { createClient } from "npm:@supabase/supabase-js@2";
import webpush from "npm:web-push@3.6.7";
import { Buffer } from "node:buffer";
import { timingSafeEqual } from "node:crypto";

const entetes = {
  "Access-Control-Allow-Origin": "https://fausatu.github.io",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json",
};
const rep = (x: unknown, status = 200) => new Response(JSON.stringify(x), { status, headers: entetes });
const SERVICES = [/^web\.push\.apple\.com$/, /^fcm\.googleapis\.com$/, /\.push\.services\.mozilla\.com$/, /\.notify\.windows\.com$/];
const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
// deno-lint-ignore no-explicit-any
const ok = ({ data, error }: any) => { if (error) throw error; return data; };

type Message = { id: string; titre: string; texte: string; lien: string };
async function envoie(personne: string, m: Message, c: { publique: string; privee: string }) {
  let recus = 0, passager = false;
  for (const a of ok(await sb.from("pdm_abonnements").select("endpoint,p256dh,auth").eq("personne", personne))) {
    try {
      if (!SERVICES.some((s) => s.test(new URL(a.endpoint).hostname))) continue;
      const d = webpush.generateRequestDetails({ endpoint: a.endpoint, keys: { p256dh: a.p256dh, auth: a.auth } }, JSON.stringify(m), {
        vapidDetails: { subject: "mailto:rappels@example.com", publicKey: c.publique, privateKey: c.privee }, TTL: 3600, contentEncoding: "aes128gcm",
      });
      const r = await fetch(d.endpoint, { method: "POST", headers: d.headers as Record<string, string>, body: new Uint8Array(d.body as Buffer) });
      await r.body?.cancel();
      if (r.ok) recus++;
      else if (r.status === 404 || r.status === 410) await sb.from("pdm_abonnements").delete().eq("endpoint", a.endpoint);
      else { passager = true; console.error("envoi", r.status); }
    } catch (e) { passager = true; console.error("envoi", (e as Error).message); }
  }
  return { recus, passager };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: entetes });
  if (req.method !== "POST") return rep({ erreur: "refusé" }, 405);
  try {
    const c = ok(await sb.from("cles_envoi").select("publique,privee,minuteur").eq("id", 1).single()), secret = req.headers.get("x-minuteur");
    if (secret) {
      const a = Buffer.from(secret), b = Buffer.from(c.minuteur);
      if (a.length !== b.length || !timingSafeEqual(a, b)) return rep({ erreur: "refusé" }, 401);
      let n = 0;
      for (const r of ok(await sb.rpc("pdm_prend_rappels"))) {
        const e = await envoie(r.personne, { id: r.id, titre: r.titre, texte: r.texte, lien: r.lien }, c); n += e.recus;
        // rien n'est parti à cause d'une panne : on réessaie au prochain passage
        if (!e.recus && e.passager) await sb.from("pdm_rappels").update({ envoye: false }).eq("personne", r.personne).eq("id", r.id);
      }
      return rep({ recus: n });
    }
    const { data } = await sb.auth.getUser((req.headers.get("authorization") || "").replace(/^Bearer /i, ""));
    if (!data?.user) return rep({ erreur: "refusé" }, 401);
    if (!ok(await sb.from("acces").select("personne").eq("personne", data.user.id)).length) return rep({ erreur: "refusé" }, 403);
    const e = await envoie(data.user.id, { id: "essai", titre: "Ça marche", texte: "Tes rappels arriveront ici.", lien: "./" }, c);
    return rep({ recus: e.recus });
  } catch (e) { console.error((e as Error).message); return rep({ erreur: "raté" }, 500); }
});

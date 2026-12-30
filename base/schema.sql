-- App « Prise de masse » : tables à part, préfixe pdm_. Aucune table de l'app budget n'est modifiée.
create table public.pdm_documents (
  proprietaire uuid not null default auth.uid() references auth.users(id) on delete cascade,
  id text not null check (length(id) between 1 and 100),
  donnees jsonb not null check (jsonb_typeof(donnees) = 'object'),
  modifie_le timestamptz not null default now(),
  primary key (proprietaire, id));
create trigger pdm_date before update on public.pdm_documents for each row execute function public.date_modif();

create table public.pdm_abonnements (
  endpoint text primary key check (endpoint like 'https://%' and length(endpoint) < 2000),
  personne uuid not null default auth.uid() references auth.users(id) on delete cascade,
  p256dh text not null, auth text not null,
  cree_le timestamptz not null default now());
create index on public.pdm_abonnements (personne);

create table public.pdm_rappels (
  personne uuid not null default auth.uid() references auth.users(id) on delete cascade,
  id text not null check (length(id) between 1 and 60),
  quand timestamptz not null,
  titre text not null check (length(titre) <= 120),
  texte text not null default '' check (length(texte) <= 300),
  lien text not null default './' check (lien like './%' and length(lien) <= 200),
  envoye boolean not null default false,
  primary key (personne, id));
create index on public.pdm_rappels (quand) where not envoye;

alter table public.pdm_documents enable row level security;
alter table public.pdm_abonnements enable row level security;
alter table public.pdm_rappels enable row level security;
create policy "seulement ses lignes" on public.pdm_documents for all to authenticated
  using (proprietaire = (select auth.uid()) and exists (select 1 from public.acces where personne = (select auth.uid())))
  with check (proprietaire = (select auth.uid()) and exists (select 1 from public.acces where personne = (select auth.uid())));
create policy "seulement ses appareils" on public.pdm_abonnements for all to authenticated
  using (personne = (select auth.uid()) and exists (select 1 from public.acces where personne = (select auth.uid())))
  with check (personne = (select auth.uid()) and exists (select 1 from public.acces where personne = (select auth.uid())));
create policy "seulement ses rappels" on public.pdm_rappels for all to authenticated
  using (personne = (select auth.uid()) and exists (select 1 from public.acces where personne = (select auth.uid())))
  with check (personne = (select auth.uid()) and exists (select 1 from public.acces where personne = (select auth.uid())));
revoke all on public.pdm_documents, public.pdm_abonnements, public.pdm_rappels from anon;
grant select, insert, update, delete on public.pdm_documents, public.pdm_abonnements, public.pdm_rappels to authenticated, service_role;

-- L'app calcule ses prochains rappels et les remplace d'un coup. Ceux déjà partis ne bougent pas.
create function public.pdm_pose_rappels(p_liste jsonb) returns void language plpgsql set search_path to '' as $$
begin
  if jsonb_array_length(p_liste) > 400 then raise exception 'trop de rappels'; end if;
  delete from public.pdm_rappels where personne = (select auth.uid()) and (quand > now() or quand < now() - interval '2 days');
  insert into public.pdm_rappels (personne, id, quand, titre, texte, lien)
  select (select auth.uid()), x->>'id', (x->>'quand')::timestamptz, x->>'titre', coalesce(x->>'texte', ''), coalesce(x->>'lien', './')
  from jsonb_array_elements(p_liste) x where (x->>'quand')::timestamptz > now()
  on conflict (personne, id) do nothing;
end $$;
revoke all on function public.pdm_pose_rappels(jsonb) from public, anon;
grant execute on function public.pdm_pose_rappels(jsonb) to authenticated;

-- Réservé au serveur : prend les rappels à envoyer maintenant, une seule fois chacun.
create function public.pdm_prend_rappels() returns setof public.pdm_rappels language sql set search_path to '' as $$
  update public.pdm_rappels set envoye = true where not envoye and quand <= now() and quand > now() - interval '45 minutes' returning *;
$$;
revoke all on function public.pdm_prend_rappels() from public, anon, authenticated;
grant execute on function public.pdm_prend_rappels() to service_role;

-- Lecture seule du budget courses, avec les droits de la personne connectée.
create function public.pdm_budget(p_mois text) returns jsonb language sql stable set search_path to '' as $$
  select jsonb_build_object('sur', s, 'reste', s - coalesce((select sum((donnees->>'montant')::numeric) from public.documents
      where collection = 'paiements' and donnees->>'cat' = 'courses' and donnees->>'mois' = p_mois and donnees->>'paye' = 'true'), 0))
  from (select coalesce(donnees->'mois'->>p_mois, donnees->>'montant')::numeric s from public.documents where collection = 'categories' and id = 'courses') c;
$$;
revoke all on function public.pdm_budget(text) from public, anon;
grant execute on function public.pdm_budget(text) to authenticated;

alter publication supabase_realtime add table public.pdm_documents;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values ('prise-de-masse', 'prise-de-masse', false, 5242880, array['image/jpeg', 'image/png', 'image/webp']);
create policy "pdm ses photos" on storage.objects for all to authenticated
  using (bucket_id = 'prise-de-masse' and (storage.foldername(name))[1] = (select auth.uid())::text and exists (select 1 from public.acces where personne = (select auth.uid())))
  with check (bucket_id = 'prise-de-masse' and (storage.foldername(name))[1] = (select auth.uid())::text and exists (select 1 from public.acces where personne = (select auth.uid())));

-- Minuteur
-- Toutes les 5 minutes : appelle la fonction seulement s'il y a un rappel à envoyer.
create function prive.lance_pdm(p_url text) returns void language plpgsql set search_path to '' as $$
begin
  if exists (select 1 from public.pdm_rappels where not envoye and quand <= now() and quand > now() - interval '45 minutes') then
    perform net.http_post(url := p_url, body := '{}'::jsonb, timeout_milliseconds := 20000,
      headers := jsonb_build_object('Content-Type', 'application/json', 'x-minuteur', (select minuteur from public.cles_envoi)));
  end if;
end $$;
select cron.schedule('prise-de-masse', '*/5 * * * *', $$select prive.lance_pdm('https://fobfvfnfdyfgolowpwej.supabase.co/functions/v1/prise-de-masse')$$);

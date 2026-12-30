-- Toutes les 5 minutes : appelle la fonction seulement s'il y a un rappel à envoyer. À lancer une fois la fonction en place.
create function prive.lance_pdm(p_url text) returns void language plpgsql set search_path to '' as $$
begin
  if exists (select 1 from public.pdm_rappels where not envoye and quand <= now() and quand > now() - interval '45 minutes') then
    perform net.http_post(url := p_url, body := '{}'::jsonb, timeout_milliseconds := 20000,
      headers := jsonb_build_object('Content-Type', 'application/json', 'x-minuteur', (select minuteur from public.cles_envoi)));
  end if;
end $$;
select cron.schedule('prise-de-masse', '*/5 * * * *', $$select prive.lance_pdm('https://fobfvfnfdyfgolowpwej.supabase.co/functions/v1/prise-de-masse')$$);

-- =====================================================================
-- Partie de : aya
-- PARTIE ADMIN : un administrateur peut tout voir (étudiants, trajets,
-- réservations) et peut supprimer un étudiant ou un trajet.
--
-- Idée principale : la sécurité est faite ICI, dans la base, et pas
-- seulement dans l'application. Même si quelqu'un appelle l'API REST
-- directement (sans l'app), il ne peut rien faire d'admin s'il n'est pas
-- marqué admin dans la table "profils".
--
-- À exécuter dans Supabase > SQL Editor, APRÈS schema.sql.
-- Le script peut être relancé sans erreur (if exists / or replace).
-- =====================================================================


-- ---------------------------------------------------------------------
-- 1. Nouvelle colonne : est_admin (false pour tout le monde au départ)
-- ---------------------------------------------------------------------
alter table public.profils
  add column if not exists est_admin boolean not null default false;


-- ---------------------------------------------------------------------
-- 2. Empêcher un étudiant de se mettre admin tout seul
--
-- Dans schema.sql, chaque étudiant peut modifier SA ligne de "profils".
-- Sans précaution, il pourrait envoyer { "est_admin": true } avec un PATCH !
-- Solution : on retire le droit de modifier toute la ligne, puis on donne
-- le droit de modifier seulement certaines colonnes.
-- (L'écran Profil n'envoie que ces 4 colonnes : il continue de marcher.)
-- ---------------------------------------------------------------------
revoke update on public.profils from authenticated;
grant update (prenom, nom, ecole, telephone) on public.profils to authenticated;


-- ---------------------------------------------------------------------
-- 3. Fonction est_admin() : renvoie true si l'utilisateur connecté est admin
--
-- "security definer" : la fonction s'exécute avec les droits de son
-- créateur. Elle peut donc lire "profils" sans être bloquée par les règles
-- RLS (sinon une règle qui appelle est_admin() pourrait tourner en boucle).
-- "stable" : même résultat pendant toute une requête (plus rapide).
-- ---------------------------------------------------------------------
create or replace function public.est_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select p.est_admin from public.profils p where p.id = auth.uid()), false);
$$;


-- ---------------------------------------------------------------------
-- 4. Nouvelles règles RLS pour l'admin
-- Les règles d'une table s'additionnent avec "OU" : un étudiant garde ses
-- droits normaux, et l'admin a en plus les droits ci-dessous.
-- ---------------------------------------------------------------------

-- L'admin peut supprimer N'IMPORTE QUEL trajet
-- (les réservations du trajet partent avec, grâce à "on delete cascade")
drop policy if exists "trajets_suppression_admin" on public.trajets;
create policy "trajets_suppression_admin" on public.trajets
  for delete to authenticated using (public.est_admin());

-- L'admin peut lire TOUTES les réservations
drop policy if exists "reservations_lecture_admin" on public.reservations;
create policy "reservations_lecture_admin" on public.reservations
  for select to authenticated using (public.est_admin());


-- ---------------------------------------------------------------------
-- 5. Liste des étudiants pour l'admin (avec leur email)
--
-- L'email est dans la table auth.users, que l'app ne peut pas lire
-- directement. Cette fonction la lit pour l'admin seulement.
-- On l'appelle depuis l'app avec : POST /rest/v1/rpc/admin_lister_etudiants
-- ---------------------------------------------------------------------
create or replace function public.admin_lister_etudiants()
returns table (
  id uuid,
  email text,
  prenom text,
  nom text,
  ecole text,
  telephone text,
  est_admin boolean,
  created_at timestamptz,
  nb_trajets bigint,
  nb_reservations bigint
)
language plpgsql stable security definer set search_path = public as $$
begin
  -- 1re ligne de sécurité : si on n'est pas admin, on s'arrête
  if not public.est_admin() then
    raise exception 'Action réservée aux administrateurs.';
  end if;

  return query
    select
      p.id,
      u.email::text,
      p.prenom,
      p.nom,
      p.ecole,
      p.telephone,
      p.est_admin,
      p.created_at,
      (select count(*) from public.trajets t where t.conducteur_id = p.id),
      (select count(*) from public.reservations r where r.passager_id = p.id)
    from public.profils p
    join auth.users u on u.id = p.id
    order by p.created_at desc;
end;
$$;


-- ---------------------------------------------------------------------
-- 6. Supprimer un étudiant (admin seulement)
--
-- On supprime le COMPTE (table auth.users). Grâce aux "on delete cascade"
-- de schema.sql, tout part avec : son profil, ses trajets, ses réservations
-- (et les réservations des autres sur ses trajets).
-- On ne met JAMAIS la clé secrète "service_role" dans l'app : c'est cette
-- fonction, protégée par est_admin(), qui fait la suppression côté serveur.
-- Appel depuis l'app : POST /rest/v1/rpc/admin_supprimer_etudiant
--                      corps : { "id_etudiant": "<uuid>" }
-- ---------------------------------------------------------------------
create or replace function public.admin_supprimer_etudiant(id_etudiant uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.est_admin() then
    raise exception 'Action réservée aux administrateurs.';
  end if;
  if id_etudiant = auth.uid() then
    raise exception 'Tu ne peux pas supprimer ton propre compte admin.';
  end if;
  if exists (select 1 from public.profils p where p.id = id_etudiant and p.est_admin) then
    raise exception 'Impossible de supprimer un autre administrateur.';
  end if;

  delete from auth.users where id = id_etudiant;

  -- "found" vaut false si aucune ligne n'a été supprimée
  if not found then
    raise exception 'Cet étudiant n''existe plus.';
  end if;
end;
$$;


-- ---------------------------------------------------------------------
-- 7. Qui a le droit d'appeler ces fonctions ?
-- Par défaut tout le monde (même "anon", pas connecté) peut les appeler.
-- On réserve l'appel aux utilisateurs connectés ; ensuite c'est le test
-- est_admin() à l'intérieur qui bloque les étudiants normaux.
-- ---------------------------------------------------------------------
revoke execute on function public.est_admin() from public, anon;
revoke execute on function public.admin_lister_etudiants() from public, anon;
revoke execute on function public.admin_supprimer_etudiant(uuid) from public, anon;
grant execute on function public.est_admin() to authenticated;
grant execute on function public.admin_lister_etudiants() to authenticated;
grant execute on function public.admin_supprimer_etudiant(uuid) to authenticated;


-- ---------------------------------------------------------------------
-- 8. Nommer un admin (à faire à la main, une seule fois)
-- Personne ne peut devenir admin depuis l'app : c'est volontaire.
-- Remplace l'email par celui du compte admin, enlève les "--" et lance
-- seulement cette ligne :
--
-- update public.profils set est_admin = true
--   where id = (select id from auth.users where email = 'prenom.nom@emsi-edu.ma');
-- ---------------------------------------------------------------------

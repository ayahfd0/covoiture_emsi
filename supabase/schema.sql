-- =====================================================================
-- Partie de : ilyas
-- Script SQL de la base de données Supabase (PostgreSQL).
-- À exécuter UNE fois dans Supabase : menu "SQL Editor" > "New query" >
-- coller tout ce fichier > "Run".
--
-- 3 tables :
--   profils      : infos de chaque étudiant (1 ligne par compte)
--   trajets      : trajets publiés par les conducteurs
--   reservations : places réservées par les passagers
-- =====================================================================


-- ---------------------------------------------------------------------
-- 1. TABLES
-- ---------------------------------------------------------------------

create table public.profils (
  id uuid primary key references auth.users(id) on delete cascade, -- même id que le compte
  prenom text not null default '',
  nom text not null default '',
  ecole text default '',
  telephone text default '',
  created_at timestamptz default now()
);

create table public.trajets (
  id bigint generated always as identity primary key,
  -- auth.uid() = id de l'utilisateur connecté qui fait la requête
  conducteur_id uuid not null default auth.uid() references public.profils(id) on delete cascade,
  depart text not null,
  arrivee text not null,
  date_depart timestamptz not null,
  places_total int not null check (places_total between 1 and 8),
  places_restantes int not null default 0 check (places_restantes >= 0),
  prix numeric(7,2) not null default 0 check (prix >= 0),
  description text default '',
  depart_lat double precision, -- coordonnées pour la carte (facultatives)
  depart_lng double precision,
  created_at timestamptz default now()
);

create table public.reservations (
  id bigint generated always as identity primary key,
  trajet_id bigint not null references public.trajets(id) on delete cascade,
  passager_id uuid not null default auth.uid() references public.profils(id) on delete cascade,
  nb_places int not null default 1 check (nb_places >= 1),
  created_at timestamptz default now(),
  unique (trajet_id, passager_id) -- un passager ne réserve qu'une fois le même trajet
);


-- ---------------------------------------------------------------------
-- 2. TRIGGERS (code exécuté automatiquement par la base)
-- ---------------------------------------------------------------------

-- 2a. À chaque inscription, on crée la ligne "profils" avec le prénom,
--     le nom et l'école envoyés par l'app (champ "data" de l'inscription)
create or replace function public.creer_profil()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profils (id, prenom, nom, ecole)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'prenom', ''),
    coalesce(new.raw_user_meta_data ->> 'nom', ''),
    coalesce(new.raw_user_meta_data ->> 'ecole', '')
  );
  return new;
end;
$$;

create trigger apres_inscription
  after insert on auth.users
  for each row execute function public.creer_profil();

-- 2b. Un nouveau trajet commence avec toutes ses places libres
create or replace function public.initialiser_places()
returns trigger language plpgsql set search_path = public as $$
begin
  new.places_restantes := new.places_total;
  return new;
end;
$$;

create trigger avant_nouveau_trajet
  before insert on public.trajets
  for each row execute function public.initialiser_places();

-- 2c. Avant une réservation : vérifications + on enlève les places.
--     "raise exception" annule tout et renvoie le message à l'application.
create or replace function public.verifier_reservation()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  t public.trajets%rowtype;
begin
  -- "for update" bloque la ligne : deux réservations en même temps
  -- ne peuvent pas prendre la même dernière place
  select * into t from public.trajets where id = new.trajet_id for update;

  if not found then
    raise exception 'Ce trajet n''existe plus.';
  end if;
  if t.conducteur_id = new.passager_id then
    raise exception 'Tu ne peux pas réserver ton propre trajet.';
  end if;
  if t.date_depart < now() then
    raise exception 'Ce trajet est déjà parti.';
  end if;
  if t.places_restantes < new.nb_places then
    raise exception 'Plus assez de places disponibles.';
  end if;

  update public.trajets
    set places_restantes = places_restantes - new.nb_places
    where id = new.trajet_id;
  return new;
end;
$$;

create trigger avant_reservation
  before insert on public.reservations
  for each row execute function public.verifier_reservation();

-- 2d. Quand une réservation est annulée, on rend les places au trajet
create or replace function public.rendre_places()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  update public.trajets
    set places_restantes = places_restantes + old.nb_places
    where id = old.trajet_id;
  return old;
end;
$$;

create trigger apres_annulation
  after delete on public.reservations
  for each row execute function public.rendre_places();


-- ---------------------------------------------------------------------
-- 3. SÉCURITÉ : Row Level Security (RLS)
-- Chaque table est fermée par défaut, puis on ouvre seulement ce qui est
-- autorisé ("policies"). Seuls les utilisateurs connectés ont accès.
-- ---------------------------------------------------------------------

alter table public.profils enable row level security;
alter table public.trajets enable row level security;
alter table public.reservations enable row level security;

-- Droits de base pour le rôle "authenticated" (utilisateur connecté)
grant usage on schema public to authenticated;
grant select, update on public.profils to authenticated;
grant select, insert, delete on public.trajets to authenticated;
grant select, insert, delete on public.reservations to authenticated;

-- Profils : tout le monde (connecté) peut lire, chacun modifie le sien
create policy "profils_lecture" on public.profils
  for select to authenticated using (true);
create policy "profils_modification" on public.profils
  for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

-- Trajets : tout le monde peut lire, on publie/supprime seulement les siens
create policy "trajets_lecture" on public.trajets
  for select to authenticated using (true);
create policy "trajets_creation" on public.trajets
  for insert to authenticated with check (auth.uid() = conducteur_id);
create policy "trajets_suppression" on public.trajets
  for delete to authenticated using (auth.uid() = conducteur_id);

-- Réservations : le passager voit les siennes, le conducteur voit celles
-- de ses trajets ; on ne crée / annule que ses propres réservations
create policy "reservations_lecture" on public.reservations
  for select to authenticated using (
    auth.uid() = passager_id
    or auth.uid() = (select conducteur_id from public.trajets where id = trajet_id)
  );
create policy "reservations_creation" on public.reservations
  for insert to authenticated with check (auth.uid() = passager_id);
create policy "reservations_annulation" on public.reservations
  for delete to authenticated using (auth.uid() = passager_id);

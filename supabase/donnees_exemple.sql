-- =====================================================================
-- Partie de : ilyas
-- Données d'exemple : trajets entre Casablanca et Mohammedia.
--
-- À exécuter APRÈS schema.sql, et APRÈS avoir créé au moins un compte
-- dans l'application (le trajet a besoin d'un conducteur).
-- Le conducteur choisi est le premier compte créé.
-- Les dates sont calculées à partir de maintenant : les trajets sont
-- toujours "à venir" quand on lance le script.
-- =====================================================================

insert into public.trajets
  (conducteur_id, depart, arrivee, date_depart, places_total, prix, description, depart_lat, depart_lng)
select
  (select id from public.profils order by created_at limit 1),
  v.depart, v.arrivee, now() + v.dans, v.places, v.prix, v.description, v.lat, v.lng
from (values
  -- Casablanca -> Mohammedia
  ('Casablanca - Gare Casa-Voyageurs', 'Mohammedia - FST / ENSET (campus)', interval '1 day 2 hours', 3, 15,
   'Départ devant la gare, je passe par l''autoroute.', 33.5893, -7.5915),
  ('Casablanca - Aïn Sebaâ', 'Mohammedia - Centre-ville', interval '1 day 5 hours', 2, 10,
   'Petite voiture, pas de grosses valises.', 33.605, -7.535),
  ('Casablanca - Sidi Bernoussi', 'Mohammedia - Gare', interval '2 days 1 hour', 4, 10,
   'Trajet tous les matins à 8h.', 33.608, -7.5),
  -- Mohammedia -> Casablanca
  ('Mohammedia - Centre-ville', 'Casablanca - Maârif', interval '1 day 9 hours', 3, 20,
   'Retour après les cours.', 33.6866, -7.383),
  ('Mohammedia - FST / ENSET (campus)', 'Casablanca - Twin Center', interval '3 days', 2, 20,
   'Rendez-vous au parking du campus.', 33.6995, -7.3632),
  -- À l'intérieur de Casablanca
  ('Casablanca - Hay Hassani', 'Casablanca - Aïn Chock (Université Hassan II)', interval '20 hours', 3, 0,
   'Gratuit, je vais à la fac de toute façon.', 33.565, -7.675),
  ('Casablanca - Aïn Diab (Corniche)', 'Casablanca - Casa-Port', interval '2 days 4 hours', 2, 8,
   '', 33.594, -7.67),
  -- À l'intérieur de Mohammedia
  ('Mohammedia - El Alia', 'Mohammedia - FST / ENSET (campus)', interval '18 hours', 3, 0,
   'Gratuit, départ à côté du marché.', 33.675, -7.395),
  ('Mohammedia - Gare', 'Mohammedia - Corniche (Manesmane)', interval '2 days 8 hours', 4, 5,
   'Sortie plage après les examens !', 33.6889, -7.3881)
) as v(depart, arrivee, dans, places, prix, description, lat, lng)
-- sécurité : on n'insère rien s'il n'existe encore aucun compte
where exists (select 1 from public.profils);

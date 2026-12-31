// =====================================================================
// Partie de : ahmed
// Rôle du fichier : requêtes REST sur la table "reservations".
// La vérification des places (assez de places ? pas son propre trajet ?)
// est faite côté serveur par un trigger SQL : si c'est refusé, Supabase
// renvoie une erreur qu'on affiche à l'utilisateur.
// =====================================================================
import { appelApi } from './client';

// Réserver "nbPlaces" places sur un trajet (POST)
export async function reserverTrajet(trajetId, nbPlaces) {
  const lignes = await appelApi('/rest/v1/reservations', {
    methode: 'POST',
    corps: { trajet_id: trajetId, nb_places: nbPlaces },
    entetes: { Prefer: 'return=representation' },
  });
  return lignes[0];
}

// Mes réservations, avec les infos du trajet et du conducteur
export function listerMesReservations(idUtilisateur) {
  return appelApi(
    `/rest/v1/reservations?passager_id=eq.${idUtilisateur}` +
      `&select=*,trajets(*,conducteur:profils!conducteur_id(prenom,nom,telephone))&order=created_at.desc`,
  );
}

// Annuler une réservation (DELETE). Les places sont rendues au trajet
// automatiquement par un trigger SQL.
export function annulerReservation(id) {
  return appelApi(`/rest/v1/reservations?id=eq.${id}`, { methode: 'DELETE' });
}

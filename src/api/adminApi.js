// =====================================================================
// Partie de : aya
// Rôle du fichier : requêtes REST de la PARTIE ADMIN.
//
// Rappel : l'app ne fait que DEMANDER. C'est Supabase qui décide si
// l'utilisateur a le droit (règles RLS + fonctions de supabase/admin.sql).
// Un étudiant normal qui appellerait ces fonctions recevrait une erreur.
//
// Deux façons d'appeler Supabase ici :
//   - /rest/v1/<table>        -> lire / supprimer dans une table
//   - /rest/v1/rpc/<fonction> -> exécuter une fonction SQL (toujours en POST,
//                                les paramètres sont dans le corps JSON)
// =====================================================================
import { appelApi } from './client';

// Tous les étudiants, avec email et nombre de trajets / réservations
export function listerEtudiants() {
  return appelApi('/rest/v1/rpc/admin_lister_etudiants', { methode: 'POST', corps: {} });
}

// Tous les trajets (passés ET à venir), du plus récent au plus ancien
export function listerTousTrajets() {
  return appelApi(
    '/rest/v1/trajets?select=*,conducteur:profils!conducteur_id(prenom,nom)&order=date_depart.desc',
  );
}

// Toutes les réservations, avec le trajet et le passager
export function listerToutesReservations() {
  return appelApi(
    '/rest/v1/reservations?select=*,trajet:trajets(depart,arrivee,date_depart),' +
      'passager:profils!passager_id(prenom,nom)&order=created_at.desc',
  );
}

// Supprimer un étudiant : on appelle la fonction SQL sécurisée
export function supprimerEtudiant(idEtudiant) {
  return appelApi('/rest/v1/rpc/admin_supprimer_etudiant', {
    methode: 'POST',
    corps: { id_etudiant: idEtudiant },
  });
}

// Supprimer n'importe quel trajet (règle RLS "trajets_suppression_admin").
// Attention : si la règle RLS refuse, Supabase ne renvoie PAS d'erreur, il
// supprime simplement 0 ligne. On demande donc les lignes supprimées
// ("return=representation") pour vérifier qu'il y en a bien une.
export async function supprimerTrajetAdmin(idTrajet) {
  const lignes = await appelApi(`/rest/v1/trajets?id=eq.${idTrajet}`, {
    methode: 'DELETE',
    entetes: { Prefer: 'return=representation' },
  });
  if (!lignes || lignes.length === 0) {
    throw new Error("Suppression refusée : ce trajet n'existe plus ou tu n'es pas admin.");
  }
}

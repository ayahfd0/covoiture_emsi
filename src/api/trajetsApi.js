// =====================================================================
// Partie de : ilyas
// Rôle du fichier : toutes les requêtes REST sur la table "trajets".
//
// Syntaxe PostgREST utile :
//   select=*,conducteur:profils!conducteur_id(prenom,nom)
//        -> ajoute le conducteur (table "profils" liée par la colonne
//           conducteur_id) dans un champ nommé "conducteur"
//   date_depart=gte.<date>         -> date >= <date>   (gte = "plus grand ou égal")
//   order=date_depart.asc          -> tri par date croissante
//   depart=ilike.*rabat*           -> contient "rabat" (sans tenir compte des majuscules)
// =====================================================================
import { appelApi } from './client';

// Liste des trajets à venir, avec une recherche facultative sur la ville
export function listerTrajets(recherche = '') {
  const maintenant = encodeURIComponent(new Date().toISOString());
  let chemin =
    `/rest/v1/trajets?select=*,conducteur:profils!conducteur_id(prenom,nom)` +
    `&date_depart=gte.${maintenant}&order=date_depart.asc`;

  // On enlève les caractères spéciaux qui casseraient la requête
  const texte = recherche.trim().replace(/[,()*]/g, '');
  if (texte) {
    const t = encodeURIComponent(texte);
    // or=(...) : le texte est dans la ville de départ OU d'arrivée
    chemin += `&or=(depart.ilike.*${t}*,arrivee.ilike.*${t}*)`;
  }
  return appelApi(chemin);
}

// Un seul trajet (pour l'écran Détail), avec le téléphone du conducteur
export async function obtenirTrajet(id) {
  const lignes = await appelApi(
    `/rest/v1/trajets?id=eq.${id}&select=*,conducteur:profils!conducteur_id(prenom,nom,telephone,ecole)`,
  );
  if (lignes.length === 0) throw new Error("Ce trajet n'existe plus.");
  return lignes[0];
}

// Créer un trajet (POST). Le conducteur est rempli automatiquement par
// Supabase avec l'utilisateur connecté (valeur par défaut auth.uid()).
export async function publierTrajet(trajet) {
  const lignes = await appelApi('/rest/v1/trajets', {
    methode: 'POST',
    corps: trajet,
    entetes: { Prefer: 'return=representation' },
  });
  return lignes[0];
}

// Supprimer un de ses trajets (DELETE)
export function supprimerTrajet(id) {
  return appelApi(`/rest/v1/trajets?id=eq.${id}`, { methode: 'DELETE' });
}

// =====================================================================
// Partie de : ilyas
// Rôle du fichier : fonction unique "appelApi" qui envoie toutes les
// requêtes HTTP vers l'API REST de Supabase avec fetch.
//
// Supabase expose deux API REST :
//   - /auth/v1/...  -> l'authentification (inscription, connexion)
//   - /rest/v1/...  -> nos tables (PostgREST) : GET = lire, POST = créer,
//                      PATCH = modifier, DELETE = supprimer
//
// Ce fichier gère aussi les erreurs : il transforme les erreurs techniques
// (anglais, codes HTTP) en messages français compréhensibles.
// =====================================================================
import { SUPABASE_ANON_KEY, SUPABASE_URL } from '../config';

// Jeton (token) de l'utilisateur connecté. Il prouve au serveur qui on est.
// Il est donné par le Context (AppContext) après la connexion.
let jetonActuel = null;

export function definirJeton(jeton) {
  jetonActuel = jeton;
}

// Messages d'erreur connus de Supabase -> traduction en français
const TRADUCTIONS = [
  ['Invalid login credentials', 'Email ou mot de passe incorrect.'],
  ['User already registered', 'Un compte existe déjà avec cet email.'],
  // Erreur renvoyée quand le trigger SQL refuse un email qui n'est pas @emsi-edu.ma
  ['Database error saving new user', 'Inscription refusée : utilise ton adresse @emsi-edu.ma.'],
  ['Email not confirmed', "Ton email n'est pas encore confirmé. Regarde ta boîte mail."],
  ['Password should be at least', 'Le mot de passe doit contenir au moins 6 caractères.'],
  ['JWT expired', 'Ta session a expiré, reconnecte-toi.'],
  ['duplicate key', 'Tu as déjà réservé ce trajet.'],
  ['row-level security', "Tu n'as pas le droit de faire cette action."],
];

function traduireErreur(message) {
  for (const [anglais, francais] of TRADUCTIONS) {
    if (message.includes(anglais)) return francais;
  }
  return message; // message inconnu : on le garde tel quel
}

/**
 * Envoie une requête à Supabase et renvoie les données (JSON).
 * @param chemin   ex : '/rest/v1/trajets?select=*'
 * @param options  { methode, corps, entetes, sansJeton }
 */
export async function appelApi(chemin, { methode = 'GET', corps, entetes = {}, sansJeton = false } = {}) {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    throw new Error('Configuration manquante : remplis le fichier .env.local (voir README).');
  }

  // En-têtes HTTP envoyés à chaque requête
  const headers = {
    apikey: SUPABASE_ANON_KEY, // clé publique du projet (obligatoire)
    'Content-Type': 'application/json',
    ...entetes,
  };
  // Si l'utilisateur est connecté, on ajoute son jeton
  if (jetonActuel && !sansJeton) {
    headers.Authorization = `Bearer ${jetonActuel}`;
  }

  let reponse;
  try {
    reponse = await fetch(SUPABASE_URL + chemin, {
      method: methode,
      headers,
      body: corps ? JSON.stringify(corps) : undefined,
    });
  } catch (e) {
    // fetch échoue seulement quand il n'y a pas de réseau (ou serveur injoignable)
    const erreur = new Error('Impossible de joindre le serveur. Vérifie ta connexion internet.');
    erreur.horsLigne = true; // marqueur utilisé pour le mode hors ligne
    throw erreur;
  }

  // Certaines réponses (ex : DELETE) n'ont pas de contenu : on lit d'abord le texte
  const texte = await reponse.text();
  let donnees = null;
  if (texte) {
    try {
      donnees = JSON.parse(texte);
    } catch (e) {
      donnees = { message: texte };
    }
  }

  // reponse.ok vaut true pour les codes HTTP 200 à 299
  if (!reponse.ok) {
    // Selon l'API, le message d'erreur n'est pas dans le même champ
    const message =
      (donnees && (donnees.message || donnees.msg || donnees.error_description || donnees.error)) ||
      `Erreur serveur (code ${reponse.status})`;
    throw new Error(traduireErreur(message));
  }

  return donnees;
}

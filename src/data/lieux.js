// =====================================================================
// Partie de : ilyas
// Rôle du fichier : liste des lieux proposés dans l'app.
// L'application couvre seulement CASABLANCA et MOHAMMEDIA.
// Les coordonnées (latitude, longitude) servent à placer les trajets
// sur la carte. Elles sont approximatives (à vérifier sur Google Maps).
// =====================================================================

export const VILLES_AUTORISEES = ['Casablanca', 'Mohammedia'];

export const LIEUX = [
  // ----- Sites EMSI (Casablanca) -----
  // Pas de coordonnées précises ici (null) : à la publication, l'app les
  // cherche automatiquement avec le GPS du téléphone (géocodage).
  { nom: 'Casablanca - EMSI Centre', latitude: null, longitude: null },
  { nom: 'Casablanca - EMSI Moulay Youssef', latitude: null, longitude: null },
  { nom: 'Casablanca - EMSI Orangers', latitude: null, longitude: null },
  { nom: 'Casablanca - EMSI Maarif', latitude: null, longitude: null },
  { nom: 'Casablanca - EMSI CFC', latitude: null, longitude: null },
  // ----- Casablanca -----
  { nom: 'Casablanca - Gare Casa-Voyageurs', latitude: 33.5893, longitude: -7.5915 },
  { nom: 'Casablanca - Casa-Port', latitude: 33.599, longitude: -7.611 },
  { nom: 'Casablanca - Maârif', latitude: 33.585, longitude: -7.632 },
  { nom: 'Casablanca - Twin Center', latitude: 33.586, longitude: -7.633 },
  { nom: 'Casablanca - Aïn Diab (Corniche)', latitude: 33.594, longitude: -7.67 },
  { nom: 'Casablanca - Morocco Mall', latitude: 33.577, longitude: -7.706 },
  { nom: 'Casablanca - Hay Hassani', latitude: 33.565, longitude: -7.675 },
  { nom: 'Casablanca - Sidi Maârouf', latitude: 33.53, longitude: -7.645 },
  { nom: 'Casablanca - Aïn Chock (Université Hassan II)', latitude: 33.54, longitude: -7.637 },
  { nom: "Casablanca - Ben M'Sik", latitude: 33.548, longitude: -7.58 },
  { nom: 'Casablanca - Aïn Sebaâ', latitude: 33.605, longitude: -7.535 },
  { nom: 'Casablanca - Sidi Bernoussi', latitude: 33.608, longitude: -7.5 },
  // ----- Mohammedia -----
  { nom: 'Mohammedia - Centre-ville', latitude: 33.6866, longitude: -7.383 },
  { nom: 'Mohammedia - Gare', latitude: 33.6889, longitude: -7.3881 },
  { nom: 'Mohammedia - FST / ENSET (campus)', latitude: 33.6995, longitude: -7.3632 },
  { nom: 'Mohammedia - Corniche (Manesmane)', latitude: 33.708, longitude: -7.365 },
  { nom: 'Mohammedia - El Alia', latitude: 33.675, longitude: -7.395 },
];

// Vérifie qu'un texte parle bien de Casablanca ou de Mohammedia
// (accepte aussi "Casa" et "Mohamedia" avec un seul m)
export function lieuAutorise(texte) {
  const t = texte.toLowerCase();
  return t.includes('casa') || t.includes('mohammedia') || t.includes('mohamedia');
}

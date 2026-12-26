// =====================================================================
// Partie de : aya
// Rôle du fichier : couleurs et tailles communes à toute l'application.
// Couleurs inspirées de l'EMSI : vert et blanc, noir pour les textes forts,
// une touche de rouge pour les erreurs et les alertes.
// Tous les écrans importent ces valeurs : pour changer une couleur
// partout, il suffit de la changer ici.
// =====================================================================

export const couleurs = {
  primaire: '#007A33', // vert foncé EMSI : boutons, liens, onglet actif
  primaireClair: '#E3F1E8', // vert très clair : puces, fonds légers
  texte: '#111111', // noir : titres et textes forts
  texteSecondaire: '#5F6B66', // gris : infos secondaires
  fond: '#FFFFFF', // blanc
  blanc: '#FFFFFF',
  bordure: '#D7E3DA',
  erreur: '#E53935', // rouge EMSI : erreurs et actions dangereuses
  erreurFond: '#FDECEA',
  avertissementFond: '#FFF7E0',
};

export const espaces = {
  petit: 8,
  moyen: 16,
  grand: 24,
};

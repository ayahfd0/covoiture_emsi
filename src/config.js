// =====================================================================
// Partie de : ilyas
// Rôle du fichier : lire l'adresse et la clé publique du projet Supabase.
// Les vraies valeurs sont dans le fichier .env.local (jamais envoyé sur
// GitHub). Expo lit automatiquement les variables qui commencent par
// EXPO_PUBLIC_ et les rend disponibles dans process.env.
// =====================================================================

export const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL;
export const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

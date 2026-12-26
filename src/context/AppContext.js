// =====================================================================
// Partie de : aya
// Rôle du fichier : GESTION D'ÉTAT globale avec le Context de React.
//
// Problème : plusieurs écrans ont besoin de savoir qui est connecté.
// Solution : on garde ces infos dans un "Context" placé tout en haut de
// l'app (dans App.js). N'importe quel écran peut ensuite les lire avec
// le hook useApp(), sans les passer de composant en composant.
//
// État partagé :
//   - session   : { jeton, refreshToken, utilisateur: { id, email } } ou null
//   - profil    : la ligne de la table "profils" (prénom, nom, école...)
//   - demarrage : true pendant qu'on vérifie la session au lancement
// =====================================================================
import { createContext, useContext, useEffect, useState } from 'react';
import { definirJeton } from '../api/client';
import { rafraichirSession } from '../api/authApi';
import { lireProfil } from '../api/profilApi';
import { lireSession, sauvegarderSession, supprimerSession } from '../stockage/stockageLocal';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [session, setSession] = useState(null);
  const [profil, setProfil] = useState(null);
  const [demarrage, setDemarrage] = useState(true);

  // Au lancement de l'app : on essaie de reprendre la session enregistrée
  useEffect(() => {
    restaurerSession();
  }, []);

  // Le jeton expire au bout d'1 heure : on le renouvelle toutes les 50 minutes
  useEffect(() => {
    if (!session) return;
    const minuteur = setInterval(
      async () => {
        try {
          const reponse = await rafraichirSession(session.refreshToken);
          await ouvrirSession(reponse);
        } catch (e) {
          console.warn('Renouvellement de session impossible :', e.message);
        }
      },
      50 * 60 * 1000,
    );
    // Fonction de nettoyage : appelée quand la session change ou disparaît
    return () => clearInterval(minuteur);
  }, [session]);

  // Appelée par les écrans de connexion/inscription avec la réponse de Supabase
  async function ouvrirSession(reponseAuth) {
    const nouvelleSession = {
      jeton: reponseAuth.access_token,
      refreshToken: reponseAuth.refresh_token,
      utilisateur: { id: reponseAuth.user.id, email: reponseAuth.user.email },
    };
    definirJeton(nouvelleSession.jeton); // les prochains appels API utiliseront ce jeton
    await sauvegarderSession(nouvelleSession); // stockage local (AsyncStorage)
    setSession(nouvelleSession); // l'app passe sur les écrans "connecté"
    chargerProfil(nouvelleSession.utilisateur.id);
  }

  async function restaurerSession() {
    console.log('[AppContext] Restauration de la session...');
    const sauvegardee = await lireSession();
    try {
      if (sauvegardee) {
        // On demande un jeton tout neuf au serveur
        const reponse = await rafraichirSession(sauvegardee.refreshToken);
        await ouvrirSession(reponse);
      }
    } catch (e) {
      if (e.horsLigne) {
        // Pas d'internet : on garde la session enregistrée (mode hors ligne)
        definirJeton(sauvegardee.jeton);
        setSession(sauvegardee);
      } else {
        // Session refusée par le serveur : on l'efface
        await supprimerSession();
      }
    } finally {
      // finally s'exécute dans tous les cas (succès ou erreur)
      console.log('[AppContext] Démarrage terminé');
      setDemarrage(false);
    }
  }

  async function chargerProfil(idUtilisateur) {
    try {
      setProfil(await lireProfil(idUtilisateur));
    } catch (e) {
      console.warn('Profil non chargé :', e.message);
    }
  }

  async function fermerSession() {
    definirJeton(null);
    await supprimerSession();
    setProfil(null);
    setSession(null); // l'app repasse sur l'écran de connexion
  }

  // Tout ce que les écrans peuvent utiliser
  const valeur = {
    session,
    utilisateur: session ? session.utilisateur : null,
    profil,
    setProfil,
    demarrage,
    ouvrirSession,
    fermerSession,
  };

  return <AppContext.Provider value={valeur}>{children}</AppContext.Provider>;
}

// Hook personnalisé : const { utilisateur, profil } = useApp();
export function useApp() {
  return useContext(AppContext);
}

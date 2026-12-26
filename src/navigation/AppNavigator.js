// =====================================================================
// Partie de : aya
// Rôle du fichier : NAVIGATION de l'application avec React Navigation.
//
// Organisation :
//   - Pas connecté -> pile (Stack) : Connexion, Inscription
//   - Connecté     -> pile (Stack) qui contient :
//         * "Onglets" : barre d'onglets en bas (Bottom Tabs) avec
//             Accueil, Trajets, Carte, Réservations, Profil
//             (+ Admin, seulement pour un compte administrateur)
//         * DetailTrajet et PublierTrajet, qui s'ouvrent par-dessus les onglets
// =====================================================================
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Text } from 'react-native';

import { useApp } from '../context/AppContext';
import Chargement from '../components/Chargement';
import { couleurs } from '../theme';

import AccueilScreen from '../screens/AccueilScreen';
import ConnexionScreen from '../screens/ConnexionScreen';
import InscriptionScreen from '../screens/InscriptionScreen';
import ProfilScreen from '../screens/ProfilScreen';
import TrajetsListeScreen from '../screens/TrajetsListeScreen';
import DetailTrajetScreen from '../screens/DetailTrajetScreen';
import PublierTrajetScreen from '../screens/PublierTrajetScreen';
import MesReservationsScreen from '../screens/MesReservationsScreen';
import CarteScreen from '../screens/CarteScreen';
import AdminScreen from '../screens/AdminScreen';

const Pile = createNativeStackNavigator();
const Onglets = createBottomTabNavigator();

// Petite fonction qui fabrique une icône d'onglet à partir d'un emoji
function icone(emoji) {
  return ({ focused }) => <Text style={{ fontSize: 20, opacity: focused ? 1 : 0.5 }}>{emoji}</Text>;
}

// Les 5 onglets du bas (+ l'onglet Admin si le compte est admin)
function OngletsPrincipaux() {
  // "est_admin" vient de la table profils (voir supabase/admin.sql).
  // Cacher l'onglet ne suffit pas pour la sécurité : c'est Supabase qui
  // refuse les actions admin aux autres. Ici, c'est seulement l'affichage.
  const { profil } = useApp();
  const estAdmin = profil ? profil.est_admin === true : false;

  return (
    <Onglets.Navigator
      screenOptions={{
        tabBarActiveTintColor: couleurs.primaire,
        // En-tête vert avec texte blanc (couleurs EMSI)
        headerStyle: { backgroundColor: couleurs.primaire },
        headerTintColor: couleurs.blanc,
      }}
    >
      <Onglets.Screen name="Accueil" component={AccueilScreen} options={{ tabBarIcon: icone('🏠') }} />
      <Onglets.Screen name="Trajets" component={TrajetsListeScreen} options={{ tabBarIcon: icone('🚗') }} />
      <Onglets.Screen name="Carte" component={CarteScreen} options={{ tabBarIcon: icone('🗺️') }} />
      <Onglets.Screen
        name="Reservations"
        component={MesReservationsScreen}
        options={{ title: 'Réservations', tabBarIcon: icone('🎫') }}
      />
      <Onglets.Screen name="Profil" component={ProfilScreen} options={{ tabBarIcon: icone('👤') }} />
      {estAdmin && (
        <Onglets.Screen
          name="Admin"
          component={AdminScreen}
          options={{ title: 'Administration', tabBarLabel: 'Admin', tabBarIcon: icone('🛡️') }}
        />
      )}
    </Onglets.Navigator>
  );
}

export default function AppNavigator() {
  const { session, demarrage } = useApp();

  // Tant qu'on vérifie la session enregistrée, on affiche un chargement
  if (demarrage) return <Chargement texte="Démarrage..." />;

  return (
    <Pile.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: couleurs.primaire },
        headerTintColor: couleurs.blanc,
      }}
    >
      {session ? (
        // ----- Utilisateur connecté -----
        <>
          <Pile.Screen name="Onglets" component={OngletsPrincipaux} options={{ headerShown: false }} />
          <Pile.Screen name="DetailTrajet" component={DetailTrajetScreen} options={{ title: 'Détail du trajet' }} />
          <Pile.Screen
            name="PublierTrajet"
            component={PublierTrajetScreen}
            options={{ title: 'Publier un trajet', presentation: 'modal' }}
          />
        </>
      ) : (
        // ----- Utilisateur pas connecté -----
        <>
          <Pile.Screen name="Connexion" component={ConnexionScreen} options={{ headerShown: false }} />
          <Pile.Screen name="Inscription" component={InscriptionScreen} options={{ title: 'Créer un compte' }} />
        </>
      )}
    </Pile.Navigator>
  );
}

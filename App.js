// =====================================================================
// Partie de : aya
// Rôle du fichier : point d'entrée de l'application.
// On "emboîte" les fournisseurs (providers) :
//   SafeAreaProvider   -> gère les encoches / bords de l'écran
//   AppProvider        -> notre état global (Context)
//   NavigationContainer-> obligatoire pour React Navigation
// =====================================================================
import { NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AppProvider } from './src/context/AppContext';
import AppNavigator from './src/navigation/AppNavigator';

// Message affiché dans le terminal au démarrage (aide au débogage)
console.log('[App] Démarrage de l\'application');

export default function App() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <NavigationContainer>
          <AppNavigator />
        </NavigationContainer>
      </AppProvider>
      <StatusBar style="light" />
    </SafeAreaProvider>
  );
}

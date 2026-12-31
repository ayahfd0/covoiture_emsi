// =====================================================================
// Partie de : ahmed
// Rôle du fichier : notifications locales avec expo-notifications.
//   - une notification tout de suite quand la réservation est confirmée
//   - un rappel programmé 1 heure avant le départ
// Ce sont des notifications "locales" (créées par le téléphone lui-même),
// elles fonctionnent dans Expo Go. (Les notifications "push" envoyées par
// un serveur ne marchent plus dans Expo Go sur Android : on ne les utilise pas.)
// =====================================================================
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { formaterDate } from '../utils/format';

// Comment afficher une notification quand l'app est ouverte
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

// Prépare le canal Android et demande la permission. Renvoie true si OK.
async function preparerNotifications() {
  if (Platform.OS === 'web') return false;

  if (Platform.OS === 'android') {
    // Sur Android, chaque notification doit appartenir à un "canal"
    await Notifications.setNotificationChannelAsync('default', {
      name: 'EMSI-DRIVE',
      importance: Notifications.AndroidImportance.HIGH,
    });
  }
  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

// Appelée après une réservation réussie
export async function notifierReservation(trajet) {
  try {
    const autorise = await preparerNotifications();
    if (!autorise) return;

    const resume = `${trajet.depart} → ${trajet.arrivee}, ${formaterDate(trajet.date_depart)}`;

    // 1. Notification immédiate (trigger: null = tout de suite)
    await Notifications.scheduleNotificationAsync({
      content: { title: 'Réservation confirmée ✅', body: resume },
      trigger: null,
    });

    // 2. Rappel 1 heure avant le départ (seulement si c'est dans le futur)
    const dateRappel = new Date(new Date(trajet.date_depart).getTime() - 60 * 60 * 1000);
    if (dateRappel > new Date()) {
      await Notifications.scheduleNotificationAsync({
        content: { title: 'Départ dans 1 heure 🚗', body: resume },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: dateRappel,
          channelId: 'default',
        },
      });
    }
  } catch (e) {
    // Si la notification échoue, la réservation reste valide : on ne bloque pas
    console.warn('Notification impossible :', e);
  }
}

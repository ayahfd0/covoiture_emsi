// =====================================================================
// Partie de : ahmed
// Rôle du fichier : bloc affiché en bas du détail d'un trajet pour
// choisir le nombre de places et réserver.
// Après une réservation réussie : notification locale + rappel.
// =====================================================================
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { reserverTrajet } from '../api/reservationsApi';
import { notifierReservation } from '../services/notifications';
import Bouton from './Bouton';
import MessageErreur from './MessageErreur';
import { couleurs } from '../theme';

export default function BlocReservation({ trajet, onReservation, navigation }) {
  const [nbPlaces, setNbPlaces] = useState(1);
  const [erreur, setErreur] = useState('');
  const [chargement, setChargement] = useState(false);

  const complet = trajet.places_restantes === 0;

  // On ne peut pas descendre sous 1 ni dépasser les places restantes
  function changerPlaces(difference) {
    const nouveau = nbPlaces + difference;
    if (nouveau >= 1 && nouveau <= trajet.places_restantes) setNbPlaces(nouveau);
  }

  async function reserver() {
    setErreur('');
    setChargement(true);
    try {
      await reserverTrajet(trajet.id, nbPlaces);
      await notifierReservation(trajet); // notification + rappel 1h avant
      onReservation(); // l'écran Détail recharge le trajet (places mises à jour)
      Alert.alert('Réservation confirmée ✅', "Tu retrouves ce trajet dans l'onglet Réservations.", [
        { text: 'Rester ici' },
        // Aller sur l'onglet "Reservations" qui est dans le navigateur "Onglets"
        { text: 'Voir mes réservations', onPress: () => navigation.navigate('Onglets', { screen: 'Reservations' }) },
      ]);
    } catch (e) {
      // ex : "Plus assez de places disponibles." (message envoyé par le trigger SQL)
      setErreur(e.message);
    } finally {
      setChargement(false);
    }
  }

  if (complet) {
    return <Text style={styles.complet}>Ce trajet est complet.</Text>;
  }

  return (
    <View style={styles.bloc}>
      <Text style={styles.titre}>Nombre de places</Text>
      <View style={styles.compteur}>
        <Pressable style={styles.rond} onPress={() => changerPlaces(-1)}>
          <Text style={styles.signe}>−</Text>
        </Pressable>
        <Text style={styles.nombre}>{nbPlaces}</Text>
        <Pressable style={styles.rond} onPress={() => changerPlaces(1)}>
          <Text style={styles.signe}>+</Text>
        </Pressable>
      </View>

      <MessageErreur message={erreur} />
      <Bouton titre={`Réserver ${nbPlaces} place(s)`} onPress={reserver} chargement={chargement} />
    </View>
  );
}

const styles = StyleSheet.create({
  bloc: { marginTop: 8 },
  titre: { fontWeight: '600', color: couleurs.texte, textAlign: 'center' },
  compteur: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginVertical: 12 },
  rond: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: couleurs.primaire,
    justifyContent: 'center',
    alignItems: 'center',
  },
  signe: { fontSize: 22, color: couleurs.primaire },
  nombre: { fontSize: 24, fontWeight: 'bold', marginHorizontal: 24, color: couleurs.texte },
  complet: { textAlign: 'center', color: couleurs.erreur, fontSize: 16, marginTop: 8 },
});

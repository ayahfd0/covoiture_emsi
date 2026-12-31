// =====================================================================
// Partie de : ahmed
// Écran 8 : MES RÉSERVATIONS
// Liste des trajets réservés par l'utilisateur, avec annulation.
// =====================================================================
import { useCallback, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';

import { annulerReservation, listerMesReservations } from '../api/reservationsApi';
import { useApp } from '../context/AppContext';
import Chargement from '../components/Chargement';
import MessageErreur from '../components/MessageErreur';
import { formaterDate, formaterPrix } from '../utils/format';
import { couleurs, espaces } from '../theme';

export default function MesReservationsScreen({ navigation }) {
  const { utilisateur } = useApp();
  const [reservations, setReservations] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [actualisation, setActualisation] = useState(false);
  const [erreur, setErreur] = useState('');

  // Recharger à chaque fois qu'on ouvre l'onglet
  useFocusEffect(
    useCallback(() => {
      charger();
    }, []),
  );

  async function charger() {
    try {
      setErreur('');
      setReservations(await listerMesReservations(utilisateur.id));
    } catch (e) {
      setErreur(e.message);
    } finally {
      setChargement(false);
      setActualisation(false);
    }
  }

  function confirmerAnnulation(reservation) {
    Alert.alert('Annuler la réservation', 'Es-tu sûr(e) de vouloir annuler ?', [
      { text: 'Non', style: 'cancel' },
      {
        text: 'Oui, annuler',
        style: 'destructive',
        onPress: async () => {
          try {
            await annulerReservation(reservation.id);
            // On retire la réservation de la liste sans tout recharger
            setReservations(reservations.filter((r) => r.id !== reservation.id));
          } catch (e) {
            setErreur(e.message);
          }
        },
      },
    ]);
  }

  function afficherReservation({ item }) {
    const t = item.trajets; // le trajet lié (grâce au select)
    if (!t) return null;
    const passe = new Date(t.date_depart) < new Date();

    return (
      <Pressable style={styles.carte} onPress={() => navigation.navigate('DetailTrajet', { id: t.id })}>
        <Text style={styles.villes}>
          {t.depart} → {t.arrivee}
        </Text>
        <Text style={styles.info}>🕒 {formaterDate(t.date_depart)}</Text>
        <Text style={styles.info}>
          💺 {item.nb_places} place(s) · {formaterPrix(t.prix * item.nb_places)} au total
        </Text>
        {t.conducteur && (
          <Text style={styles.info}>
            👤 {t.conducteur.prenom} {t.conducteur.nom} {t.conducteur.telephone ? `· 📞 ${t.conducteur.telephone}` : ''}
          </Text>
        )}
        {passe ? (
          <Text style={styles.termine}>Trajet terminé</Text>
        ) : (
          <Pressable onPress={() => confirmerAnnulation(item)}>
            <Text style={styles.annuler}>Annuler la réservation</Text>
          </Pressable>
        )}
      </Pressable>
    );
  }

  if (chargement) return <Chargement />;

  return (
    <View style={styles.ecran}>
      <MessageErreur message={erreur} />
      <FlatList
        data={reservations}
        keyExtractor={(item) => String(item.id)}
        renderItem={afficherReservation}
        refreshing={actualisation}
        onRefresh={() => {
          setActualisation(true);
          charger();
        }}
        ListEmptyComponent={
          <Text style={styles.vide}>Tu n'as encore réservé aucun trajet.{'\n'}Va dans l'onglet Trajets 🚗</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  ecran: { flex: 1, backgroundColor: couleurs.fond, padding: espaces.moyen },
  carte: {
    backgroundColor: couleurs.blanc,
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: couleurs.bordure,
  },
  villes: { fontSize: 17, fontWeight: '600', color: couleurs.texte },
  info: { color: couleurs.texteSecondaire, marginTop: 4 },
  annuler: { color: couleurs.erreur, marginTop: 10, fontWeight: '500' },
  termine: { color: couleurs.texteSecondaire, marginTop: 10, fontStyle: 'italic' },
  vide: { textAlign: 'center', color: couleurs.texteSecondaire, marginTop: 40, lineHeight: 22 },
});

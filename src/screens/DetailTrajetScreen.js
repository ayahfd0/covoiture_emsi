// =====================================================================
// Partie de : ilyas
// Écran 7 : DÉTAIL D'UN TRAJET
// Affiche toutes les infos d'un trajet. En bas :
//   - si je suis le conducteur : bouton "Supprimer ce trajet"
//   - sinon : le bloc de réservation (composant BlocReservation d'ahmed)
// =====================================================================
import { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';

import { obtenirTrajet, supprimerTrajet } from '../api/trajetsApi';
import { useApp } from '../context/AppContext';
import Bouton from '../components/Bouton';
import Chargement from '../components/Chargement';
import MessageErreur from '../components/MessageErreur';
import BlocReservation from '../components/BlocReservation'; // partie d'ahmed
import { formaterDate, formaterPrix } from '../utils/format';
import { couleurs, espaces } from '../theme';

export default function DetailTrajetScreen({ route, navigation }) {
  const { id } = route.params; // id envoyé par navigation.navigate('DetailTrajet', { id })
  const { utilisateur } = useApp();
  const [trajet, setTrajet] = useState(null);
  const [erreur, setErreur] = useState('');

  useEffect(() => {
    charger();
  }, [id]);

  async function charger() {
    try {
      setErreur('');
      setTrajet(await obtenirTrajet(id));
    } catch (e) {
      setErreur(e.message);
    }
  }

  function confirmerSuppression() {
    Alert.alert('Supprimer', 'Supprimer ce trajet ? Les réservations seront annulées.', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer',
        style: 'destructive',
        onPress: async () => {
          try {
            await supprimerTrajet(id);
            navigation.goBack();
          } catch (e) {
            setErreur(e.message);
          }
        },
      },
    ]);
  }

  if (erreur && !trajet) {
    return (
      <View style={{ padding: espaces.moyen }}>
        <MessageErreur message={erreur} />
        <Bouton titre="Réessayer" onPress={charger} />
      </View>
    );
  }
  if (!trajet) return <Chargement />;

  const estConducteur = utilisateur && utilisateur.id === trajet.conducteur_id;
  const conducteur = trajet.conducteur;

  return (
    <ScrollView style={styles.ecran} contentContainerStyle={{ padding: espaces.moyen }}>
      <Text style={styles.villes}>
        {trajet.depart} → {trajet.arrivee}
      </Text>
      <Text style={styles.prix}>{formaterPrix(trajet.prix)} / place</Text>

      <View style={styles.carte}>
        <Ligne icone="🕒" texte={formaterDate(trajet.date_depart)} />
        <Ligne icone="💺" texte={`${trajet.places_restantes} place(s) libre(s) sur ${trajet.places_total}`} />
        {conducteur && <Ligne icone="👤" texte={`${conducteur.prenom} ${conducteur.nom}`} />}
        {conducteur && conducteur.ecole ? <Ligne icone="🎓" texte={conducteur.ecole} /> : null}
        {conducteur && conducteur.telephone ? <Ligne icone="📞" texte={conducteur.telephone} /> : null}
      </View>

      {trajet.description ? (
        <View style={styles.carte}>
          <Text style={styles.titreSection}>Description</Text>
          <Text style={{ color: couleurs.texte }}>{trajet.description}</Text>
        </View>
      ) : null}

      <MessageErreur message={erreur} />

      {estConducteur ? (
        <Bouton titre="🗑️ Supprimer ce trajet" variante="contour" onPress={confirmerSuppression} />
      ) : (
        // Composant d'ahmed : après la réservation, on recharge le trajet
        <BlocReservation trajet={trajet} onReservation={charger} navigation={navigation} />
      )}
    </ScrollView>
  );
}

// Petit composant interne pour afficher une ligne "icône + texte"
function Ligne({ icone, texte }) {
  return (
    <Text style={styles.ligne}>
      {icone} {texte}
    </Text>
  );
}

const styles = StyleSheet.create({
  ecran: { flex: 1, backgroundColor: couleurs.fond },
  villes: { fontSize: 24, fontWeight: 'bold', color: couleurs.texte },
  prix: { fontSize: 18, color: couleurs.primaire, fontWeight: '600', marginBottom: espaces.moyen },
  carte: {
    backgroundColor: couleurs.blanc,
    borderRadius: 12,
    padding: espaces.moyen,
    marginBottom: espaces.moyen,
    borderWidth: 1,
    borderColor: couleurs.bordure,
  },
  ligne: { fontSize: 16, color: couleurs.texte, marginBottom: 8 },
  titreSection: { fontWeight: '600', marginBottom: 4, color: couleurs.texte },
});

// =====================================================================
// Partie de : aya
// Écran 1 : ACCUEIL
// Affiche un message de bienvenue, des raccourcis, les dernières
// recherches (stockage local) et les 3 prochains départs (API REST).
// =====================================================================
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';

import { useApp } from '../context/AppContext';
import { listerTrajets } from '../api/trajetsApi';
import { lireRecherches } from '../stockage/stockageLocal';
import Bouton from '../components/Bouton';
import MessageErreur from '../components/MessageErreur';
import CarteTrajet from '../components/CarteTrajet';
import { VILLES_AUTORISEES } from '../data/lieux'; // liste de ilyas
import { couleurs, espaces } from '../theme';

export default function AccueilScreen({ navigation }) {
  const { profil } = useApp(); // lecture de l'état global
  const [prochains, setProchains] = useState([]);
  const [recherches, setRecherches] = useState([]);
  const [erreur, setErreur] = useState('');

  // useFocusEffect : exécuté à chaque fois qu'on revient sur cet écran
  useFocusEffect(
    useCallback(() => {
      charger();
    }, []),
  );

  async function charger() {
    setRecherches(await lireRecherches());
    try {
      setErreur('');
      const trajets = await listerTrajets();
      setProchains(trajets.slice(0, 3)); // on garde seulement les 3 premiers
    } catch (e) {
      setErreur(e.message);
    }
  }

  return (
    <ScrollView style={styles.ecran} contentContainerStyle={{ padding: espaces.moyen }}>
      <Text style={styles.titre}>Bonjour {profil && profil.prenom ? profil.prenom : ''} 👋</Text>
      <Text style={styles.sousTitre}>Covoiturage entre Casablanca et Mohammedia</Text>

      {/* Raccourcis vers les autres écrans */}
      <Bouton titre="🔍 Chercher un trajet" onPress={() => navigation.navigate('Trajets')} />
      <Bouton titre="➕ Publier un trajet" variante="contour" onPress={() => navigation.navigate('PublierTrajet')} />

      {/* Les deux villes couvertes par l'app */}
      <View style={styles.section}>
        <Text style={styles.titreSection}>Trajets à</Text>
        <View style={styles.puces}>
          {VILLES_AUTORISEES.map((ville) => (
            <Pressable
              key={ville}
              style={styles.puce}
              onPress={() => navigation.navigate('Trajets', { recherche: ville })}
            >
              <Text style={styles.textePuce}>📍 {ville}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      {/* Dernières recherches, lues dans le stockage local */}
      {recherches.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.titreSection}>Tes dernières recherches</Text>
          <View style={styles.puces}>
            {recherches.map((r) => (
              <Pressable key={r} style={styles.puce} onPress={() => navigation.navigate('Trajets', { recherche: r })}>
                <Text style={styles.textePuce}>{r}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      )}

      <View style={styles.section}>
        <Text style={styles.titreSection}>Prochains départs</Text>
        <MessageErreur message={erreur} />
        {prochains.length === 0 && !erreur && <Text style={styles.vide}>Aucun trajet prévu pour le moment.</Text>}
        {prochains.map((t) => (
          <CarteTrajet key={t.id} trajet={t} onPress={() => navigation.navigate('DetailTrajet', { id: t.id })} />
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  ecran: { flex: 1, backgroundColor: couleurs.fond },
  titre: { fontSize: 26, fontWeight: 'bold', color: couleurs.texte },
  sousTitre: { fontSize: 16, color: couleurs.texteSecondaire, marginBottom: espaces.moyen },
  section: { marginTop: espaces.grand },
  titreSection: { fontSize: 18, fontWeight: '600', color: couleurs.texte, marginBottom: espaces.petit },
  puces: { flexDirection: 'row', flexWrap: 'wrap' },
  puce: {
    backgroundColor: couleurs.primaireClair,
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginRight: 8,
    marginBottom: 8,
  },
  textePuce: { color: couleurs.primaire },
  vide: { color: couleurs.texteSecondaire },
});

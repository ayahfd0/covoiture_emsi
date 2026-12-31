// =====================================================================
// Partie de : ilyas
// Écran 5 : LISTE DES TRAJETS
// - recherche par ville (départ ou arrivée)
// - tirer vers le bas pour actualiser (pull to refresh)
// - mode hors ligne : si pas d'internet, on affiche la dernière copie
//   enregistrée dans le stockage local (fonctions de fahd)
// =====================================================================
import { useCallback, useEffect, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';

import { listerTrajets } from '../api/trajetsApi';
// Fonctions de stockage local écrites par fahd :
import { ajouterRecherche, lireTrajetsCache, sauvegarderTrajetsCache } from '../stockage/stockageLocal';
import CarteTrajet from '../components/CarteTrajet';
import MessageErreur from '../components/MessageErreur';
import Chargement from '../components/Chargement';
import { formaterDate } from '../utils/format';
import { couleurs, espaces } from '../theme';

export default function TrajetsListeScreen({ navigation, route }) {
  const [trajets, setTrajets] = useState([]);
  const [recherche, setRecherche] = useState('');
  const [chargement, setChargement] = useState(true);
  const [actualisation, setActualisation] = useState(false);
  const [erreur, setErreur] = useState('');
  const [horsLigneDepuis, setHorsLigneDepuis] = useState(null); // date de la copie locale affichée

  // Si on arrive depuis l'Accueil avec une recherche (ex : "Rabat")
  const rechercheRecue = route.params ? route.params.recherche : undefined;
  useEffect(() => {
    if (rechercheRecue) {
      setRecherche(rechercheRecue);
      charger(rechercheRecue);
    }
  }, [rechercheRecue]);

  // Recharger la liste à chaque retour sur l'écran (ex : après une publication)
  useFocusEffect(
    useCallback(() => {
      if (!rechercheRecue) charger(recherche);
    }, []),
  );

  async function charger(texte) {
    setErreur('');
    try {
      const resultat = await listerTrajets(texte);
      setTrajets(resultat);
      setHorsLigneDepuis(null);
      // On garde une copie de la liste complète pour le mode hors ligne
      if (!texte) await sauvegarderTrajetsCache(resultat);
    } catch (e) {
      if (e.horsLigne) {
        // Pas d'internet : on essaie la copie locale
        const copie = await lireTrajetsCache();
        if (copie) {
          setTrajets(copie.trajets);
          setHorsLigneDepuis(copie.date);
        } else {
          setErreur(e.message);
        }
      } else {
        setErreur(e.message);
      }
    } finally {
      setChargement(false);
      setActualisation(false);
    }
  }

  async function lancerRecherche() {
    await ajouterRecherche(recherche); // enregistrée dans l'historique local
    setChargement(true);
    charger(recherche);
  }

  function effacerRecherche() {
    setRecherche('');
    navigation.setParams({ recherche: undefined });
    charger('');
  }

  function actualiser() {
    setActualisation(true);
    charger(recherche);
  }

  return (
    <View style={styles.ecran}>
      {/* Barre de recherche */}
      <View style={styles.barre}>
        <TextInput
          style={styles.champ}
          placeholder="Rechercher une ville..."
          value={recherche}
          onChangeText={setRecherche}
          onSubmitEditing={lancerRecherche}
          returnKeyType="search"
        />
        <Pressable style={styles.boutonRecherche} onPress={lancerRecherche}>
          <Text style={{ color: couleurs.blanc, fontSize: 16 }}>🔍</Text>
        </Pressable>
      </View>
      {recherche !== '' && (
        <Pressable onPress={effacerRecherche}>
          <Text style={styles.effacer}>✕ Effacer la recherche</Text>
        </Pressable>
      )}

      {horsLigneDepuis && (
        <Text style={styles.bandeau}>📴 Hors ligne : liste enregistrée le {formaterDate(horsLigneDepuis)}</Text>
      )}
      <MessageErreur message={erreur} />

      {chargement ? (
        <Chargement />
      ) : (
        // FlatList : liste performante (n'affiche que les éléments visibles)
        <FlatList
          data={trajets}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => (
            <CarteTrajet trajet={item} onPress={() => navigation.navigate('DetailTrajet', { id: item.id })} />
          )}
          refreshing={actualisation}
          onRefresh={actualiser}
          contentContainerStyle={{ paddingBottom: 90 }}
          ListEmptyComponent={<Text style={styles.vide}>Aucun trajet trouvé.</Text>}
        />
      )}

      {/* Bouton flottant pour publier un trajet */}
      <Pressable style={styles.boutonFlottant} onPress={() => navigation.navigate('PublierTrajet')}>
        <Text style={styles.plus}>＋</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  ecran: { flex: 1, backgroundColor: couleurs.fond, paddingHorizontal: espaces.moyen, paddingTop: espaces.moyen },
  barre: { flexDirection: 'row', marginBottom: 8 },
  champ: {
    flex: 1,
    backgroundColor: couleurs.blanc,
    borderWidth: 1,
    borderColor: couleurs.bordure,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
  },
  boutonRecherche: {
    backgroundColor: couleurs.primaire,
    borderRadius: 8,
    paddingHorizontal: 16,
    justifyContent: 'center',
    marginLeft: 8,
  },
  effacer: { color: couleurs.primaire, marginBottom: 8 },
  bandeau: { backgroundColor: couleurs.avertissementFond, padding: 10, borderRadius: 8, marginBottom: 8 },
  vide: { textAlign: 'center', color: couleurs.texteSecondaire, marginTop: 40 },
  boutonFlottant: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: couleurs.primaire,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4, // ombre Android
    shadowColor: '#000', // ombre iOS
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  plus: { color: couleurs.blanc, fontSize: 28 },
});

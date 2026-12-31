// =====================================================================
// Partie de : ilyas
// Écran 6 : PUBLIER UN TRAJET
// Formulaire avec validation. Les trajets sont limités à Casablanca et
// Mohammedia : on propose des lieux connus (src/data/lieux.js) à toucher.
// Le bouton "Utiliser ma position" utilise les fonctions de fahd.
// =====================================================================
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { publierTrajet } from '../api/trajetsApi';
import { LIEUX, lieuAutorise } from '../data/lieux';
// Fonctions de localisation écrites par fahd :
import { obtenirPositionActuelle, trouverCoordonnees, trouverNomVille } from '../services/localisation';
import Bouton from '../components/Bouton';
import ChampTexte from '../components/ChampTexte';
import MessageErreur from '../components/MessageErreur';
import { couleurs, espaces } from '../theme';

// "15/12/2026" + "08:30" -> objet Date, ou null si le format est faux
function construireDate(texteDate, texteHeure) {
  const d = texteDate.trim().match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  const h = texteHeure.trim().match(/^(\d{2}):(\d{2})$/);
  if (!d || !h) return null;
  const jour = Number(d[1]);
  const mois = Number(d[2]) - 1; // en JavaScript, janvier = 0
  const date = new Date(Number(d[3]), mois, jour, Number(h[1]), Number(h[2]));
  // Exemple : 31/02 devient le 3 mars -> on refuse
  if (date.getDate() !== jour || date.getMonth() !== mois || Number(h[1]) > 23 || Number(h[2]) > 59) return null;
  return date;
}

// Liste horizontale de lieux à toucher pour remplir un champ
function ChoixLieux({ onChoisir }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.choix}>
      {LIEUX.map((lieu) => (
        <Pressable key={lieu.nom} style={styles.puce} onPress={() => onChoisir(lieu)}>
          <Text style={styles.textePuce}>{lieu.nom}</Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

export default function PublierTrajetScreen({ navigation }) {
  const [depart, setDepart] = useState('');
  const [arrivee, setArrivee] = useState('');
  const [date, setDate] = useState('');
  const [heure, setHeure] = useState('');
  const [places, setPlaces] = useState('3');
  const [prix, setPrix] = useState('');
  const [description, setDescription] = useState('');
  const [coordsDepart, setCoordsDepart] = useState(null); // { latitude, longitude }

  // Quand on tape le départ à la main, les anciennes coordonnées ne sont plus bonnes
  function changerDepart(texte) {
    setDepart(texte);
    setCoordsDepart(null);
  }

  // Quand on touche un lieu proposé : on a directement le nom ET les coordonnées
  function choisirDepart(lieu) {
    setDepart(lieu.nom);
    // Les sites EMSI n'ont pas de coordonnées dans la liste (null)
    setCoordsDepart(lieu.latitude !== null ? { latitude: lieu.latitude, longitude: lieu.longitude } : null);
  }
  const [erreur, setErreur] = useState('');
  const [chargement, setChargement] = useState(false);
  const [localisationEnCours, setLocalisationEnCours] = useState(false);

  async function utiliserMaPosition() {
    setLocalisationEnCours(true);
    setErreur('');
    try {
      const coords = await obtenirPositionActuelle();
      setCoordsDepart(coords);
      const ville = await trouverNomVille(coords);
      if (ville) setDepart(ville);
    } catch (e) {
      setErreur(e.message);
    } finally {
      setLocalisationEnCours(false);
    }
  }

  async function publier() {
    // ----- Validation -----
    const dateDepart = construireDate(date, heure);
    const nbPlaces = Number(places);
    const prixNombre = prix.trim() === '' ? 0 : Number(prix.replace(',', '.'));

    if (!depart.trim() || !arrivee.trim()) return setErreur("Indique le lieu de départ et d'arrivée.");
    if (!lieuAutorise(depart) || !lieuAutorise(arrivee))
      return setErreur("L'application couvre seulement Casablanca et Mohammedia. Choisis un lieu proposé.");
    if (depart.trim().toLowerCase() === arrivee.trim().toLowerCase())
      return setErreur("Le départ et l'arrivée doivent être différents.");
    if (!dateDepart) return setErreur('Date ou heure invalide. Format : JJ/MM/AAAA et HH:MM.');
    if (dateDepart <= new Date()) return setErreur('La date de départ doit être dans le futur.');
    if (!Number.isInteger(nbPlaces) || nbPlaces < 1 || nbPlaces > 8)
      return setErreur('Le nombre de places doit être entre 1 et 8.');
    if (isNaN(prixNombre) || prixNombre < 0) return setErreur('Le prix doit être un nombre positif.');

    // ----- Envoi -----
    setErreur('');
    setChargement(true);
    try {
      // Si pas de position GPS, on essaie de trouver les coordonnées de la ville
      // pour pouvoir afficher le trajet sur la carte
      const coords = coordsDepart || (await trouverCoordonnees(depart.trim()));

      await publierTrajet({
        depart: depart.trim(),
        arrivee: arrivee.trim(),
        date_depart: dateDepart.toISOString(),
        places_total: nbPlaces,
        prix: prixNombre,
        description: description.trim(),
        depart_lat: coords ? coords.latitude : null,
        depart_lng: coords ? coords.longitude : null,
      });
      Alert.alert('Trajet publié 🎉', 'Les autres étudiants peuvent maintenant le réserver.');
      navigation.goBack();
    } catch (e) {
      setErreur(e.message);
      setChargement(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: couleurs.fond }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={100}
    >
      <ScrollView contentContainerStyle={{ padding: espaces.moyen }} keyboardShouldPersistTaps="handled">
        <ChampTexte
          libelle="Départ *"
          value={depart}
          onChangeText={changerDepart}
          placeholder="ex : Casablanca - Maârif"
        />
        <ChoixLieux onChoisir={choisirDepart} />
        <Bouton
          titre="📍 Utiliser ma position actuelle"
          variante="contour"
          onPress={utiliserMaPosition}
          chargement={localisationEnCours}
        />
        {coordsDepart && <Text style={styles.ok}>✓ Position GPS enregistrée</Text>}

        <ChampTexte
          libelle="Arrivée *"
          value={arrivee}
          onChangeText={setArrivee}
          placeholder="ex : Mohammedia - FST / ENSET (campus)"
        />
        <ChoixLieux onChoisir={(lieu) => setArrivee(lieu.nom)} />

        {/* Deux champs côte à côte */}
        <View style={styles.ligne}>
          <View style={styles.moitie}>
            <ChampTexte libelle="Date *" value={date} onChangeText={setDate} placeholder="JJ/MM/AAAA" />
          </View>
          <View style={styles.moitie}>
            <ChampTexte libelle="Heure *" value={heure} onChangeText={setHeure} placeholder="HH:MM" />
          </View>
        </View>

        <View style={styles.ligne}>
          <View style={styles.moitie}>
            <ChampTexte libelle="Places *" value={places} onChangeText={setPlaces} keyboardType="number-pad" />
          </View>
          <View style={styles.moitie}>
            <ChampTexte
              libelle="Prix par place"
              value={prix}
              onChangeText={setPrix}
              keyboardType="decimal-pad"
              placeholder="0 = gratuit"
            />
          </View>
        </View>

        <ChampTexte
          libelle="Description"
          value={description}
          onChangeText={setDescription}
          placeholder="Point de rendez-vous, bagages..."
          multiline
        />

        <MessageErreur message={erreur} />
        <Bouton titre="Publier le trajet" onPress={publier} chargement={chargement} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  ligne: { flexDirection: 'row', justifyContent: 'space-between' },
  moitie: { width: '48%' },
  ok: { color: couleurs.primaire, marginBottom: 8 },
  choix: { marginTop: -4, marginBottom: 12 },
  puce: {
    backgroundColor: couleurs.primaireClair,
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginRight: 8,
  },
  textePuce: { color: couleurs.primaire },
});

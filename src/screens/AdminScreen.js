// =====================================================================
// Partie de : aya
// Écran 10 : ADMINISTRATION (visible seulement pour un compte admin)
//
// En haut : 3 compteurs (Étudiants, Trajets, Réservations). Toucher un
// compteur affiche la liste correspondante en dessous.
// L'admin peut :
//   - voir tous les étudiants, tous les trajets, toutes les réservations
//   - chercher dans la liste affichée
//   - supprimer un étudiant ou un trajet (avec une confirmation)
// =====================================================================
import { useCallback, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';

import {
  listerEtudiants,
  listerTousTrajets,
  listerToutesReservations,
  supprimerEtudiant,
  supprimerTrajetAdmin,
} from '../api/adminApi';
import Chargement from '../components/Chargement';
import MessageErreur from '../components/MessageErreur';
import { formaterDate, formaterPrix } from '../utils/format';
import { couleurs, espaces } from '../theme';

export default function AdminScreen() {
  const [etudiants, setEtudiants] = useState([]);
  const [trajets, setTrajets] = useState([]);
  const [reservations, setReservations] = useState([]);
  // Quelle liste est affichée : 'etudiants', 'trajets' ou 'reservations'
  const [vue, setVue] = useState('etudiants');
  const [recherche, setRecherche] = useState('');
  const [chargement, setChargement] = useState(true);
  const [actualisation, setActualisation] = useState(false);
  const [erreur, setErreur] = useState('');

  // Recharger les données à chaque fois qu'on ouvre l'onglet
  useFocusEffect(
    useCallback(() => {
      charger();
    }, []),
  );

  async function charger() {
    try {
      setErreur('');
      // Promise.all lance les 3 requêtes EN MÊME TEMPS et attend les 3 réponses
      const [listeEtudiants, listeTrajets, listeReservations] = await Promise.all([
        listerEtudiants(),
        listerTousTrajets(),
        listerToutesReservations(),
      ]);
      setEtudiants(listeEtudiants);
      setTrajets(listeTrajets);
      setReservations(listeReservations);
    } catch (e) {
      setErreur(e.message);
    } finally {
      setChargement(false);
      setActualisation(false);
    }
  }

  function confirmerSuppressionEtudiant(etudiant) {
    Alert.alert(
      "Supprimer l'étudiant",
      `${etudiant.prenom} ${etudiant.nom} (${etudiant.email})\n\n` +
        'Son compte, ses trajets et ses réservations seront supprimés définitivement.',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            try {
              await supprimerEtudiant(etudiant.id);
              // Ses trajets et réservations ont aussi disparu : on recharge tout
              await charger();
            } catch (e) {
              setErreur(e.message);
            }
          },
        },
      ],
    );
  }

  function confirmerSuppressionTrajet(trajet) {
    Alert.alert(
      'Supprimer le trajet',
      `${trajet.depart} → ${trajet.arrivee}\n\nLes réservations de ce trajet seront aussi supprimées.`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            try {
              await supprimerTrajetAdmin(trajet.id);
              await charger();
            } catch (e) {
              setErreur(e.message);
            }
          },
        },
      ],
    );
  }

  // ---------- Recherche : on garde les lignes qui contiennent le texte ----------
  const texte = recherche.trim().toLowerCase();
  function contient(...valeurs) {
    if (!texte) return true;
    return valeurs.some((v) => (v || '').toLowerCase().includes(texte));
  }

  let donnees;
  if (vue === 'etudiants') {
    donnees = etudiants.filter((e) => contient(e.prenom, e.nom, e.email, e.ecole));
  } else if (vue === 'trajets') {
    donnees = trajets.filter((t) =>
      contient(t.depart, t.arrivee, t.conducteur && t.conducteur.prenom, t.conducteur && t.conducteur.nom),
    );
  } else {
    donnees = reservations.filter((r) =>
      contient(
        r.trajet && r.trajet.depart,
        r.trajet && r.trajet.arrivee,
        r.passager && r.passager.prenom,
        r.passager && r.passager.nom,
      ),
    );
  }

  // ---------- Affichage d'une ligne selon la vue choisie ----------
  function afficherEtudiant({ item }) {
    return (
      <View style={styles.carte}>
        <Text style={styles.titre}>
          {item.prenom} {item.nom} {item.est_admin ? '🛡️' : ''}
        </Text>
        <Text style={styles.info}>✉️ {item.email}</Text>
        {item.ecole ? <Text style={styles.info}>🏫 {item.ecole}</Text> : null}
        {item.telephone ? <Text style={styles.info}>📞 {item.telephone}</Text> : null}
        <Text style={styles.info}>
          🚗 {item.nb_trajets} trajet(s) publié(s) · 🎫 {item.nb_reservations} réservation(s)
        </Text>
        {/* On ne propose pas de supprimer un admin (la base le refuse aussi) */}
        {!item.est_admin && (
          <Pressable onPress={() => confirmerSuppressionEtudiant(item)}>
            <Text style={styles.supprimer}>Supprimer l'étudiant</Text>
          </Pressable>
        )}
      </View>
    );
  }

  function afficherTrajet({ item }) {
    const passe = new Date(item.date_depart) < new Date();
    return (
      <View style={styles.carte}>
        <Text style={styles.titre}>
          {item.depart} → {item.arrivee}
        </Text>
        <Text style={styles.info}>
          🕒 {formaterDate(item.date_depart)} {passe ? '(terminé)' : ''}
        </Text>
        <Text style={styles.info}>
          💺 {item.places_restantes}/{item.places_total} place(s) libre(s) · {formaterPrix(item.prix)}
        </Text>
        {item.conducteur && (
          <Text style={styles.info}>
            👤 {item.conducteur.prenom} {item.conducteur.nom}
          </Text>
        )}
        <Pressable onPress={() => confirmerSuppressionTrajet(item)}>
          <Text style={styles.supprimer}>Supprimer le trajet</Text>
        </Pressable>
      </View>
    );
  }

  function afficherReservation({ item }) {
    return (
      <View style={styles.carte}>
        {item.trajet && (
          <>
            <Text style={styles.titre}>
              {item.trajet.depart} → {item.trajet.arrivee}
            </Text>
            <Text style={styles.info}>🕒 {formaterDate(item.trajet.date_depart)}</Text>
          </>
        )}
        {item.passager && (
          <Text style={styles.info}>
            👤 {item.passager.prenom} {item.passager.nom} · 💺 {item.nb_places} place(s)
          </Text>
        )}
        <Text style={styles.info}>Réservé le {formaterDate(item.created_at)}</Text>
      </View>
    );
  }

  // Fabrique un compteur cliquable en haut de l'écran
  function compteur(nom, libelle, nombre) {
    const actif = vue === nom;
    return (
      <Pressable
        style={[styles.compteur, actif && styles.compteurActif]}
        onPress={() => {
          setVue(nom);
          setRecherche('');
        }}
      >
        <Text style={[styles.nombre, actif && styles.texteActif]}>{nombre}</Text>
        <Text style={[styles.libelle, actif && styles.texteActif]}>{libelle}</Text>
      </Pressable>
    );
  }

  if (chargement) return <Chargement />;

  let afficherLigne = afficherEtudiant;
  if (vue === 'trajets') afficherLigne = afficherTrajet;
  if (vue === 'reservations') afficherLigne = afficherReservation;

  return (
    <View style={styles.ecran}>
      <View style={styles.compteurs}>
        {compteur('etudiants', 'Étudiants', etudiants.length)}
        {compteur('trajets', 'Trajets', trajets.length)}
        {compteur('reservations', 'Réservations', reservations.length)}
      </View>

      <TextInput
        style={styles.recherche}
        placeholder="Rechercher (nom, email, ville...)"
        placeholderTextColor={couleurs.texteSecondaire}
        value={recherche}
        onChangeText={setRecherche}
      />

      <MessageErreur message={erreur} />

      <FlatList
        data={donnees}
        keyExtractor={(item) => String(item.id)}
        renderItem={afficherLigne}
        refreshing={actualisation}
        onRefresh={() => {
          setActualisation(true);
          charger();
        }}
        ListEmptyComponent={<Text style={styles.vide}>Aucun résultat.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  ecran: { flex: 1, backgroundColor: couleurs.fond, padding: espaces.moyen },
  compteurs: { flexDirection: 'row', gap: espaces.petit, marginBottom: espaces.petit },
  compteur: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: couleurs.primaire,
    backgroundColor: couleurs.blanc,
  },
  compteurActif: { backgroundColor: couleurs.primaire },
  nombre: { fontSize: 22, fontWeight: '700', color: couleurs.primaire },
  libelle: { fontSize: 12, color: couleurs.primaire },
  texteActif: { color: couleurs.blanc },
  recherche: {
    borderWidth: 1,
    borderColor: couleurs.bordure,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    marginVertical: espaces.petit,
    color: couleurs.texte,
  },
  carte: {
    backgroundColor: couleurs.blanc,
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: couleurs.bordure,
  },
  titre: { fontSize: 17, fontWeight: '600', color: couleurs.texte },
  info: { color: couleurs.texteSecondaire, marginTop: 4 },
  supprimer: { color: couleurs.erreur, marginTop: 10, fontWeight: '500' },
  vide: { textAlign: 'center', color: couleurs.texteSecondaire, marginTop: 40 },
});

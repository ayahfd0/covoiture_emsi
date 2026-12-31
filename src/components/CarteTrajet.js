// =====================================================================
// Partie de : ilyas
// Rôle du fichier : "carte" (encadré) qui résume un trajet dans une liste.
// Utilisée par l'écran Accueil et l'écran Liste des trajets.
// =====================================================================
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { formaterDate, formaterPrix } from '../utils/format';
import { couleurs } from '../theme';

export default function CarteTrajet({ trajet, onPress }) {
  // trajet.conducteur contient le prénom et le nom (grâce au select de trajetsApi.js)
  const conducteur = trajet.conducteur ? `${trajet.conducteur.prenom} ${trajet.conducteur.nom}` : 'Conducteur';
  const complet = trajet.places_restantes === 0;

  return (
    <Pressable style={({ pressed }) => [styles.carte, pressed && { opacity: 0.7 }]} onPress={onPress}>
      <View style={styles.ligne}>
        <Text style={styles.villes}>
          {trajet.depart} → {trajet.arrivee}
        </Text>
        <Text style={styles.prix}>{formaterPrix(trajet.prix)}</Text>
      </View>
      <Text style={styles.info}>🕒 {formaterDate(trajet.date_depart)}</Text>
      <View style={styles.ligne}>
        <Text style={styles.info}>👤 {conducteur}</Text>
        <Text style={[styles.info, complet && { color: couleurs.erreur }]}>
          {complet ? 'Complet' : `${trajet.places_restantes} place(s)`}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  carte: {
    backgroundColor: couleurs.blanc,
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: couleurs.bordure,
  },
  ligne: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  villes: { fontSize: 17, fontWeight: '600', color: couleurs.texte, flexShrink: 1 },
  prix: { fontSize: 16, fontWeight: 'bold', color: couleurs.primaire },
  info: { color: couleurs.texteSecondaire, marginTop: 4 },
});

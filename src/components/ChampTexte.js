// =====================================================================
// Partie de : aya
// Rôle du fichier : champ de saisie réutilisable avec un libellé au-dessus.
// Toutes les autres props (value, onChangeText, keyboardType...) sont
// transmises telles quelles au TextInput grâce à "...autres".
// =====================================================================
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { couleurs } from '../theme';

export default function ChampTexte({ libelle, ...autres }) {
  return (
    <View style={styles.conteneur}>
      <Text style={styles.libelle}>{libelle}</Text>
      <TextInput style={styles.champ} placeholderTextColor={couleurs.texteSecondaire} {...autres} />
    </View>
  );
}

const styles = StyleSheet.create({
  conteneur: { marginBottom: 12 },
  libelle: { fontSize: 14, color: couleurs.texte, marginBottom: 4, fontWeight: '500' },
  champ: {
    borderWidth: 1,
    borderColor: couleurs.bordure,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    backgroundColor: couleurs.blanc,
    color: couleurs.texte,
  },
});

// =====================================================================
// Partie de : aya
// Rôle du fichier : écran de chargement plein écran (roue qui tourne).
// =====================================================================
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { couleurs } from '../theme';

export default function Chargement({ texte = 'Chargement...' }) {
  return (
    <View style={styles.conteneur}>
      <ActivityIndicator size="large" color={couleurs.primaire} />
      <Text style={styles.texte}>{texte}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  conteneur: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: couleurs.fond },
  texte: { marginTop: 12, color: couleurs.texteSecondaire },
});

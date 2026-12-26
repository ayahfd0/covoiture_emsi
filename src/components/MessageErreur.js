// =====================================================================
// Partie de : aya
// Rôle du fichier : affiche un message d'erreur en rouge (gestion des erreurs).
// Si "message" est vide, le composant n'affiche rien (return null).
// =====================================================================
import { StyleSheet, Text, View } from 'react-native';
import { couleurs } from '../theme';

export default function MessageErreur({ message }) {
  if (!message) return null;

  return (
    <View style={styles.boite}>
      <Text style={styles.texte}>⚠️ {message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  boite: {
    backgroundColor: couleurs.erreurFond,
    borderRadius: 8,
    padding: 12,
    marginVertical: 8,
  },
  texte: { color: couleurs.erreur, fontSize: 14 },
});

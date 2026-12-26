// =====================================================================
// Partie de : aya
// Rôle du fichier : bouton réutilisable (composant fonctionnel).
// Props :
//   - titre      : le texte du bouton
//   - onPress    : la fonction appelée au clic
//   - chargement : si true, affiche une roue de chargement et bloque le clic
//   - variante   : 'plein' (par défaut) ou 'contour'
// =====================================================================
import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';
import { couleurs } from '../theme';

export default function Bouton({ titre, onPress, chargement = false, variante = 'plein', desactive = false }) {
  const estContour = variante === 'contour';
  const bloque = chargement || desactive;

  return (
    <Pressable
      onPress={onPress}
      disabled={bloque}
      // style peut être une fonction : "pressed" vaut true pendant l'appui
      style={({ pressed }) => [
        styles.bouton,
        estContour ? styles.contour : styles.plein,
        (pressed || bloque) && styles.appuye,
      ]}
    >
      {chargement ? (
        <ActivityIndicator color={estContour ? couleurs.primaire : couleurs.blanc} />
      ) : (
        <Text style={[styles.texte, estContour && styles.texteContour]}>{titre}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bouton: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginVertical: 6,
  },
  plein: { backgroundColor: couleurs.primaire },
  contour: { borderWidth: 1.5, borderColor: couleurs.primaire, backgroundColor: couleurs.blanc },
  appuye: { opacity: 0.6 },
  texte: { color: couleurs.blanc, fontWeight: '600', fontSize: 16 },
  texteContour: { color: couleurs.primaire },
});

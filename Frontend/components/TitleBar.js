import { StyleSheet, View } from "react-native";
import { COLORS, SPACING } from "./ui";

// Séparateur horizontal avec un contenu centré (le "Ou" de l'écran Authentification)
export default function TitleBar({ children }) {
  return (
    <View style={styles.container}>
      <View style={styles.line} />
      <View style={styles.content}>{children}</View>
      <View style={styles.line} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
  },
  // Avant : leftBorder avait width "46%" et rightBorder flex: 1, ce qui les
  // rendait asymétriques. Deux flex: 1 identiques centrent correctement le contenu.
  line: {
    flex: 1,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
  },
});

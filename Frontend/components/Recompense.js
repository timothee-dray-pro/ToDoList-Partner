import { useState } from "react";
import { StyleSheet, View, Text, Linking, Platform } from "react-native";
import FontAwesome from "react-native-vector-icons/FontAwesome";
import { useApp } from "../context/AppContext";
import { useToast } from "../context/ToastContext";
import {
  COLORS,
  RADIUS,
  SPACING,
  Card,
  Button,
  IconButton,
  Badge,
  AppText,
} from "./ui";

// Couleurs pastel pour le fond de l'emoji — purement décoratif
const COULEURS_EMOJI = ["#fbeaf0", "#faefda", "#eeedff", "#e1f6ef", "#e6f1fb"];

function getRandomInt(max) {
  return Math.floor(Math.random() * max);
}

// Partie commune aux deux affichages (normal / custom) : l'emoji + le titre
function EnTeteRecompense({ emoji, title, couleur }) {
  return (
    <View style={styles.leftSide}>
      <View style={[styles.emoji, { backgroundColor: couleur }]}>
        <Text style={{ fontSize: 20 }}>{emoji}</Text>
      </View>
      <AppText variant="heading" style={styles.title}>
        {title}
      </AppText>
    </View>
  );
}

export default function Recompense({
  emoji,
  title,
  point,
  custom = false,
  id = "",
  edit = {},
}) {
  const { addPoints, deleteReward, points } = useApp();
  const { showToast } = useToast();
  // On tire une couleur au hasard une seule fois, pas à chaque re-render
  const [couleur] = useState(
    COULEURS_EMOJI[getRandomInt(COULEURS_EMOJI.length)],
  );

  const obtenirRecompense = async () => {
    const supported = await Linking.canOpenURL("sms:");
    if (point > points) {
      showToast("Vous n'avez pas assez de points pour acheter la récompense");
      return;
    }

    if (!supported) {
      showToast("Impossible d'ouvrir l'application SMS sur cet appareil.");
      return;
    }

    try {
      await addPoints(-point);

      const message = `Je viens d'acheter la récompense ${title} !`;
      const url = Platform.select({
        ios: `sms:&body=${encodeURIComponent(message)}`,
        android: `sms:?body=${encodeURIComponent(message)}`,
      });

      await Linking.openURL(url);
    } catch (err) {
      showToast("Une erreur est survenue lors de l'échange de la récompense.");
    }
  };

  // Mode "custom" : la vue d'édition depuis l'écran Mes récompenses
  if (custom) {
    return (
      <Card style={styles.card} padded={false}>
        <EnTeteRecompense emoji={emoji} title={title} couleur={couleur} />

        <View style={styles.actions}>
          <IconButton
            size={40}
            color={COLORS.primaryLight}
            style={styles.squareButton}
            onPress={() => {
              edit.setEmoji(emoji);
              edit.setPointRecompense(point);
              edit.setEdit(true);
              edit.setName(title);
              edit.setId(id);
            }}
          >
            <FontAwesome name={"edit"} size={20} color={COLORS.primaryDark} />
          </IconButton>

          <IconButton
            size={40}
            color={COLORS.dangerBackground}
            style={styles.squareButton}
            onPress={() => deleteReward(id)}
          >
            <FontAwesome name={"trash"} size={20} color={COLORS.danger} />
          </IconButton>
        </View>
      </Card>
    );
  }

  // Mode normal : la récompense qu'on peut échanger contre ses points
  return (
    <Card style={styles.card} padded={false}>
      <EnTeteRecompense emoji={emoji} title={title} couleur={couleur} />

      <View style={styles.rightSide}>
        <Badge tone="neutral">{point} pts</Badge>
        <Button
          label="Obtenir"
          onPress={obtenirRecompense}
          variant="secondary"
          style={styles.getButton}
        />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    marginVertical: SPACING.xs,
    padding: SPACING.md,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  leftSide: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.md,
    flex: 1,
  },
  emoji: {
    alignItems: "center",
    justifyContent: "center",
    height: 50,
    width: 50,
    borderRadius: RADIUS.lg,
  },
  title: {
    flexShrink: 1,
    flexWrap: "wrap",
  },
  rightSide: {
    alignItems: "center",
    gap: SPACING.sm,
  },
  actions: {
    flexDirection: "row",
    gap: SPACING.xs,
  },
  // IconButton est rond par défaut ; ici on veut des carrés arrondis
  squareButton: {
    borderRadius: RADIUS.md,
  },
  getButton: {
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
  },
});

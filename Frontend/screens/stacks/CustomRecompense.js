import { StyleSheet, View, RefreshControl } from "react-native";
import Selector from "../../components/Selector";
import { useEffect, useState } from "react";
import Recompense from "../../components/Recompense";
import RecompenseSkeletonRow from "../../components/RecompenseSkeletonRow";
import { useApp } from "../../context/AppContext";
import { useToast } from "../../context/ToastContext";
import {
  COLORS,
  SPACING,
  AppText,
  Badge,
  Button,
  Card,
  TextField,
  ScreenHeader,
  ScreenBody,
  Skeleton,
} from "../../components/ui";

const RECOMPENSE_NOM_LONGUEUR_MAX = 30;
const POINT_RECOMPENSE_PAR_DEFAUT = 50;
const EMOJI_PAR_DEFAUT = "🎬";

const EMOJIS_PROPOSES = ["🎬", "🍕", "🎲", "🧖‍♀️", "✈️", "🎁", "🍫"];
const POINTS_PROPOSES = [50, 100, 200, 300, 500];

export default function CustomRecompensesScreen({ navigation }) {
  const {
    token,
    prenomPartenaire,
    reward,
    addReward,
    editReward,
    isReady,
    refreshData,
  } = useApp();
  const [refreshing, setRefreshing] = useState(false);
  const { showToast } = useToast();

  const [edit, setEdit] = useState(false);
  const [idToUpdate, setIdToUpdate] = useState("");
  const [newName, setNewName] = useState("");
  const [emoji, setEmoji] = useState(EMOJI_PAR_DEFAUT);
  const [pointRecompense, setPointRecompense] = useState(
    POINT_RECOMPENSE_PAR_DEFAUT,
  );
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!token) navigation.replace("Authentification");
  }, [token]);

  const onRefresh = async () => {
    setRefreshing(true);
    await refreshData();
    setRefreshing(false);
  };

  const resetForm = () => {
    setNewName("");
    setEmoji(EMOJI_PAR_DEFAUT);
    setPointRecompense(POINT_RECOMPENSE_PAR_DEFAUT);
  };

  const validateForm = () => {
    if (newName.trim() === "") {
      showToast("Le nom de la récompense est obligatoire.");
      return false;
    }
    if (newName.length > RECOMPENSE_NOM_LONGUEUR_MAX) {
      showToast(
        `Le nom de la récompense ne peut pas dépasser ${RECOMPENSE_NOM_LONGUEUR_MAX} caractères.`,
      );
      return false;
    }
    if (!emoji) {
      showToast("Veuillez choisir un emoji.");
      return false;
    }
    if (!pointRecompense || pointRecompense <= 0) {
      showToast("Le nombre de points requis est invalide.");
      return false;
    }
    return true;
  };

  const ajouterRecompense = async () => {
    if (!validateForm()) return;

    setIsLoading(true);
    const res = await addReward(newName, emoji, pointRecompense);
    setIsLoading(false);

    if (res && res.result === false) {
      showToast(res.msg ?? "Impossible d'ajouter la récompense.");
      return;
    }

    showToast("Récompense ajoutée !", { type: "success", duration: 2000 });
    resetForm();
  };

  const modifierRecompense = async () => {
    if (!validateForm()) return;

    setIsLoading(true);
    const res = await editReward(idToUpdate, newName, emoji, pointRecompense);
    setIsLoading(false);

    if (res && res.result === false) {
      showToast(res.msg ?? "Impossible de modifier la récompense.");
      return;
    }

    setIdToUpdate("");
    setEdit(false);
    showToast("Récompense modifiée !", { type: "success", duration: 2000 });
    resetForm();
  };

  return (
    <View style={{ flex: 1 }}>
      <ScreenHeader
        title="Mes récompenses"
        subtitle={`Définies pour ${prenomPartenaire}`}
        onBack={() => navigation.goBack()}
        loading={!isReady}
      />

      <ScreenBody
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={COLORS.primary}
          />
        }
      >
        {/* Formulaire d'ajout / de modification */}
        <View style={styles.section}>
          <AppText variant="label">
            {edit ? "MODIFIER" : "AJOUTER"} UNE RÉCOMPENSE
          </AppText>

          <Card>
            <TextField
              label="Nom"
              value={newName}
              onChangeText={setNewName}
              placeholder="Entrez le nom de la récompense"
              maxLength={RECOMPENSE_NOM_LONGUEUR_MAX}
            />

            <View style={styles.field}>
              <AppText variant="label">Emoji</AppText>
              <Selector
                onChange={setEmoji}
                valueDeparture={emoji}
                values={EMOJIS_PROPOSES}
                add={true}
              />
            </View>

            <View style={styles.field}>
              <AppText variant="label">Points requis</AppText>
              <Selector
                onChange={setPointRecompense}
                valueDeparture={pointRecompense}
                values={POINTS_PROPOSES}
                add={true}
              />
            </View>

            <Button
              label={edit ? "Modifier" : "+ Ajouter"}
              onPress={edit ? modifierRecompense : ajouterRecompense}
              variant="primary"
              loading={isLoading}
            />
          </Card>
        </View>

        {/* Liste des récompenses existantes */}
        <View style={styles.section}>
          <View style={styles.listHeader}>
            <AppText variant="label">LISTE ACTUELLE</AppText>
            <Skeleton show={!isReady} width={24} height={20} radius="round">
              <Badge tone="neutral">{reward.length}</Badge>
            </Skeleton>
          </View>

          {!isReady
            ? [0, 1, 2].map((i) => <RecompenseSkeletonRow key={i} />)
            : reward.map((r) => (
                <Recompense
                  key={r.id}
                  emoji={r.emoji}
                  id={r.id}
                  title={r.name}
                  point={r.points}
                  custom={true}
                  edit={{
                    setEmoji,
                    setPointRecompense,
                    setEdit,
                    setName: setNewName,
                    setId: setIdToUpdate,
                  }}
                />
              ))}
        </View>
      </ScreenBody>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: SPACING.md,
    marginBottom: SPACING.lg,
  },
  field: {
    gap: SPACING.sm,
  },
  listHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
  },
});

import { useRef, useState, useEffect } from "react";
import { Pressable, View, Text, StyleSheet } from "react-native";
import { useTasks } from "../context/TaskContext";
import Swipeable from "react-native-gesture-handler/Swipeable";
import FontAwesome from "react-native-vector-icons/FontAwesome";
import {
  formatTimeInput,
  isValidTime,
  formatHeureUTC,
} from "../utils/timeHelpers";
import { COLORS, RADIUS, SPACING, FormModal, TextField } from "./ui";

const HEURE_HAUTEUR = 60;
const SEUIL_COMPACT = 50;
const SEUIL_AFFICHAGE_POINTS = 30;

// Sous-composant : la modale d'édition d'une tâche
function TaskEditModal({
  visible,
  onClose,
  initialTitle,
  initialDebut,
  initialFin,
  onSubmit,
}) {
  const [title, setTitle] = useState(initialTitle);
  const [debut, setDebut] = useState(initialDebut);
  const [fin, setFin] = useState(initialFin);

  // Si la tâche change (ou qu'on rouvre la modale après une modification),
  // on repart des valeurs à jour plutôt que de garder l'ancien state.
  useEffect(() => {
    if (visible) {
      setTitle(initialTitle);
      setDebut(initialDebut);
      setFin(initialFin);
    }
  }, [visible, initialTitle, initialDebut, initialFin]);

  return (
    <FormModal
      visible={visible}
      title="Modifier la tâche"
      onClose={onClose}
      onSubmit={() => onSubmit({ title, debut, fin })}
    >
      <TextField
        value={title}
        onChangeText={setTitle}
        placeholder="Titre de la tâche"
        autoCapitalize="sentences"
      />
      <TextField
        value={debut}
        onChangeText={(v) => setDebut(formatTimeInput(v))}
        placeholder="Heure de début (HH:MM)"
        keyboardType="numeric"
        maxLength={5}
      />
      <TextField
        value={fin}
        onChangeText={(v) => setFin(formatTimeInput(v))}
        placeholder="Heure de fin (HH:MM)"
        keyboardType="numeric"
        maxLength={5}
      />
    </FormModal>
  );
}

export default function Task({
  text,
  point,
  id,
  valid,
  heureDebut,
  heureFin,
  duree = 1,
  isNarrow = false,
  isPending = false,
  onError = () => {},
}) {
  const [checked, setChecked] = useState(valid);
  const { updateTask, deleteTaskById, updateTaskById, addPoints } = useTasks();
  const swipeableRef = useRef(null);
  const [modalEdit, setModalEdit] = useState(false);

  const cardHeight = HEURE_HAUTEUR * duree;
  const isCompact = cardHeight < SEUIL_COMPACT;

  const checkTask = async () => {
    if (isPending) return;

    setChecked(!checked);

    const pointsRes = await addPoints(checked ? -point : point);
    if (!pointsRes.result) {
      setChecked(checked);
      onError(pointsRes.msg);
      return;
    }

    const taskRes = await updateTask(id);
    if (!taskRes.result) {
      // Les points ont déjà été crédités côté serveur à ce stade : on prévient
      // clairement que la coche n'a pas pu être enregistrée pour éviter toute confusion.
      setChecked(checked);
      onError(
        `${taskRes.msg} (les points ont déjà été appliqués, réessaie de cocher la tâche)`,
      );
    }
  };

  const deleteTask = async () => {
    if (checked) {
      const pointsRes = await addPoints(-point);
      if (!pointsRes.result) {
        onError(pointsRes.msg);
        return;
      }
    }

    const res = await deleteTaskById(id);
    if (!res.result) {
      onError(res.msg);
    }
  };

  const openEditModal = () => {
    setModalEdit(true);
    swipeableRef.current?.close();
  };

  const handleEditSubmit = async ({ title, debut, fin }) => {
    if (!title.trim()) {
      onError("Le titre ne peut pas être vide.");
      return;
    }
    if (!isValidTime(debut)) {
      onError("Heure de début invalide (format HH:MM).");
      return;
    }
    if (!isValidTime(fin)) {
      onError("Heure de fin invalide (format HH:MM).");
      return;
    }
    if (debut >= fin) {
      onError("L'heure de fin doit être après l'heure de début.");
      return;
    }

    // Conversion "HH:MM" -> ISO, même méthode que AddTask (setUTCHours),
    // en repartant du jour d'origine de la tâche.
    const [heureDebutH, heureDebutM] = debut.split(":").map(Number);
    const [heureFinH, heureFinM] = fin.split(":").map(Number);

    const debutISO = new Date(heureDebut);
    debutISO.setUTCHours(heureDebutH, heureDebutM, 0, 0);

    const finISO = new Date(heureFin);
    finISO.setUTCHours(heureFinH, heureFinM, 0, 0);

    const res = await updateTaskById(
      id,
      title.trim(),
      debutISO.toISOString(),
      finISO.toISOString(),
    );
    if (!res.result) {
      onError(res.msg);
      return;
    }

    setModalEdit(false);
  };

  const renderLeftActions = () => (
    <Pressable onPress={deleteTask} style={styles.deleteAction}>
      <FontAwesome
        style={{ marginLeft: 15 }}
        name={"trash"}
        size={25}
        color={COLORS.white}
      />
    </Pressable>
  );

  const renderRightActions = () => (
    <Pressable onPress={openEditModal} style={styles.editAction}>
      <FontAwesome
        style={{ marginRight: 15 }}
        name={"pencil"}
        size={25}
        color={COLORS.white}
      />
    </Pressable>
  );

  const compactCheckbox = isCompact && {
    height: 12,
    width: 12,
    borderRadius: 6,
    marginRight: 6,
  };

  return (
    <>
      <Swipeable
        renderLeftActions={renderLeftActions}
        renderRightActions={renderRightActions}
        ref={swipeableRef}
        leftThreshold={200}
        rightThreshold={200}
        onSwipeableLeftOpen={() => {
          deleteTask();
          swipeableRef.current?.close();
        }}
        onSwipeableRightOpen={openEditModal}
      >
        <Pressable
          style={({ pressed }) => [
            styles.container,
            {
              height: cardHeight,
              padding: isCompact ? 4 : 12,
              flexDirection: isNarrow ? "column" : "row",
              backgroundColor: pressed
                ? COLORS.pressed
                : checked
                  ? COLORS.primarySoft
                  : COLORS.white,
            },
          ]}
          onPress={checkTask}
        >
          <View
            style={[
              styles.accent,
              {
                backgroundColor: checked ? COLORS.primary : COLORS.border,
                marginRight: isCompact ? 6 : 12,
              },
            ]}
          />

          {checked ? (
            <View style={[styles.checkboxChecked, compactCheckbox]}>
              <Text style={[styles.checkMark, isCompact && { fontSize: 8 }]}>
                ✓
              </Text>
            </View>
          ) : (
            <View style={[styles.checkboxEmpty, compactCheckbox]} />
          )}

          <View style={styles.middle}>
            <Text
              style={[styles.title, checked && styles.titleChecked]}
              numberOfLines={1}
              adjustsFontSizeToFit
            >
              {text}
            </Text>

            {!isCompact && (
              <Text style={styles.hours}>
                {formatHeureUTC(heureDebut)} – {formatHeureUTC(heureFin)}
              </Text>
            )}
          </View>

          {cardHeight > SEUIL_AFFICHAGE_POINTS && !isNarrow && (
            <Text
              style={[
                styles.points,
                checked ? styles.pointsChecked : styles.pointsDefault,
              ]}
            >
              + {point} pts
            </Text>
          )}
        </Pressable>
      </Swipeable>

      <TaskEditModal
        visible={modalEdit}
        onClose={() => setModalEdit(false)}
        initialTitle={text}
        initialDebut={formatHeureUTC(heureDebut)}
        initialFin={formatHeureUTC(heureFin)}
        onSubmit={handleEditSubmit}
      />
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: SPACING.xs,
    padding: SPACING.md,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
  },
  accent: {
    width: 4,
    alignSelf: "stretch",
    borderRadius: 2,
    marginRight: SPACING.md,
  },
  deleteAction: {
    backgroundColor: COLORS.danger,
    marginVertical: 6,
    borderRadius: RADIUS.lg,
    justifyContent: "center",
    alignItems: "flex-start",
    width: "100%",
    paddingLeft: 15,
  },
  editAction: {
    backgroundColor: COLORS.success,
    marginVertical: 6,
    borderRadius: RADIUS.lg,
    justifyContent: "center",
    alignItems: "flex-end",
    width: "100%",
    paddingRight: 15,
  },
  checkboxEmpty: {
    backgroundColor: COLORS.white,
    borderWidth: 2,
    borderColor: COLORS.border,
    borderRadius: RADIUS.round,
    height: 22,
    width: 22,
    marginRight: SPACING.md,
  },
  checkboxChecked: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.round,
    height: 22,
    width: 22,
    justifyContent: "center",
    alignItems: "center",
    marginRight: SPACING.md,
  },
  checkMark: {
    color: COLORS.white,
  },
  middle: {
    flex: 1,
  },
  title: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.text,
  },
  titleChecked: {
    textDecorationLine: "line-through",
    color: COLORS.textSecondary,
  },
  hours: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  points: {
    borderRadius: RADIUS.round,
    fontWeight: "700",
    fontSize: 13,
    paddingHorizontal: 10,
    paddingVertical: 2,
    marginLeft: SPACING.sm,
    overflow: "hidden", // nécessaire pour que le borderRadius s'applique sur un Text (iOS)
  },
  pointsDefault: {
    backgroundColor: COLORS.primaryLight,
    color: COLORS.primaryDark,
  },
  pointsChecked: {
    backgroundColor: COLORS.successBackground,
    color: COLORS.successText,
  },
});

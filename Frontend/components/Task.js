import { useRef, useState } from "react";
import {
  Pressable,
  View,
  Text,
  StyleSheet,
  Modal,
  TextInput,
} from "react-native";
import { useTasks } from "../context/TaskContext";
import Swipeable from "react-native-gesture-handler/Swipeable";
import FontAwesome from "react-native-vector-icons/FontAwesome";
import {
  formatTimeInput,
  isValidTime,
  formatHeureUTC,
} from "../utils/timeHelpers";

const HEURE_HAUTEUR = 60;
const SEUIL_COMPACT = 50;
const SEUIL_AFFICHAGE_POINTS = 30;

// Sous-composant : tout ce qui concerne la modale d'édition d'une tâche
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

  const submit = () => onSubmit({ title, debut, fin });

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.popup}>
          <Text style={styles.popupTitle}>Modifier la tâche</Text>

          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="Titre de la tâche"
            autoCapitalize="sentences"
            style={styles.popupInput}
          />

          <TextInput
            value={debut}
            onChangeText={(v) => setDebut(formatTimeInput(v))}
            placeholder="Heure de début (HH:MM)"
            keyboardType="numeric"
            maxLength={5}
            style={styles.popupInput}
          />

          <TextInput
            value={fin}
            onChangeText={(v) => setFin(formatTimeInput(v))}
            placeholder="Heure de fin (HH:MM)"
            keyboardType="numeric"
            maxLength={5}
            style={styles.popupInput}
          />

          <Pressable
            onPress={submit}
            style={({ pressed }) => [
              styles.bouton,
              { backgroundColor: pressed ? "#bbb8b8" : "#ffffff" },
            ]}
          >
            <Text style={{ fontSize: 17, fontWeight: "600" }}>Enregistrer</Text>
          </Pressable>

          <Pressable onPress={onClose}>
            <Text style={styles.annuler}>Annuler</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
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
    <Pressable onPress={deleteTask} style={styles.delete_task}>
      <FontAwesome
        style={{ marginLeft: 15 }}
        name={"trash"}
        size={25}
        color={"white"}
      />
    </Pressable>
  );

  const renderRightActions = () => (
    <Pressable onPress={openEditModal} style={styles.edit_task}>
      <FontAwesome
        style={{ marginRight: 15 }}
        name={"pencil"}
        size={25}
        color={"white"}
      />
    </Pressable>
  );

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
            styles.contenair,
            {
              height: cardHeight,
              padding: isCompact ? 4 : 12,
              flexDirection: isNarrow ? "column" : "row",
              backgroundColor: pressed
                ? "#fcfcfc"
                : checked
                  ? "#f7f6ff"
                  : "#ffffff",
            },
          ]}
          onPress={checkTask}
        >
          <View
            style={[
              styles.accent,
              {
                backgroundColor: checked ? "#7F77DD" : "#cbcbcb",
                marginRight: isCompact ? 6 : 12,
              },
            ]}
          />

          {checked ? (
            <View
              style={[
                styles.checkboxTrue,
                isCompact && {
                  height: 12,
                  width: 12,
                  borderRadius: 6,
                  marginRight: 6,
                },
              ]}
            >
              <Text style={[styles.char, isCompact && { fontSize: 8 }]}>✓</Text>
            </View>
          ) : (
            <View
              style={[
                styles.checkboxFalse,
                isCompact && {
                  height: 12,
                  width: 12,
                  borderRadius: 6,
                  marginRight: 6,
                },
              ]}
            />
          )}

          <View style={styles.middle}>
            <Text
              style={checked ? styles.titleChecked : styles.title}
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
            <Text style={checked ? styles.pointTrue : styles.pointFalse}>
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
  contenair: {
    marginVertical: 5,
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#f3f2f1",
    borderRadius: 15,
  },
  accent: {
    width: 4,
    alignSelf: "stretch",
    borderRadius: 2,
    marginRight: 12,
  },
  delete_task: {
    backgroundColor: "#df2b03",
    marginVertical: 6,
    borderRadius: 15,
    justifyContent: "center",
    alignItems: "flex-start",
    width: "100%",
    paddingLeft: 15,
  },
  edit_task: {
    backgroundColor: "#1D9E75",
    marginVertical: 6,
    borderRadius: 15,
    justifyContent: "center",
    alignItems: "flex-end",
    width: "100%",
    paddingRight: 15,
  },
  checkboxFalse: {
    backgroundColor: "white",
    borderWidth: 2,
    borderColor: "#cbcbcb",
    borderRadius: 50,
    height: 22,
    width: 22,
    marginRight: 12,
  },
  checkboxTrue: {
    backgroundColor: "#7F77DD",
    borderRadius: 50,
    height: 22,
    width: 22,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  char: { color: "white" },
  middle: { flex: 1 },
  title: {
    fontSize: 14,
    fontWeight: "600",
    color: "#2d2a4a",
  },
  titleChecked: {
    fontSize: 14,
    fontWeight: "600",
    textDecorationLine: "line-through",
    color: "#646462",
  },
  hours: {
    fontSize: 11,
    color: "#9e99b5",
    marginTop: 2,
  },
  pointFalse: {
    backgroundColor: "#eeedfe",
    color: "#7F77DD",
    borderRadius: 15,
    fontWeight: "800",
    paddingHorizontal: 10,
    paddingVertical: 2,
    marginLeft: 8,
  },
  pointTrue: {
    backgroundColor: "#e1f6ef",
    color: "#56877b",
    borderRadius: 15,
    fontWeight: "800",
    paddingHorizontal: 10,
    paddingVertical: 2,
    marginLeft: 8,
  },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  popup: {
    width: 280,
    padding: 20,
    backgroundColor: "white",
    borderRadius: 12,
    gap: 12,
  },
  popupTitle: {
    fontSize: 16,
    fontWeight: "500",
    color: "#333",
  },
  popupInput: {
    backgroundColor: "#f2f2f2",
    borderWidth: 1,
    borderColor: "#cfcfcd",
    borderRadius: 12,
    padding: 10,
    fontSize: 14,
  },
  bouton: {
    alignItems: "center",
    justifyContent: "center",
    padding: 8,
    borderColor: "#d2d2d2",
    borderWidth: 1,
    borderRadius: 8,
  },
  annuler: {
    textAlign: "center",
    color: "#999",
    fontSize: 13,
    marginTop: 4,
  },
});

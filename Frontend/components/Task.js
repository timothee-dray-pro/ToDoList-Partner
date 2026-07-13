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

const HEURE_HAUTEUR = 60;
const SEUIL_COMPACT = 50;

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
  onError,
}) {
  const [checked, setChecked] = useState(valid);
  const { UpdateTask, DeleteTaskById, UpdateTaskById, AddPoints } = useTasks();
  const swipeableRef = useRef(null);

  const [modalEdit, setModalEdit] = useState(false);
  const [newTitle, setNewTitle] = useState(text);
  const [newDebut, setNewDebut] = useState("");
  const [newFin, setNewFin] = useState("");
  const [editError, setEditError] = useState("");

  const cardHeight = HEURE_HAUTEUR * duree;
  const isCompact = cardHeight < SEUIL_COMPACT;

  const formatHeure = (iso) => {
    const d = new Date(iso);
    return `${String(d.getUTCHours()).padStart(2, "0")}:${String(d.getUTCMinutes()).padStart(2, "0")}`;
  };

  // Insère automatiquement le ":" après les 2 premiers chiffres
  const formatTimeInput = (value) => {
    const digits = value.replace(/\D/g, "");
    if (digits.length <= 2) return digits;
    return `${digits.slice(0, 2)}:${digits.slice(2, 4)}`;
  };

  const isValidTime = (time) => /^([01]\d|2[0-3]):([0-5]\d)$/.test(time);

  const Check = async () => {
    if (isPending) return;
    setChecked(!checked);
    const pointsRes = await AddPoints(checked ? 0 - point : point);
    if (!pointsRes.result) {
      console.log("1");
      setChecked(checked);
      onError?.(pointsRes.msg);
      return;
    }
    const taskRes = await UpdateTask(id);
    if (!taskRes.result) {
      setChecked(checked);
      onError?.(taskRes.msg);
    }
  };

  const Delete = async () => {
    console.log("DELETE déclenché pour id =", id);
    if (checked) {
      const pointsRes = await AddPoints(0 - point);
      if (!pointsRes.result) {
        onError?.(pointsRes.msg);
        return;
      }
    }
    const res = await DeleteTaskById(id);
    if (!res.result) {
      onError?.(res.msg);
    }
  };

  const OpenEdit = () => {
    setNewTitle(text);
    setNewDebut(formatHeure(heureDebut));
    setNewFin(formatHeure(heureFin));
    setEditError("");
    setModalEdit(true);
    swipeableRef.current?.close();
  };

  const HandleEdit = async () => {
    setEditError("");
    if (!newTitle.trim()) {
      setEditError("Le titre ne peut pas être vide.");
      return;
    }
    if (!isValidTime(newDebut)) {
      setEditError("Heure de début invalide (format HH:MM).");
      return;
    }
    if (!isValidTime(newFin)) {
      setEditError("Heure de fin invalide (format HH:MM).");
      return;
    }
    if (newDebut >= newFin) {
      setEditError("L'heure de fin doit être après l'heure de début.");
      return;
    }

    // Conversion "HH:MM" -> ISO, même méthode que addTask (setUTCHours),
    // en repartant du jour d'origine de la tâche.
    const [hD, mD] = newDebut.split(":").map(Number);
    const [hF, mF] = newFin.split(":").map(Number);

    const debutISO = new Date(heureDebut);
    debutISO.setUTCHours(hD, mD, 0, 0);

    const finISO = new Date(heureFin);
    finISO.setUTCHours(hF, mF, 0, 0);

    const res = await UpdateTaskById(
      id,
      newTitle.trim(),
      debutISO.toISOString(),
      finISO.toISOString(),
    );
    if (!res.result) {
      setEditError(res.msg);
      return;
    }
    setModalEdit(false);
  };

  const renderLeftActions = () => (
    <Pressable onPress={Delete} style={styles.delete_task}>
      <FontAwesome
        style={{ marginLeft: 15 }}
        name={"trash"}
        size={25}
        color={"white"}
      />
    </Pressable>
  );

  const renderRightActions = () => (
    <Pressable onPress={OpenEdit} style={styles.edit_task}>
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
          Delete();
          swipeableRef.current?.close();
        }}
        onSwipeableRightOpen={OpenEdit}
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
          onPress={Check}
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
                {formatHeure(heureDebut)} – {formatHeure(heureFin)}
              </Text>
            )}
          </View>

          {cardHeight > 30 && !isNarrow && (
            <Text style={checked ? styles.pointTrue : styles.pointFalse}>
              + {point} pts
            </Text>
          )}
        </Pressable>
      </Swipeable>

      <Modal
        visible={modalEdit}
        transparent
        animationType="fade"
        onRequestClose={() => setModalEdit(false)}
      >
        <View style={styles.overlay}>
          <View style={styles.popup}>
            <Text style={styles.popupTitle}>Modifier la tâche</Text>

            <TextInput
              value={newTitle}
              onChangeText={(v) => {
                setNewTitle(v);
                setEditError("");
              }}
              placeholder="Titre de la tâche"
              autoCapitalize="sentences"
              style={styles.popupInput}
            />

            <TextInput
              value={newDebut}
              onChangeText={(v) => {
                setNewDebut(formatTimeInput(v));
                setEditError("");
              }}
              placeholder="Heure de début (HH:MM)"
              keyboardType="numeric"
              maxLength={5}
              style={styles.popupInput}
            />

            <TextInput
              value={newFin}
              onChangeText={(v) => {
                setNewFin(formatTimeInput(v));
                setEditError("");
              }}
              placeholder="Heure de fin (HH:MM)"
              keyboardType="numeric"
              maxLength={5}
              style={styles.popupInput}
            />

            {editError ? (
              <Text style={styles.errorText}>{editError}</Text>
            ) : null}

            <Pressable
              onPress={HandleEdit}
              style={({ pressed }) => [
                styles.bouton,
                { backgroundColor: pressed ? "#bbb8b8" : "#ffffff" },
              ]}
            >
              <Text style={{ fontSize: 17, fontWeight: "600" }}>
                Enregistrer
              </Text>
            </Pressable>

            <Pressable onPress={() => setModalEdit(false)}>
              <Text style={styles.annuler}>Annuler</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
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
  errorText: {
    color: "#E24B4A",
    fontSize: 12,
    textAlign: "center",
  },
});

import { useRef, useState } from "react";
import { Pressable, View, Text, StyleSheet } from "react-native";
import { useTasks } from "../context/TaskContext";
import Swipeable from "react-native-gesture-handler/Swipeable";
import FontAwesome from "react-native-vector-icons/FontAwesome";

export default function Task({
  text,
  point,
  id,
  valid,
  heureDebut,
  heureFin,
  onError,
}) {
  const [checked, setChecked] = useState(valid);
  const { UpdateTask, DeleteTaskById, AddPoints } = useTasks();
  const swipeableRef = useRef(null);

  const formatHeure = (iso) => {
    const d = new Date(iso);
    return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  };

  const Check = async () => {
    setChecked(!checked);
    const pointsRes = await AddPoints(checked ? 0 - point : point);
    if (!pointsRes.result) {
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

  return (
    <Swipeable
      renderLeftActions={renderLeftActions}
      ref={swipeableRef}
      leftThreshold={200}
      onSwipeableLeftOpen={() => {
        Delete();
        swipeableRef.current?.close();
      }}
    >
      <Pressable
        style={({ pressed }) => [
          styles.contenair,
          {
            backgroundColor: pressed
              ? "#fcfcfc"
              : checked
                ? "#f7f6ff"
                : "#ffffff",
          },
        ]}
        onPress={Check}
      >
        {/* Barre d'accent à gauche */}
        <View
          style={[
            styles.accent,
            { backgroundColor: checked ? "#7F77DD" : "#cbcbcb" },
          ]}
        />

        {/* Checkbox */}
        {checked ? (
          <View style={styles.checkboxTrue}>
            <Text style={styles.char}>✓</Text>
          </View>
        ) : (
          <View style={styles.checkboxFalse} />
        )}

        {/* Titre + horaire */}
        <View style={styles.middle}>
          <Text
            style={checked ? styles.titleChecked : styles.title}
            numberOfLines={1}
          >
            {text}
          </Text>
          <Text style={styles.hours}>
            {formatHeure(heureDebut)} – {formatHeure(heureFin)}
          </Text>
        </View>

        {/* Points */}
        <Text style={checked ? styles.pointTrue : styles.pointFalse}>
          + {point} pts
        </Text>
      </Pressable>
    </Swipeable>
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
    width: 800,
    paddingLeft: 15,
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
});

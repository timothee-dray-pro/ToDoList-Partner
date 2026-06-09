import { useRef, useState } from 'react';
import { Pressable, View, Text, StyleSheet } from 'react-native';
import { useTasks } from '../context/TaskContext';
import Swipeable from 'react-native-gesture-handler/Swipeable';
import FontAwesome from 'react-native-vector-icons/FontAwesome';

export default function Task({ text, point, id, valid, onError }) {
    const [checked, setChecked] = useState(valid);
    const { UpdateTask, DeleteTaskById, AddPoints } = useTasks();
    const swipeableRef = useRef(null);
    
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
            <FontAwesome style={{marginLeft:15}} name={"trash"} size={25} color={"white"} />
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
                    { backgroundColor: pressed || checked ? '#fcfcfc' : '#ffffff' }
                ]}
                onPress={Check}
            >
                <View style={styles.leftsize}>
                    {checked ?
                        <View style={styles.checkboxTrue}>
                            <Text style={styles.char}>✓</Text>
                        </View>
                    :
                        <View style={styles.checkboxFalse} />
                    }
                    <Text style={checked ? {textDecorationLine: 'line-through', color:"#646462"} : null}>
                        {text}
                    </Text>
                </View>
                <Text style={checked ? styles.pointTrue : styles.pointFalse}>
                    + {point} pts
                </Text>
            </Pressable>
        </Swipeable>
    );
}

const styles = StyleSheet.create({
    contenair: {
        margin: 5,
        marginLeft: 25,
        marginRight: 25,
        padding: 15,
        flexDirection: 'row',
        justifyContent: 'space-between',
        borderWidth: 1,
        borderColor: '#f3f2f1',
        borderRadius: 15,
    },
    delete_task: {
        backgroundColor:"#df2b03",
        margin: 6,
        marginLeft: 25,
        marginRight: -275,
        borderRadius: 15,
        justifyContent: "center",
        width: "80%",
    },
    checkboxFalse: {
        backgroundColor: 'white',
        borderWidth: 2,
        borderColor: '#cbcbcb',
        borderStyle: 'solid',
        borderRadius: 50,
        height: 20,
        width: 20,
    },
    checkboxTrue: {
        backgroundColor: '#7F77DD',
        borderRadius: 50,
        height: 20,
        width: 20,
        justifyContent: "center",
        alignItems: "center",
    },
    char: { color: "white" },
    leftsize: { flexDirection: 'row', gap: 15 },
    pointFalse: {
        backgroundColor: "#eeedfe",
        color: "#7F77DD",
        borderRadius: 15,
        fontWeight: '800',
        paddingLeft: 10,
        paddingRight: 10,
        paddingTop: 2,
        paddingBottom: 2,
    },
    pointTrue: {
        backgroundColor: "#e1f6ef",
        color: "#56877b",
        borderRadius: 15,
        fontWeight: '800',
        paddingLeft: 10,
        paddingRight: 10,
        paddingTop: 2,
        paddingBottom: 2,
    }
});
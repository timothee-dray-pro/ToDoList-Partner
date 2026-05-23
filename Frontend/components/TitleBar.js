import { StyleSheet, View, Text } from 'react-native';

export default function TitleBar({ children }) {
    return (
        <View style={styles.title}>
            <View style={styles.leftBorder} />
            <View style={styles.content}>
                {children}
            </View>
            <View style={styles.rightBorder} />
        </View>
    );
}

const styles = StyleSheet.create({
    title: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    leftBorder: {
        borderTopWidth: 1,
        borderTopColor: 'black',
        width: "46%",
        marginRight: 8,
    },
    content: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    rightBorder: {
        borderTopWidth: 1,
        borderTopColor: 'black',
        flex: 1,
        marginLeft: 8,
    },
});
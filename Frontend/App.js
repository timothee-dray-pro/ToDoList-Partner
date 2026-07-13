import { StatusBar } from "expo-status-bar";
import { StyleSheet, Text, View } from "react-native";

import FontAwesome from "react-native-vector-icons/FontAwesome";
import { GestureHandlerRootView } from "react-native-gesture-handler";

import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import HomeScreen from "./screens/tabs/HomeScreen";
import RecompenseScreen from "./screens/tabs/RecompenseScreen";
import Profil from "./screens/tabs/ProfilScreen";

import AddTask from "./screens/stacks/AddTaskScreen";
import Authentification from "./screens/stacks/Authentification";
import Signin from "./screens/stacks/Signin";
import Signup from "./screens/stacks/Signup";
import CustomRecompense from "./screens/stacks/CustomRecompense";

import { TaskProvider } from "./context/TaskContext";
import { ToastProvider } from "./context/ToastContext";

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function Tabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ color, size }) => {
          let iconName = "";

          if (route.name === "Home") {
            iconName = "home";
          } else if (route.name === "Récompense") {
            iconName = "star";
          } else if (route.name === "Profil") {
            iconName = "user-circle";
          }

          return <FontAwesome name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: "#7F77DD",
        tabBarInactiveTintColor: "gray",
        headerShown: false,
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Récompense" component={RecompenseScreen} />
      <Tab.Screen name="Profil" component={Profil} />
    </Tab.Navigator>
  );
}

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ToastProvider>
        <TaskProvider>
          <NavigationContainer>
            <Stack.Navigator screenOptions={{ headerShown: false }}>
              <Stack.Screen name="Tabs" component={Tabs} />
              <Stack.Screen name="AddTask" component={AddTask} />
              <Stack.Screen
                name="Authentification"
                component={Authentification}
              />
              <Stack.Screen name="Signin" component={Signin} />
              <Stack.Screen name="Signup" component={Signup} />
              <Stack.Screen
                name="CustomRecompense"
                component={CustomRecompense}
              />
            </Stack.Navigator>
          </NavigationContainer>
        </TaskProvider>
      </ToastProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#ffffff",
    alignItems: "center",
    justifyContent: "center",
  },
});

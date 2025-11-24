// App.js
import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";

// === ÉCRANS ===
import SignupScreen from "./screens/SignupScreen";
import LoginScreen from "./screens/LoginScreen";
import HomeScreen from "./screens/HomeScreen";
import ProfileScreen from "./screens/ProfileScreen";
import FavorScreen from "./screens/FavorScreen";
import EventDetailScreen from "./screens/EventDetailScreen";
import MyReservationsScreen from "./screens/MyReservationsScreen";

// === NAVIGATEURS ===
const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// === ONGLET PRINCIPAL ===
function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: "#007bff",
        tabBarInactiveTintColor: "#666",
        tabBarStyle: { paddingBottom: 5, height: 60 },
        tabBarLabelStyle: { fontSize: 12, fontWeight: "600" },
        tabBarIcon: ({ color, size }) => {
          let iconName = "help-circle";
          if (route.name === "Home") iconName = "home";
          else if (route.name === "Reservations") iconName = "ticket";
          else if (route.name === "Favor") iconName = "star";
          else if (route.name === "Profile") iconName = "person";
          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} options={{ title: "Accueil" }} />
      <Tab.Screen name="Reservations" component={MyReservationsScreen} options={{ title: "Réservations" }} />
      <Tab.Screen name="Favor" component={FavorScreen} options={{ title: "Favoris" }} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ title: "Profil" }} />
    </Tab.Navigator>
  );
}

// === APPLICATION ===
export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Signup" screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Signup" component={SignupScreen} />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="MainTabs" component={MainTabs} />
        <Stack.Screen
          name="EventDetail"
          component={EventDetailScreen}
          options={{
            headerShown: true,
            title: "Détail de l'événement",
            headerTintColor: "#007bff",
            headerTitleStyle: { fontWeight: "bold", fontSize: 18 },
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
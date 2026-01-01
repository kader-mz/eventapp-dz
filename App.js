// App.js
import React, { useEffect, useState } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { onAuthStateChanged } from "firebase/auth";

import { auth } from "./firebaseConfig";

import DrawerNavigator from "./navigation/DrawerNavigator";
import LoginScreen from "./screens/LoginScreen";
import SignupScreen from "./screens/SignupScreen";

import EventDetailScreen from "./screens/EventDetailScreen";
import HotelDetailScreen from "./screens/HotelDetailScreen";
import RestaurantDetailScreen from "./screens/RestaurantDetailScreen";

const Stack = createNativeStackNavigator();

export default function App() {
  const [user, setUser] = useState(null);
  const [booting, setBooting] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u || null);
      setBooting(false);
    });
    return unsub;
  }, []);

  if (booting) return null;

  return (
    <NavigationContainer>
      <Stack.Navigator
        key={user ? "user" : "guest"}
        initialRouteName={user ? "Drawer" : "Login"}
      >
        <Stack.Screen
          name="Drawer"
          component={DrawerNavigator}
          options={{ headerShown: false }}
        />

        {/* Détails (globaux) */}
        <Stack.Screen name="EventDetail" component={EventDetailScreen} options={{ title: "Détails événement" }} />
        <Stack.Screen name="HotelDetail" component={HotelDetailScreen} options={{ title: "Détails hôtel" }} />
        <Stack.Screen name="RestaurantDetail" component={RestaurantDetailScreen} options={{ title: "Détails restaurant" }} />

        {/* Auth */}
        <Stack.Screen name="Login" component={LoginScreen} options={{ title: "Connexion" }} />
        <Stack.Screen name="Signup" component={SignupScreen} options={{ title: "Créer un compte" }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

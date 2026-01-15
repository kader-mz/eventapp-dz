// App.js
import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import { AuthProvider } from "./context/AuthContext";
import { BookingProvider } from "./context/BookingContext";
import { FavoritesProvider } from "./context/FavoritesContext";
import { ThemeProvider } from "./context/ThemeContext";
import { useAuth } from "./context/AuthContext";

import DrawerNavigator from "./navigation/DrawerNavigator";
import LoginScreen from "./screens/LoginScreen";
import SignupScreen from "./screens/SignupScreen";

import EventDetailScreen from "./screens/EventDetailScreen";
import HotelDetailScreen from "./screens/HotelDetailScreen";
import RestaurantDetailScreen from "./screens/RestaurantDetailScreen";
import DashboardScreen from "./screens/DashboardScreen";
import BookingCartScreen from "./screens/BookingCartScreen";

const Stack = createNativeStackNavigator();

function AppNavigator() {
  const { user, booting } = useAuth();

  if (booting) return null;

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {user ? (
          <>
            <Stack.Screen name="Drawer" component={DrawerNavigator} />

            {/* Détails et Booking */}
            <Stack.Screen name="EventDetail" component={EventDetailScreen} />
            <Stack.Screen name="HotelDetail" component={HotelDetailScreen} />
            <Stack.Screen name="RestaurantDetail" component={RestaurantDetailScreen} />
            <Stack.Screen name="Dashboard" component={DashboardScreen} />
            <Stack.Screen name="Cart" component={BookingCartScreen} />
          </>
        ) : (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Signup" component={SignupScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BookingProvider>
          <FavoritesProvider>
            <AppNavigator />
          </FavoritesProvider>
        </BookingProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
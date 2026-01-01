// navigation/DrawerNavigator.js
import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, Image } from "react-native";
import {
  createDrawerNavigator,
  DrawerContentScrollView,
  DrawerItemList,
  DrawerItem,
} from "@react-navigation/drawer";
import { Ionicons } from "@expo/vector-icons";
import { signOut } from "firebase/auth";

import { auth } from "../firebaseConfig";

import EventsStack from "./EventsStack";
import MyReservationsScreen from "../screens/MyReservationsScreen";
import FavorScreen from "../screens/FavorScreen";
import ProfileScreen from "../screens/ProfileScreen";
import HotelsScreen from "../screens/HotelsScreen";
import RestaurantsScreen from "../screens/RestaurantsScreen";

const Drawer = createDrawerNavigator();

function CustomDrawerContent(props) {
  const user = auth.currentUser;

  return (
    <DrawerContentScrollView {...props}>
      <TouchableOpacity
        style={styles.header}
        activeOpacity={0.85}
        onPress={() => props.navigation.navigate("Profil")}
      >
        <View style={styles.avatar}>
          {user?.photoURL ? (
            <Image source={{ uri: user.photoURL }} style={styles.avatarImg} />
          ) : (
            <Ionicons name="person" size={26} color="#fff" />
          )}
        </View>

        <View style={{ flex: 1 }}>
          <Text style={styles.name}>{user?.displayName || "User"}</Text>
          <Text style={styles.email}>{user?.email || ""}</Text>
        </View>
      </TouchableOpacity>

      <DrawerItemList {...props} />

      <DrawerItem
        label="Déconnexion"
        icon={({ color, size }) => (
          <Ionicons name="log-out-outline" size={size} color={color} />
        )}
        onPress={() => signOut(auth)}
      />
    </DrawerContentScrollView>
  );
}

export default function DrawerNavigator() {
  return (
    <Drawer.Navigator
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={({ route }) => ({
        headerShown: true,
        drawerActiveTintColor: "#007bff",
        drawerIcon: ({ color, size }) => {
          const icons = {
            Accueil: "home-outline",
            "Mes événements": "calendar-outline",
            Hôtels: "bed-outline",
            Restaurants: "restaurant-outline",
            Réservations: "ticket-outline",
            Favoris: "star-outline",
            Profil: "person-outline",
          };
          return (
            <Ionicons
              name={icons[route.name] || "apps-outline"}
              size={size}
              color={color}
            />
          );
        },
      })}
    >
      <Drawer.Screen name="Accueil" component={EventsStack} />
      <Drawer.Screen name="Mes événements" component={EventsStack} />
      <Drawer.Screen name="Hôtels" component={HotelsScreen} />
      <Drawer.Screen name="Restaurants" component={RestaurantsScreen} />
      <Drawer.Screen name="Réservations" component={MyReservationsScreen} />
      <Drawer.Screen name="Favoris" component={FavorScreen} />

      <Drawer.Screen
        name="Profil"
        component={ProfileScreen}
        options={{ drawerItemStyle: { display: "none" } }}
      />
    </Drawer.Navigator>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: "#4aa9b1",
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: "rgba(255,255,255,0.25)",
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
  },
  avatarImg: { width: "100%", height: "100%" },
  name: { color: "white", fontSize: 18, fontWeight: "700" },
  email: { color: "white", marginTop: 2, opacity: 0.9 },
});

// navigation/DrawerNavigator.js
import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, Image, Alert } from "react-native";
import {
  createDrawerNavigator,
  DrawerContentScrollView,
  DrawerItemList,
  DrawerItem,
} from "@react-navigation/drawer";
import { Ionicons } from "@expo/vector-icons";

import { signOut } from "firebase/auth";
import { auth } from "../firebaseConfig";

import HomeScreen from "../screens/HomeScreen";
import HotelsScreen from "../screens/HotelsScreen";
import RestaurantsScreen from "../screens/RestaurantsScreen";
import MyReservationsScreen from "../screens/MyReservationsScreen";
import FavorScreen from "../screens/FavorScreen";
import ProfileScreen from "../screens/ProfileScreen";

const Drawer = createDrawerNavigator();

function CustomDrawerContent(props) {
  const user = auth.currentUser;

  const doLogout = () => {
    Alert.alert("Déconnexion", "Voulez-vous vous déconnecter ?", [
      { text: "Annuler", style: "cancel" },
      {
        text: "Oui",
        onPress: async () => {
          await signOut(auth);
          props.navigation.closeDrawer();
          // IMPORTANT: pas de navigate("Login") (App.js bascule automatiquement)
        },
      },
    ]);
  };

  return (
    <DrawerContentScrollView {...props}>
      <TouchableOpacity style={styles.header} onPress={() => props.navigation.navigate("Profil")}>
        <View style={styles.avatar}>
          {user?.photoURL ? (
            <Image source={{ uri: user.photoURL }} style={styles.avatarImg} />
          ) : (
            <Ionicons name="person" size={26} color="white" />
          )}
        </View>

        <View>
          <Text style={styles.name}>{user?.displayName || "User"}</Text>
          <Text style={styles.email}>{user?.email || ""}</Text>
        </View>
      </TouchableOpacity>

      <DrawerItemList {...props} />

      <DrawerItem
        label="Déconnexion"
        labelStyle={{ color: "white", fontWeight: "800" }}
        icon={({ size }) => <Ionicons name="log-out-outline" size={size} color="white" />}
        onPress={doLogout}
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
        headerStyle: { backgroundColor: "#0b1220" },
        headerTintColor: "#ffffff",
        headerTitleStyle: { fontWeight: "900" },

        drawerStyle: { backgroundColor: "#0b1220" },
        drawerActiveTintColor: "#60a5fa",
        drawerInactiveTintColor: "rgba(255,255,255,0.85)",

        drawerIcon: ({ color, size }) => {
          const icons = {
            "Événements": "calendar-outline",
            Hôtels: "bed-outline",
            Restaurants: "restaurant-outline",
            Réservations: "ticket-outline",
            Favoris: "star-outline",
            Profil: "person-outline",
          };
          return <Ionicons name={icons[route.name] || "ellipse-outline"} size={size} color={color} />;
        },
      })}
    >
      <Drawer.Screen name="Événements" component={HomeScreen} />
      <Drawer.Screen name="Hôtels" component={HotelsScreen} />
      <Drawer.Screen name="Restaurants" component={RestaurantsScreen} />
      <Drawer.Screen name="Réservations" component={MyReservationsScreen} />
      <Drawer.Screen name="Favoris" component={FavorScreen} />
      <Drawer.Screen name="Profil" component={ProfileScreen} />
    </Drawer.Navigator>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: "#0b1220",
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.10)",
  },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: "rgba(255,255,255,0.18)",
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
  },
  avatarImg: { width: "100%", height: "100%" },
  name: { color: "white", fontSize: 18, fontWeight: "900" },
  email: { color: "rgba(255,255,255,0.85)", marginTop: 2 },
});

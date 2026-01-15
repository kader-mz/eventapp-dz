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
import { useTheme } from "../context/ThemeContext";
import ThemeToggleButton from "../components/ThemeToggleButton";

import HomeScreen from "../screens/HomeScreen";
import HotelsScreen from "../screens/HotelsScreen";
import RestaurantsScreen from "../screens/RestaurantsScreen";
import MyReservationsScreen from "../screens/MyReservationsScreen";
import FavorScreen from "../screens/FavorScreen";
import ProfileScreen from "../screens/ProfileScreen";

const Drawer = createDrawerNavigator();

function CustomDrawerContent(props) {
  const user = auth.currentUser;
  const { colors } = useTheme();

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
    <View style={{ flex: 1 }}>
      <DrawerContentScrollView {...props}>
        <TouchableOpacity style={[styles.header, { backgroundColor: colors.header }]} onPress={() => props.navigation.navigate("Profil")}>
          <View style={styles.avatar}>
            {user?.photoURL ? (
              <Image source={{ uri: user.photoURL }} style={styles.avatarImg} />
            ) : (
              <Ionicons name="person" size={26} color="white" />
            )}
          </View>

          <View>
            <Text style={[styles.name, { color: colors.headerText }]}>{user?.displayName || "User"}</Text>
            <Text style={[styles.email, { color: colors.textSecondary }]}>{user?.email || ""}</Text>
          </View>
        </TouchableOpacity>

        <DrawerItemList {...props} />

        <DrawerItem
          label="Déconnexion"
          labelStyle={{ color: colors.text, fontWeight: "800" }}
          icon={({ size }) => <Ionicons name="log-out-outline" size={size} color={colors.danger} />}
          onPress={doLogout}
        />
      </DrawerContentScrollView>

      {/* Bouton thème en bas */}
      <View style={[styles.themeFooter, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
        <Text style={[styles.themeLabel, { color: colors.text }]}>Thème</Text>
        <ThemeToggleButton />
      </View>
    </View>
  );
}

export default function DrawerNavigator() {
  const { colors } = useTheme();

  return (
    <Drawer.Navigator
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={({ route }) => ({
        headerShown: true,
        headerStyle: { backgroundColor: colors.header },
        headerTintColor: colors.headerText,
        headerTitleStyle: { fontWeight: "900" },

        drawerStyle: { backgroundColor: colors.surface },
        drawerActiveTintColor: colors.primary,
        drawerInactiveTintColor: colors.textSecondary,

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
  name: { fontSize: 18, fontWeight: "900" },
  email: { marginTop: 2 },
  themeFooter: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderTopWidth: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  themeLabel: {
    fontWeight: "800",
    fontSize: 14,
  },
});

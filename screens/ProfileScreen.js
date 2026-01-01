// screens/ProfileScreen.js
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  ScrollView,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { signOut, deleteUser } from "firebase/auth";
import {
  doc,
  getDoc,
  deleteDoc,
  collection,
  query,
  where,
  getDocs,
  writeBatch,
} from "firebase/firestore";

import { auth, db } from "../firebaseConfig";

export default function ProfileScreen() {
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);

  const navigation = useNavigation();

  useEffect(() => {
    const user = auth.currentUser;

    if (!user) {
      setLoading(false);
      return;
    }

    const fetchUserData = async () => {
      try {
        const userRef = doc(db, "users", user.uid);
        const snap = await getDoc(userRef);

        if (snap.exists()) {
          setUserData(snap.data());
        } else {
          setUserData({
            displayName: user.displayName || "Utilisateur",
            email: user.email,
            photoURL: user.photoURL || null,
          });
        }
      } catch (e) {
        console.error("Erreur profil :", e);
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, []);

  const handleLogout = async () => {
    Alert.alert("Déconnexion", "Voulez-vous vraiment vous déconnecter ?", [
      { text: "Annuler", style: "cancel" },
      {
        text: "Oui",
        onPress: async () => {
          try {
            await signOut(auth);
          } catch (e) {
            Alert.alert("Erreur", "Déconnexion échouée.");
          }
        },
      },
    ]);
  };

  const handleDeleteAccount = async () => {
    const user = auth.currentUser;
    if (!user) return;

    Alert.alert(
      "Supprimer le compte",
      "Cette action est irréversible ! Toutes vos données seront perdues.",
      [
        { text: "Annuler", style: "cancel" },
        {
          text: "Supprimer",
          style: "destructive",
          onPress: async () => {
            try {
              // 1) Supprimer le doc profil
              await deleteDoc(doc(db, "users", user.uid));

              // 2) Supprimer réservations de l'utilisateur
              const resQ = query(
                collection(db, "reservations"),
                where("userId", "==", user.uid)
              );
              const resSnap = await getDocs(resQ);
              const batch1 = writeBatch(db);
              resSnap.docs.forEach((d) => batch1.delete(d.ref));
              await batch1.commit();

              // 3) Supprimer favoris de l'utilisateur
              const favQ = query(
                collection(db, "favorites"),
                where("userId", "==", user.uid)
              );
              const favSnap = await getDocs(favQ);
              const batch2 = writeBatch(db);
              favSnap.docs.forEach((d) => batch2.delete(d.ref));
              await batch2.commit();

              // 4) Supprimer Firebase Auth user
              await deleteUser(user);

              // (Optionnel) aller sur Signup
              navigation.navigate("Signup");
            } catch (e) {
              // Souvent: "requires-recent-login"
              Alert.alert("Erreur", "Suppression échouée. Réessayez.");
            }
          },
        },
      ]
    );
  };

  const user = auth.currentUser;

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#007bff" />
      </View>
    );
  }

  if (!user) {
    return (
      <View style={styles.center}>
        <Text style={styles.loginText}>Connectez-vous pour voir votre profil.</Text>
        <TouchableOpacity
          style={styles.loginButton}
          onPress={() => navigation.navigate("Login")}
        >
          <Text style={styles.loginButtonText}>Se connecter</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Image
          source={{ uri: userData?.photoURL || "https://picsum.photos/200?random=1" }}
          style={styles.avatar}
        />
        <Text style={styles.name}>{userData?.displayName || "Utilisateur"}</Text>
        <Text style={styles.email}>{user.email}</Text>
        <Text style={styles.uid}>UID: {user.uid}</Text>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity style={styles.button} onPress={handleLogout}>
          <Text style={styles.buttonText}>Se déconnecter</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.deleteButton} onPress={handleDeleteAccount}>
          <Text style={styles.deleteText}>Supprimer mon compte</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.footer}>
        <Text style={styles.version}>Event App v1.0</Text>
        <Text style={styles.copyright}>© 2025 Alger, DZ</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8f9fa" },
  center: { flex: 1, justifyContent: "center", alignItems: "center", padding: 20 },
  header: { alignItems: "center", padding: 30 },
  avatar: { width: 120, height: 120, borderRadius: 60, marginBottom: 15 },
  name: { fontSize: 24, fontWeight: "bold", color: "#333" },
  email: { fontSize: 16, color: "#666", marginTop: 5 },
  uid: { fontSize: 12, color: "#999", marginTop: 10, fontFamily: "monospace" },
  actions: { paddingHorizontal: 20 },
  button: {
    backgroundColor: "#007bff",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginVertical: 10,
  },
  buttonText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
  deleteButton: {
    backgroundColor: "#dc3545",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginVertical: 10,
  },
  deleteText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
  loginText: { fontSize: 18, color: "#666", textAlign: "center", marginBottom: 20 },
  loginButton: { backgroundColor: "#007bff", padding: 14, borderRadius: 12, minWidth: 200 },
  loginButtonText: { color: "#fff", fontWeight: "bold", textAlign: "center" },
  footer: { alignItems: "center", padding: 20, marginTop: 30 },
  version: { fontSize: 14, color: "#999" },
  copyright: { fontSize: 12, color: "#ccc", marginTop: 5 },
});

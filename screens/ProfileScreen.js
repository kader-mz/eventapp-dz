// screens/ProfileScreen.js
import React, { useState, useEffect } from "react";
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
import { auth, db } from "../firebaseConfig";
import { signOut, deleteUser } from "firebase/auth";
import { doc, getDoc, deleteDoc } from "firebase/firestore";
import { useNavigation } from "@react-navigation/native";

export default function ProfileScreen() {
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigation = useNavigation();
  const user = auth.currentUser;

  useEffect(() => {
    if (user) fetchUserData();
    else setLoading(false);
  }, [user]);

  const fetchUserData = async () => {
    try {
      const userRef = doc(db, "users", user.uid);
      const docSnap = await getDoc(userRef);
      if (docSnap.exists()) {
        setUserData(docSnap.data());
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

  const handleLogout = async () => {
    Alert.alert(
      "Déconnexion",
      "Voulez-vous vraiment vous déconnecter ?",
      [
        { text: "Annuler", style: "cancel" },
        {
          text: "Oui",
          onPress: async () => {
            try {
              await signOut(auth);
              navigation.replace("Login");
            } catch (e) {
              Alert.alert("Erreur", "Déconnexion échouée.");
            }
          },
        },
      ]
    );
  };

  const handleDeleteAccount = async () => {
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
              // Supprimer les données Firestore
              const userRef = doc(db, "users", user.uid);
              await deleteDoc(userRef);

              // Supprimer les réservations
              const reservationsRef = collection(db, "reservations");
              const q = query(reservationsRef, where("userId", "==", user.uid));
              const snap = await getDocs(q);
              const batch = writeBatch(db);
              snap.docs.forEach(d => batch.delete(d.ref));
              await batch.commit();

              // Supprimer les favoris
              const favoritesRef = collection(db, "favorites");
              const q2 = query(favoritesRef, where("userId", "==", user.uid));
              const snap2 = await getDocs(q2);
              const batch2 = writeBatch(db);
              snap2.docs.forEach(d => batch2.delete(d.ref));
              await batch2.commit();

              // Supprimer l'utilisateur Firebase Auth
              await deleteUser(user);
              navigation.replace("Signup");
            } catch (e) {
              Alert.alert("Erreur", "Suppression échouée. Réessayez.");
            }
          },
        },
      ]
    );
  };

  // === BOUTON ADMIN CACHÉ (seul ton UID le voit) ===
  const ADMIN_UID = "iZRZFThllCVdyiT5C1R9WTvAvfE2"; // ← REMPLACE PAR TON UID
  const isAdmin = user?.uid === ADMIN_UID;

  const goToAdmin = () => {
    navigation.navigate("AdminPanel"); // ← Écran à créer
  };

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
        <TouchableOpacity style={styles.loginButton} onPress={() => navigation.navigate("Login")}>
          <Text style={styles.loginButtonText}>Se connecter</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Image
          source={{
            uri: userData?.photoURL || "https://picsum.photos/200?random=1",
          }}
          style={styles.avatar}
        />
        <Text style={styles.name}>{userData?.displayName || "Utilisateur"}</Text>
        <Text style={styles.email}>{user.email}</Text>

        {/* === UID POUR ADMIN (temporaire) === */}
        <Text style={styles.uid}>UID: {user.uid}</Text>
      </View>

      <View style={styles.actions}>
        {/* === BOUTON ADMIN (caché) === */}
        {isAdmin && (
          <TouchableOpacity style={styles.adminButton} onPress={goToAdmin}>
            <Text style={styles.adminText}>Admin Panel</Text>
          </TouchableOpacity>
        )}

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
  adminButton: {
    backgroundColor: "#28a745",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginVertical: 10,
  },
  adminText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
  loginText: { fontSize: 18, color: "#666", textAlign: "center", marginBottom: 20 },
  loginButton: { backgroundColor: "#007bff", padding: 14, borderRadius: 12, minWidth: 200 },
  loginButtonText: { color: "#fff", fontWeight: "bold", textAlign: "center" },
  footer: { alignItems: "center", padding: 20, marginTop: 30 },
  version: { fontSize: 14, color: "#999" },
  copyright: { fontSize: 12, color: "#ccc", marginTop: 5 },
});
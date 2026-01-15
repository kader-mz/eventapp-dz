// screens/ProfileScreen.js
import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Image,
  ScrollView,
  ImageBackground,
} from "react-native";

import * as ImagePicker from "expo-image-picker";

import { auth, db } from "../firebaseConfig";
import { signOut, deleteUser, updateProfile } from "firebase/auth";
import {
  doc,
  getDoc,
  setDoc,
  deleteDoc,
  collection,
  query,
  where,
  getDocs,
  writeBatch,
} from "firebase/firestore";
import { useTheme } from "../context/ThemeContext";

const CLOUD_NAME = "dkacir131";
const UPLOAD_PRESET = "img-img";

export default function ProfileScreen() {
  const user = auth.currentUser;
  const { colors } = useTheme();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [form, setForm] = useState({ name: "", email: "", phone: "", photoURL: "" });

  const userRef = useMemo(() => {
    if (!user) return null;
    return doc(db, "users", user.uid);
  }, [user?.uid]);

  useEffect(() => {
    const run = async () => {
      if (!user || !userRef) {
        setLoading(false);
        return;
      }

      try {
        const snap = await getDoc(userRef);
        const dbData = snap.exists() ? snap.data() : {};

        const name = dbData?.name || user.displayName || "";
        const email = dbData?.email || user.email || "";
        const phone = dbData?.phone || "";
        const photoURL = dbData?.photoURL || user.photoURL || "";

        setForm({ name, email, phone, photoURL });

        if (!snap.exists()) {
          await setDoc(
            userRef,
            { uid: user.uid, name, email, phone, photoURL, createdAt: new Date().toISOString() },
            { merge: true }
          );
        }
      } catch (e) {
        console.error(e);
        Alert.alert("Erreur", "Impossible de charger le profil.");
      } finally {
        setLoading(false);
      }
    };

    run();
  }, [user?.uid]);

  const uploadToCloudinary = async (uri) => {
    const url = `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`;

    const data = new FormData();
    data.append("upload_preset", UPLOAD_PRESET);
    data.append("file", { uri, type: "image/jpeg", name: "profile.jpg" });

    const res = await fetch(url, { method: "POST", body: data });
    const json = await res.json();

    if (!res.ok) throw new Error(json?.error?.message || "Upload Cloudinary échoué");
    return json.secure_url;
  };

  const pickAndUploadPhoto = async () => {
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        Alert.alert("Permission", "Autorisez l’accès aux photos.");
        return;
      }

      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        quality: 0.85,
        allowsEditing: true,
        aspect: [1, 1],
      });

      if (res.canceled || !res.assets?.[0]?.uri) return;

      setUploading(true);
      const secureUrl = await uploadToCloudinary(res.assets[0].uri);

      setForm((f) => ({ ...f, photoURL: secureUrl }));
      Alert.alert("OK", "Photo uploadée.");
    } catch (e) {
      console.error(e);
      Alert.alert("Erreur", String(e.message || e));
    } finally {
      setUploading(false);
    }
  };

  const saveProfile = async () => {
    if (!user || !userRef) return;

    if (!form.name.trim()) {
      Alert.alert("Erreur", "Le nom est obligatoire.");
      return;
    }

    setSaving(true);
    try {
      await setDoc(
        userRef,
        {
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          photoURL: form.photoURL || "",
          updatedAt: new Date().toISOString(),
        },
        { merge: true }
      );

      await updateProfile(user, {
        displayName: form.name.trim(),
        photoURL: form.photoURL || null,
      });

      Alert.alert("OK", "Profil enregistré.");
    } catch (e) {
      console.error(e);
      Alert.alert("Erreur", "Enregistrement impossible.");
    } finally {
      setSaving(false);
    }
  };

  const logout = () => {
    Alert.alert("Déconnexion", "Se déconnecter ?", [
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

  const deleteAccountAll = () => {
    if (!user) return;

    Alert.alert(
      "Supprimer le compte",
      "Cette action est irréversible. Supprimer profil + réservations + favoris + compte ?",
      [
        { text: "Annuler", style: "cancel" },
        {
          text: "Supprimer",
          style: "destructive",
          onPress: async () => {
            setDeleting(true);
            try {
              const resQ = query(collection(db, "reservations"), where("userId", "==", user.uid));
              const favQ = query(collection(db, "favorites"), where("userId", "==", user.uid));
              const [resSnap, favSnap] = await Promise.all([getDocs(resQ), getDocs(favQ)]);

              const batch = writeBatch(db);
              resSnap.docs.forEach((d) => batch.delete(d.ref));
              favSnap.docs.forEach((d) => batch.delete(d.ref));
              await batch.commit();

              if (userRef) await deleteDoc(userRef);
              await deleteUser(user);

              Alert.alert("OK", "Compte supprimé.");
            } catch (e) {
              console.error(e);
              Alert.alert(
                "Erreur",
                "Suppression échouée. Reconnectez-vous puis réessayez (requires-recent-login)."
              );
            } finally {
              setDeleting(false);
            }
          },
        },
      ]
    );
  };

  const Background = ({ children }) => (
    <View style={[styles.bg, { backgroundColor: colors.background }]}>
      {children}
    </View>
  );

  if (loading) {
    return (
      <Background>
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.text} />
        </View>
      </Background>
    );
  }

  if (!user) {
    return (
      <Background>
        <View style={styles.center}>
          <Text style={[styles.title, { color: colors.text }]}>Vous êtes déconnecté.</Text>
          <Text style={[styles.sub, { color: colors.textSecondary }]}>Retour à Connexion automatique.</Text>
        </View>
      </Background>
    );
  }

  return (
    <Background>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.container}>
        <Text style={[styles.header, { color: colors.text }]}>Profil</Text>

        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.photoBox}>
            <Image
              source={{ uri: form.photoURL || "https://picsum.photos/200?random=10" }}
              style={styles.avatar}
            />
            <TouchableOpacity
              style={[styles.photoBtn, uploading && styles.disabled, { backgroundColor: colors.primary }]}
              onPress={pickAndUploadPhoto}
              disabled={uploading}
            >
              <Text style={styles.photoBtnText}>{uploading ? "Upload..." : "Changer photo"}</Text>
            </TouchableOpacity>
          </View>

          <Text style={[styles.label, { color: colors.text }]}>Nom</Text>
          <TextInput
            style={[
              styles.input,
              {
                color: colors.text,
                backgroundColor: colors.card,
                borderColor: colors.border,
              },
            ]}
            value={form.name}
            onChangeText={(t) => setForm((f) => ({ ...f, name: t }))}
            placeholder="Votre nom"
            placeholderTextColor={colors.textSecondary}
          />

          <Text style={[styles.label, { color: colors.text }]}>Email</Text>
          <TextInput
            style={[
              styles.input,
              { opacity: 0.85, color: colors.text, backgroundColor: colors.card, borderColor: colors.border },
            ]}
            value={form.email}
            editable={false}
          />

          <Text style={[styles.label, { color: colors.text }]}>Téléphone</Text>
          <TextInput
            style={[
              styles.input,
              {
                color: colors.text,
                backgroundColor: colors.card,
                borderColor: colors.border,
              },
            ]}
            value={form.phone}
            onChangeText={(t) => setForm((f) => ({ ...f, phone: t }))}
            placeholder="+213..."
            placeholderTextColor={colors.textSecondary}
            keyboardType="phone-pad"
          />

          <TouchableOpacity
            style={[styles.saveBtn, (saving || deleting || uploading) && styles.disabled, { backgroundColor: colors.primary }]}
            onPress={saveProfile}
            disabled={saving || deleting || uploading}
          >
            <Text style={styles.saveText}>{saving ? "Enregistrement..." : "Enregistrer"}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.logoutBtn, (saving || deleting || uploading) && styles.disabled, { backgroundColor: colors.textSecondary }]}
            onPress={logout}
            disabled={saving || deleting || uploading}
          >
            <Text style={styles.logoutText}>Se déconnecter</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.deleteBtn, (saving || deleting || uploading) && styles.disabled, { backgroundColor: colors.danger }]}
            onPress={deleteAccountAll}
            disabled={saving || deleting || uploading}
          >
            <Text style={styles.deleteText}>{deleting ? "Suppression..." : "Supprimer le compte"}</Text>
          </TouchableOpacity>

          <Text style={[styles.footer, { color: colors.textSecondary }]}>UID: {user.uid}</Text>
        </View>
      </ScrollView>
    </Background>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1 },
  overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(0,0,0,0.30)" },

  container: { padding: 18, paddingBottom: 28 },
  center: { flex: 1, justifyContent: "center", alignItems: "center", padding: 20 },

  header: { fontSize: 26, fontWeight: "900", color: "#fff", textAlign: "center", marginBottom: 14 },
  title: { fontSize: 18, fontWeight: "800", color: "#fff", textAlign: "center" },
  sub: { marginTop: 8, color: "rgba(255,255,255,0.75)", textAlign: "center" },

  card: {
    borderRadius: 16,
    padding: 16,
    backgroundColor: "rgba(0,0,0,0.40)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.20)",
  },

  photoBox: { alignItems: "center", marginBottom: 12 },
  avatar: { width: 110, height: 110, borderRadius: 55, backgroundColor: "rgba(255,255,255,0.15)" },

  photoBtn: {
    marginTop: 10,
    backgroundColor: "rgba(0,0,0,0.25)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.35)",
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
  },
  photoBtnText: { color: "#fff", fontWeight: "900" },

  label: { marginTop: 12, color: "rgba(255,255,255,0.90)", fontWeight: "900" },
  input: {
    marginTop: 6,
    backgroundColor: "rgba(0,0,0,0.28)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.22)",
    borderRadius: 12,
    padding: 12,
    color: "#fff",
  },

  saveBtn: { marginTop: 18, backgroundColor: "rgba(37, 99, 235, 0.95)", padding: 14, borderRadius: 12, alignItems: "center" },
  saveText: { color: "#fff", fontWeight: "900" },

  logoutBtn: { marginTop: 12, backgroundColor: "rgba(100, 116, 139, 0.92)", padding: 14, borderRadius: 12, alignItems: "center" },
  logoutText: { color: "#fff", fontWeight: "900" },

  deleteBtn: { marginTop: 12, backgroundColor: "rgba(220, 53, 69, 0.92)", padding: 14, borderRadius: 12, alignItems: "center" },
  deleteText: { color: "#fff", fontWeight: "900" },

  disabled: { opacity: 0.6 },
  footer: { marginTop: 16, textAlign: "center", color: "rgba(255,255,255,0.65)" },
});

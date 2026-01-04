import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ImageBackground,
} from "react-native";

import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { auth } from "../firebaseConfig";

export default function SignupScreen({ navigation }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const [focus, setFocus] = useState({ name: false, email: false, password: false });

  const handleSignup = async () => {
    if (!email || !password || !name) {
      Alert.alert("Erreur", "Veuillez remplir tous les champs.");
      return;
    }

    try {
      setLoading(true);
      const userCredential = await createUserWithEmailAndPassword(auth, email.trim(), password);
      await updateProfile(userCredential.user, { displayName: name.trim() });
      // pas de navigation ici: Root/App gère via onAuthStateChanged
    } catch (error) {
      let message = "Une erreur est survenue lors de la création du compte.";
      if (error.code === "auth/email-already-in-use") message = "Cet email est déjà utilisé.";
      else if (error.code === "auth/invalid-email") message = "L'adresse email est invalide.";
      else if (error.code === "auth/weak-password") message = "Le mot de passe est trop faible (minimum 6 caractères).";
      else message = error.message;
      Alert.alert("Erreur", message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ImageBackground
      source={require("../assets/auth-bg.jpg")}
      style={styles.bg}
      resizeMode="cover"
    >
      <View style={styles.overlay} />

      <View style={styles.content}>
        <Text style={styles.title}>Inscription</Text>

        <TextInput
          style={[styles.input, focus.name && styles.inputFocus]}
          value={name}
          onChangeText={setName}
          placeholder="Nom"
          placeholderTextColor="rgba(255,255,255,0.9)"
          onFocus={() => setFocus((f) => ({ ...f, name: true }))}
          onBlur={() => setFocus((f) => ({ ...f, name: false }))}
        />

        <TextInput
          style={[styles.input, focus.email && styles.inputFocus]}
          value={email}
          onChangeText={setEmail}
          placeholder="Email"
          placeholderTextColor="rgba(255,255,255,0.9)"
          autoCapitalize="none"
          keyboardType="email-address"
          onFocus={() => setFocus((f) => ({ ...f, email: true }))}
          onBlur={() => setFocus((f) => ({ ...f, email: false }))}
        />

        <TextInput
          style={[styles.input, focus.password && styles.inputFocus]}
          value={password}
          onChangeText={setPassword}
          placeholder="Mot de passe"
          placeholderTextColor="rgba(255,255,255,0.9)"
          secureTextEntry
          onFocus={() => setFocus((f) => ({ ...f, password: true }))}
          onBlur={() => setFocus((f) => ({ ...f, password: false }))}
        />

        <TouchableOpacity style={styles.button} onPress={handleSignup} disabled={loading}>
          <Text style={styles.buttonText}>{loading ? "Création..." : "S'inscrire"}</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate("Login")}>
          <Text style={styles.link}>Déjà un compte ? Se connecter</Text>
        </TouchableOpacity>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1, justifyContent: "center", padding: 20 },
  overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(0,0,0,0.30)" },

  content: { width: "100%" },

  title: {
    fontSize: 34,
    fontWeight: "900",
    color: "#fff",
    textAlign: "center",
    marginBottom: 22,
  },

  input: {
    height: 54,
    borderRadius: 14,
    paddingHorizontal: 14,
    marginBottom: 12,
    color: "#fff",
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.60)",
    backgroundColor: "rgba(0,0,0,0.35)",
  },

  inputFocus: {
    borderColor: "#60a5fa",
    backgroundColor: "rgba(0,0,0,0.45)",
  },

  button: {
    backgroundColor: "rgba(37, 99, 235, 0.95)",
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
    marginTop: 6,
  },
  buttonText: { color: "#fff", fontWeight: "900", fontSize: 16 },

  link: { marginTop: 16, color: "#fff", textAlign: "center", fontWeight: "800" },
});

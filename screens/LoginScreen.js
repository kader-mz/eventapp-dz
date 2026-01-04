import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  StyleSheet,
  ImageBackground,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebaseConfig";

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [focus, setFocus] = useState({ email: false, password: false });

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert("Erreur", "Veuillez entrer votre email et mot de passe.");
      return;
    }

    try {
      setLoading(true);
      await signInWithEmailAndPassword(auth, email.trim(), password);
      // pas de navigation ici: Root/App gère via onAuthStateChanged
    } catch (error) {
      let message = "Une erreur est survenue.";
      if (error.code === "auth/invalid-credential") message = "Email ou mot de passe incorrect.";
      else if (error.code === "auth/invalid-email") message = "L'adresse email est invalide.";
      else if (error.code === "auth/network-request-failed") message = "Pas de connexion internet.";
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
        <Text style={styles.title}>Connexion</Text>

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

        <View style={[styles.passwordContainer, focus.password && styles.inputFocus]}>
          <TextInput
            style={styles.passwordInput}
            value={password}
            onChangeText={setPassword}
            placeholder="Mot de passe"
            placeholderTextColor="rgba(255,255,255,0.9)"
            secureTextEntry={!showPassword}
            onFocus={() => setFocus((f) => ({ ...f, password: true }))}
            onBlur={() => setFocus((f) => ({ ...f, password: false }))}
          />
          <TouchableOpacity onPress={() => setShowPassword((s) => !s)} style={styles.eyeButton}>
            <Ionicons name={showPassword ? "eye-off" : "eye"} size={22} color="#fff" />
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.button} onPress={handleLogin} disabled={loading}>
          <Text style={styles.buttonText}>{loading ? "Connexion..." : "Se connecter"}</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate("Signup")}>
          <Text style={styles.link}>Pas de compte ? S'inscrire</Text>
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
    backgroundColor: "rgba(0,0,0,0.35)", // plus visible
  },

  passwordContainer: {
    flexDirection: "row",
    alignItems: "center",
    height: 54,
    borderRadius: 14,
    paddingHorizontal: 12,
    marginBottom: 16,
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.60)",
    backgroundColor: "rgba(0,0,0,0.35)",
  },
  passwordInput: { flex: 1, height: "100%", fontSize: 16, color: "#fff" },
  eyeButton: { paddingHorizontal: 6 },

  inputFocus: {
    borderColor: "#60a5fa",
    backgroundColor: "rgba(0,0,0,0.45)",
  },

  button: {
    backgroundColor: "rgba(37, 99, 235, 0.95)",
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
  },
  buttonText: { color: "#fff", fontWeight: "900", fontSize: 16 },

  link: { marginTop: 16, color: "#fff", textAlign: "center", fontWeight: "800" },
});

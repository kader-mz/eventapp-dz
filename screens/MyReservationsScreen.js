// screens/MyReservationsScreen.js
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  FlatList,
  Image,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from "react-native";
import { collection, query, where, getDocs, orderBy } from "firebase/firestore";
import { auth, db } from "../firebaseConfig";
import { useNavigation } from "@react-navigation/native";

export default function MyReservationsScreen() {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigation = useNavigation();
  const user = auth.currentUser;

  useEffect(() => {
    if (user) fetchReservations();
    else setLoading(false);
  }, [user]);

  const fetchReservations = async () => {
    try {
      const q = query(
        collection(db, "reservations"),
        where("userId", "==", user.uid),
        orderBy("reservedAt", "desc")
      );
      const snap = await getDocs(q);
      const list = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      setReservations(list);
    } catch (e) {
      Alert.alert("Erreur", "Impossible de charger vos réservations.");
    } finally {
      setLoading(false);
    }
  };

  const renderItem = ({ item }) => {
    const date = new Date(item.eventDate);
    const formattedDate = date.toLocaleDateString("fr-DZ");
    const formattedTime = date.toLocaleTimeString("fr-DZ", { hour: "2-digit", minute: "2-digit" });

    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => navigation.navigate("EventDetail", { eventId: item.eventId })}
      >
        <Image
          source={{ uri: item.eventImage || "https://picsum.photos/400/200?random=1" }}
          style={styles.img}
        />
        <View style={styles.info}>
          <Text style={styles.title} numberOfLines={1}>{item.eventTitle}</Text>
          <Text style={styles.date}>
            Réservé le {new Date(item.reservedAt).toLocaleDateString("fr-DZ")}
          </Text>
          <Text style={styles.eventDate}>{formattedDate} à {formattedTime}</Text>
          <Text style={styles.status}>Confirmé</Text>
        </View>
      </TouchableOpacity>
    );
  };

  if (!user) {
    return (
      <View style={styles.center}>
        <Text style={styles.loginText}>Connectez-vous pour voir vos réservations.</Text>
        <TouchableOpacity style={styles.loginButton} onPress={() => navigation.navigate("Login")}>
          <Text style={styles.loginButtonText}>Se connecter</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#007bff" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Mes Réservations</Text>
      <FlatList
        data={reservations}
        renderItem={renderItem}
        keyExtractor={i => i.id}
        ListEmptyComponent={<Text style={styles.empty}>Aucune réservation.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8f9fa" },
  center: { flex: 1, justifyContent: "center", alignItems: "center", padding: 20 },
  header: { fontSize: 24, fontWeight: "bold", padding: 20, color: "#007bff", textAlign: "center" },
  card: {
    flexDirection: "row",
    backgroundColor: "#fff",
    marginHorizontal: 15,
    marginVertical: 8,
    borderRadius: 12,
    overflow: "hidden",
    elevation: 3,
  },
  img: { width: 100, height: 100 },
  info: { flex: 1, padding: 12, justifyContent: "center" },
  title: { fontSize: 16, fontWeight: "bold", color: "#333" },
  date: { fontSize: 13, color: "#666", marginTop: 4 },
  eventDate: { fontSize: 14, color: "#007bff", marginTop: 4 },
  status: { fontSize: 14, color: "#4caf50", fontWeight: "bold", marginTop: 6 },
  empty: { textAlign: "center", marginTop: 50, color: "#666", fontSize: 16 },
  loginText: { fontSize: 18, color: "#666", textAlign: "center", marginBottom: 20 },
  loginButton: { backgroundColor: "#007bff", padding: 14, borderRadius: 12, minWidth: 200 },
  loginButtonText: { color: "#fff", fontWeight: "bold", textAlign: "center" },
});
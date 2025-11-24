// screens/FavorScreen.js
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  FlatList,
  Image,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { collection, query, where, getDocs, orderBy } from "firebase/firestore";
import { auth, db } from "../firebaseConfig";
import { useNavigation } from "@react-navigation/native";

export default function FavorScreen() {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigation = useNavigation();
  const user = auth.currentUser;

  useEffect(() => {
    if (user) fetchFavorites();
    else setLoading(false);
  }, [user]);

  const fetchFavorites = async () => {
    try {
      const q = query(
        collection(db, "favorites"),
        where("userId", "==", user.uid),
        orderBy("addedAt", "desc")
      );
      const snap = await getDocs(q);
      const list = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      setFavorites(list);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const renderItem = ({ item }) => (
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
          Ajouté le {new Date(item.addedAt).toLocaleDateString("fr-DZ")}
        </Text>
      </View>
    </TouchableOpacity>
  );

  if (!user) {
    return (
      <View style={styles.center}>
        <Text style={styles.loginText}>Connectez-vous pour voir vos favoris.</Text>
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
      <Text style={styles.header}>Mes Favoris</Text>
      <FlatList
        data={favorites}
        renderItem={renderItem}
        keyExtractor={i => i.id}
        ListEmptyComponent={<Text style={styles.empty}>Aucun favori.</Text>}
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
  empty: { textAlign: "center", marginTop: 50, color: "#666", fontSize: 16 },
  loginText: { fontSize: 18, color: "#666", textAlign: "center" },
});
// screens/HomeScreen.js
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  FlatList,
  Image,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { collection, getDocs, query, orderBy } from "firebase/firestore";
import { db } from "../firebaseConfig";
import { useNavigation } from "@react-navigation/native";

export default function HomeScreen() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const navigation = useNavigation();

  const fetchEvents = async () => {
    try {
      const q = query(collection(db, "events"), orderBy("date"));
      const snap = await getDocs(q);
      const list = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setEvents(list);
    } catch (e) {
      console.error("Erreur chargement événements :", e);
      Alert.alert("Erreur", "Impossible de charger les événements.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchEvents();
  };

  const renderItem = ({ item }) => {
    const date = new Date(item.date);
    const formattedDate = date.toLocaleDateString("fr-DZ", { month: "short", day: "numeric" });

    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => navigation.navigate("EventDetail", { eventId: item.id })}
      >
        <Image source={{ uri: item.image }} style={styles.img} />
        <View style={styles.info}>
          <Text style={styles.title} numberOfLines={1}>{item.title}</Text>
          <Text style={styles.date}>{formattedDate} • {item.location}</Text>
          <Text style={styles.price}>
            {item.price > 0 ? `${item.price} DZD` : "Gratuit"}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#007bff" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Événements à venir</Text>
      <FlatList
        data={events}
        renderItem={renderItem}
        keyExtractor={item => item.id}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8f9fa" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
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
  price: { fontSize: 14, color: "#e91e63", fontWeight: "bold", marginTop: 6 },
});
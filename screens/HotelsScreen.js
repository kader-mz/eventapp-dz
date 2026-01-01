import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  Image,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  TouchableOpacity,
  Alert,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { collection, getDocs, orderBy, query } from "firebase/firestore";
import { db } from "../firebaseConfig";

export default function HotelsScreen() {
  const navigation = useNavigation();
  const [hotels, setHotels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchHotels = async () => {
    try {
      const q = query(collection(db, "hotels"), orderBy("city"));
      const snap = await getDocs(q);
      setHotels(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    } catch (e) {
      console.error(e);
      Alert.alert("Erreur", "Impossible de charger les hôtels.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchHotels();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchHotels();
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => navigation.navigate("HotelDetail", { hotelId: item.id })}
    >
      <Image
        source={{ uri: item.image || "https://via.placeholder.com/120x120" }}
        style={styles.img}
      />
      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={1}>{item.name}</Text>
        <Text style={styles.sub}>{item.city} • {item.stars ? `${item.stars}★` : "—"}</Text>
        <Text style={styles.sub} numberOfLines={2}>{item.address}</Text>
        <Text style={styles.price}>
          {item.pricePerNightMin && item.pricePerNightMax
            ? `${item.pricePerNightMin} - ${item.pricePerNightMax} DZD / nuit`
            : "Prix: —"}
        </Text>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#007bff" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Hôtels</Text>
      <FlatList
        data={hotels}
        keyExtractor={(i) => i.id}
        renderItem={renderItem}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={<Text style={styles.empty}>Aucun hôtel.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8f9fa" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  header: { fontSize: 24, fontWeight: "bold", padding: 20, color: "#007bff", textAlign: "center" },
  empty: { textAlign: "center", marginTop: 40, color: "#666" },
  card: {
    flexDirection: "row",
    backgroundColor: "#fff",
    marginHorizontal: 15,
    marginVertical: 8,
    borderRadius: 12,
    overflow: "hidden",
    elevation: 3,
  },
  img: { width: 120, height: 120 },
  info: { flex: 1, padding: 12, justifyContent: "center" },
  title: { fontSize: 16, fontWeight: "bold", color: "#333" },
  sub: { fontSize: 13, color: "#666", marginTop: 4 },
  price: { fontSize: 14, color: "#e91e63", fontWeight: "bold", marginTop: 8 },
});

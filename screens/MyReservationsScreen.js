// screens/MyReservationsScreen.js
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  Image,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  ImageBackground,
} from "react-native";
import {
  collection,
  query,
  where,
  orderBy,
  onSnapshot,
  doc,
  deleteDoc,
  updateDoc,
  increment,
  getDoc,
} from "firebase/firestore";
import { auth, db } from "../firebaseConfig";
import { useNavigation } from "@react-navigation/native";
import { useTheme } from "../context/ThemeContext";

export default function MyReservationsScreen() {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);

  const navigation = useNavigation();
  const { colors } = useTheme();
  const user = auth.currentUser;

  useEffect(() => {
    if (!user) {
      setReservations([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const qy = query(
      collection(db, "reservations"),
      where("userId", "==", user.uid),
      orderBy("reservedAt", "desc")
    );

    const unsub = onSnapshot(
      qy,
      (snap) => {
        setReservations(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        setLoading(false);
      },
      (err) => {
        console.error(err);
        Alert.alert("Erreur", "Impossible de charger vos réservations.");
        setLoading(false);
      }
    );

    return unsub;
  }, [user?.uid]);

  const goToDetail = (item) => {
    const type = item.itemType || "event";
    const id = item.itemId || item.eventId;

    if (type === "hotel") return navigation.navigate("HotelDetail", { hotelId: id });
    if (type === "restaurant") return navigation.navigate("RestaurantDetail", { restaurantId: id });
    return navigation.navigate("EventDetail", { eventId: id });
  };

  const cancelReservation = (item) => {
    Alert.alert("Annuler", "Annuler cette réservation ?", [
      { text: "Non", style: "cancel" },
      {
        text: "Oui",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteDoc(doc(db, "reservations", item.id));

            // si réservation event => remettre availableSeats +1
            if ((item.itemType || "event") === "event") {
              const eventId = item.itemId || item.eventId;
              if (eventId) {
                const evRef = doc(db, "events", eventId);
                const evSnap = await getDoc(evRef);

                if (evSnap.exists()) {
                  const ev = evSnap.data();
                  if (
                    typeof ev.availableSeats === "number" &&
                    typeof ev.capacity === "number" &&
                    ev.availableSeats < ev.capacity
                  ) {
                    await updateDoc(evRef, { availableSeats: increment(1) });
                  }
                }
              }
            }
          } catch (e) {
            console.error(e);
            Alert.alert("Erreur", "Annulation échouée.");
          }
        },
      },
    ]);
  };

  const renderItem = ({ item }) => {
    const title = item.itemTitle || item.eventTitle || "Réservation";
    const image = item.itemImage || item.eventImage || "https://picsum.photos/200/200?random=301";

    return (
      <TouchableOpacity style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]} activeOpacity={0.9} onPress={() => goToDetail(item)}>
        <View style={styles.row}>
          <Image source={{ uri: image }} style={styles.img} />
          <View style={styles.info}>
            <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>
              {title}
            </Text>
            <Text style={[styles.sub, { color: colors.textSecondary }]}>
              Réservé le {item.reservedAt ? new Date(item.reservedAt).toLocaleDateString("fr-DZ") : "—"}
            </Text>
            <Text style={[styles.sub, { color: colors.textSecondary }]}>Type: {item.itemType || "event"}</Text>
          </View>
        </View>

        <TouchableOpacity style={[styles.cancelBtn, { backgroundColor: colors.danger }]} onPress={() => cancelReservation(item)}>
          <Text style={styles.cancelText}>Annuler</Text>
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  if (!user) {
    return (
      <View style={[styles.bg, styles.center, { backgroundColor: colors.background }]}>
        <Text style={[styles.empty, { color: colors.text }]}>Vous êtes déconnecté.</Text>
        <Text style={[styles.small, { color: colors.textSecondary }]}>Retour à Connexion automatique.</Text>
      </View>
    );
  }

  if (loading) {
    return (
      <View style={[styles.bg, styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.text} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Text style={[styles.header, { color: colors.text }]}>Mes Réservations</Text>

        <FlatList
          data={reservations}
          keyExtractor={(i) => i.id}
          renderItem={renderItem}
          ListEmptyComponent={<Text style={[styles.empty, { color: colors.text }]}>Aucune réservation.</Text>}
          contentContainerStyle={{ paddingBottom: 20 }}
        />
    </View>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1 },
  overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(0,0,0,0.30)" },

  container: { flex: 1 },
  center: { flex: 1, justifyContent: "center", alignItems: "center", padding: 20 },

  header: { fontSize: 26, fontWeight: "900", padding: 18, color: "#fff", textAlign: "center" },
  empty: { textAlign: "center", marginTop: 20, color: "rgba(255,255,255,0.85)", fontSize: 16 },
  small: { marginTop: 6, color: "rgba(255,255,255,0.65)", textAlign: "center" },

  card: {
    marginHorizontal: 14,
    marginVertical: 8,
    borderRadius: 14,
    overflow: "hidden",
    backgroundColor: "rgba(0,0,0,0.40)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.20)",
  },
  row: { flexDirection: "row" },
  img: { width: 100, height: 100 },
  info: { flex: 1, padding: 12, justifyContent: "center" },

  title: { fontSize: 16, fontWeight: "900", color: "#fff" },
  sub: { fontSize: 13, color: "rgba(255,255,255,0.85)", marginTop: 4 },

  cancelBtn: { backgroundColor: "rgba(220, 53, 69, 0.92)", paddingVertical: 10, alignItems: "center" },
  cancelText: { color: "#fff", fontWeight: "900" },
});

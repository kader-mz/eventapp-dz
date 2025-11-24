// screens/EventDetailScreen.js
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from "react-native";
import { doc, getDoc, updateDoc, increment, setDoc, deleteDoc } from "firebase/firestore";
import { auth, db } from "../firebaseConfig";
import { useNavigation, useRoute } from "@react-navigation/native";

export default function EventDetailScreen() {
  const route = useRoute();
  const { eventId } = route.params || {};
  const navigation = useNavigation();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reserving, setReserving] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  const [checkingFav, setCheckingFav] = useState(true);
  const user = auth.currentUser;

  useEffect(() => {
    if (!eventId) {
      Alert.alert("Erreur", "ID de l'événement manquant.");
      navigation.goBack();
      return;
    }
    fetchEvent();
    checkFavorite();
  }, [eventId]);

  const fetchEvent = async () => {
    try {
      const docRef = doc(db, "events", eventId);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        setEvent({ id: docSnap.id, ...docSnap.data() });
      } else {
        Alert.alert("Introuvable", "Événement non trouvé.");
        navigation.goBack();
      }
    } catch (error) {
      Alert.alert("Erreur", "Impossible de charger l'événement.");
    } finally {
      setLoading(false);
    }
  };

  const checkFavorite = async () => {
    if (!user) {
      setCheckingFav(false);
      return;
    }
    try {
      const favRef = doc(db, "favorites", `${user.uid}_${eventId}`);
      const favSnap = await getDoc(favRef);
      setIsFavorite(favSnap.exists());
    } catch (e) {
      console.error("Erreur favoris :", e);
    } finally {
      setCheckingFav(false);
    }
  };

  const toggleFavorite = async () => {
    if (!user) {
      Alert.alert("Connexion requise", "Connectez-vous pour ajouter aux favoris.");
      navigation.navigate("Login");
      return;
    }

    try {
      const favId = `${user.uid}_${eventId}`;
      const favRef = doc(db, "favorites", favId);

      if (isFavorite) {
        await deleteDoc(favRef);
        setIsFavorite(false);
        Alert.alert("Retiré", "Événement retiré des favoris.");
      } else {
        await setDoc(favRef, {
          userId: user.uid,
          eventId: eventId,
          eventTitle: event.title,
          eventImage: event.image || "https://picsum.photos/400/200?random=1",
          addedAt: new Date().toISOString(),
        });
        setIsFavorite(true);
        Alert.alert("Ajouté", "Événement ajouté aux favoris !");
      }
    } catch (error) {
      Alert.alert("Erreur", "Action impossible.");
    }
  };

  const handleReserve = async () => {
    if (!user) {
      Alert.alert("Connexion requise", "Connectez-vous pour réserver.");
      navigation.navigate("Login");
      return;
    }

    if (!event || event.availableSeats <= 0) {
      Alert.alert("Complet", "Plus de places disponibles.");
      return;
    }

    setReserving(true);

    try {
      const reservationId = `${user.uid}_${event.id}`;
      await setDoc(doc(db, "reservations", reservationId), {
        userId: user.uid,
        userName: user.displayName || user.email,
        eventId: event.id,
        eventTitle: event.title,
        eventDate: event.date,
        eventImage: event.image || "https://picsum.photos/400/200?random=1",
        reservedAt: new Date().toISOString(),
        status: "confirmed",
      });

      await updateDoc(doc(db, "events", event.id), {
        availableSeats: increment(-1),
      });

      Alert.alert("Réservé !", `Place confirmée pour "${event.title}"`, [
        { text: "OK", onPress: () => navigation.goBack() },
      ]);
    } catch (error) {
      Alert.alert("Erreur", "Réservation échouée.");
    } finally {
      setReserving(false);
    }
  };

  if (loading || checkingFav) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#007bff" />
        <Text style={styles.loading}>Chargement...</Text>
      </View>
    );
  }

  if (!event) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>Événement non trouvé</Text>
      </View>
    );
  }

  const date = new Date(event.date);
  const formattedDate = date.toLocaleDateString("fr-DZ", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const formattedTime = date.toLocaleTimeString("fr-DZ", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <ScrollView style={styles.container}>
      <Image source={{ uri: event.image }} style={styles.image} />
      <View style={styles.content}>
        <View style={styles.headerRow}>
          <Text style={styles.title}>{event.title}</Text>
          <TouchableOpacity onPress={toggleFavorite} style={styles.favButton}>
            <Text style={isFavorite ? styles.favActive : styles.favInactive}>
              {isFavorite ? "★" : "☆"}
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.date}>{formattedDate} à {formattedTime}</Text>
        <Text style={styles.location}>Lieu : {event.location}</Text>

        <View style={styles.infoRow}>
          <Text style={styles.label}>Prix :</Text>
          <Text style={styles.price}>
            {event.price > 0 ? `${event.price} DZD` : "Gratuit"}
          </Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.label}>Places :</Text>
          <Text
            style={[
              styles.seats,
              event.availableSeats <= 0 && styles.seatsFull,
            ]}
          >
            {event.availableSeats} / {event.capacity}
          </Text>
        </View>

        <Text style={styles.description}>{event.description}</Text>

        <TouchableOpacity
          style={[
            styles.reserveButton,
            (event.availableSeats <= 0 || reserving) && styles.disabledButton,
          ]}
          onPress={handleReserve}
          disabled={event.availableSeats <= 0 || reserving}
        >
          <Text style={styles.reserveText}>
            {reserving
              ? "Réservation..."
              : event.availableSeats > 0
              ? "Réserver ma place"
              : "Complet"}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  image: { width: "100%", height: 250, resizeMode: "cover" },
  content: { padding: 20 },
  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  title: { fontSize: 26, fontWeight: "bold", color: "#333", flex: 1, marginRight: 10 },
  favButton: { padding: 5 },
  favActive: { fontSize: 32, color: "#ffc107" },
  favInactive: { fontSize: 32, color: "#ccc" },
  date: { fontSize: 16, color: "#007bff", fontWeight: "600", marginBottom: 8 },
  location: { fontSize: 16, color: "#555", marginBottom: 15 },
  infoRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 10 },
  label: { fontSize: 16, color: "#666" },
  price: { fontSize: 18, fontWeight: "bold", color: "#e91e63" },
  seats: { fontSize: 18, fontWeight: "bold", color: "#333" },
  seatsFull: { color: "#f44336" },
  description: { fontSize: 15, color: "#444", lineHeight: 22, marginVertical: 20 },
  reserveButton: {
    backgroundColor: "#007bff",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 20,
  },
  disabledButton: { backgroundColor: "#ccc" },
  reserveText: { color: "#fff", fontSize: 18, fontWeight: "bold" },
  loading: { marginTop: 10, color: "#666" },
  error: { fontSize: 18, color: "#f44336" },
});
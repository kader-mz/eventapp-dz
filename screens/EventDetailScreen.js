// screens/EventDetailScreen.js
import React, { useEffect, useMemo, useState } from "react";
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
import { useNavigation, useRoute } from "@react-navigation/native";
import {
  doc,
  getDoc,
  setDoc,
  deleteDoc,
  updateDoc,
  increment,
} from "firebase/firestore";
import { auth, db } from "../firebaseConfig";

export default function EventDetailScreen() {
  const route = useRoute();
  const navigation = useNavigation();
  const { eventId } = route.params || {};

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);

  const [isFav, setIsFav] = useState(false);
  const [isReserved, setIsReserved] = useState(false);
  const [checking, setChecking] = useState(true);
  const [processing, setProcessing] = useState(false);

  const user = auth.currentUser;

  const favRef = useMemo(() => {
    if (!user || !eventId) return null;
    return doc(db, "favorites", `${user.uid}_event_${eventId}`);
  }, [user?.uid, eventId]);

  const resRef = useMemo(() => {
    if (!user || !eventId) return null;
    return doc(db, "reservations", `${user.uid}_event_${eventId}`);
  }, [user?.uid, eventId]);

  const requireLogin = () => {
    Alert.alert("Connexion requise", "Connectez-vous pour continuer.", [
      { text: "Annuler", style: "cancel" },
      { text: "Se connecter", onPress: () => navigation.navigate("Login") },
    ]);
  };

  const fetchEvent = async () => {
    try {
      const ref = doc(db, "events", eventId);
      const snap = await getDoc(ref);

      if (!snap.exists()) {
        Alert.alert("Introuvable", "Événement non trouvé.");
        navigation.goBack();
        return;
      }

      setEvent({ id: snap.id, ...snap.data() });
    } catch (e) {
      console.error(e);
      Alert.alert("Erreur", "Impossible de charger l'événement.");
    } finally {
      setLoading(false);
    }
  };

  const checkUserDocs = async () => {
    // IMPORTANT: ne jamais faire getDoc sur favorites/reservations si pas connecté
    if (!user || !favRef || !resRef) {
      setIsFav(false);
      setIsReserved(false);
      setChecking(false);
      return;
    }

    try {
      const [favSnap, resSnap] = await Promise.all([getDoc(favRef), getDoc(resRef)]);
      setIsFav(favSnap.exists());
      setIsReserved(resSnap.exists());
    } catch (e) {
      console.error(e);
    } finally {
      setChecking(false);
    }
  };

  useEffect(() => {
    if (!eventId) {
      Alert.alert("Erreur", "ID de l'événement manquant.");
      navigation.goBack();
      return;
    }

    const run = async () => {
      await fetchEvent();
      await checkUserDocs();
    };

    run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eventId, user?.uid]);

  const toggleFav = async () => {
    if (!user) return requireLogin();
    if (!event || !favRef) return;

    setProcessing(true);
    try {
      if (isFav) {
        await deleteDoc(favRef);
        setIsFav(false);
        Alert.alert("Retiré", "Événement retiré des favoris.");
      } else {
        await setDoc(favRef, {
          userId: user.uid,
          itemType: "event",
          itemId: event.id,
          itemTitle: event.title,
          itemImage: event.image || "https://picsum.photos/400/200?random=501",
          addedAt: new Date().toISOString(),
        });
        setIsFav(true);
        Alert.alert("Ajouté", "Événement ajouté aux favoris !");
      }
    } catch (e) {
      console.error(e);
      Alert.alert("Erreur", "Action impossible.");
    } finally {
      setProcessing(false);
    }
  };

  const reserve = async () => {
    if (!user) return requireLogin();
    if (!event || !resRef) return;

    if (event.availableSeats <= 0) {
      Alert.alert("Complet", "Plus de places disponibles.");
      return;
    }

    setProcessing(true);
    try {
      await setDoc(resRef, {
        userId: user.uid,
        userName: user.displayName || user.email,
        itemType: "event",
        itemId: event.id,
        itemTitle: event.title,
        itemImage: event.image || "https://picsum.photos/400/200?random=502",
        eventDate: event.date,
        reservedAt: new Date().toISOString(),
        status: "confirmed",
      });

      await updateDoc(doc(db, "events", event.id), {
        availableSeats: increment(-1),
      });

      setIsReserved(true);
      await fetchEvent();

      Alert.alert("Réservé !", `Place confirmée pour "${event.title}"`);
    } catch (e) {
      console.error(e);
      Alert.alert("Erreur", "Réservation échouée.");
    } finally {
      setProcessing(false);
    }
  };

  const cancelReservation = async () => {
    if (!user) return requireLogin();
    if (!event || !resRef) return;

    Alert.alert("Annuler", "Voulez-vous annuler votre réservation ?", [
      { text: "Non", style: "cancel" },
      {
        text: "Oui",
        style: "destructive",
        onPress: async () => {
          setProcessing(true);
          try {
            await deleteDoc(resRef);

            await updateDoc(doc(db, "events", event.id), {
              availableSeats: increment(1),
            });

            setIsReserved(false);
            await fetchEvent();

            Alert.alert("Annulé", "Réservation annulée.");
          } catch (e) {
            console.error(e);
            Alert.alert("Erreur", "Annulation échouée.");
          } finally {
            setProcessing(false);
          }
        },
      },
    ]);
  };

  if (loading || checking) {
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

          <TouchableOpacity onPress={toggleFav} style={styles.favButton} disabled={processing}>
            <Text style={isFav ? styles.favActive : styles.favInactive}>
              {isFav ? "★" : "☆"}
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.date}>{formattedDate} à {formattedTime}</Text>
        <Text style={styles.location}>Lieu : {event.location}</Text>

        <View style={styles.infoRow}>
          <Text style={styles.label}>Prix :</Text>
          <Text style={styles.price}>{event.price > 0 ? `${event.price} DZD` : "Gratuit"}</Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.label}>Places :</Text>
          <Text style={[styles.seats, event.availableSeats <= 0 && styles.seatsFull]}>
            {event.availableSeats} / {event.capacity}
          </Text>
        </View>

        <Text style={styles.description}>{event.description}</Text>

        {isReserved ? (
          <TouchableOpacity
            style={[styles.cancelButton, processing && styles.disabledButton]}
            onPress={cancelReservation}
            disabled={processing}
          >
            <Text style={styles.reserveText}>
              {processing ? "Traitement..." : "Annuler ma réservation"}
            </Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={[styles.reserveButton, (event.availableSeats <= 0 || processing) && styles.disabledButton]}
            onPress={reserve}
            disabled={event.availableSeats <= 0 || processing}
          >
            <Text style={styles.reserveText}>
              {processing ? "Traitement..." : event.availableSeats > 0 ? "Réserver ma place" : "Complet"}
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fafafa" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  image: { width: "100%", height: 280, resizeMode: "cover" },
  content: { padding: 24, backgroundColor: "#fff" },
  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  title: { fontSize: 28, fontWeight: "800", color: "#1f2937", flex: 1, marginRight: 12, lineHeight: 36 },
  favButton: { padding: 8, marginRight: -8 },
  favActive: { fontSize: 36, color: "#f59e0b" },
  favInactive: { fontSize: 36, color: "#d1d5db" },
  date: { fontSize: 15, color: "#fff", fontWeight: "600", marginBottom: 12, backgroundColor: "#6366f1", paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, alignSelf: "flex-start" },
  location: { fontSize: 16, color: "#555", marginBottom: 15, fontWeight: "500" },
  infoRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 15, backgroundColor: "#f8f9fa", paddingHorizontal: 12, paddingVertical: 12, borderRadius: 10 },
  label: { fontSize: 15, color: "#666", fontWeight: "600" },
  price: { fontSize: 20, fontWeight: "bold", color: "#ef4444" },
  seats: { fontSize: 18, fontWeight: "bold", color: "#10b981" },
  seatsFull: { color: "#ef4444", fontSize: 18 },
  description: { fontSize: 15, color: "#555", lineHeight: 24, marginVertical: 20, fontWeight: "500" },
  reserveButton: { backgroundColor: "#3b82f6", padding: 18, borderRadius: 14, alignItems: "center", marginTop: 24, shadowColor: "#000", shadowOpacity: 0.15, shadowRadius: 8, shadowOffset: { width: 0, height: 4 }, elevation: 5 },
  cancelButton: { backgroundColor: "#ef4444", padding: 18, borderRadius: 14, alignItems: "center", marginTop: 24, shadowColor: "#000", shadowOpacity: 0.15, shadowRadius: 8, shadowOffset: { width: 0, height: 4 }, elevation: 5 },
  disabledButton: { opacity: 0.5 },
  reserveText: { color: "#fff", fontSize: 18, fontWeight: "700" },
  loading: { marginTop: 10, color: "#666", fontWeight: "500" },
  error: { fontSize: 18, color: "#ef4444", fontWeight: "600" },
});

import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { auth, db } from "../firebaseConfig";
import { doc, getDoc, setDoc, deleteDoc } from "firebase/firestore";

export default function HotelDetailScreen() {
  const route = useRoute();
  const navigation = useNavigation();
  const { hotelId } = route.params || {};

  const [hotel, setHotel] = useState(null);
  const [loading, setLoading] = useState(true);

  const [isFav, setIsFav] = useState(false);
  const [isReserved, setIsReserved] = useState(false);
  const [checking, setChecking] = useState(true);
  const [processing, setProcessing] = useState(false);

  const user = auth.currentUser;

  const favRef = useMemo(() => {
    if (!user || !hotelId) return null;
    return doc(db, "favorites", `${user.uid}_hotel_${hotelId}`);
  }, [user?.uid, hotelId]);

  const resRef = useMemo(() => {
    if (!user || !hotelId) return null;
    return doc(db, "reservations", `${user.uid}_hotel_${hotelId}`);
  }, [user?.uid, hotelId]);

  const requireLogin = () => {
    Alert.alert("Connexion requise", "Connectez-vous pour continuer.", [
      { text: "Annuler", style: "cancel" },
      { text: "Se connecter", onPress: () => navigation.navigate("Login") },
    ]);
  };

  useEffect(() => {
    if (!hotelId) {
      Alert.alert("Erreur", "ID hôtel manquant.");
      navigation.goBack();
      return;
    }

    const run = async () => {
      try {
        const snap = await getDoc(doc(db, "hotels", hotelId));
        if (!snap.exists()) {
          Alert.alert("Introuvable", "Hôtel non trouvé.");
          navigation.goBack();
          return;
        }
        setHotel({ id: snap.id, ...snap.data() });
      } catch (e) {
        Alert.alert("Erreur", "Impossible de charger l'hôtel.");
      } finally {
        setLoading(false);
      }

      // Vérifier favori/réservation
      if (!user) {
        setChecking(false);
        return;
      }

      try {
        const [favSnap, resSnap] = await Promise.all([
          getDoc(favRef),
          getDoc(resRef),
        ]);
        setIsFav(!!favSnap?.exists?.());
        setIsReserved(!!resSnap?.exists?.());
      } catch (e) {
        console.error(e);
      } finally {
        setChecking(false);
      }
    };

    run();
  }, [hotelId, user?.uid]);

  const toggleFav = async () => {
    if (!user) return requireLogin();
    if (!hotel || !favRef) return;

    setProcessing(true);
    try {
      if (isFav) {
        await deleteDoc(favRef);
        setIsFav(false);
      } else {
        await setDoc(favRef, {
          userId: user.uid,
          itemType: "hotel",
          itemId: hotel.id,
          itemTitle: hotel.name,
          itemImage: hotel.image || "https://picsum.photos/400/200?random=777",
          addedAt: new Date().toISOString(),
        });
        setIsFav(true);
      }
    } catch (e) {
      Alert.alert("Erreur", "Action impossible.");
    } finally {
      setProcessing(false);
    }
  };

  const reserve = async () => {
    if (!user) return requireLogin();
    if (!hotel || !resRef) return;

    setProcessing(true);
    try {
      await setDoc(resRef, {
        userId: user.uid,
        itemType: "hotel",
        itemId: hotel.id,
        itemTitle: hotel.name,
        itemImage: hotel.image || "https://picsum.photos/400/200?random=778",
        reservedAt: new Date().toISOString(),
        status: "confirmed",
      });
      setIsReserved(true);
      Alert.alert("Réservé", "Réservation enregistrée.");
    } catch (e) {
      Alert.alert("Erreur", "Réservation échouée.");
    } finally {
      setProcessing(false);
    }
  };

  const cancel = async () => {
    if (!user) return requireLogin();
    if (!resRef) return;

    Alert.alert("Annuler", "Annuler votre réservation ?", [
      { text: "Non", style: "cancel" },
      {
        text: "Oui",
        style: "destructive",
        onPress: async () => {
          setProcessing(true);
          try {
            await deleteDoc(resRef);
            setIsReserved(false);
            Alert.alert("Annulé", "Réservation annulée.");
          } catch (e) {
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
        <Text style={{ marginTop: 10, color: "#666" }}>Chargement...</Text>
      </View>
    );
  }

  if (!hotel) {
    return (
      <View style={styles.center}>
        <Text style={{ color: "#f44336" }}>Hôtel non trouvé</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Image source={{ uri: hotel.image }} style={styles.image} />

      <View style={styles.content}>
        <View style={styles.headerRow}>
          <Text style={styles.title}>{hotel.name}</Text>
          <TouchableOpacity onPress={toggleFav} disabled={processing}>
            <Text style={isFav ? styles.favActive : styles.favInactive}>
              {isFav ? "★" : "☆"}
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.sub}>
          {hotel.city} • {hotel.stars ? `${hotel.stars}★` : "—"}
        </Text>
        <Text style={styles.sub}>{hotel.address}</Text>

        <Text style={styles.desc}>{hotel.description}</Text>

        <Text style={styles.price}>
          {hotel.pricePerNightMin && hotel.pricePerNightMax
            ? `${hotel.pricePerNightMin} - ${hotel.pricePerNightMax} DZD / nuit`
            : "Prix: —"}
        </Text>

        {isReserved ? (
          <TouchableOpacity
            style={[styles.cancelBtn, processing && { opacity: 0.6 }]}
            onPress={cancel}
            disabled={processing}
          >
            <Text style={styles.btnText}>
              {processing ? "Traitement..." : "Annuler"}
            </Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={[styles.reserveBtn, processing && { opacity: 0.6 }]}
            onPress={reserve}
            disabled={processing}
          >
            <Text style={styles.btnText}>
              {processing ? "Traitement..." : "Réserver"}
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
  headerRow: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between" },
  title: { fontSize: 28, fontWeight: "800", color: "#1f2937", flex: 1, marginRight: 12, lineHeight: 36 },
  favActive: { fontSize: 36, color: "#f59e0b" },
  favInactive: { fontSize: 36, color: "#d1d5db" },
  sub: { color: "#666", marginTop: 8, fontWeight: "500", fontSize: 15 },
  desc: { marginTop: 18, color: "#555", lineHeight: 24, fontWeight: "500" },
  price: { marginTop: 16, fontWeight: "700", color: "#ef4444", fontSize: 20, backgroundColor: "#fef2f2", paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8, alignSelf: "flex-start" },
  reserveBtn: { marginTop: 24, backgroundColor: "#3b82f6", padding: 18, borderRadius: 14, alignItems: "center", shadowColor: "#000", shadowOpacity: 0.15, shadowRadius: 8, shadowOffset: { width: 0, height: 4 }, elevation: 5 },
  cancelBtn: { marginTop: 24, backgroundColor: "#ef4444", padding: 18, borderRadius: 14, alignItems: "center", shadowColor: "#000", shadowOpacity: 0.15, shadowRadius: 8, shadowOffset: { width: 0, height: 4 }, elevation: 5 },
  btnText: { color: "#fff", fontWeight: "700", fontSize: 17 },
});

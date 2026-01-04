// screens/RestaurantDetailScreen.js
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

export default function RestaurantDetailScreen() {
  const route = useRoute();
  const navigation = useNavigation();
  const { restaurantId } = route.params || {};

  const [restaurant, setRestaurant] = useState(null);
  const [loading, setLoading] = useState(true);

  const [isFav, setIsFav] = useState(false);
  const [isReserved, setIsReserved] = useState(false);
  const [checking, setChecking] = useState(true);
  const [processing, setProcessing] = useState(false);

  const user = auth.currentUser;

  const favRef = useMemo(() => {
    if (!user || !restaurantId) return null;
    return doc(db, "favorites", `${user.uid}_restaurant_${restaurantId}`);
  }, [user?.uid, restaurantId]);

  const resRef = useMemo(() => {
    if (!user || !restaurantId) return null;
    return doc(db, "reservations", `${user.uid}_restaurant_${restaurantId}`);
  }, [user?.uid, restaurantId]);

  const requireLogin = () => {
    Alert.alert("Connexion requise", "Connectez-vous pour continuer.", [
      { text: "Annuler", style: "cancel" },
      { text: "Se connecter", onPress: () => navigation.navigate("Login") },
    ]);
  };

  const fetchRestaurant = async () => {
    try {
      const snap = await getDoc(doc(db, "restaurants", restaurantId));
      if (!snap.exists()) {
        Alert.alert("Introuvable", "Restaurant non trouvé.");
        navigation.goBack();
        return;
      }
      setRestaurant({ id: snap.id, ...snap.data() });
    } catch (e) {
      console.error(e);
      Alert.alert("Erreur", "Impossible de charger le restaurant.");
    } finally {
      setLoading(false);
    }
  };

  const checkUserDocs = async () => {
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
    if (!restaurantId) {
      Alert.alert("Erreur", "ID restaurant manquant.");
      navigation.goBack();
      return;
    }

    const run = async () => {
      await fetchRestaurant();
      await checkUserDocs();
    };

    run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [restaurantId, user?.uid]);

  const toggleFav = async () => {
    if (!user) return requireLogin();
    if (!restaurant || !favRef) return;

    setProcessing(true);
    try {
      if (isFav) {
        await deleteDoc(favRef);
        setIsFav(false);
        Alert.alert("Retiré", "Restaurant retiré des favoris.");
      } else {
        await setDoc(favRef, {
          userId: user.uid,
          itemType: "restaurant",
          itemId: restaurant.id,
          itemTitle: restaurant.name,
          itemImage: restaurant.image || "https://picsum.photos/400/200?random=779",
          addedAt: new Date().toISOString(),
        });
        setIsFav(true);
        Alert.alert("Ajouté", "Restaurant ajouté aux favoris !");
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
    if (!restaurant || !resRef) return;

    setProcessing(true);
    try {
      await setDoc(resRef, {
        userId: user.uid,
        itemType: "restaurant",
        itemId: restaurant.id,
        itemTitle: restaurant.name,
        itemImage: restaurant.image || "https://picsum.photos/400/200?random=780",
        reservedAt: new Date().toISOString(),
        status: "confirmed",
      });
      setIsReserved(true);
      Alert.alert("Réussi", "Réservation enregistrée.");
    } catch (e) {
      console.error(e);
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
        <Text style={{ marginTop: 10, color: "#666" }}>Chargement...</Text>
      </View>
    );
  }

  if (!restaurant) {
    return (
      <View style={styles.center}>
        <Text style={{ color: "#f44336" }}>Restaurant non trouvé</Text>
      </View>
    );
  }

  const priceText =
    typeof restaurant.priceMin === "number" && typeof restaurant.priceMax === "number"
      ? `${restaurant.priceMin} - ${restaurant.priceMax} DZD`
      : restaurant.priceRange
      ? `Prix: ${restaurant.priceRange}`
      : "Prix: —";

  return (
    <ScrollView style={styles.container}>
      <Image
        source={{ uri: restaurant.image || "https://picsum.photos/400/200?random=999" }}
        style={styles.image}
      />

      <View style={styles.content}>
        <View style={styles.headerRow}>
          <Text style={styles.title}>{restaurant.name}</Text>
          <TouchableOpacity onPress={toggleFav} disabled={processing}>
            <Text style={isFav ? styles.favActive : styles.favInactive}>
              {isFav ? "★" : "☆"}
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.sub}>
          {restaurant.city} • {restaurant.cuisine || "—"}
        </Text>
        <Text style={styles.sub}>{restaurant.address}</Text>

        <Text style={styles.desc}>{restaurant.description}</Text>
        <Text style={styles.price}>{priceText}</Text>

        {isReserved ? (
          <TouchableOpacity style={[styles.cancelBtn, processing && styles.disabled]} onPress={cancel} disabled={processing}>
            <Text style={styles.btnText}>{processing ? "Traitement..." : "Annuler"}</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={[styles.reserveBtn, processing && styles.disabled]} onPress={reserve} disabled={processing}>
            <Text style={styles.btnText}>{processing ? "Traitement..." : "Réserver"}</Text>
          </TouchableOpacity>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  image: { width: "100%", height: 260, resizeMode: "cover" },
  content: { padding: 18 },

  headerRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  title: { fontSize: 22, fontWeight: "bold", color: "#333", flex: 1, marginRight: 10 },
  favActive: { fontSize: 32, color: "#ffc107" },
  favInactive: { fontSize: 32, color: "#bbb" },

  sub: { color: "#666", marginTop: 6 },
  desc: { marginTop: 14, color: "#444", lineHeight: 22 },
  price: { marginTop: 14, fontWeight: "700", color: "#e91e63" },

  reserveBtn: { marginTop: 18, backgroundColor: "#007bff", padding: 14, borderRadius: 12, alignItems: "center" },
  cancelBtn: { marginTop: 18, backgroundColor: "#dc3545", padding: 14, borderRadius: 12, alignItems: "center" },
  btnText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
  disabled: { opacity: 0.6 },
});

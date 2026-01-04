// screens/HotelsScreen.js
import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  FlatList,
  Image,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
  Modal,
  TextInput,
  Pressable,
  ImageBackground,
} from "react-native";

import { useNavigation } from "@react-navigation/native";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebaseConfig";

const STARS = [5, 4, 3, 2, 1];

export default function HotelsScreen() {
  const navigation = useNavigation();

  const [allHotels, setAllHotels] = useState([]);
  const [loading, setLoading] = useState(true);

  // filtres
  const [selectedStars, setSelectedStars] = useState(null); // 1..5
  const [wilayaQuery, setWilayaQuery] = useState(""); // recherche texte (city)
  const [selectedWilaya, setSelectedWilaya] = useState(null); // wilaya choisie via suggestion

  // modal préférences chambre
  const [modalOpen, setModalOpen] = useState(false);
  const [prefs, setPrefs] = useState({ typeChambre: "", nbNuits: "1", nbPersonnes: "1" });

  const [focus, setFocus] = useState({ search: false });

  useEffect(() => {
    const fetchHotels = async () => {
      try {
        const snap = await getDocs(collection(db, "hotels"));
        setAllHotels(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      } catch (e) {
        console.error(e);
        Alert.alert("Erreur", "Impossible de charger les hôtels.");
      } finally {
        setLoading(false);
      }
    };

    fetchHotels();
  }, []);

  const wilayas = useMemo(() => {
    const set = new Set();
    allHotels.forEach((h) => {
      if (h.city) set.add(String(h.city));
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [allHotels]);

  const wilayaSuggestions = useMemo(() => {
    const q = wilayaQuery.trim().toLowerCase();
    if (!q) return [];
    return wilayas.filter((w) => w.toLowerCase().includes(q)).slice(0, 10);
  }, [wilayaQuery, wilayas]);

  const filtered = useMemo(() => {
    const q = wilayaQuery.trim().toLowerCase();

    return allHotels.filter((h) => {
      const city = String(h.city || "");
      const cityLower = city.toLowerCase();

      const okStars = selectedStars ? Number(h.stars) === Number(selectedStars) : true;

      const okWilayaSelected = selectedWilaya ? cityLower === selectedWilaya.toLowerCase() : true;
      const okWilayaQuery = !selectedWilaya && q ? cityLower.includes(q) : true;

      return okStars && okWilayaSelected && okWilayaQuery;
    });
  }, [allHotels, selectedStars, wilayaQuery, selectedWilaya]);

  const clearAll = () => {
    setSelectedStars(null);
    setSelectedWilaya(null);
    setWilayaQuery("");
  };

  const openModalPrefs = () => setModalOpen(true);
  const validatePrefs = () => setModalOpen(false);

  const renderItem = ({ item }) => {
    const priceText =
      typeof item.pricePerNightMin === "number" && typeof item.pricePerNightMax === "number"
        ? `${item.pricePerNightMin} - ${item.pricePerNightMax} DZD / nuit`
        : "Prix: —";

    return (
      <TouchableOpacity
        style={styles.card}
        activeOpacity={0.9}
        onPress={() => navigation.navigate("HotelDetail", { hotelId: item.id })}
      >
        <Image source={{ uri: item.image }} style={styles.img} />
        <View style={styles.info}>
          <Text style={styles.title} numberOfLines={1}>
            {item.name || "Hôtel"}
          </Text>

          <Text style={styles.sub} numberOfLines={1}>
            {item.city || "—"} • {item.stars ? `${item.stars}★` : "—"}
          </Text>

          <Text style={styles.sub} numberOfLines={1}>
            {item.address || "Adresse: —"}
          </Text>

          <Text style={styles.price}>{priceText}</Text>

          <TouchableOpacity style={styles.prefBtn} onPress={openModalPrefs}>
            <Text style={styles.prefText}>Préférences chambre</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#fff" />
      </View>
    );
  }

  return (
    <ImageBackground source={require("../assets/auth-bg.jpg")} style={styles.bg} resizeMode="cover">
      <View style={styles.overlay} />

      <View style={styles.container}>
        <Text style={styles.header}>Hôtels</Text>

        {/* Recherche wilaya */}
        <View style={styles.searchBox}>
          <Text style={styles.label}>Rechercher une wilaya</Text>

          <TextInput
            value={wilayaQuery}
            onChangeText={(t) => {
              setWilayaQuery(t);
              setSelectedWilaya(null);
            }}
            placeholder="Ex: Annaba, Alger, Oran..."
            placeholderTextColor="rgba(255,255,255,0.85)"
            style={[styles.searchInput, focus.search && styles.searchFocus]}
            onFocus={() => setFocus({ search: true })}
            onBlur={() => setFocus({ search: false })}
          />

          {/* Suggestions */}
          {wilayaSuggestions.length > 0 && (
            <View style={styles.suggestBox}>
              {wilayaSuggestions.map((w, idx) => (
                <Pressable
                  key={w}
                  onPress={() => {
                    setSelectedWilaya(w);
                    setWilayaQuery(w);
                  }}
                  style={[styles.suggestItem, idx === 0 && { borderTopWidth: 0 }]}
                >
                  <Text style={styles.suggestText}>{w}</Text>
                </Pressable>
              ))}
            </View>
          )}
        </View>

        {/* Etoiles */}
        <View style={styles.starsRow}>
          {STARS.map((s) => {
            const active = Number(selectedStars) === Number(s);
            return (
              <Pressable
                key={String(s)}
                onPress={() => setSelectedStars(s)}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>{s} ★</Text>
              </Pressable>
            );
          })}

          <Pressable onPress={clearAll} style={styles.clearBtn}>
            <Text style={styles.clearText}>Tout</Text>
          </Pressable>
        </View>

        <FlatList
          data={filtered}
          keyExtractor={(i) => i.id}
          renderItem={renderItem}
          ListEmptyComponent={<Text style={styles.empty}>Aucun hôtel.</Text>}
          contentContainerStyle={{ paddingBottom: 20 }}
        />

        {/* Modal préférences chambre */}
        <Modal visible={modalOpen} transparent animationType="slide" onRequestClose={() => setModalOpen(false)}>
          <View style={styles.modalBackdrop}>
            <View style={styles.modalCard}>
              <Text style={styles.modalTitle}>Préférences chambre</Text>

              <Text style={styles.modalLabel}>Type de chambre</Text>
              <TextInput
                value={prefs.typeChambre}
                onChangeText={(t) => setPrefs((p) => ({ ...p, typeChambre: t }))}
                placeholder="ex: Single / Double / Suite"
                style={styles.modalInput}
              />

              <Text style={styles.modalLabel}>Nombre de nuits</Text>
              <TextInput
                value={prefs.nbNuits}
                onChangeText={(t) => setPrefs((p) => ({ ...p, nbNuits: t }))}
                keyboardType="numeric"
                style={styles.modalInput}
              />

              <Text style={styles.modalLabel}>Nombre de personnes</Text>
              <TextInput
                value={prefs.nbPersonnes}
                onChangeText={(t) => setPrefs((p) => ({ ...p, nbPersonnes: t }))}
                keyboardType="numeric"
                style={styles.modalInput}
              />

              <View style={styles.modalRow}>
                <TouchableOpacity style={[styles.modalBtn, styles.modalCancel]} onPress={() => setModalOpen(false)}>
                  <Text style={styles.modalBtnText}>Annuler</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.modalBtn, styles.modalOk]} onPress={validatePrefs}>
                  <Text style={styles.modalBtnText}>Valider</Text>
                </TouchableOpacity>
              </View>

              <Text style={styles.modalHint}>
                Filtre: {selectedWilaya || (wilayaQuery ? wilayaQuery : "Toutes wilayas")} •{" "}
                {selectedStars ? `${selectedStars}★` : "Toutes étoiles"}
              </Text>
            </View>
          </View>
        </Modal>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1 },
  overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(0,0,0,0.30)" },

  container: { flex: 1 },
  center: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#000" },

  header: { fontSize: 26, fontWeight: "900", paddingTop: 18, paddingBottom: 10, color: "#fff", textAlign: "center" },
  empty: { textAlign: "center", marginTop: 40, color: "rgba(255,255,255,0.85)" },

  searchBox: { paddingHorizontal: 14, paddingBottom: 8 },
  label: { color: "rgba(255,255,255,0.9)", fontWeight: "800", marginBottom: 8 },
  searchInput: {
    height: 52,
    borderRadius: 14,
    paddingHorizontal: 14,
    color: "#fff",
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.60)",
    backgroundColor: "rgba(0,0,0,0.35)",
  },
  searchFocus: { borderColor: "#60a5fa", backgroundColor: "rgba(0,0,0,0.45)" },

  suggestBox: {
    marginTop: 8,
    borderRadius: 14,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.25)",
    backgroundColor: "rgba(0,0,0,0.35)",
  },
  suggestItem: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.10)",
  },
  suggestText: { color: "#fff", fontWeight: "800" },

  starsRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, paddingHorizontal: 14, paddingBottom: 10 },

  chip: {
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.60)",
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 18,
    backgroundColor: "rgba(0,0,0,0.30)",
  },
  chipActive: { backgroundColor: "rgba(37, 99, 235, 0.90)", borderColor: "rgba(37, 99, 235, 0.90)" },
  chipText: { color: "#fff", fontWeight: "900" },
  chipTextActive: { color: "#fff" },

  clearBtn: {
    marginLeft: "auto",
    backgroundColor: "rgba(15, 23, 42, 0.85)",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 14,
  },
  clearText: { color: "#fff", fontWeight: "900" },

  // CARTES MOINS VISIBLES (plus blanches)
  card: {
    flexDirection: "row",
    backgroundColor: "rgba(0,0,0,0.40)",   // <-- moins visible
    marginHorizontal: 14,
    marginVertical: 8,
    borderRadius: 14,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.20)",
  },
  img: { width: 120, height: 120 },
  info: { flex: 1, padding: 12, justifyContent: "center" },
  title: { fontSize: 16, fontWeight: "900", color: "#fff" },
  sub: { fontSize: 13, color: "rgba(255,255,255,0.85)", marginTop: 4 },
  price: { fontSize: 14, color: "#fb7185", fontWeight: "900", marginTop: 8 },

  prefBtn: {
    marginTop: 10,
    backgroundColor: "rgba(37, 99, 235, 0.95)",
    paddingVertical: 8,
    borderRadius: 12,
    alignItems: "center",
  },
  prefText: { color: "#fff", fontWeight: "900" },

  modalBackdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.35)", justifyContent: "flex-end" },
  modalCard: { backgroundColor: "#fff", padding: 16, borderTopLeftRadius: 16, borderTopRightRadius: 16 },
  modalTitle: { fontSize: 18, fontWeight: "900", color: "#0f172a" },
  modalLabel: { marginTop: 10, color: "#334155", fontWeight: "800" },
  modalInput: {
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 12,
    padding: 12,
    marginTop: 6,
    backgroundColor: "#fff",
  },
  modalRow: { flexDirection: "row", gap: 10, marginTop: 14 },
  modalBtn: { flex: 1, padding: 12, borderRadius: 12, alignItems: "center" },
  modalCancel: { backgroundColor: "#64748b" },
  modalOk: { backgroundColor: "#2563eb" },
  modalBtnText: { color: "#fff", fontWeight: "900" },
  modalHint: { marginTop: 10, color: "#94a3b8" },
});

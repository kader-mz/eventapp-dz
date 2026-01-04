// screens/HomeScreen.js
import React, { useEffect, useMemo, useState } from "react";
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
  TextInput,
  Pressable,
  ImageBackground,
} from "react-native";

import { useNavigation } from "@react-navigation/native";
import { collection, getDocs, orderBy, query } from "firebase/firestore";
import { db } from "../firebaseConfig";

const EVENT_TYPES = ["concert", "festival", "événement"];

export default function HomeScreen() {
  const navigation = useNavigation();

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // filtres
  const [wilayaQuery, setWilayaQuery] = useState("");
  const [selectedWilaya, setSelectedWilaya] = useState(null);

  const [typeQuery, setTypeQuery] = useState("");
  const [selectedType, setSelectedType] = useState(null);

  const fetchEvents = async () => {
    try {
      const q = query(collection(db, "events"), orderBy("date", "asc"));
      const snap = await getDocs(q);
      setEvents(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    } catch (e) {
      console.error(e);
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

  const extractWilaya = (locationText) => {
    const s = String(locationText || "").trim();
    if (!s) return "";
    const parts = s.split(",").map((p) => p.trim()).filter(Boolean);
    return parts.length ? parts[parts.length - 1] : s;
  };

  const wilayas = useMemo(() => {
    const set = new Set();
    events.forEach((ev) => {
      const w = extractWilaya(ev.location);
      if (w) set.add(w);
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [events]);

  const wilayaSuggestions = useMemo(() => {
    const q = wilayaQuery.trim().toLowerCase();
    if (!q) return [];
    return wilayas.filter((w) => w.toLowerCase().includes(q)).slice(0, 10);
  }, [wilayaQuery, wilayas]);

  const typeSuggestions = useMemo(() => {
    const q = typeQuery.trim().toLowerCase();
    if (!q) return [];
    return EVENT_TYPES.filter((t) => t.toLowerCase().includes(q)).slice(0, 10);
  }, [typeQuery]);

  const filteredEvents = useMemo(() => {
    const qW = wilayaQuery.trim().toLowerCase();
    const qT = typeQuery.trim().toLowerCase();

    return events.filter((ev) => {
      const wilaya = extractWilaya(ev.location).toLowerCase();
      const type = String(ev.category || "").toLowerCase();

      const okWilayaSelected = selectedWilaya ? wilaya === selectedWilaya.toLowerCase() : true;
      const okWilayaQuery = !selectedWilaya && qW ? wilaya.includes(qW) : true;

      const okTypeSelected = selectedType ? type === selectedType.toLowerCase() : true;
      const okTypeQuery = !selectedType && qT ? type.includes(qT) : true;

      return okWilayaSelected && okWilayaQuery && okTypeSelected && okTypeQuery;
    });
  }, [events, wilayaQuery, selectedWilaya, typeQuery, selectedType]);

  const clearAll = () => {
    setWilayaQuery("");
    setSelectedWilaya(null);
    setTypeQuery("");
    setSelectedType(null);
  };

  const renderItem = ({ item }) => {
    const image = item.image || "https://picsum.photos/400/200?random=1";
    const date = item.date ? new Date(item.date) : null;

    return (
      <TouchableOpacity
        style={styles.card}
        activeOpacity={0.9}
        onPress={() => navigation.navigate("EventDetail", { eventId: item.id })}
      >
        <Image source={{ uri: image }} style={styles.img} />
        <View style={styles.info}>
          <Text style={styles.title} numberOfLines={1}>
            {item.title || "Événement"}
          </Text>

          <Text style={styles.sub} numberOfLines={1}>
            {date ? date.toLocaleDateString("fr-DZ") : "Date: —"} • {item.location || "Lieu: —"}
          </Text>

          <Text style={styles.sub} numberOfLines={1}>
            Type: {item.category || "—"}
          </Text>

          <Text style={styles.sub}>
            Places: {typeof item.availableSeats === "number" ? item.availableSeats : "—"} /{" "}
            {typeof item.capacity === "number" ? item.capacity : "—"}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={styles.centerBlack}>
        <ActivityIndicator size="large" color="#fff" />
      </View>
    );
  }

  return (
    <ImageBackground source={require("../assets/auth-bg.jpg")} style={styles.bg} resizeMode="cover">
      <View style={styles.overlay} />

      <View style={styles.container}>
        <Text style={styles.header}>Evénements</Text>

        {/* Filtres (sur fond sombre) */}
        <View style={styles.filters}>
          <Text style={styles.label}>Wilaya</Text>
          <TextInput
            value={wilayaQuery}
            onChangeText={(t) => {
              setWilayaQuery(t);
              setSelectedWilaya(null);
            }}
            placeholder="Ex: Annaba, Alger, Oran..."
            placeholderTextColor="rgba(255,255,255,0.75)"
            style={styles.input}
          />

          {wilayaSuggestions.length > 0 && (
            <View style={styles.suggestBox}>
              {wilayaSuggestions.map((w) => (
                <Pressable
                  key={w}
                  onPress={() => {
                    setSelectedWilaya(w);
                    setWilayaQuery(w);
                  }}
                  style={styles.suggestItem}
                >
                  <Text style={styles.suggestText}>{w}</Text>
                </Pressable>
              ))}
            </View>
          )}

          <Text style={[styles.label, { marginTop: 10 }]}>Type</Text>
          <TextInput
            value={typeQuery}
            onChangeText={(t) => {
              setTypeQuery(t);
              setSelectedType(null);
            }}
            placeholder="concert / festival / événement"
            placeholderTextColor="rgba(255,255,255,0.75)"
            style={styles.input}
          />

          {typeSuggestions.length > 0 && (
            <View style={styles.suggestBox}>
              {typeSuggestions.map((t) => (
                <Pressable
                  key={t}
                  onPress={() => {
                    setSelectedType(t);
                    setTypeQuery(t);
                  }}
                  style={styles.suggestItem}
                >
                  <Text style={styles.suggestText}>{t}</Text>
                </Pressable>
              ))}
            </View>
          )}

          <Pressable onPress={clearAll} style={styles.clearBtn}>
            <Text style={styles.clearText}>Tout</Text>
          </Pressable>
        </View>

        <FlatList
          data={filteredEvents}
          keyExtractor={(i) => i.id}
          renderItem={renderItem}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          ListEmptyComponent={<Text style={styles.empty}>Aucun événement.</Text>}
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1 },
  overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(0,0,0,0.30)" },

  container: { flex: 1 },
  centerBlack: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#000" },

  header: { fontSize: 26, fontWeight: "900", paddingTop: 18, paddingBottom: 10, color: "#fff", textAlign: "center" },
  empty: { textAlign: "center", marginTop: 30, color: "rgba(255,255,255,0.85)" },

  filters: { paddingHorizontal: 14, paddingBottom: 10 },

  label: { fontWeight: "900", color: "rgba(255,255,255,0.9)", marginBottom: 6 },

  input: {
    height: 52,
    borderRadius: 14,
    paddingHorizontal: 14,
    color: "#fff",
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.45)",
    backgroundColor: "rgba(0,0,0,0.35)",
  },

  suggestBox: {
    marginTop: 8,
    borderRadius: 14,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.22)",
    backgroundColor: "rgba(0,0,0,0.35)",
  },
  suggestItem: { paddingVertical: 10, paddingHorizontal: 12, borderTopWidth: 1, borderTopColor: "rgba(255,255,255,0.10)" },
  suggestText: { color: "#fff", fontWeight: "900" },

  clearBtn: {
    marginTop: 10,
    alignSelf: "flex-end",
    backgroundColor: "rgba(15, 23, 42, 0.85)",
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 12,
  },
  clearText: { color: "#fff", fontWeight: "900" },

  card: {
    flexDirection: "row",
    backgroundColor: "rgba(0,0,0,0.40)",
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
});

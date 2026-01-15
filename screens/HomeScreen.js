// screens/HomeScreen.js
import React, { useMemo, useState, memo } from "react";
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
  Modal,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { useNavigation } from "@react-navigation/native";
import { useFirestore } from "../hooks/useFirestore";
import { extractWilaya } from "../utils/validation";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import { doc, setDoc } from "firebase/firestore";
import { db } from "../firebaseConfig";

const EVENT_TYPES = ["concert", "festival", "événement"];

// Mémoriser le composant card pour éviter les re-renders inutiles
const EventCard = memo(({ item, onPress, colors, onOpenPrefs }) => {
  const image = item.image || "https://picsum.photos/400/200?random=1";
  const date = item.date ? new Date(item.date) : null;

  return (
    <TouchableOpacity
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
        },
      ]}
      activeOpacity={0.9}
      onPress={() => onPress(item.id)}
    >
      <Image source={{ uri: image }} style={styles.img} />
      <View style={styles.info}>
        <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>
          {item.title || "Événement"}
        </Text>

        <Text style={[styles.sub, { color: colors.textSecondary }]} numberOfLines={1}>
          {date ? date.toLocaleDateString("fr-DZ") : "Date: —"} • {item.location || "Lieu: —"}
        </Text>

        <Text style={[styles.sub, { color: colors.textSecondary }]} numberOfLines={1}>
          Type: {item.category || "—"}
        </Text>

        <Text style={[styles.sub, { color: colors.textSecondary }]}>
          Places: {typeof item.availableSeats === "number" ? item.availableSeats : "—"} /{" "}
          {typeof item.capacity === "number" ? item.capacity : "—"}
        </Text>

        <TouchableOpacity 
          style={[styles.prefBtn, { backgroundColor: colors.primary }]} 
          onPress={() => onOpenPrefs(item)}
        >
          <Text style={styles.prefText}>Préférences place</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
});

EventCard.displayName = 'EventCard';

export default function HomeScreen() {
  const navigation = useNavigation();
  const { data: events, loading, fetch } = useFirestore("events", "date");
  const { colors } = useTheme();
  const { user } = useAuth();

  // filtres
  const [wilayaQuery, setWilayaQuery] = useState("");
  const [selectedWilaya, setSelectedWilaya] = useState(null);

  const [typeQuery, setTypeQuery] = useState("");
  const [selectedType, setSelectedType] = useState(null);
  const [typeModalOpen, setTypeModalOpen] = useState(false);

  // Préférences modal
  const [prefsModalOpen, setPrefsModalOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [numPlaces, setNumPlaces] = useState("");
  const [seatCategory, setSeatCategory] = useState("Standard");

  const [refreshing, setRefreshing] = useState(false);

  React.useEffect(() => {
    fetch();
  }, [fetch]);

  const onRefresh = () => {
    setRefreshing(true);
    fetch().then(() => setRefreshing(false));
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

  const handleOpenPrefs = (event) => {
    setSelectedEvent(event);
    setNumPlaces("");
    setSeatCategory("Standard");
    setPrefsModalOpen(true);
  };

  const handleValidatePrefs = async () => {
    if (!numPlaces.trim()) {
      Alert.alert("Erreur", "Veuillez entrer le nombre de places");
      return;
    }
    if (isNaN(parseInt(numPlaces))) {
      Alert.alert("Erreur", "Le nombre de places doit être un numéro");
      return;
    }

    if (!selectedEvent || !user) {
      Alert.alert("Erreur", "Veuillez vous connecter pour continuer");
      return;
    }

    try {
      // Document ID format: uid_event_itemId (replace _ with - in itemId)
      const sanitizedId = selectedEvent.id.replace(/_/g, "-");
      const reservationId = `${user.uid}_event_${sanitizedId}`;
      
      const reservationData = {
        userId: user.uid,
        itemType: "event",
        itemId: selectedEvent.id,
        itemTitle: selectedEvent.title,
        itemImage: selectedEvent.image,
        numPlaces: parseInt(numPlaces),
        seatCategory,
        reservedAt: new Date().toISOString(),
        status: "confirmed",
      };

      await setDoc(doc(db, "reservations", reservationId), reservationData);
      
      Alert.alert("Succès", `${numPlaces} place(s) réservée(s) - ${seatCategory}`);
      setPrefsModalOpen(false);
    } catch (error) {
      console.error("Erreur réservation:", error);
      Alert.alert("Erreur", "Impossible de sauvegarder la réservation");
    }
  };

  const handleCancelPrefs = () => {
    setPrefsModalOpen(false);
    setSelectedEvent(null);
  };

  const handleNavigate = (eventId) => {
    navigation.navigate("EventDetail", { eventId });
  };

  if (loading) {
    return (
      <View style={[styles.centerBlack, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.text} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Text style={[styles.header, { color: colors.headerText }]}>Événements</Text>

        {/* Filtres */}
        <View style={[styles.filters, { backgroundColor: colors.background }]}>
          <Text style={[styles.label, { color: colors.text }]}>Wilaya</Text>
          <TextInput
            value={wilayaQuery}
            onChangeText={(t) => {
              setWilayaQuery(t);
              setSelectedWilaya(null);
            }}
            placeholder="Ex: Annaba, Alger, Oran..."
            placeholderTextColor={colors.isDark ? "rgba(255,255,255,0.75)" : "rgba(0,0,0,0.5)"}
            style={[
              styles.input,
              {
                color: colors.text,
                backgroundColor: colors.card,
                borderColor: colors.border,
              },
            ]}
          />

          {wilayaSuggestions.length > 0 && (
            <View style={[styles.suggestBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
              {wilayaSuggestions.map((w) => (
                <Pressable
                  key={w}
                  onPress={() => {
                    setSelectedWilaya(w);
                    setWilayaQuery(w);
                  }}
                  style={[styles.suggestItem, { borderTopColor: colors.border }]}
                >
                  <Text style={[styles.suggestText, { color: colors.text }]}>{w}</Text>
                </Pressable>
              ))}
            </View>
          )}

          <Text style={[styles.label, { marginTop: 10, color: colors.text }]}>Type</Text>
          <TouchableOpacity
            style={[
              styles.input,
              {
                color: colors.text,
                backgroundColor: colors.card,
                borderColor: colors.border,
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                paddingRight: 12,
              },
            ]}
            onPress={() => setTypeModalOpen(true)}
          >
            <Text style={[styles.inputText, { color: selectedType ? colors.text : colors.textSecondary }]}>
              {selectedType || 'Choisir un type...'}
            </Text>
            <MaterialCommunityIcons name="chevron-down" size={22} color={colors.text} />
          </TouchableOpacity>

          {/* Modal dropdown Type */}
          <Modal
            visible={typeModalOpen}
            transparent
            animationType="fade"
            onRequestClose={() => setTypeModalOpen(false)}
          >
            <Pressable
              style={styles.modalOverlay}
              onPress={() => setTypeModalOpen(false)}
            >
              <View style={[styles.dropdownBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                {EVENT_TYPES.map((type) => (
                  <Pressable
                    key={type}
                    style={[
                      styles.dropdownItem,
                      selectedType === type && { backgroundColor: colors.primary },
                      { borderBottomColor: colors.border },
                    ]}
                    onPress={() => {
                      setSelectedType(type);
                      setTypeQuery(type);
                      setTypeModalOpen(false);
                    }}
                  >
                    <Text
                      style={[
                        styles.dropdownText,
                        {
                          color: selectedType === type ? '#fff' : colors.text,
                          fontWeight: selectedType === type ? '900' : '600',
                        },
                      ]}
                    >
                      {type.charAt(0).toUpperCase() + type.slice(1)}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </Pressable>
          </Modal>

          <Pressable onPress={clearAll} style={[styles.clearBtn, { backgroundColor: colors.primary }]}>
            <Text style={[styles.clearText, { color: "#fff" }]}>Tout</Text>
          </Pressable>
        </View>

        <FlatList
          data={filteredEvents}
          keyExtractor={(i) => i.id}
          renderItem={({ item }) => <EventCard item={item} onPress={handleNavigate} colors={colors} onOpenPrefs={handleOpenPrefs} />}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          ListEmptyComponent={<Text style={[styles.empty, { color: colors.textSecondary }]}>Aucun événement.</Text>}
          contentContainerStyle={{ paddingBottom: 20 }}
          removeClippedSubviews={true}
          maxToRenderPerBatch={10}
          updateCellsBatchingPeriod={50}
        />

        {/* Modal Préférences */}
        <Modal
          visible={prefsModalOpen}
          transparent
          animationType="slide"
          onRequestClose={handleCancelPrefs}
        >
          <Pressable 
            style={styles.prefsModalOverlay}
            onPress={handleCancelPrefs}
          >
            <View style={[styles.prefsModalContent, { backgroundColor: colors.background }]}>
              <Text style={[styles.prefsModalTitle, { color: colors.text }]}>Préférences place</Text>

              {/* Catégorie de place */}
              <Text style={[styles.prefsLabel, { color: colors.text }]}>Catégorie de place</Text>
              <TouchableOpacity
                style={[
                  styles.prefsInput,
                  {
                    backgroundColor: colors.card,
                    borderColor: colors.border,
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "center",
                    paddingRight: 12,
                  },
                ]}
                onPress={() => {
                  const categories = ["Standard", "VIP", "Prestige"];
                  Alert.alert(
                    "Catégorie de place",
                    "",
                    categories.map((cat) => ({
                      text: cat,
                      onPress: () => setSeatCategory(cat),
                    }))
                  );
                }}
              >
                <Text style={[styles.prefsInputText, { color: colors.text }]}>
                  {seatCategory}
                </Text>
                <MaterialCommunityIcons name="chevron-down" size={22} color={colors.text} />
              </TouchableOpacity>

              {/* Nombre de places */}
              <Text style={[styles.prefsLabel, { color: colors.text }]}>Nombre de places *</Text>
              <TextInput
                value={numPlaces}
                onChangeText={setNumPlaces}
                placeholder="1"
                placeholderTextColor={colors.isDark ? "rgba(255,255,255,0.5)" : "rgba(0,0,0,0.5)"}
                keyboardType="numeric"
                style={[
                  styles.prefsInput,
                  {
                    color: colors.text,
                    backgroundColor: colors.card,
                    borderColor: colors.border,
                  },
                ]}
              />

              {/* Boutons */}
              <View style={styles.prefsButtonsRow}>
                <TouchableOpacity
                  style={[styles.prefsBtnCancel, { backgroundColor: colors.card, borderColor: colors.border }]}
                  onPress={handleCancelPrefs}
                >
                  <Text style={[styles.prefsBtnTextCancel, { color: colors.text }]}>Annuler</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.prefsBtnValidate, { backgroundColor: colors.primary }]}
                  onPress={handleValidatePrefs}
                >
                  <Text style={[styles.prefsBtnTextValidate]}>Valider</Text>
                </TouchableOpacity>
              </View>
            </View>
          </Pressable>
        </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  centerBlack: { flex: 1, justifyContent: "center", alignItems: "center" },

  header: { fontSize: 26, fontWeight: "900", paddingTop: 18, paddingBottom: 10, textAlign: "center" },
  empty: { textAlign: "center", marginTop: 30 },

  filters: { paddingHorizontal: 14, paddingBottom: 10 },

  label: { fontWeight: "900", marginBottom: 6 },

  input: {
    height: 52,
    borderRadius: 14,
    paddingHorizontal: 14,
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.45)",
  },

  inputText: {
    fontSize: 16,
    fontWeight: '600',
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },

  dropdownBox: {
    borderRadius: 14,
    borderWidth: 1,
    minWidth: 200,
    maxWidth: 280,
  },

  dropdownItem: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
  },

  dropdownText: {
    fontSize: 16,
  },

  suggestBox: {
    marginTop: 8,
    borderRadius: 14,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.22)",
  },
  suggestItem: { paddingVertical: 10, paddingHorizontal: 12, borderTopWidth: 1, borderTopColor: "rgba(255,255,255,0.10)" },
  suggestText: { fontWeight: "900" },

  clearBtn: {
    marginTop: 10,
    alignSelf: "flex-end",
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 12,
  },
  clearText: { fontWeight: "900" },

  card: {
    flexDirection: "row",
    marginHorizontal: 14,
    marginVertical: 8,
    borderRadius: 14,
    overflow: "hidden",
    borderWidth: 1,
  },
  img: { width: 120, height: 120 },
  info: { flex: 1, padding: 12, justifyContent: "center" },
  title: { fontSize: 16, fontWeight: "900" },
  sub: { fontSize: 13, marginTop: 4 },
  prefBtn: {
    marginTop: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  prefText: {
    color: "#fff",
    fontWeight: "900",
    fontSize: 13,
  },

  // Préférences Modal
  prefsModalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  prefsModalContent: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: 24,
    paddingBottom: 30,
    paddingHorizontal: 16,
    maxHeight: "90%",
  },
  prefsModalTitle: {
    fontSize: 24,
    fontWeight: "900",
    marginBottom: 20,
    paddingHorizontal: 4,
  },
  prefsLabel: {
    fontWeight: "900",
    marginBottom: 8,
    marginTop: 16,
    fontSize: 16,
    paddingHorizontal: 4,
  },
  prefsInput: {
    height: 54,
    borderRadius: 12,
    paddingHorizontal: 14,
    borderWidth: 1.5,
    fontSize: 15,
    fontWeight: "600",
  },
  prefsInputText: {
    fontSize: 15,
    fontWeight: "600",
  },
  prefsButtonsRow: {
    flexDirection: "row",
    gap: 12,
    marginTop: 28,
    paddingHorizontal: 4,
  },
  prefsBtnCancel: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    borderWidth: 1.5,
  },
  prefsBtnValidate: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
  },
  prefsBtnTextCancel: {
    fontWeight: "900",
    fontSize: 16,
  },
  prefsBtnTextValidate: {
    color: "#fff",
    fontWeight: "900",
    fontSize: 16,
  },
});

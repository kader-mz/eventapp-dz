import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ImageBackground,
  ActivityIndicator,
  FlatList,
  Image,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useBooking } from '../context/BookingContext';
import { useFavorites } from '../context/FavoritesContext';

export default function DashboardScreen({ navigation }) {
  const { user } = useAuth();
  const { reservations, loading: bookingLoading, fetchUserReservations } = useBooking();
  const { favorites, loading: favLoading } = useFavorites();

  useEffect(() => {
    fetchUserReservations();
  }, [fetchUserReservations]);

  const totalSpent = reservations.reduce((sum, res) => sum + res.totalPrice, 0);
  const upcomingReservations = reservations.filter(
    (res) => new Date(res.expiresAt) > new Date()
  ).length;

  const StatCard = ({ icon, label, value, color }) => (
    <View style={[styles.statCard, { borderLeftColor: color }]}>
      <MaterialCommunityIcons name={icon} size={28} color={color} />
      <View style={styles.statContent}>
        <Text style={styles.statValue}>{value}</Text>
        <Text style={styles.statLabel}>{label}</Text>
      </View>
    </View>
  );

  const ReservationItem = ({ item }) => (
    <TouchableOpacity
      style={styles.reservationCard}
      onPress={() => navigation.navigate('ReservationDetail', { id: item.id })}
    >
      <View style={styles.resHeader}>
        <Text style={styles.resId}>{item.id}</Text>
        <Text style={[styles.resStatus, { color: item.status === 'confirmed' ? '#4caf50' : '#ff9800' }]}>
          {item.status === 'confirmed' ? '✓ Confirmée' : 'En attente'}
        </Text>
      </View>
      <Text style={styles.resDate}>
        {new Date(item.createdAt).toLocaleDateString('fr-DZ')}
      </Text>
      <Text style={styles.resPrice}>{item.totalPrice.toFixed(2)}€</Text>
    </TouchableOpacity>
  );

  if (bookingLoading || favLoading) {
    return (
      <View style={styles.centerBlack}>
        <ActivityIndicator size="large" color="#fff" />
      </View>
    );
  }

  return (
    <ImageBackground
      source={require('../assets/auth-bg.jpg')}
      style={styles.bg}
      resizeMode="cover"
    >
      <View style={styles.overlay} />

      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {/* En-tête utilisateur */}
        <View style={styles.userHeader}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{user?.displayName?.charAt(0) || 'U'}</Text>
          </View>
          <View>
            <Text style={styles.userName}>{user?.displayName || 'Utilisateur'}</Text>
            <Text style={styles.userEmail}>{user?.email}</Text>
          </View>
          <TouchableOpacity
            style={styles.settingsBtn}
            onPress={() => navigation.navigate('Profile')}
          >
            <MaterialCommunityIcons name="cog" size={24} color="#fff" />
          </TouchableOpacity>
        </View>

        {/* Statistiques */}
        <Text style={styles.sectionTitle}>Votre Activité</Text>
        <StatCard
          icon="ticket-multiple"
          label="Réservations"
          value={reservations.length}
          color="#3b82f6"
        />
        <StatCard
          icon="calendar-check"
          label="À venir"
          value={upcomingReservations}
          color="#10b981"
        />
        <StatCard
          icon="heart"
          label="Favoris"
          value={favorites.length}
          color="#ef4444"
        />
        <StatCard
          icon="wallet"
          label="Total dépensé"
          value={`${totalSpent.toFixed(2)}€`}
          color="#f59e0b"
        />

        {/* Actions rapides */}
        <Text style={styles.sectionTitle}>Actions Rapides</Text>
        <View style={styles.actionGrid}>
          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() => navigation.navigate('Home')}
          >
            <MaterialCommunityIcons name="magnify" size={28} color="#fff" />
            <Text style={styles.actionLabel}>Explorer</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() => navigation.navigate('Favor')}
          >
            <MaterialCommunityIcons name="heart" size={28} color="#fff" />
            <Text style={styles.actionLabel}>Favoris</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() => navigation.navigate('MyReservations')}
          >
            <MaterialCommunityIcons name="calendar" size={28} color="#fff" />
            <Text style={styles.actionLabel}>Réservations</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() => navigation.navigate('Profile')}
          >
            <MaterialCommunityIcons name="account" size={28} color="#fff" />
            <Text style={styles.actionLabel}>Profil</Text>
          </TouchableOpacity>
        </View>

        {/* Dernières réservations */}
        {reservations.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Dernières Réservations</Text>
            <FlatList
              data={reservations.slice(0, 3)}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => <ReservationItem item={item} />}
              scrollEnabled={false}
              ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
            />
          </>
        )}

        {reservations.length === 0 && (
          <View style={styles.emptyState}>
            <MaterialCommunityIcons name="inbox-multiple" size={48} color="rgba(255,255,255,0.5)" />
            <Text style={styles.emptyText}>Aucune réservation</Text>
            <TouchableOpacity
              style={styles.emptyBtn}
              onPress={() => navigation.navigate('Home')}
            >
              <Text style={styles.emptyBtnText}>Commencer une réservation</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={{ height: 30 }} />
      </ScrollView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1 },
  overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.30)' },
  centerBlack: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000',
  },

  container: { flex: 1, paddingHorizontal: 14, paddingTop: 20 },

  // User Header
  userHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
    backgroundColor: 'rgba(0,0,0,0.3)',
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderRadius: 12,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#3b82f6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: { fontSize: 24, fontWeight: '900', color: '#fff' },
  userName: { fontSize: 16, fontWeight: '900', color: '#fff' },
  userEmail: { fontSize: 12, color: 'rgba(255,255,255,0.7)' },
  settingsBtn: { marginLeft: 'auto' },

  // Stats
  sectionTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: '#fff',
    marginBottom: 12,
    marginTop: 8,
  },
  statCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 10,
    marginBottom: 10,
    borderLeftWidth: 4,
  },
  statContent: { marginLeft: 12, flex: 1 },
  statValue: { fontSize: 18, fontWeight: '900', color: '#fff' },
  statLabel: { fontSize: 12, color: 'rgba(255,255,255,0.7)' },

  // Action Grid
  actionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  actionBtn: {
    width: '48%',
    backgroundColor: 'rgba(37, 99, 235, 0.8)',
    paddingVertical: 20,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  actionLabel: { fontSize: 12, color: '#fff', fontWeight: '700', marginTop: 8 },

  // Reservations
  reservationCard: {
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#3b82f6',
  },
  resHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  resId: { fontSize: 12, fontWeight: '700', color: 'rgba(255,255,255,0.85)' },
  resStatus: { fontSize: 12, fontWeight: '700' },
  resDate: { fontSize: 11, color: 'rgba(255,255,255,0.7)', marginBottom: 4 },
  resPrice: { fontSize: 14, fontWeight: '900', color: '#fff' },

  // Empty State
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: { fontSize: 16, color: 'rgba(255,255,255,0.7)', marginTop: 12 },
  emptyBtn: {
    backgroundColor: '#3b82f6',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    marginTop: 16,
  },
  emptyBtnText: { color: '#fff', fontWeight: '700' },
});

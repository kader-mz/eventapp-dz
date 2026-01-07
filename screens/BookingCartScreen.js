import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ImageBackground,
  Alert,
  Image,
  ActivityIndicator,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useBooking } from '../context/BookingContext';
import { useAuth } from '../context/AuthContext';

export default function BookingCartScreen({ navigation }) {
  const { cart, removeFromCart, clearCart, loading } = useBooking();
  const { user } = useAuth();

  const totalPrice = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  }, [cart]);

  const CartItem = ({ item }) => (
    <View style={styles.cartItem}>
      {item.image && <Image source={{ uri: item.image }} style={styles.cartImage} />}
      <View style={styles.cartContent}>
        <Text style={styles.itemTitle} numberOfLines={2}>
          {item.title}
        </Text>
        <Text style={styles.itemType}>{item.type === 'event' ? '🎭 Événement' : item.type === 'hotel' ? '🏨 Hôtel' : '🍽️ Restaurant'}</Text>
        <Text style={styles.itemPrice}>{item.price}€ × {item.quantity}</Text>
      </View>
      <TouchableOpacity
        style={styles.removeBtn}
        onPress={() => removeFromCart(item.id, item.type)}
      >
        <MaterialCommunityIcons name="trash-can-outline" size={20} color="#ef4444" />
      </TouchableOpacity>
    </View>
  );

  const handleCheckout = async () => {
    if (!user) {
      Alert.alert('Erreur', 'Veuillez vous connecter pour continuer');
      return;
    }

    navigation.navigate('Payment', { items: cart, totalPrice });
  };

  if (cart.length === 0) {
    return (
      <ImageBackground
        source={require('../assets/auth-bg.jpg')}
        style={styles.bg}
        resizeMode="cover"
      >
        <View style={styles.overlay} />
        <View style={styles.emptyContainer}>
          <MaterialCommunityIcons name="cart-off" size={64} color="rgba(255,255,255,0.5)" />
          <Text style={styles.emptyText}>Votre panier est vide</Text>
          <TouchableOpacity
            style={styles.continuBtn}
            onPress={() => navigation.navigate('Home')}
          >
            <Text style={styles.continuBtnText}>Continuer vos réservations</Text>
          </TouchableOpacity>
        </View>
      </ImageBackground>
    );
  }

  return (
    <ImageBackground
      source={require('../assets/auth-bg.jpg')}
      style={styles.bg}
      resizeMode="cover"
    >
      <View style={styles.overlay} />

      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Votre Panier</Text>
          {cart.length > 0 && (
            <Text style={styles.itemCount}>{cart.length} article{cart.length > 1 ? 's' : ''}</Text>
          )}
        </View>

        <FlatList
          data={cart}
          keyExtractor={(item) => `${item.id}-${item.type}`}
          renderItem={({ item }) => <CartItem item={item} />}
          contentContainerStyle={styles.listContent}
          scrollEnabled={true}
        />

        {/* Résumé */}
        <View style={styles.summary}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Sous-total:</Text>
            <Text style={styles.summaryValue}>{totalPrice.toFixed(2)}€</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Commission (15%):</Text>
            <Text style={styles.summaryValue}>{(totalPrice * 0.15).toFixed(2)}€</Text>
          </View>

          <View style={styles.summaryRow}>
            <Text style={styles.totalLabel}>TOTAL:</Text>
            <Text style={styles.totalValue}>{(totalPrice * 1.15).toFixed(2)}€</Text>
          </View>

          <View style={styles.buttonGroup}>
            <TouchableOpacity
              style={styles.clearBtn}
              onPress={() => {
                Alert.alert('Confirmation', 'Vider le panier?', [
                  { text: 'Annuler' },
                  { text: 'Vider', onPress: clearCart, style: 'destructive' },
                ]);
              }}
            >
              <Text style={styles.clearBtnText}>Vider</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.checkoutBtn}
              onPress={handleCheckout}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <MaterialCommunityIcons name="credit-card" size={20} color="#fff" />
                  <Text style={styles.checkoutBtnText}>Passer la commande</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1 },
  overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.30)' },

  container: { flex: 1, paddingHorizontal: 14, paddingTop: 12 },
  header: { marginBottom: 16 },
  title: { fontSize: 24, fontWeight: '900', color: '#fff' },
  itemCount: { fontSize: 12, color: 'rgba(255,255,255,0.7)', marginTop: 4 },

  listContent: { paddingBottom: 20 },

  // Cart Item
  cartItem: {
    flexDirection: 'row',
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: 10,
    marginBottom: 12,
    overflow: 'hidden',
  },
  cartImage: { width: 100, height: 100 },
  cartContent: { flex: 1, padding: 12, justifyContent: 'center' },
  itemTitle: { fontSize: 14, fontWeight: '700', color: '#fff', marginBottom: 4 },
  itemType: { fontSize: 11, color: 'rgba(255,255,255,0.7)', marginBottom: 6 },
  itemPrice: { fontSize: 14, fontWeight: '900', color: '#3b82f6' },
  removeBtn: { justifyContent: 'center', paddingHorizontal: 12 },

  // Summary
  summary: {
    backgroundColor: 'rgba(0,0,0,0.4)',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 20,
  },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  summaryLabel: { fontSize: 13, color: 'rgba(255,255,255,0.85)' },
  summaryValue: { fontSize: 13, fontWeight: '700', color: '#fff' },

  divider: { height: 1, backgroundColor: 'rgba(255,255,255,0.2)', marginVertical: 12 },

  totalLabel: { fontSize: 14, fontWeight: '900', color: '#fff' },
  totalValue: { fontSize: 18, fontWeight: '900', color: '#3b82f6' },

  buttonGroup: { flexDirection: 'row', gap: 10, marginTop: 16 },
  clearBtn: {
    flex: 0.3,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.4)',
    alignItems: 'center',
  },
  clearBtnText: { color: '#fff', fontWeight: '700', fontSize: 12 },

  checkoutBtn: {
    flex: 0.7,
    backgroundColor: '#3b82f6',
    paddingVertical: 12,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  checkoutBtnText: { color: '#fff', fontWeight: '900', fontSize: 14 },

  // Empty
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyText: { fontSize: 18, color: 'rgba(255,255,255,0.85)', marginTop: 16 },
  continuBtn: {
    backgroundColor: '#3b82f6',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
    marginTop: 20,
  },
  continuBtnText: { color: '#fff', fontWeight: '700' },
});

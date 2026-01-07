import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, Alert, ImageBackground } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import PaymentService from '../services/paymentService';
import { useBooking } from '../context/BookingContext';
import NotificationService from '../services/notificationService';

export default function PaymentScreen() {
  const route = useRoute();
  const navigation = useNavigation();
  const { items = [], totalPrice = 0 } = route.params || {};

  const { createReservation, clearCart } = useBooking();

  const [loading, setLoading] = useState(false);

  const handlePayDemo = async () => {
    setLoading(true);
    try {
      // Call backend to create & confirm PaymentIntent (demo)
      const resp = await PaymentService.createPaymentIntent(totalPrice);
      if (resp && resp.success) {
        const transactionId = resp.id;
        // create reservation
        const reservation = await createReservation(items, {
          method: 'stripe_demo',
          transactionId,
        });

        // notify
        await NotificationService.notifyBookingConfirmed(reservation.userId || reservation.userId, reservation.id, reservation.totalPrice);

        // clear cart and navigate
        clearCart();
        Alert.alert('Succès', 'Paiement effectué et réservation confirmée.');
        navigation.replace('Dashboard');
      } else {
        throw new Error(resp.error || 'Payment failed');
      }
    } catch (err) {
      console.error('Payment error:', err);
      Alert.alert('Erreur', err.message || 'Erreur paiement');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ImageBackground source={require('../assets/auth-bg.jpg')} style={styles.bg} resizeMode="cover">
      <View style={styles.overlay} />

      <View style={styles.container}>
        <Text style={styles.title}>Paiement (mode démo)</Text>
        <Text style={styles.summary}>Articles: {items.length}</Text>
        <Text style={styles.summary}>Total: {totalPrice.toFixed(2)}€</Text>

        <TouchableOpacity style={styles.payBtn} onPress={handlePayDemo} disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.payText}>Payer {totalPrice.toFixed(2)}€ (Demo)</Text>}
        </TouchableOpacity>

        <TouchableOpacity style={styles.cancelBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.cancelText}>Annuler</Text>
        </TouchableOpacity>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1 },
  overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.30)' },
  container: { flex: 1, padding: 20, justifyContent: 'center' },
  title: { fontSize: 22, fontWeight: '900', color: '#fff', textAlign: 'center', marginBottom: 20 },
  summary: { color: 'rgba(255,255,255,0.9)', textAlign: 'center', marginBottom: 6 },
  payBtn: { backgroundColor: '#3b82f6', paddingVertical: 14, borderRadius: 12, marginTop: 20, alignItems: 'center' },
  payText: { color: '#fff', fontWeight: '900' },
  cancelBtn: { marginTop: 12, alignItems: 'center' },
  cancelText: { color: '#fff', opacity: 0.8 },
});

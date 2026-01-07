import { useState, useCallback } from 'react';
import { useBooking } from '../context/BookingContext';
import { useAuth } from '../context/AuthContext';
import PaymentService from '../services/paymentService';
import NotificationService from '../services/notificationService';

export function usePayment() {
  const { user } = useAuth();
  const { cart, clearCart, createReservation } = useBooking();
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [paymentIntent, setPaymentIntent] = useState(null);

  // Créer un payment intent
  const initializePayment = useCallback(async (amount) => {
    if (!user) throw new Error('User not authenticated');

    setLoading(true);
    setError(null);

    try {
      const intent = await PaymentService.createPaymentIntent(amount);
      setPaymentIntent(intent);
      return intent;
    } catch (err) {
      const errorMsg = err.message || 'Erreur création paiement';
      setError(errorMsg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Traiter le paiement
  const processPayment = useCallback(
    async (cardDetails) => {
      if (!paymentIntent) throw new Error('Payment intent not initialized');

      setLoading(true);
      setError(null);

      try {
        // Traiter le paiement via Stripe
        const result = await PaymentService.processPayment(
          cardDetails,
          paymentIntent.amount
        );

        // Créer la réservation
        const reservation = await createReservation(cart, {
          method: 'stripe',
          transactionId: result.id,
        });

        // Envoyer une notification
        await NotificationService.notifyBookingConfirmed(
          user.uid,
          reservation.id,
          reservation.totalPrice
        );

        // Vider le panier
        clearCart();

        return reservation;
      } catch (err) {
        const errorMsg = err.message || 'Erreur traitement paiement';
        setError(errorMsg);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [user, paymentIntent, cart, createReservation, clearCart]
  );

  // Récupérer l'historique des transactions
  const getTransactionHistory = useCallback(async () => {
    if (!user) return [];

    try {
      return await PaymentService.getTransactionHistory(user.uid);
    } catch (err) {
      console.error('Erreur récupération historique:', err);
      return [];
    }
  }, [user]);

  // Rembourser une transaction
  const refundTransaction = useCallback(
    async (transactionId, amount) => {
      setLoading(true);
      setError(null);

      try {
        const result = await PaymentService.refundTransaction(
          transactionId,
          amount
        );

        setError(null);
        return result;
      } catch (err) {
        const errorMsg = err.message || 'Erreur remboursement';
        setError(errorMsg);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  // Vérifier si un paiement est valide
  const validatePaymentDetails = useCallback((cardDetails) => {
    const { cardNumber, expiryDate, cvc } = cardDetails;

    if (!cardNumber || cardNumber.length < 13) {
      setError('Numéro de carte invalide');
      return false;
    }

    if (!expiryDate || !expiryDate.match(/^\d{2}\/\d{2}$/)) {
      setError('Date d\'expiration invalide (MM/AA)');
      return false;
    }

    if (!cvc || cvc.length < 3) {
      setError('CVC invalide');
      return false;
    }

    setError(null);
    return true;
  }, []);

  return {
    loading,
    error,
    paymentIntent,
    initializePayment,
    processPayment,
    getTransactionHistory,
    refundTransaction,
    validatePaymentDetails,
  };
}

export default usePayment;

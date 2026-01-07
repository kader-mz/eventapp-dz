/**
 * Service de paiement intégré Stripe
 * Utilise le backend configuré dans `config.appConfig` pour créer des PaymentIntents.
 */
import { config } from '../config/appConfig';

export class PaymentService {
  /**
   * Initialiser Stripe
   * À faire dans App.js ou au démarrage
   */
  static async initializeStripe(publishableKey) {
    // À implémenter avec Stripe SDK
    console.log('Stripe initialization avec clé:', publishableKey);
  }

  /**
   * Créer un payment intent
   * Doit être appelé depuis votre backend
   */
  static async createPaymentIntent(amount, currency = 'eur') {
    try {
      const url = `${config.apiUrl.replace(/\/$/, '')}/create-payment-intent`;
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount, currency }),
      });

      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        const msg = payload.error || `Erreur création payment intent (${response.status})`;
        throw new Error(msg);
      }

      return payload;
    } catch (error) {
      console.error('Erreur PaymentIntent:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Traiter le paiement
   */
  static async processPayment(cardDetails, amount) {
    try {
      // À implémenter avec Stripe React Native SDK
      console.log('Traitement paiement:', { amount, cardDetails });
      
      // Exemple de structure :
      /*
      const { paymentIntent, error } = await confirmPaymentSheetPayment({
        clientSecret: clientSecret,
      });

      if (error) throw new Error(error.message);
      return paymentIntent;
      */
    } catch (error) {
      console.error('Erreur traitement paiement:', error);
      throw error;
    }
  }

  /**
   * Récupérer l'historique des transactions
   */
  static async getTransactionHistory(userId) {
    try {
      const response = await fetch(`YOUR_BACKEND/transactions/${userId}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) throw new Error('Erreur récupération historique');
      return await response.json();
    } catch (error) {
      console.error('Erreur récupération historique:', error);
      return [];
    }
  }

  /**
   * Rembourser une transaction
   */
  static async refundTransaction(transactionId, amount) {
    try {
      const response = await fetch(`YOUR_BACKEND/refund`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transactionId, amount }),
      });

      if (!response.ok) throw new Error('Erreur remboursement');
      return await response.json();
    } catch (error) {
      console.error('Erreur remboursement:', error);
      throw error;
    }
  }
}

export default PaymentService;

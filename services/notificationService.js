/**
 * Service de notifications push et in-app
 * Utilise Firebase Cloud Messaging
 */

import * as Notifications from 'expo-notifications';
import { db } from '../firebaseConfig';
import { doc, setDoc, collection, addDoc } from 'firebase/firestore';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export class NotificationService {
  /**
   * Enregistrer le device token
   */
  static async registerForPushNotifications(userId) {
    try {
      const token = (await Notifications.getExpoPushTokenAsync()).data;
      
      // Sauvegarder le token en Firestore
      await setDoc(
        doc(db, 'users', userId),
        { expoPushToken: token, updatedAt: new Date() },
        { merge: true }
      );
      
      return token;
    } catch (error) {
      console.error('Erreur enregistrement notifications:', error);
    }
  }

  /**
   * Envoyer une notification locale
   */
  static async sendLocalNotification(title, body, data = {}) {
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title,
          body,
          data,
          sound: 'default',
        },
        trigger: { seconds: 2 },
      });
    } catch (error) {
      console.error('Erreur notification locale:', error);
    }
  }

  /**
   * Sauvegarder une notification en DB
   */
  static async logNotification(userId, type, title, body, relatedId = null) {
    try {
      await addDoc(collection(db, 'notifications'), {
        userId,
        type, // 'booking_confirmed', 'event_reminder', 'promotion', etc.
        title,
        body,
        relatedId, // ID de la réservation, événement, etc.
        read: false,
        createdAt: new Date(),
      });
    } catch (error) {
      console.error('Erreur log notification:', error);
    }
  }

  /**
   * Scénarios de notifications
   */
  static async notifyBookingConfirmed(userId, reservationId, totalPrice) {
    const title = '✓ Réservation Confirmée';
    const body = `Votre réservation de ${totalPrice}€ est confirmée!`;
    
    await this.logNotification(userId, 'booking_confirmed', title, body, reservationId);
    await this.sendLocalNotification(title, body, { reservationId });
  }

  static async notifyEventReminder(userId, eventId, eventTitle) {
    const title = '📅 Rappel Événement';
    const body = `${eventTitle} commence bientôt!`;
    
    await this.logNotification(userId, 'event_reminder', title, body, eventId);
    await this.sendLocalNotification(title, body, { eventId });
  }

  static async notifyPromotion(userId, promotionTitle, discount) {
    const title = '🎉 Promotion!';
    const body = `${promotionTitle} - ${discount}% de réduction`;
    
    await this.logNotification(userId, 'promotion', title, body);
    await this.sendLocalNotification(title, body);
  }

  static async notifyNewMessage(userId, senderName) {
    const title = '💬 Nouveau Message';
    const body = `${senderName} vous a envoyé un message`;
    
    await this.logNotification(userId, 'new_message', title, body);
    await this.sendLocalNotification(title, body);
  }
}

export default NotificationService;

import React, { createContext, useContext, useState, useCallback } from 'react';
import { doc, setDoc, getDoc, collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../firebaseConfig';
import { useAuth } from './AuthContext';

const BookingContext = createContext(null);

export function BookingProvider({ children }) {
  const { user } = useAuth();
  const [cart, setCart] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(false);

  // Ajouter au panier
  const addToCart = useCallback((item, quantity = 1) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.id === item.id && c.type === item.type);
      if (existing) {
        return prev.map((c) =>
          c.id === item.id && c.type === item.type
            ? { ...c, quantity: c.quantity + quantity }
            : c
        );
      }
      return [...prev, { ...item, quantity }];
    });
  }, []);

  // Retirer du panier
  const removeFromCart = useCallback((id, type) => {
    setCart((prev) => prev.filter((c) => !(c.id === id && c.type === type)));
  }, []);

  // Vider le panier
  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  // Créer une réservation
  const createReservation = useCallback(
    async (items, paymentInfo) => {
      if (!user) throw new Error('User not authenticated');

      setLoading(true);
      try {
        const totalPrice = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

        // For PaymentScreen context (full cart reservation)
        // Using a combined ID approach or storing separately
        const timestamp = Date.now();
        const reservationId = `${user.uid}_payment_${timestamp}`;

        const reservationData = {
          userId: user.uid,
          userName: user.displayName || 'Utilisateur',
          items,
          totalPrice,
          paymentInfo: {
            method: paymentInfo.method,
            status: 'paid',
            transactionId: paymentInfo.transactionId,
          },
          status: 'confirmed',
          createdAt: new Date().toISOString(),
          expiresAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(), // 90 jours
        };

        // Sauvegarder en Firestore
        await setDoc(doc(db, 'reservations', reservationId), reservationData);

        // Ajouter à l'état local
        setReservations((prev) => [...prev, reservationData]);

        return reservationData;
      } finally {
        setLoading(false);
      }
    },
    [user]
  );

  // Charger les réservations de l'utilisateur
  const fetchUserReservations = useCallback(async () => {
    if (!user) return;

    setLoading(true);
    try {
      const q = query(collection(db, 'reservations'), where('userId', '==', user.uid));
      const snap = await getDocs(q);
      const data = snap.docs.map((d) => d.data());
      setReservations(data);
    } catch (err) {
      console.error('Erreur chargement réservations:', err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  return (
    <BookingContext.Provider
      value={{
        cart,
        reservations,
        loading,
        addToCart,
        removeFromCart,
        clearCart,
        createReservation,
        fetchUserReservations,
      }}
    >
      {children}
    </BookingContext.Provider>
  );
}

export function useBooking() {
  const ctx = useContext(BookingContext);
  if (!ctx) {
    throw new Error('useBooking doit être utilisé dans BookingProvider');
  }
  return ctx;
}

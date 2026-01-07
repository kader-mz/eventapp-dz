import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { doc, setDoc, deleteDoc, getDoc } from 'firebase/firestore';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../firebaseConfig';
import { useAuth } from './AuthContext';
import AsyncStorage from '@react-native-async-storage/async-storage';

const LOCAL_KEY_PREFIX = 'local_userFavorites_';

const FavoritesContext = createContext(null);

export function FavoritesProvider({ children }) {
  const { user } = useAuth();
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(false);
  const [permissionDenied, setPermissionDenied] = useState(false);

  // Charger les favoris depuis Firestore
  const loadFavorites = useCallback(async () => {
    if (!user) return;

    setLoading(true);
    try {
      // Read individual favorite documents from `favorites` collection
      const q = query(collection(db, 'favorites'), where('userId', '==', user.uid));
      const snap = await getDocs(q);
      if (!snap.empty) {
        const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        setFavorites(items);
        setPermissionDenied(false);
        await AsyncStorage.setItem(LOCAL_KEY_PREFIX + user.uid, JSON.stringify(items));
        return;
      }

      // No remote docs found — fallback to local
      const local = await AsyncStorage.getItem(LOCAL_KEY_PREFIX + user.uid);
      if (local) setFavorites(JSON.parse(local));
    } catch (err) {
      console.error('Erreur chargement favoris:', err);
      // Firestore permission error -> fallback to AsyncStorage
      const isPermissionError = err && (err.code === 'permission-denied' || (err.message && err.message.includes('Missing or insufficient permissions')));
      if (isPermissionError) {
        setPermissionDenied(true);
        const local = await AsyncStorage.getItem(LOCAL_KEY_PREFIX + user.uid);
        if (local) setFavorites(JSON.parse(local));
      }
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Ajouter aux favoris
  const addFavorite = useCallback(
    async (item) => {
      if (!user) return;

      try {
        const newFav = {
          id: item.id,
          type: item.type, // 'event', 'hotel', 'restaurant'
          title: item.title,
          image: item.image,
          addedAt: new Date().toISOString(),
        };

        // Update local state first
        let created = false;
        const newItems = await new Promise((resolve) => {
          setFavorites((prev) => {
            // avoid duplicates
            if (prev.find((f) => f.id === item.id && f.type === item.type)) {
              resolve(prev);
              return prev;
            }
            const next = [...prev, newFav];
            created = true;
            resolve(next);
            return next;
          });
        });

        // Attempt to write a document per-favorite to `favorites/{favId}`
        const favId = `${user.uid}_${item.type}_${item.id}`;
        try {
          await setDoc(doc(db, 'favorites', favId), {
            userId: user.uid,
            itemType: item.type,
            itemId: item.id,
            itemTitle: item.title,
            image: item.image || null,
            addedAt: newFav.addedAt,
          });
          setPermissionDenied(false);
          await AsyncStorage.setItem(LOCAL_KEY_PREFIX + user.uid, JSON.stringify(newItems));
        } catch (err) {
          console.error('Erreur ajout favori (Firestore), sauvegarde locale:', err);
          const isPermissionError = err && (err.code === 'permission-denied' || (err.message && err.message.includes('Missing or insufficient permissions')));
          if (isPermissionError) {
            setPermissionDenied(true);
            await AsyncStorage.setItem(LOCAL_KEY_PREFIX + user.uid, JSON.stringify(newItems));
          } else {
            // revert local state if write failed for non-permission reasons
            if (created) {
              setFavorites((prev) => prev.filter((f) => !(f.id === item.id && f.type === item.type)));
            }
            throw err;
          }
        }
      } catch (err) {
        console.error('Erreur ajout favori:', err);
      }
    },
    [user, favorites]
  );

  // Retirer des favoris
  const removeFavorite = useCallback(
    async (id, type) => {
      if (!user) return;

      try {
        const updatedFavs = favorites.filter((f) => !(f.id === id && f.type === type));
        setFavorites(updatedFavs);

        // Remove the per-doc favorite
        const favId = `${user.uid}_${type}_${id}`;
        try {
          await deleteDoc(doc(db, 'favorites', favId));
          setPermissionDenied(false);
          await AsyncStorage.setItem(LOCAL_KEY_PREFIX + user.uid, JSON.stringify(updatedFavs));
        } catch (err) {
          console.error('Erreur suppression favori (Firestore), sauvegarde locale:', err);
          const isPermissionError = err && (err.code === 'permission-denied' || (err.message && err.message.includes('Missing or insufficient permissions')));
          if (isPermissionError) {
            setPermissionDenied(true);
            await AsyncStorage.setItem(LOCAL_KEY_PREFIX + user.uid, JSON.stringify(updatedFavs));
          } else {
            throw err;
          }
        }
      } catch (err) {
        console.error('Erreur suppression favori:', err);
      }
    },
    [user, favorites]
  );

  // Vérifier si un item est en favoris
  const isFavorite = useCallback((id, type) => {
    return favorites.some((f) => f.id === id && f.type === type);
  }, [favorites]);

  // Charger les favoris au montage
  useEffect(() => {
    loadFavorites();
  }, [loadFavorites]);

  return (
    <FavoritesContext.Provider
      value={{
        favorites,
        loading,
        permissionDenied,
        addFavorite,
        removeFavorite,
        isFavorite,
        loadFavorites,
      }}
    >
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  const ctx = useContext(FavoritesContext);
  if (!ctx) {
    throw new Error('useFavorites doit être utilisé dans FavoritesProvider');
  }
  return ctx;
}

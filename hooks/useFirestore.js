import { useState, useCallback } from 'react';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { db } from '../firebaseConfig';

export function useFirestore(collectionName, orderByField = null) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      let q = orderByField 
        ? query(collection(db, collectionName), orderBy(orderByField, 'asc'))
        : collection(db, collectionName);
      
      const snap = await getDocs(q);
      setData(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    } catch (err) {
      setError(err.message);
      console.error(`Erreur Firestore [${collectionName}]:`, err);
    } finally {
      setLoading(false);
    }
  }, [collectionName, orderByField]);

  return { data, loading, error, fetch };
}

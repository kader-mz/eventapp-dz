import { collection, addDoc, query, where, getDocs, updateDoc, doc } from 'firebase/firestore';
import { db } from '../firebaseConfig';

export class ReviewService {
  /**
   * Ajouter une review
   */
  static async addReview(userId, itemId, itemType, rating, comment, images = []) {
    try {
      const reviewDoc = await addDoc(collection(db, 'reviews'), {
        userId,
        itemId,
        itemType, // 'event', 'hotel', 'restaurant'
        rating, // 1-5 stars
        comment,
        images,
        helpful: 0,
        unhelpful: 0,
        verified: true, // À définir: l'utilisateur a-t-il vraiment réservé?
        createdAt: new Date(),
      });

      return reviewDoc.id;
    } catch (err) {
      console.error('Erreur ajout review:', err);
      throw err;
    }
  }

  /**
   * Récupérer les reviews d'un item
   */
  static async getReviews(itemId, itemType, limit = 10) {
    try {
      const q = query(
        collection(db, 'reviews'),
        where('itemId', '==', itemId),
        where('itemType', '==', itemType)
      );

      const snap = await getDocs(q);
      return snap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, limit);
    } catch (err) {
      console.error('Erreur chargement reviews:', err);
      return [];
    }
  }

  /**
   * Calculer la note moyenne
   */
  static async getAverageRating(itemId, itemType) {
    try {
      const reviews = await this.getReviews(itemId, itemType, 1000);
      if (reviews.length === 0) return 0;

      const avg = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
      return Math.round(avg * 10) / 10; // Arrondir à 1 décimale
    } catch (err) {
      console.error('Erreur calcul moyenne:', err);
      return 0;
    }
  }

  /**
   * Marquer une review comme utile
   */
  static async markHelpful(reviewId) {
    try {
      const reviewRef = doc(db, 'reviews', reviewId);
      const snap = await getDocs(query(collection(db, 'reviews')));
      
      const review = snap.docs.find((d) => d.id === reviewId);
      if (!review) throw new Error('Review not found');

      await updateDoc(reviewRef, {
        helpful: review.data().helpful + 1,
      });
    } catch (err) {
      console.error('Erreur mark helpful:', err);
    }
  }

  /**
   * Signaler une review inappropriée
   */
  static async reportReview(reviewId, reason) {
    try {
      await addDoc(collection(db, 'reportedReviews'), {
        reviewId,
        reason,
        reportedAt: new Date(),
      });
    } catch (err) {
      console.error('Erreur rapport review:', err);
    }
  }
}

export default ReviewService;

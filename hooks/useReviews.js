import { useState, useCallback, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import ReviewService from '../services/reviewService';

export function useReviews(itemId, itemType) {
  const { user } = useAuth();
  
  const [reviews, setReviews] = useState([]);
  const [averageRating, setAverageRating] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Charger les reviews
  const loadReviews = useCallback(async () => {
    if (!itemId || !itemType) return;

    setLoading(true);
    setError(null);

    try {
      const loadedReviews = await ReviewService.getReviews(itemId, itemType);
      setReviews(loadedReviews);

      const avg = await ReviewService.getAverageRating(itemId, itemType);
      setAverageRating(avg);
    } catch (err) {
      console.error('Erreur chargement reviews:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [itemId, itemType]);

  // Ajouter une review
  const addReview = useCallback(
    async (rating, comment, images = []) => {
      if (!user) throw new Error('User not authenticated');
      if (!itemId || !itemType) throw new Error('Item not specified');
      if (rating < 1 || rating > 5) throw new Error('Rating must be 1-5');
      if (!comment || comment.trim().length < 5) {
        throw new Error('Comment must be at least 5 characters');
      }

      setLoading(true);
      setError(null);

      try {
        const reviewId = await ReviewService.addReview(
          user.uid,
          itemId,
          itemType,
          rating,
          comment,
          images
        );

        // Recharger les reviews
        await loadReviews();

        return reviewId;
      } catch (err) {
        console.error('Erreur ajout review:', err);
        setError(err.message);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [user, itemId, itemType, loadReviews]
  );

  // Marquer une review comme utile
  const markHelpful = useCallback(async (reviewId) => {
    try {
      await ReviewService.markHelpful(reviewId);
      // Recharger
      await loadReviews();
    } catch (err) {
      console.error('Erreur mark helpful:', err);
    }
  }, [loadReviews]);

  // Signaler une review
  const reportReview = useCallback(async (reviewId, reason) => {
    try {
      await ReviewService.reportReview(reviewId, reason);
      return true;
    } catch (err) {
      console.error('Erreur rapport review:', err);
      throw err;
    }
  }, []);

  // Charger au montage
  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  // Statistiques des reviews
  const ratingDistribution = {
    5: reviews.filter((r) => r.rating === 5).length,
    4: reviews.filter((r) => r.rating === 4).length,
    3: reviews.filter((r) => r.rating === 3).length,
    2: reviews.filter((r) => r.rating === 2).length,
    1: reviews.filter((r) => r.rating === 1).length,
  };

  return {
    reviews,
    averageRating,
    loading,
    error,
    addReview,
    markHelpful,
    reportReview,
    loadReviews,
    ratingDistribution,
    totalReviews: reviews.length,
  };
}

export default useReviews;

/**
 * Utilitaire pour exécuter une fonction avec retry automatique
 * @param {Function} fn - La fonction à exécuter
 * @param {number} maxRetries - Nombre de tentatives max (défaut: 3)
 * @param {number} delayMs - Délai entre les tentatives en ms (défaut: 1000)
 * @returns {Promise} Le résultat de la fonction
 */
export async function withRetry(fn, maxRetries = 3, delayMs = 1000) {
  let lastError;
  
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      
      // Si c'est la dernière tentative, relancer l'erreur
      if (i === maxRetries - 1) {
        throw error;
      }
      
      // Attendre avant de réessayer (exponential backoff)
      const waitTime = delayMs * Math.pow(2, i);
      await new Promise((resolve) => setTimeout(resolve, waitTime));
    }
  }
  
  throw lastError;
}

/**
 * Hook pour exécuter une fonction avec retry
 */
import { useCallback } from 'react';

export function useWithRetry(fn, maxRetries = 3) {
  return useCallback(
    async (...args) => {
      return withRetry(() => fn(...args), maxRetries);
    },
    [fn, maxRetries]
  );
}

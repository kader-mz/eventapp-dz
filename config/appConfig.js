/**
 * Configuration globale de l'application
 * Importer depuis n'importe où avec: import { config } from '../config/appConfig';
 */

export const config = {
  // App
  appName: 'EventHub',
  appVersion: '1.0.0',
  appStoreUrl: 'https://apps.apple.com/xxx',
  playStoreUrl: 'https://play.google.com/store/apps/details?id=xxx',

  // Environnement
  env: process.env.NODE_ENV || 'development',
  isDev: __DEV__,
  isProd: !__DEV__,

  // API
  apiUrl: process.env.EXPO_PUBLIC_BACKEND_URL || 'http://localhost:3000',

  // Stripe
  stripe: {
    publishableKey: process.env.EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY,
    testMode: true,
  },

  // Firebase
  firebase: {
    apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
    storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
  },

  // Google Maps (pour géolocalisation)
  googleMapsApiKey: process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY,

  // Affichage
  colors: {
    primary: '#3b82f6',
    secondary: '#10b981',
    danger: '#ef4444',
    warning: '#f59e0b',
    light: '#f3f4f6',
    dark: '#1f2937',
  },

  // Paiement
  payment: {
    commissionPercentage: 0.15, // 15%
    minAmount: 10,
    maxAmount: 10000,
  },

  // Booking
  booking: {
    defaultCancellationDays: 1, // 1 jour avant
    refundPercentage: 100, // 100% remboursement
  },

  // Notifications
  notifications: {
    enabled: true,
    soundEnabled: true,
    reminderHours: 24, // Rappel 24h avant
  },

  // Pagination
  pagination: {
    defaultLimit: 10,
    maxLimit: 100,
  },

  // Timeouts
  timeouts: {
    apiTimeout: 30000, // 30s
    retryAttempts: 3,
    retryDelay: 1000, // 1s
  },

  // Langues supportées
  languages: ['fr', 'ar', 'en'],
  defaultLanguage: 'fr',

  // Véracité des évaluations
  reviews: {
    minCharsComment: 5,
    maxCharsComment: 500,
    minRating: 1,
    maxRating: 5,
    requireVerifiedPurchase: true,
  },

  // Filtres et recherche
  search: {
    minQueryLength: 2,
    maxResultsDefault: 20,
    debounceMs: 300,
  },

  // Analytics
  analytics: {
    enabled: true,
    trackingId: process.env.EXPO_PUBLIC_TRACKING_ID,
  },

  // Social
  socialLinks: {
    facebook: 'https://facebook.com/eventhub',
    instagram: 'https://instagram.com/eventhub',
    twitter: 'https://twitter.com/eventhub',
  },

  // Support
  support: {
    email: 'support@eventhub.com',
    phone: '+213 XXX XXX XXX',
    website: 'https://eventhub.com',
  },
};

/**
 * Validation de la config
 */
export function validateConfig() {
  const required = [
    'stripe.publishableKey',
    'firebase.apiKey',
    'firebase.projectId',
  ];

  const missing = required.filter((key) => {
    const parts = key.split('.');
    let value = config;
    for (const part of parts) {
      value = value[part];
      if (!value) return true;
    }
    return false;
  });

  if (missing.length > 0) {
    console.warn('⚠️ Configuration incomplète:', missing);
  }

  return missing.length === 0;
}

export default config;

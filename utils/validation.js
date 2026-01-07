// Validation d'email
export const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Validation de mot de passe
export const isValidPassword = (password) => {
  return password && password.length >= 6;
};

// Validation de nom
export const isValidName = (name) => {
  return name && name.trim().length >= 2;
};

// Extraction de wilaya depuis location
export const extractWilaya = (locationText) => {
  const s = String(locationText || '').trim();
  if (!s) return '';
  const parts = s.split(',').map((p) => p.trim()).filter(Boolean);
  return parts.length ? parts[parts.length - 1] : s;
};

// Traduction des erreurs Firebase
export const translateFirebaseError = (errorCode, isSignup = false) => {
  const errors = {
    'auth/invalid-credential': 'Email ou mot de passe incorrect.',
    'auth/invalid-email': 'L\'adresse email est invalide.',
    'auth/network-request-failed': 'Pas de connexion internet.',
    'auth/email-already-in-use': 'Cet email est déjà utilisé.',
    'auth/weak-password': 'Le mot de passe est trop faible (minimum 6 caractères).',
    'auth/user-not-found': 'Utilisateur non trouvé.',
  };
  
  return errors[errorCode] || 'Une erreur est survenue.';
};

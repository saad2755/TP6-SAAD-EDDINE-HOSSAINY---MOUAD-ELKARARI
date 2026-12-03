/**
 * Formate une date ISO ou Timestamp Firestore en français lisible.
 * @param {string | { toDate?: () => Date } | Date} value
 * @returns {string}
 */
export function formatEventDate(value) {
  if (!value) return 'Date à confirmer';

  let dateObj;
  if (typeof value === 'object' && typeof value.toDate === 'function') {
    dateObj = value.toDate();
  } else if (value instanceof Date) {
    dateObj = value;
  } else {
    dateObj = new Date(value);
  }

  if (Number.isNaN(dateObj.getTime())) {
    return 'Date invalide';
  }

  return new Intl.DateTimeFormat('fr-FR', {
    weekday: 'short',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(dateObj);
}

/**
 * Calcule les pourcentages de votes Yes et No pour la barre de progression.
 * @param {number} yesVotes
 * @param {number} noVotes
 * @returns {{ total: number, yesPercent: number, noPercent: number }}
 */
export function computeVoteStats(yesVotes = 0, noVotes = 0) {
  const safeYes = Math.max(0, Number(yesVotes) || 0);
  const safeNo = Math.max(0, Number(noVotes) || 0);
  const total = safeYes + safeNo;

  if (total === 0) {
    return { total: 0, yesPercent: 50, noPercent: 50 };
  }

  const yesPercent = Math.round((safeYes / total) * 100);
  const noPercent = 100 - yesPercent;

  return { total, yesPercent, noPercent };
}

/**
 * Formate le prix de l'événement (Gratuit ou montant en MAD).
 * @param {boolean} isFree
 * @param {number} price
 * @returns {string}
 */
export function formatEventPrice(isFree, price) {
  if (isFree || !price || Number(price) <= 0) {
    return 'Gratuit';
  }
  return `${Number(price)} MAD`;
}

/**
 * Traduit les codes d'erreur Firebase Auth/Firestore en messages clairs en français.
 * @param {unknown} error
 * @returns {string}
 */
export function translateFirebaseError(error) {
  const code = error?.code || '';
  switch (code) {
    case 'auth/email-already-in-use':
      return 'Un compte existe déjà avec cette adresse e-mail universitaire.';
    case 'auth/invalid-email':
      return "L'adresse e-mail fournie n'est pas valide.";
    case 'auth/weak-password':
      return 'Le mot de passe est trop faible (6 caractères minimum).';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'E-mail ou mot de passe incorrect.';
    case 'auth/too-many-requests':
      return 'Trop de tentatives. Veuillez réessayer dans quelques instants.';
    case 'auth/network-request-failed':
      return 'Erreur réseau. Vérifiez votre connexion Internet.';
    case 'permission-denied':
      return "Action refusée par les règles de sécurité Firestore.";
    default:
      return error?.message || 'Une erreur inattendue est survenue.';
  }
}

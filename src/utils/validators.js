/**
 * Domaines universitaires autorisés par défaut pour l'inscription et la connexion.
 * Peut être surchargé via VITE_ALLOWED_EMAIL_DOMAINS (liste séparée par des virgules).
 */
const DEFAULT_ALLOWED_DOMAINS = ['um6p.ma', 'uca.ac.ma', 'uca.ma'];

/**
 * Récupère la liste des domaines universitaires autorisés.
 * @param {string} [overrideCsv] - Chaîne CSV optionnelle (utile pour les tests).
 * @returns {string[]} Liste normalisée en minuscules.
 */
export function getAllowedEmailDomains(overrideCsv) {
  const raw =
    overrideCsv ??
    (typeof import.meta !== 'undefined' && import.meta.env?.VITE_ALLOWED_EMAIL_DOMAINS) ??
    '';

  const parsed = raw
    .split(',')
    .map((d) => d.trim().toLowerCase())
    .filter(Boolean);

  return parsed.length > 0 ? parsed : DEFAULT_ALLOWED_DOMAINS;
}

/**
 * Vérifie que l'adresse e-mail est syntaxiquement valide et appartient à un domaine universitaire autorisé
 * (ex: prenom.nom@um6p.ma, etudiant@etu.um6p.ma, nom@uca.ac.ma).
 *
 * @param {string} email - Adresse e-mail saisie par l'étudiant.
 * @param {string[]} [allowedDomains] - Liste personnalisée de domaines autorisés.
 * @returns {{ valid: boolean, error: string | null, normalizedEmail: string }}
 */
export function validateUniversityEmail(email, allowedDomains = getAllowedEmailDomains()) {
  const normalizedEmail = String(email || '').trim().toLowerCase();

  if (!normalizedEmail) {
    return {
      valid: false,
      error: "Veuillez saisir votre adresse e-mail universitaire.",
      normalizedEmail
    };
  }

  const emailRegex = /^[^\s@]+@([^\s@]+\.[^\s@]+)$/;
  const match = normalizedEmail.match(emailRegex);

  if (!match) {
    return {
      valid: false,
      error: "Le format de l'adresse e-mail est invalide.",
      normalizedEmail
    };
  }

  const domain = match[1];
  const isAllowed = allowedDomains.some(
    (allowed) => domain === allowed || domain.endsWith(`.${allowed}`)
  );

  if (!isAllowed) {
    const formattedDomains = allowedDomains.map((d) => `@${d}`).join(', ');
    return {
      valid: false,
      error: `Utilisez une adresse e-mail universitaire valide (${formattedDomains}).`,
      normalizedEmail
    };
  }

  return {
    valid: true,
    error: null,
    normalizedEmail
  };
}

/**
 * Valide la robustesse minimale d'un mot de passe Firebase Auth (>= 6 caractères).
 * @param {string} password
 * @returns {{ valid: boolean, error: string | null }}
 */
export function validatePassword(password) {
  const value = String(password || '');
  if (value.length < 6) {
    return {
      valid: false,
      error: 'Le mot de passe doit contenir au moins 6 caractères.'
    };
  }
  return { valid: true, error: null };
}

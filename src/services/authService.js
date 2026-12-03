import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile
} from 'firebase/auth';
import { auth, isFirebaseConfigured } from '@/firebase/config';
import { validateUniversityEmail, validatePassword } from '@/utils/validators';
import { translateFirebaseError } from '@/utils/formatters';

const DEMO_USER_STORAGE_KEY = 'um6p_demo_user';
const demoAuthListeners = new Set();

function notifyDemoAuth(user) {
  demoAuthListeners.forEach((cb) => cb(user));
}

function getDemoUser() {
  try {
    const raw = localStorage.getItem(DEMO_USER_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

/**
 * Inscrit un nouvel étudiant avec son adresse e-mail universitaire.
 * @param {{ email: string, password: string, displayName?: string }} payload
 */
export async function registerStudent({ email, password, displayName = '' }) {
  const emailCheck = validateUniversityEmail(email);
  if (!emailCheck.valid) {
    throw new Error(emailCheck.error);
  }

  const passwordCheck = validatePassword(password);
  if (!passwordCheck.valid) {
    throw new Error(passwordCheck.error);
  }

  const cleanName = displayName.trim() || emailCheck.normalizedEmail.split('@')[0];

  if (!isFirebaseConfigured) {
    const demoUser = {
      uid: `demo_${btoa(emailCheck.normalizedEmail).replace(/[^a-zA-Z0-9]/g, '').slice(0, 12)}`,
      email: emailCheck.normalizedEmail,
      displayName: cleanName
    };
    localStorage.setItem(DEMO_USER_STORAGE_KEY, JSON.stringify(demoUser));
    notifyDemoAuth(demoUser);
    return demoUser;
  }

  try {
    const credential = await createUserWithEmailAndPassword(
      auth,
      emailCheck.normalizedEmail,
      password
    );
    if (cleanName) {
      await updateProfile(credential.user, { displayName: cleanName });
    }
    return credential.user;
  } catch (error) {
    throw new Error(translateFirebaseError(error));
  }
}

/**
 * Connecte un étudiant existant via Firebase Authentication.
 * @param {{ email: string, password: string }} payload
 */
export async function loginStudent({ email, password }) {
  const emailCheck = validateUniversityEmail(email);
  if (!emailCheck.valid) {
    throw new Error(emailCheck.error);
  }

  if (!password) {
    throw new Error('Veuillez saisir votre mot de passe.');
  }

  if (!isFirebaseConfigured) {
    const demoUser = {
      uid: `demo_${btoa(emailCheck.normalizedEmail).replace(/[^a-zA-Z0-9]/g, '').slice(0, 12)}`,
      email: emailCheck.normalizedEmail,
      displayName: emailCheck.normalizedEmail.split('@')[0]
    };
    localStorage.setItem(DEMO_USER_STORAGE_KEY, JSON.stringify(demoUser));
    notifyDemoAuth(demoUser);
    return demoUser;
  }

  try {
    const credential = await signInWithEmailAndPassword(
      auth,
      emailCheck.normalizedEmail,
      password
    );
    return credential.user;
  } catch (error) {
    throw new Error(translateFirebaseError(error));
  }
}

/**
 * Déconnecte l'étudiant courant.
 */
export async function logoutStudent() {
  if (!isFirebaseConfigured) {
    localStorage.removeItem(DEMO_USER_STORAGE_KEY);
    notifyDemoAuth(null);
    return;
  }
  await signOut(auth);
}

/**
 * S'abonne en temps réel à l'état d'authentification.
 * @param {(user: object | null) => void} callback
 * @returns {() => void} Fonction de désabonnement.
 */
export function subscribeToAuthState(callback) {
  if (!isFirebaseConfigured) {
    demoAuthListeners.add(callback);
    callback(getDemoUser());
    return () => demoAuthListeners.delete(callback);
  }
  return onAuthStateChanged(auth, callback);
}

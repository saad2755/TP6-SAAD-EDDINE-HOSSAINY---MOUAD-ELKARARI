import { ref, computed } from 'vue';
import {
  subscribeToAuthState,
  registerStudent,
  loginStudent,
  logoutStudent
} from '@/services/authService';

const currentUser = ref(null);
const authLoading = ref(true);
let unsubscribeAuth = null;

/**
 * Initialise l'écoute unique de l'état d'authentification.
 */
function ensureAuthListener() {
  if (unsubscribeAuth) return;
  unsubscribeAuth = subscribeToAuthState((user) => {
    currentUser.value = user;
    authLoading.value = false;
  });
}

/**
 * Composable d'authentification pour les composants Vue.
 */
export function useAuth() {
  ensureAuthListener();

  const isAuthenticated = computed(() => Boolean(currentUser.value));
  const studentDisplayName = computed(() => {
    if (!currentUser.value) return '';
    return (
      currentUser.value.displayName ||
      currentUser.value.email?.split('@')[0] ||
      'Étudiant'
    );
  });

  return {
    currentUser,
    authLoading,
    isAuthenticated,
    studentDisplayName,
    register: registerStudent,
    login: loginStudent,
    logout: logoutStudent
  };
}

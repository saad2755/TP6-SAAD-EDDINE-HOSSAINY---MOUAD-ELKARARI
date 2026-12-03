import { ref } from 'vue';

const toasts = ref([]);
let nextToastId = 1;

/**
 * Composable léger pour afficher des notifications toast accessibles.
 */
export function useToast() {
  function showToast(message, type = 'info', duration = 4000) {
    const id = nextToastId++;
    toasts.value.push({ id, message, type });
    if (duration > 0) {
      setTimeout(() => {
        dismissToast(id);
      }, duration);
    }
  }

  function dismissToast(id) {
    toasts.value = toasts.value.filter((t) => t.id !== id);
  }

  return {
    toasts,
    showToast,
    dismissToast
  };
}

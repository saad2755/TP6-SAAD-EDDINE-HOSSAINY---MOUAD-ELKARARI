<script setup>
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-vue-next';
import { useToast } from '@/composables/useToast';

const { toasts, dismissToast } = useToast();

const iconByType = {
  success: CheckCircle2,
  error: AlertCircle,
  info: Info
};
</script>

<template>
  <div class="toast-stack" aria-live="polite" aria-atomic="true">
    <TransitionGroup name="toast">
      <div
        v-for="toast in toasts"
        :key="toast.id"
        class="toast-item"
        :class="`toast-${toast.type}`"
        role="status"
      >
        <component :is="iconByType[toast.type] || Info" :size="18" class="toast-icon" />
        <span class="toast-msg">{{ toast.message }}</span>
        <button
          type="button"
          class="toast-close"
          aria-label="Fermer la notification"
          @click="dismissToast(toast.id)"
        >
          <X :size="15" />
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>

<style scoped>
.toast-stack {
  position: fixed;
  bottom: 1.25rem;
  right: 1.25rem;
  z-index: 60;
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  max-width: min(380px, calc(100vw - 2rem));
}

.toast-item {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  padding: 0.8rem 1rem;
  border-radius: var(--radius-md);
  background: var(--bg-surface);
  border: 1px solid var(--border-color);
  box-shadow: var(--shadow-md);
  font-size: 0.88rem;
  font-weight: 500;
}

.toast-success {
  border-left: 4px solid var(--yes-color);
}

.toast-success .toast-icon {
  color: var(--yes-color);
}

.toast-error {
  border-left: 4px solid var(--no-color);
}

.toast-error .toast-icon {
  color: var(--no-color);
}

.toast-info {
  border-left: 4px solid var(--info-text);
}

.toast-info .toast-icon {
  color: var(--info-text);
}

.toast-msg {
  flex: 1;
}

.toast-close {
  background: none;
  border: none;
  color: var(--text-muted);
  cursor: pointer;
  padding: 0.2rem;
  display: inline-flex;
}

.toast-enter-active,
.toast-leave-active {
  transition: all 0.22s ease;
}

.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateY(10px);
}
</style>

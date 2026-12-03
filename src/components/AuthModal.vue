<script setup>
import { ref, watch, computed } from 'vue';
import { X, Mail, Lock, User, GraduationCap } from 'lucide-vue-next';
import { getAllowedEmailDomains } from '@/utils/validators';

const props = defineProps({
  open: {
    type: Boolean,
    required: true
  },
  initialMode: {
    type: String,
    default: 'login'
  },
  onSubmitAuth: {
    type: Function,
    required: true
  }
});

const emit = defineEmits(['close']);

const mode = ref(props.initialMode);
const displayName = ref('');
const email = ref('');
const password = ref('');
const errorMsg = ref('');
const submitting = ref(false);

const allowedDomainsLabel = computed(() =>
  getAllowedEmailDomains()
    .map((d) => `@${d}`)
    .join(', ')
);

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      mode.value = props.initialMode || 'login';
      errorMsg.value = '';
    }
  }
);

watch(
  () => props.initialMode,
  (nextMode) => {
    mode.value = nextMode;
  }
);

function toggleMode(nextMode) {
  mode.value = nextMode;
  errorMsg.value = '';
}

async function handleSubmit() {
  errorMsg.value = '';
  submitting.value = true;
  try {
    await props.onSubmitAuth({
      mode: mode.value,
      email: email.value,
      password: password.value,
      displayName: displayName.value
    });
    password.value = '';
    emit('close');
  } catch (err) {
    errorMsg.value = err.message || "Échec de l'authentification.";
  } finally {
    submitting.value = false;
  }
}
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      @click.self="$emit('close')"
      @keydown.esc="$emit('close')"
    >
      <div class="modal-card">
        <div class="modal-header">
          <div class="modal-badge">
            <GraduationCap :size="18" />
            <span>Espace Étudiant UM6P</span>
          </div>
          <button
            type="button"
            class="icon-btn"
            aria-label="Fermer la fenêtre"
            @click="$emit('close')"
          >
            <X :size="18" />
          </button>
        </div>

        <h2 id="auth-modal-title" class="modal-title">
          {{ mode === 'login' ? 'Connexion à votre compte' : 'Créer un compte étudiant' }}
        </h2>
        <p class="modal-subtitle">
          Utilisez votre adresse e-mail universitaire ({{ allowedDomainsLabel }}).
        </p>

        <div class="mode-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            :aria-selected="mode === 'login'"
            class="tab-btn"
            :class="{ active: mode === 'login' }"
            @click="toggleMode('login')"
          >
            Se connecter
          </button>
          <button
            type="button"
            role="tab"
            :aria-selected="mode === 'register'"
            class="tab-btn"
            :class="{ active: mode === 'register' }"
            @click="toggleMode('register')"
          >
            S'inscrire
          </button>
        </div>

        <form class="auth-form" @submit.prevent="handleSubmit">
          <div v-if="mode === 'register'" class="field">
            <label for="auth-name">Nom complet (optionnel)</label>
            <div class="input-wrap">
              <User :size="16" class="input-icon" />
              <input
                id="auth-name"
                v-model="displayName"
                type="text"
                placeholder="Ex : Salma El Amrani"
                autocomplete="name"
              />
            </div>
          </div>

          <div class="field">
            <label for="auth-email">Adresse e-mail universitaire</label>
            <div class="input-wrap">
              <Mail :size="16" class="input-icon" />
              <input
                id="auth-email"
                v-model="email"
                type="email"
                required
                placeholder="prenom.nom@um6p.ma"
                autocomplete="email"
              />
            </div>
          </div>

          <div class="field">
            <label for="auth-password">Mot de passe</label>
            <div class="input-wrap">
              <Lock :size="16" class="input-icon" />
              <input
                id="auth-password"
                v-model="password"
                type="password"
                required
                minlength="6"
                placeholder="6 caractères minimum"
                :autocomplete="mode === 'login' ? 'current-password' : 'new-password'"
              />
            </div>
          </div>

          <p v-if="errorMsg" class="error-banner" role="alert">
            {{ errorMsg }}
          </p>

          <button type="submit" class="btn btn-primary submit-btn" :disabled="submitting">
            {{
              submitting
                ? 'Traitement en cours...'
                : mode === 'login'
                  ? 'Se connecter'
                  : 'Créer mon compte'
            }}
          </button>
        </form>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 50;
  background: rgba(28, 25, 23, 0.55);
  backdrop-filter: blur(4px);
  display: grid;
  place-items: center;
  padding: 1rem;
}

.modal-card {
  width: 100%;
  max-width: 440px;
  background: var(--bg-surface);
  border-radius: var(--radius-lg);
  padding: 1.5rem;
  box-shadow: var(--shadow-lg);
  border: 1px solid var(--border-color);
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 0.75rem;
}

.modal-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.28rem 0.65rem;
  border-radius: 999px;
  background: var(--brand-soft);
  color: var(--brand-primary);
  font-size: 0.78rem;
  font-weight: 700;
}

.icon-btn {
  background: none;
  border: none;
  color: var(--text-muted);
  cursor: pointer;
  padding: 0.3rem;
  border-radius: 8px;
}

.icon-btn:hover {
  background: var(--bg-subtle);
  color: var(--text-primary);
}

.modal-title {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 800;
}

.modal-subtitle {
  margin: 0.3rem 0 1rem;
  font-size: 0.85rem;
  color: var(--text-secondary);
}

.mode-tabs {
  display: grid;
  grid-template-columns: 1fr 1fr;
  background: var(--bg-subtle);
  padding: 0.25rem;
  border-radius: var(--radius-sm);
  margin-bottom: 1.1rem;
}

.tab-btn {
  border: none;
  background: transparent;
  padding: 0.5rem;
  border-radius: 6px;
  font-size: 0.88rem;
  font-weight: 600;
  color: var(--text-secondary);
  cursor: pointer;
}

.tab-btn.active {
  background: var(--bg-surface);
  color: var(--text-primary);
  box-shadow: var(--shadow-sm);
}

.auth-form {
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
}

.field label {
  display: block;
  font-size: 0.82rem;
  font-weight: 600;
  margin-bottom: 0.35rem;
  color: var(--text-primary);
}

.input-wrap {
  position: relative;
  display: flex;
  align-items: center;
}

.input-icon {
  position: absolute;
  left: 0.75rem;
  color: var(--text-muted);
  pointer-events: none;
}

.input-wrap input {
  width: 100%;
  padding: 0.62rem 0.75rem 0.62rem 2.35rem;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  font-size: 0.92rem;
  background: var(--bg-surface);
  color: var(--text-primary);
}

.error-banner {
  margin: 0;
  padding: 0.65rem 0.8rem;
  border-radius: var(--radius-sm);
  background: var(--no-bg);
  color: var(--no-color);
  font-size: 0.84rem;
  font-weight: 500;
}

.submit-btn {
  width: 100%;
  padding: 0.7rem 1rem;
  margin-top: 0.25rem;
}
</style>

<script setup>
import { ref, reactive } from 'vue';
import { X, CalendarPlus } from 'lucide-vue-next';

const props = defineProps({
  open: {
    type: Boolean,
    required: true
  },
  onCreateEvent: {
    type: Function,
    required: true
  }
});

const emit = defineEmits(['close']);

const form = reactive({
  title: '',
  description: '',
  date: '',
  img: '',
  isFree: true,
  Price: 0
});

const errorMsg = ref('');
const submitting = ref(false);

function resetForm() {
  form.title = '';
  form.description = '';
  form.date = '';
  form.img = '';
  form.isFree = true;
  form.Price = 0;
  errorMsg.value = '';
}

async function handleSubmit() {
  errorMsg.value = '';
  if (!form.title.trim() || !form.description.trim() || !form.date) {
    errorMsg.value = 'Veuillez remplir le titre, la description et la date.';
    return;
  }

  submitting.value = true;
  try {
    await props.onCreateEvent({ ...form });
    resetForm();
    emit('close');
  } catch (err) {
    errorMsg.value = err.message || "Impossible de créer l'événement.";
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
      aria-labelledby="create-event-title"
      @click.self="$emit('close')"
      @keydown.esc="$emit('close')"
    >
      <div class="modal-card">
        <div class="modal-header">
          <div class="modal-badge">
            <CalendarPlus :size="16" />
            <span>Nouvel événement</span>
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

        <h2 id="create-event-title" class="modal-title">Proposer un événement</h2>
        <p class="modal-subtitle">
          Les étudiants pourront voter Yes ou No en temps réel dès la publication.
        </p>

        <form class="event-form" @submit.prevent="handleSubmit">
          <div class="field">
            <label for="ev-title">Titre de l'événement</label>
            <input
              id="ev-title"
              v-model="form.title"
              type="text"
              required
              placeholder="Ex : Concert de fin d'année"
            />
          </div>

          <div class="field">
            <label for="ev-desc">Description</label>
            <textarea
              id="ev-desc"
              v-model="form.description"
              rows="3"
              required
              placeholder="Décrivez brièvement l'événement..."
            ></textarea>
          </div>

          <div class="field-row">
            <div class="field">
              <label for="ev-date">Date et heure</label>
              <input id="ev-date" v-model="form.date" type="datetime-local" required />
            </div>

            <div class="field">
              <label for="ev-price">Tarif (MAD)</label>
              <input
                id="ev-price"
                v-model.number="form.Price"
                type="number"
                min="0"
                :disabled="form.isFree"
                placeholder="0"
              />
            </div>
          </div>

          <label class="checkbox-row">
            <input v-model="form.isFree" type="checkbox" />
            <span>Événement gratuit pour les étudiants</span>
          </label>

          <div class="field">
            <label for="ev-img">URL de l'image (optionnel)</label>
            <input
              id="ev-img"
              v-model="form.img"
              type="url"
              placeholder="https://images.unsplash.com/..."
            />
          </div>

          <p v-if="errorMsg" class="error-banner" role="alert">{{ errorMsg }}</p>

          <div class="actions-row">
            <button type="button" class="btn btn-secondary" @click="$emit('close')">
              Annuler
            </button>
            <button type="submit" class="btn btn-primary" :disabled="submitting">
              {{ submitting ? 'Publication...' : "Publier l'événement" }}
            </button>
          </div>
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
  max-width: 500px;
  background: var(--bg-surface);
  border-radius: var(--radius-lg);
  padding: 1.5rem;
  box-shadow: var(--shadow-lg);
  border: 1px solid var(--border-color);
  max-height: 92vh;
  overflow-y: auto;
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

.modal-title {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 800;
}

.modal-subtitle {
  margin: 0.25rem 0 1rem;
  font-size: 0.85rem;
  color: var(--text-secondary);
}

.event-form {
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
}

.field label {
  display: block;
  font-size: 0.82rem;
  font-weight: 600;
  margin-bottom: 0.3rem;
}

.field input,
.field textarea {
  width: 100%;
  padding: 0.6rem 0.75rem;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  font-size: 0.9rem;
  background: var(--bg-surface);
  color: var(--text-primary);
}

.field-row {
  display: grid;
  grid-template-columns: 1fr;
  gap: 0.75rem;
}

@media (min-width: 480px) {
  .field-row {
    grid-template-columns: 1.4fr 1fr;
  }
}

.checkbox-row {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.88rem;
  font-weight: 500;
  cursor: pointer;
}

.error-banner {
  margin: 0;
  padding: 0.65rem 0.8rem;
  border-radius: var(--radius-sm);
  background: var(--no-bg);
  color: var(--no-color);
  font-size: 0.84rem;
}

.actions-row {
  display: flex;
  justify-content: flex-end;
  gap: 0.6rem;
  margin-top: 0.35rem;
}
</style>

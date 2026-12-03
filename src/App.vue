<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import {
  Search,
  Sparkles,
  Database,
  Radio,
  AlertTriangle,
  CalendarX2
} from 'lucide-vue-next';

import AppNavbar from '@/components/AppNavbar.vue';
import EventCard from '@/components/EventCard.vue';
import AuthModal from '@/components/AuthModal.vue';
import CreateEventModal from '@/components/CreateEventModal.vue';
import ToastContainer from '@/components/ToastContainer.vue';

import { useAuth } from '@/composables/useAuth';
import { useEvents } from '@/composables/useEvents';
import { useToast } from '@/composables/useToast';
import { isFirebaseConfigured } from '@/firebase/config';

const {
  currentUser,
  isAuthenticated,
  studentDisplayName,
  register,
  login,
  logout
} = useAuth();

const {
  events,
  userVotes,
  loadingEvents,
  eventsError,
  votingEventId,
  startListeners,
  cleanupListeners,
  submitVote,
  createEvent,
  seedSampleEvents
} = useEvents(currentUser);

const { showToast } = useToast();

const authModalOpen = ref(false);
const authModalMode = ref('login');
const createModalOpen = ref(false);
const searchQuery = ref('');
const activeFilter = ref('all');
const seeding = ref(false);

onMounted(() => {
  startListeners();
});

onUnmounted(() => {
  cleanupListeners();
});

const totalVotesCast = computed(() =>
  events.value.reduce((acc, ev) => acc + (ev.yesVotes || 0) + (ev.noVotes || 0), 0)
);

const userVotesCount = computed(() => Object.keys(userVotes.value).length);

const filteredEvents = computed(() => {
  const queryText = searchQuery.value.trim().toLowerCase();

  return events.value.filter((ev) => {
    if (queryText) {
      const hay = `${ev.title} ${ev.description}`.toLowerCase();
      if (!hay.includes(queryText)) return false;
    }

    switch (activeFilter.value) {
      case 'free':
        return ev.isFree;
      case 'paid':
        return !ev.isFree;
      case 'voted':
        return Boolean(userVotes.value[ev.id]);
      case 'pending':
        return !userVotes.value[ev.id];
      default:
        return true;
    }
  });
});

function openAuthModal(mode = 'login') {
  authModalMode.value = mode;
  authModalOpen.value = true;
}

async function handleAuthSubmit({ mode, email, password, displayName }) {
  if (mode === 'register') {
    await register({ email, password, displayName });
    showToast('Compte étudiant créé et connecté avec succès !', 'success');
  } else {
    await login({ email, password });
    showToast('Connexion réussie. Bon vote !', 'success');
  }
}

async function handleLogout() {
  await logout();
  activeFilter.value = 'all';
  showToast('Vous êtes déconnecté.', 'info');
}

async function handleVote({ eventId, choice }) {
  try {
    await submitVote(eventId, choice);
    showToast(
      `Votre vote « ${choice === 'yes' ? 'Yes' : 'No'} » a bien été enregistré.`,
      'success'
    );
  } catch (err) {
    showToast(err.message || 'Impossible de voter.', 'error');
  }
}

async function handleCreateEvent(payload) {
  await createEvent(payload);
  showToast('Événement publié dans la liste !', 'success');
}

async function handleSeedEvents() {
  if (!isAuthenticated.value && isFirebaseConfigured) {
    openAuthModal('login');
    showToast('Connectez-vous d’abord pour initialiser les événements Firestore.', 'info');
    return;
  }
  seeding.value = true;
  try {
    const count = await seedSampleEvents();
    showToast(`${count} événements d'exemple ajoutés avec succès.`, 'success');
  } catch (err) {
    showToast(err.message || 'Erreur lors du chargement des exemples.', 'error');
  } finally {
    seeding.value = false;
  }
}
</script>

<template>
  <div class="app-shell">
    <AppNavbar
      :is-authenticated="isAuthenticated"
      :student-name="studentDisplayName"
      :student-email="currentUser?.email || ''"
      @open-auth="openAuthModal"
      @open-create="createModalOpen = true"
      @logout="handleLogout"
    />

    <main class="container main-content">
      <div v-if="!isFirebaseConfigured" class="config-banner" role="status">
        <AlertTriangle :size="18" class="banner-icon" />
        <div>
          <strong>Mode aperçu local actif :</strong> renseignez vos clés Firebase dans un fichier
          <code>.env</code> (à partir de <code>.env.example</code>) pour activer Firebase
          Authentication et Firestore en temps réel.
        </div>
      </div>

      <section class="hero-section">
        <div class="hero-text">
          <div class="live-badge">
            <Radio :size="14" />
            <span>{{ isFirebaseConfigured ? 'Firestore Temps Réel' : 'Aperçu Interactif' }}</span>
          </div>
          <h1>Votez pour les prochains événements du campus UM6P</h1>
          <p>
            Connectez-vous avec votre adresse e-mail universitaire pour exprimer votre avis
            (<strong>Yes</strong> ou <strong>No</strong>) sur chaque événement proposé. Un seul vote
            par étudiant et par événement.
          </p>
        </div>

        <div class="hero-stats">
          <div class="stat-box">
            <span class="stat-value">{{ events.length }}</span>
            <span class="stat-label">Événements</span>
          </div>
          <div class="stat-box">
            <span class="stat-value">{{ totalVotesCast }}</span>
            <span class="stat-label">Votes exprimés</span>
          </div>
          <div v-if="isAuthenticated" class="stat-box stat-highlight">
            <span class="stat-value">{{ userVotesCount }}</span>
            <span class="stat-label">Mes votes</span>
          </div>
        </div>
      </section>

      <section class="toolbar" aria-label="Recherche et filtres">
        <div class="search-box">
          <Search :size="16" class="search-icon" aria-hidden="true" />
          <label for="event-search" class="sr-only">Rechercher un événement</label>
          <input
            id="event-search"
            v-model="searchQuery"
            type="search"
            placeholder="Rechercher un événement..."
          />
        </div>

        <div class="filter-pills" role="group" aria-label="Filtrer les événements">
          <button
            type="button"
            class="pill-btn"
            :class="{ active: activeFilter === 'all' }"
            @click="activeFilter = 'all'"
          >
            Tous
          </button>
          <button
            type="button"
            class="pill-btn"
            :class="{ active: activeFilter === 'free' }"
            @click="activeFilter = 'free'"
          >
            Gratuits
          </button>
          <button
            type="button"
            class="pill-btn"
            :class="{ active: activeFilter === 'paid' }"
            @click="activeFilter = 'paid'"
          >
            Payants
          </button>
          <button
            v-if="isAuthenticated"
            type="button"
            class="pill-btn"
            :class="{ active: activeFilter === 'pending' }"
            @click="activeFilter = 'pending'"
          >
            À voter
          </button>
          <button
            v-if="isAuthenticated"
            type="button"
            class="pill-btn"
            :class="{ active: activeFilter === 'voted' }"
            @click="activeFilter = 'voted'"
          >
            Déjà votés
          </button>
        </div>
      </section>

      <div v-if="eventsError" class="error-state" role="alert">
        <AlertTriangle :size="20" />
        <span>{{ eventsError }}</span>
      </div>

      <div v-else-if="loadingEvents" class="events-grid" aria-busy="true">
        <div v-for="n in 3" :key="n" class="skeleton-card"></div>
      </div>

      <div v-else-if="events.length === 0" class="empty-state">
        <Database :size="36" class="empty-icon" />
        <h2>Aucun événement dans la base</h2>
        <p>
          La collection Firestore <code>Events</code> est actuellement vide. Vous pouvez charger les
          événements d'exemple pour démarrer immédiatement.
        </p>
        <button
          type="button"
          class="btn btn-primary"
          :disabled="seeding"
          @click="handleSeedEvents"
        >
          <Sparkles :size="16" />
          <span>{{ seeding ? 'Chargement...' : "Charger des événements d'exemple" }}</span>
        </button>
      </div>

      <div v-else-if="filteredEvents.length === 0" class="empty-state">
        <CalendarX2 :size="36" class="empty-icon" />
        <h2>Aucun événement ne correspond à votre recherche</h2>
        <p>Modifiez votre recherche ou réinitialisez les filtres actifs.</p>
        <button
          type="button"
          class="btn btn-secondary"
          @click="
            searchQuery = '';
            activeFilter = 'all';
          "
        >
          Réinitialiser les filtres
        </button>
      </div>

      <section v-else class="events-grid" aria-label="Liste des événements">
        <EventCard
          v-for="event in filteredEvents"
          :key="event.id"
          :event="event"
          :user-vote="userVotes[event.id] || null"
          :is-authenticated="isAuthenticated"
          :is-voting="votingEventId === event.id"
          @vote="handleVote"
          @require-auth="openAuthModal('login')"
        />
      </section>
    </main>

    <footer class="app-footer">
      <div class="container footer-inner">
        <span>UM6P Events — Plateforme de vote étudiant (Vue.js & Firebase)</span>
        <span>TP-6 • ENSA Safi / Dept. IRT</span>
      </div>
    </footer>

    <AuthModal
      :open="authModalOpen"
      :initial-mode="authModalMode"
      :on-submit-auth="handleAuthSubmit"
      @close="authModalOpen = false"
    />

    <CreateEventModal
      :open="createModalOpen"
      :on-create-event="handleCreateEvent"
      @close="createModalOpen = false"
    />

    <ToastContainer />
  </div>
</template>

<style scoped>
.app-shell {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.main-content {
  flex: 1;
  padding-top: 1.5rem;
  padding-bottom: 3rem;
}

.config-banner {
  display: flex;
  align-items: flex-start;
  gap: 0.7rem;
  padding: 0.85rem 1rem;
  margin-bottom: 1.25rem;
  border-radius: var(--radius-md);
  background: #fffbeb;
  border: 1px solid #fde68a;
  color: #92400e;
  font-size: 0.86rem;
}

.banner-icon {
  flex-shrink: 0;
  margin-top: 0.1rem;
}

.config-banner code {
  background: rgba(146, 64, 14, 0.1);
  padding: 0.1rem 0.35rem;
  border-radius: 4px;
  font-size: 0.82rem;
}

.hero-section {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  padding: 1.5rem;
  margin-bottom: 1.5rem;
  background: var(--bg-surface);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
}

@media (min-width: 768px) {
  .hero-section {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    padding: 2rem;
  }
}

.hero-text {
  max-width: 640px;
}

.live-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.25rem 0.65rem;
  border-radius: 999px;
  background: var(--yes-bg);
  color: var(--yes-color);
  font-size: 0.76rem;
  font-weight: 700;
  margin-bottom: 0.65rem;
}

.hero-text h1 {
  margin: 0 0 0.5rem;
  font-size: clamp(1.35rem, 2.5vw, 1.9rem);
  font-weight: 800;
  letter-spacing: -0.02em;
  line-height: 1.2;
}

.hero-text p {
  margin: 0;
  color: var(--text-secondary);
  font-size: 0.95rem;
}

.hero-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(105px, 1fr));
  gap: 0.75rem;
  flex-shrink: 0;
}

.stat-box {
  padding: 0.85rem 1rem;
  border-radius: var(--radius-md);
  background: var(--bg-subtle);
  text-align: center;
}

.stat-highlight {
  background: var(--brand-soft);
  color: var(--brand-primary);
}

.stat-value {
  display: block;
  font-size: 1.45rem;
  font-weight: 800;
  line-height: 1.15;
}

.stat-label {
  font-size: 0.76rem;
  font-weight: 600;
  color: var(--text-secondary);
}

.toolbar {
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
  margin-bottom: 1.5rem;
}

@media (min-width: 768px) {
  .toolbar {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
  }
}

.search-box {
  position: relative;
  flex: 1;
  max-width: 380px;
}

.search-icon {
  position: absolute;
  left: 0.8rem;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-muted);
  pointer-events: none;
}

.search-box input {
  width: 100%;
  padding: 0.6rem 0.85rem 0.6rem 2.35rem;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  background: var(--bg-surface);
  font-size: 0.9rem;
}

.filter-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
}

.pill-btn {
  border: 1px solid var(--border-color);
  background: var(--bg-surface);
  color: var(--text-secondary);
  padding: 0.45rem 0.85rem;
  border-radius: 999px;
  font-size: 0.84rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s ease;
}

.pill-btn:hover {
  background: var(--bg-subtle);
}

.pill-btn.active {
  background: var(--text-primary);
  border-color: var(--text-primary);
  color: #ffffff;
}

.events-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1.25rem;
}

@media (min-width: 640px) {
  .events-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (min-width: 1024px) {
  .events-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.skeleton-card {
  height: 360px;
  border-radius: var(--radius-lg);
  background: linear-gradient(90deg, #eceae4 25%, #f5f4f0 50%, #eceae4 75%);
  background-size: 200% 100%;
  animation: shimmer 1.3s infinite;
}

@keyframes shimmer {
  0% {
    background-position: 200% 0;
  }
  100% {
    background-position: -200% 0;
  }
}

.empty-state,
.error-state {
  text-align: center;
  padding: 3rem 1.5rem;
  background: var(--bg-surface);
  border: 1px dashed var(--border-color);
  border-radius: var(--radius-lg);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.65rem;
}

.empty-state h2 {
  margin: 0;
  font-size: 1.15rem;
}

.empty-state p {
  margin: 0 0 0.5rem;
  max-width: 480px;
  color: var(--text-secondary);
  font-size: 0.92rem;
}

.empty-icon {
  color: var(--text-muted);
}

.error-state {
  color: var(--no-color);
  border-color: #fecaca;
}

.app-footer {
  border-top: 1px solid var(--border-color);
  background: var(--bg-surface);
  padding: 1rem 0;
  font-size: 0.82rem;
  color: var(--text-muted);
}

.footer-inner {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  align-items: center;
  justify-content: space-between;
}

@media (min-width: 640px) {
  .footer-inner {
    flex-direction: row;
  }
}
</style>

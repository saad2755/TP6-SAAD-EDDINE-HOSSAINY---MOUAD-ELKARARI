<script setup>
import { Vote, LogIn, LogOut, Plus, UserCheck } from 'lucide-vue-next';

defineProps({
  isAuthenticated: {
    type: Boolean,
    required: true
  },
  studentName: {
    type: String,
    default: ''
  },
  studentEmail: {
    type: String,
    default: ''
  }
});

defineEmits(['open-auth', 'open-create', 'logout']);
</script>

<template>
  <header class="navbar">
    <div class="container navbar-inner">
      <div class="brand">
        <div class="brand-logo" aria-hidden="true">
          <Vote :size="20" />
        </div>
        <div>
          <span class="brand-title">UM6P Events</span>
          <span class="brand-subtitle">Vote étudiant en temps réel</span>
        </div>
      </div>

      <nav class="nav-actions" aria-label="Actions principales">
        <template v-if="isAuthenticated">
          <div class="user-pill" :title="studentEmail">
            <UserCheck :size="15" />
            <span class="user-name">{{ studentName }}</span>
          </div>

          <button type="button" class="btn btn-secondary" @click="$emit('open-create')">
            <Plus :size="16" />
            <span class="hide-xs">Proposer</span>
          </button>

          <button
            type="button"
            class="btn btn-ghost"
            aria-label="Se déconnecter"
            @click="$emit('logout')"
          >
            <LogOut :size="16" />
            <span class="hide-sm">Déconnexion</span>
          </button>
        </template>

        <template v-else>
          <button type="button" class="btn btn-primary" @click="$emit('open-auth', 'login')">
            <LogIn :size="16" />
            <span>Connexion étudiant</span>
          </button>
        </template>
      </nav>
    </div>
  </header>
</template>

<style scoped>
.navbar {
  position: sticky;
  top: 0;
  z-index: 30;
  background: rgba(255, 255, 255, 0.92);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid var(--border-color);
}

.navbar-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  min-height: 64px;
}

.brand {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.brand-logo {
  width: 38px;
  height: 38px;
  border-radius: 10px;
  background: linear-gradient(135deg, var(--brand-primary), #ea580c);
  color: #ffffff;
  display: grid;
  place-items: center;
  flex-shrink: 0;
}

.brand-title {
  display: block;
  font-weight: 800;
  font-size: 1.05rem;
  letter-spacing: -0.02em;
}

.brand-subtitle {
  display: block;
  font-size: 0.75rem;
  color: var(--text-muted);
}

.nav-actions {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.user-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.35rem 0.75rem;
  border-radius: 999px;
  background: var(--bg-subtle);
  color: var(--text-primary);
  font-size: 0.85rem;
  font-weight: 600;
  max-width: 180px;
}

.user-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.hide-xs,
.hide-sm {
  display: none;
}

@media (min-width: 480px) {
  .hide-xs {
    display: inline;
  }
}

@media (min-width: 640px) {
  .hide-sm {
    display: inline;
  }
}
</style>

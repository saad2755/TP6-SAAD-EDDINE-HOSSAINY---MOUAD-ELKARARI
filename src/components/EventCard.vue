<script setup>
import { computed, ref } from 'vue';
import { Calendar, ThumbsUp, ThumbsDown, CheckCircle2, Lock } from 'lucide-vue-next';
import { formatEventDate, computeVoteStats, formatEventPrice } from '@/utils/formatters';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=900&q=80';

const props = defineProps({
  event: {
    type: Object,
    required: true
  },
  userVote: {
    type: String,
    default: null
  },
  isAuthenticated: {
    type: Boolean,
    required: true
  },
  isVoting: {
    type: Boolean,
    default: false
  }
});

const emit = defineEmits(['vote', 'require-auth']);

const imageFailed = ref(false);

const formattedDate = computed(() => formatEventDate(props.event.date));
const priceLabel = computed(() => formatEventPrice(props.event.isFree, props.event.Price));
const voteStats = computed(() =>
  computeVoteStats(props.event.yesVotes, props.event.noVotes)
);
const hasVoted = computed(() => props.userVote === 'yes' || props.userVote === 'no');
const imageSrc = computed(() =>
  !imageFailed.value && props.event.img ? props.event.img : FALLBACK_IMAGE
);

function handleVoteClick(choice) {
  if (!props.isAuthenticated) {
    emit('require-auth');
    return;
  }
  if (hasVoted.value || props.isVoting) {
    return;
  }
  emit('vote', { eventId: props.event.id, choice });
}
</script>

<template>
  <article class="event-card">
    <div class="card-media">
      <img
        :src="imageSrc"
        :alt="event.title"
        loading="lazy"
        @error="imageFailed = true"
      />
      <span class="price-badge" :class="event.isFree ? 'badge-free' : 'badge-paid'">
        {{ priceLabel }}
      </span>
      <span v-if="hasVoted" class="voted-badge">
        <CheckCircle2 :size="14" />
        Voté {{ userVote === 'yes' ? 'Yes' : 'No' }}
      </span>
    </div>

    <div class="card-body">
      <div class="event-date">
        <Calendar :size="14" aria-hidden="true" />
        <time :datetime="event.date">{{ formattedDate }}</time>
      </div>

      <h3 class="event-title">{{ event.title }}</h3>
      <p class="event-desc">{{ event.description }}</p>

      <div class="vote-stats" aria-label="Résultats des votes en temps réel">
        <div class="stats-header">
          <span class="stat-yes">Yes : {{ event.yesVotes }} ({{ voteStats.yesPercent }}%)</span>
          <span class="stat-total">{{ voteStats.total }} vote{{ voteStats.total > 1 ? 's' : '' }}</span>
          <span class="stat-no">No : {{ event.noVotes }} ({{ voteStats.noPercent }}%)</span>
        </div>

        <div class="progress-track" role="progressbar" :aria-valuenow="voteStats.yesPercent" aria-valuemin="0" aria-valuemax="100">
          <div
            class="progress-yes"
            :style="{ width: `${voteStats.total === 0 ? 50 : voteStats.yesPercent}%` }"
          ></div>
        </div>
      </div>

      <div class="vote-actions">
        <button
          type="button"
          class="vote-btn vote-yes"
          :class="{ selected: userVote === 'yes' }"
          :disabled="hasVoted || isVoting"
          :aria-pressed="userVote === 'yes'"
          @click="handleVoteClick('yes')"
        >
          <ThumbsUp :size="16" />
          <span>Yes</span>
          <span class="count-chip">{{ event.yesVotes }}</span>
        </button>

        <button
          type="button"
          class="vote-btn vote-no"
          :class="{ selected: userVote === 'no' }"
          :disabled="hasVoted || isVoting"
          :aria-pressed="userVote === 'no'"
          @click="handleVoteClick('no')"
        >
          <ThumbsDown :size="16" />
          <span>No</span>
          <span class="count-chip">{{ event.noVotes }}</span>
        </button>
      </div>

      <p v-if="!isAuthenticated" class="auth-hint">
        <Lock :size="13" aria-hidden="true" />
        <button type="button" class="link-btn" @click="$emit('require-auth')">
          Connectez-vous avec votre e-mail universitaire pour voter
        </button>
      </p>
      <p v-else-if="hasVoted" class="voted-hint">
        Votre vote (« {{ userVote === 'yes' ? 'Yes' : 'No' }} ») est enregistré de manière unique.
      </p>
    </div>
  </article>
</template>

<style scoped>
.event-card {
  display: flex;
  flex-direction: column;
  background: var(--bg-surface);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-lg);
  overflow: hidden;
  box-shadow: var(--shadow-sm);
  transition: transform 0.18s ease, box-shadow 0.18s ease;
}

.event-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
}

.card-media {
  position: relative;
  aspect-ratio: 16 / 9;
  background: var(--bg-subtle);
  overflow: hidden;
}

.card-media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.price-badge {
  position: absolute;
  top: 0.75rem;
  left: 0.75rem;
  padding: 0.25rem 0.65rem;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 700;
  backdrop-filter: blur(6px);
}

.badge-free {
  background: rgba(220, 252, 231, 0.94);
  color: var(--yes-color);
}

.badge-paid {
  background: rgba(255, 255, 255, 0.94);
  color: var(--text-primary);
}

.voted-badge {
  position: absolute;
  top: 0.75rem;
  right: 0.75rem;
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  padding: 0.25rem 0.65rem;
  border-radius: 999px;
  background: rgba(28, 25, 23, 0.84);
  color: #ffffff;
  font-size: 0.75rem;
  font-weight: 600;
}

.card-body {
  display: flex;
  flex-direction: column;
  flex: 1;
  padding: 1.15rem;
}

.event-date {
  display: inline-flex;
  align-items: center;
  gap: 0.38rem;
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--brand-primary);
  margin-bottom: 0.4rem;
}

.event-title {
  margin: 0 0 0.45rem;
  font-size: 1.12rem;
  font-weight: 700;
  line-height: 1.3;
}

.event-desc {
  margin: 0 0 1.1rem;
  font-size: 0.9rem;
  color: var(--text-secondary);
  flex: 1;
}

.vote-stats {
  margin-bottom: 0.9rem;
}

.stats-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.78rem;
  font-weight: 600;
  margin-bottom: 0.35rem;
}

.stat-yes {
  color: var(--yes-color);
}

.stat-total {
  color: var(--text-muted);
}

.stat-no {
  color: var(--no-color);
}

.progress-track {
  height: 8px;
  border-radius: 999px;
  background: var(--no-bg);
  overflow: hidden;
}

.progress-yes {
  height: 100%;
  background: var(--yes-color);
  transition: width 0.35s ease;
}

.vote-actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.65rem;
}

.vote-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.45rem;
  padding: 0.62rem 0.8rem;
  border-radius: var(--radius-sm);
  border: 1.5px solid var(--border-color);
  background: var(--bg-surface);
  font-size: 0.92rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.15s ease;
}

.vote-yes {
  color: var(--yes-color);
  border-color: #bbf7d0;
  background: #f0fdf4;
}

.vote-yes:hover:not(:disabled) {
  background: var(--yes-color);
  border-color: var(--yes-color);
  color: #ffffff;
}

.vote-no {
  color: var(--no-color);
  border-color: #fecaca;
  background: #fef2f2;
}

.vote-no:hover:not(:disabled) {
  background: var(--no-color);
  border-color: var(--no-color);
  color: #ffffff;
}

.vote-btn.selected.vote-yes {
  background: var(--yes-color);
  border-color: var(--yes-color);
  color: #ffffff;
}

.vote-btn.selected.vote-no {
  background: var(--no-color);
  border-color: var(--no-color);
  color: #ffffff;
}

.vote-btn:disabled:not(.selected) {
  opacity: 0.52;
  cursor: not-allowed;
}

.count-chip {
  font-size: 0.78rem;
  padding: 0.08rem 0.42rem;
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.08);
}

.auth-hint,
.voted-hint {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  margin: 0.7rem 0 0;
  font-size: 0.78rem;
  color: var(--text-muted);
}

.link-btn {
  background: none;
  border: none;
  padding: 0;
  color: var(--brand-primary);
  font-size: inherit;
  font-weight: 600;
  cursor: pointer;
  text-decoration: underline;
  text-align: left;
}
</style>

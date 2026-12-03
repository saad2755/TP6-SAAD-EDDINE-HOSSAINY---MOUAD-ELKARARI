import { ref, watch } from 'vue';
import {
  subscribeToEvents,
  subscribeToUserVotes,
  castVote,
  createEvent,
  seedSampleEvents
} from '@/services/eventService';

/**
 * Composable de gestion des événements et des votes en temps réel.
 * @param {import('vue').Ref<object | null>} currentUserRef
 */
export function useEvents(currentUserRef) {
  const events = ref([]);
  const userVotes = ref({});
  const loadingEvents = ref(true);
  const eventsError = ref('');
  const votingEventId = ref(null);

  let stopEvents = null;
  let stopVotes = null;

  function startListeners() {
    if (!stopEvents) {
      stopEvents = subscribeToEvents(
        (list) => {
          events.value = list;
          loadingEvents.value = false;
          eventsError.value = '';
        },
        (err) => {
          eventsError.value = err.message;
          loadingEvents.value = false;
        }
      );
    }

    watch(
      currentUserRef,
      (user) => {
        if (stopVotes) {
          stopVotes();
          stopVotes = null;
        }
        if (!user) {
          userVotes.value = {};
          return;
        }
        stopVotes = subscribeToUserVotes(
          user.uid,
          (votesMap) => {
            userVotes.value = votesMap;
          },
          (err) => {
            eventsError.value = err.message;
          }
        );
      },
      { immediate: true }
    );
  }

  function cleanupListeners() {
    if (stopEvents) {
      stopEvents();
      stopEvents = null;
    }
    if (stopVotes) {
      stopVotes();
      stopVotes = null;
    }
  }

  async function submitVote(eventId, choice) {
    const uid = currentUserRef.value?.uid;
    votingEventId.value = eventId;
    try {
      await castVote({ eventId, userId: uid, choice });
    } finally {
      votingEventId.value = null;
    }
  }

  return {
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
  };
}

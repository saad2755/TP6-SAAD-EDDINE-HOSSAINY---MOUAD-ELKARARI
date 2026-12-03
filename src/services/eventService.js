import {
  collection,
  doc,
  addDoc,
  setDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  runTransaction
} from 'firebase/firestore';
import { db, COLLECTIONS, isFirebaseConfigured } from '@/firebase/config';
import { SAMPLE_EVENTS } from '@/data/sampleEvents';
import { translateFirebaseError } from '@/utils/formatters';

const DEMO_EVENTS_KEY = 'um6p_demo_events';
const DEMO_VOTES_KEY = 'um6p_demo_votes';
const demoEventListeners = new Set();
const demoVoteListeners = new Set();

function loadDemoEvents() {
  try {
    const raw = localStorage.getItem(DEMO_EVENTS_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore storage errors
  }
  localStorage.setItem(DEMO_EVENTS_KEY, JSON.stringify(SAMPLE_EVENTS));
  return [...SAMPLE_EVENTS];
}

function saveDemoEvents(events) {
  localStorage.setItem(DEMO_EVENTS_KEY, JSON.stringify(events));
  demoEventListeners.forEach((cb) => cb([...events]));
}

function loadDemoVotes() {
  try {
    const raw = localStorage.getItem(DEMO_VOTES_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveDemoVotes(votesMap) {
  localStorage.setItem(DEMO_VOTES_KEY, JSON.stringify(votesMap));
  demoVoteListeners.forEach(({ userId, callback }) => {
    callback(extractUserVotesMap(votesMap, userId));
  });
}

function extractUserVotesMap(votesMap, userId) {
  const result = {};
  Object.values(votesMap).forEach((entry) => {
    if (entry.userId === userId) {
      result[entry.eventId] = entry.vote;
    }
  });
  return result;
}

/**
 * Normalise un document événement Firestore pour garantir des champs cohérents.
 */
function normalizeEventDoc(id, data) {
  return {
    id,
    img: data.img || '',
    title: data.title || 'Événement sans titre',
    description: data.description || '',
    date: data.date || '',
    isFree: Boolean(data.isFree),
    Price: Number(data.Price ?? data.price ?? 0),
    yesVotes: Number(data.yesVotes ?? 0),
    noVotes: Number(data.noVotes ?? 0),
    createdAt: data.createdAt || '',
    updatedAt: data.updatedAt || ''
  };
}

/**
 * Écoute en temps réel la collection Firestore "Events".
 * @param {(events: Array<object>) => void} onUpdate
 * @param {(error: Error) => void} onError
 * @returns {() => void} Fonction de désabonnement.
 */
export function subscribeToEvents(onUpdate, onError) {
  if (!isFirebaseConfigured) {
    demoEventListeners.add(onUpdate);
    onUpdate(loadDemoEvents());
    return () => demoEventListeners.delete(onUpdate);
  }

  const eventsQuery = query(
    collection(db, COLLECTIONS.EVENTS),
    orderBy('date', 'asc')
  );

  return onSnapshot(
    eventsQuery,
    (snapshot) => {
      const events = snapshot.docs.map((docSnap) =>
        normalizeEventDoc(docSnap.id, docSnap.data())
      );
      onUpdate(events);
    },
    (error) => {
      if (onError) onError(new Error(translateFirebaseError(error)));
    }
  );
}

/**
 * Écoute en temps réel les votes déjà effectués par l'étudiant connecté.
 * Retourne un dictionnaire { [eventId]: 'yes' | 'no' }.
 * @param {string} userId
 * @param {(votesByEvent: Record<string, 'yes' | 'no'>) => void} onUpdate
 * @param {(error: Error) => void} onError
 * @returns {() => void}
 */
export function subscribeToUserVotes(userId, onUpdate, onError) {
  if (!userId) {
    onUpdate({});
    return () => {};
  }

  if (!isFirebaseConfigured) {
    const listener = { userId, callback: onUpdate };
    demoVoteListeners.add(listener);
    onUpdate(extractUserVotesMap(loadDemoVotes(), userId));
    return () => demoVoteListeners.delete(listener);
  }

  const votesQuery = query(
    collection(db, COLLECTIONS.VOTES),
    where('userId', '==', userId)
  );

  return onSnapshot(
    votesQuery,
    (snapshot) => {
      const votesByEvent = {};
      snapshot.docs.forEach((docSnap) => {
        const data = docSnap.data();
        if (data.eventId && (data.vote === 'yes' || data.vote === 'no')) {
          votesByEvent[data.eventId] = data.vote;
        }
      });
      onUpdate(votesByEvent);
    },
    (error) => {
      if (onError) onError(new Error(translateFirebaseError(error)));
    }
  );
}

/**
 * Enregistre le vote ("yes" ou "no") d'un étudiant pour un événement donné.
 * Utilise une transaction Firestore et un ID déterministe `${eventId}_${userId}`
 * pour garantir qu'un étudiant ne puisse voter qu'une seule fois par événement
 * et que les compteurs soient mis à jour atomiquement en temps réel.
 *
 * @param {{ eventId: string, userId: string, choice: 'yes' | 'no' }} params
 */
export async function castVote({ eventId, userId, choice }) {
  if (!userId) {
    throw new Error('Vous devez être connecté avec votre e-mail universitaire pour voter.');
  }
  if (choice !== 'yes' && choice !== 'no') {
    throw new Error('Choix de vote invalide (attendu : "yes" ou "no").');
  }

  const nowIso = new Date().toISOString();
  const voteDocId = `${eventId}_${userId}`;

  if (!isFirebaseConfigured) {
    const votesMap = loadDemoVotes();
    if (votesMap[voteDocId]) {
      throw new Error('Vous avez déjà voté pour cet événement.');
    }

    const events = loadDemoEvents();
    const target = events.find((ev) => ev.id === eventId);
    if (!target) {
      throw new Error('Événement introuvable.');
    }

    votesMap[voteDocId] = {
      eventId,
      userId,
      vote: choice,
      createdAt: nowIso
    };

    if (choice === 'yes') {
      target.yesVotes += 1;
    } else {
      target.noVotes += 1;
    }
    target.updatedAt = nowIso;

    saveDemoVotes(votesMap);
    saveDemoEvents(events);
    return;
  }

  const eventRef = doc(db, COLLECTIONS.EVENTS, eventId);
  const voteRef = doc(db, COLLECTIONS.VOTES, voteDocId);

  try {
    await runTransaction(db, async (transaction) => {
      const [eventSnap, voteSnap] = await Promise.all([
        transaction.get(eventRef),
        transaction.get(voteRef)
      ]);

      if (!eventSnap.exists()) {
        throw new Error('Cet événement est introuvable.');
      }

      if (voteSnap.exists()) {
        throw new Error('Vous avez déjà voté pour cet événement.');
      }

      const eventData = eventSnap.data();
      const nextYes =
        choice === 'yes' ? Number(eventData.yesVotes || 0) + 1 : Number(eventData.yesVotes || 0);
      const nextNo =
        choice === 'no' ? Number(eventData.noVotes || 0) + 1 : Number(eventData.noVotes || 0);

      // Création de la preuve de vote dans la collection Votes
      transaction.set(voteRef, {
        eventId,
        userId,
        vote: choice,
        createdAt: nowIso
      });

      // Mise à jour temps réel des compteurs dans la collection Events
      transaction.update(eventRef, {
        yesVotes: nextYes,
        noVotes: nextNo,
        updatedAt: nowIso
      });
    });
  } catch (error) {
    throw new Error(translateFirebaseError(error));
  }
}

/**
 * Ajoute un nouvel événement dans Firestore (ou en mode démo).
 * @param {{ title: string, description: string, date: string, img?: string, isFree: boolean, Price?: number }} payload
 */
export async function createEvent(payload) {
  const nowIso = new Date().toISOString();
  const isFree = Boolean(payload.isFree);
  const price = isFree ? 0 : Math.max(0, Number(payload.Price) || 0);

  const eventDoc = {
    img:
      payload.img?.trim() ||
      'https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=900&q=80',
    title: payload.title.trim(),
    description: payload.description.trim(),
    date: new Date(payload.date).toISOString(),
    isFree,
    Price: price,
    yesVotes: 0,
    noVotes: 0,
    createdAt: nowIso,
    updatedAt: nowIso
  };

  if (!isFirebaseConfigured) {
    const events = loadDemoEvents();
    const created = { id: `event_${Date.now()}`, ...eventDoc };
    events.push(created);
    saveDemoEvents(events);
    return created;
  }

  try {
    const docRef = await addDoc(collection(db, COLLECTIONS.EVENTS), eventDoc);
    return { id: docRef.id, ...eventDoc };
  } catch (error) {
    throw new Error(translateFirebaseError(error));
  }
}

/**
 * Insère les événements d'exemple dans Firestore si la collection est vide.
 */
export async function seedSampleEvents() {
  if (!isFirebaseConfigured) {
    saveDemoEvents([...SAMPLE_EVENTS]);
    return SAMPLE_EVENTS.length;
  }

  try {
    await Promise.all(
      SAMPLE_EVENTS.map(({ id, ...data }) =>
        setDoc(doc(db, COLLECTIONS.EVENTS, id), data, { merge: true })
      )
    );
    return SAMPLE_EVENTS.length;
  } catch (error) {
    throw new Error(translateFirebaseError(error));
  }
}

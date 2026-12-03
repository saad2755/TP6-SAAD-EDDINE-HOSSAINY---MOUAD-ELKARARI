/**
 * Jeu de données de démonstration conforme au schéma Firestore du TP-6.
 * Utilisé pour initialiser Firestore ("Charger des exemples") ou en mode aperçu local
 * tant que la configuration Firebase (.env) n'est pas renseignée.
 */
export const SAMPLE_EVENTS = [
  {
    id: 'concert-fin-annee',
    img: 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=900&q=80',
    title: "Concert de fin d'année",
    description:
      "Un concert en plein air sur le campus pour célébrer la fin de l'année universitaire avec des artistes étudiants et invités.",
    date: '2026-06-25T19:00:00Z',
    isFree: false,
    Price: 100,
    yesVotes: 100,
    noVotes: 20,
    createdAt: '2026-05-20T12:00:00Z',
    updatedAt: '2026-06-01T15:30:00Z'
  },
  {
    id: 'hackathon-ai-um6p',
    img: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=900&q=80',
    title: 'Hackathon IA & Développement Durable',
    description:
      "48 heures d'innovation en équipe pour concevoir des solutions numériques autour de l'énergie propre et de la gestion de l'eau.",
    date: '2026-05-15T09:00:00Z',
    isFree: true,
    Price: 0,
    yesVotes: 84,
    noVotes: 9,
    createdAt: '2026-04-28T10:00:00Z',
    updatedAt: '2026-05-02T11:20:00Z'
  },
  {
    id: 'tournoi-esport-campus',
    img: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=900&q=80',
    title: 'Tournoi E-Sport Inter-Écoles',
    description:
      'Compétition amicale FIFA, Valorant et League of Legends dans le grand amphithéâtre avec diffusion en direct et lots à gagner.',
    date: '2026-05-29T16:30:00Z',
    isFree: true,
    Price: 0,
    yesVotes: 67,
    noVotes: 31,
    createdAt: '2026-05-01T14:00:00Z',
    updatedAt: '2026-05-03T18:00:00Z'
  },
  {
    id: 'conference-entrepreneuriat',
    img: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=900&q=80',
    title: 'Conférence Start-up & DeepTech',
    description:
      "Rencontre avec des fondateurs marocains et chercheurs pour échanger sur le financement d'amorçage et la création de start-up.",
    date: '2026-06-10T14:00:00Z',
    isFree: false,
    Price: 50,
    yesVotes: 45,
    noVotes: 12,
    createdAt: '2026-05-04T09:30:00Z',
    updatedAt: '2026-05-05T16:45:00Z'
  }
];

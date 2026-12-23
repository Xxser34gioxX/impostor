// src/games/registry.js
import { ImpostorGame } from './impostor';

export const GAMES = [
  {
    id: 'impostor',
    title: 'Juego del Impostor',
    description: 'Descubre quién no sabe la palabra secreta.',
    Component: ImpostorGame,
  },
  // { id: 'pictionary', title: 'Pictionary', description: '...', Component: PictionaryGame },
];
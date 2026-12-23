// src/games/impostor/logic/roles.js
import { randInt } from '../../../componets/lib/random';

export function pickRoundSetup({ players, wordPool, randomImpostors, numImpostors, minImpostors, maxImpostors }) {
  const selectedWord = wordPool[randInt(wordPool.length)];
  const ids = players.map(p => p.id);

  const count = randomImpostors
    ? randInt(maxImpostors - minImpostors + 1) + minImpostors
    : numImpostors;

  const pool = [...ids];
  const impostorIds = [];
  while (impostorIds.length < count && pool.length > 0) {
    const idx = randInt(pool.length);
    impostorIds.push(pool[idx]);
    pool.splice(idx, 1);
  }

  const startingPlayer = players[randInt(players.length)]?.name ?? null;
  return { selectedWord, impostorIds, startingPlayer };
}

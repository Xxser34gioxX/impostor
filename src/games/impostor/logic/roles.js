// src/games/impostor/logic/roles.js
import { randInt } from '../../../componets/lib/random';

export function pickRoundSetup({
  players,
  wordPool,
  questionPool,
  gameMode,
  randomImpostors,
  numImpostors,
  minImpostors,
  maxImpostors,
}) {
  const selectedWord =
    gameMode === "words" ? wordPool[randInt(wordPool.length)] : null;
  const selectedQuestions =
    gameMode === "questions"
      ? questionPool[randInt(questionPool.length)]
      : null;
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

  const startingIndex = randInt(players.length);
  const startingPlayer = players[startingIndex] ?? null;
  const answerOrder = [
    ...players.slice(startingIndex),
    ...players.slice(0, startingIndex),
  ].map((player) => player.id);

  return {
    selectedWord,
    selectedQuestions,
    impostorIds,
    startingPlayer: startingPlayer?.name ?? null,
    answerOrder,
  };
}

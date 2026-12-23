import { randInt } from "../../../componets/lib/random";

export function pickQuestion(questions, previousQuestion) {
  if (!Array.isArray(questions) || questions.length === 0) {
    return "¿Quién se lleva la ronda?";
  }
  if (questions.length === 1) return questions[0];
  const pool = questions.filter((q) => q !== previousQuestion);
  return pool[randInt(pool.length)];
}

export function pickStarterIndex(playersCount) {
  return randInt(Math.max(1, playersCount));
}

export function tallyVotes(players, votesByVoterId) {
  const counts = Object.fromEntries(players.map((p) => [p.id, 0]));
  Object.values(votesByVoterId).forEach((targetId) => {
    if (counts[targetId] !== undefined) counts[targetId] += 1;
  });

  const ranking = players
    .map((p) => ({ ...p, votes: counts[p.id] ?? 0 }))
    .sort((a, b) => b.votes - a.votes || b.roundWins - a.roundWins);

  const maxVotes = ranking[0]?.votes ?? 0;
  const winners = maxVotes > 0 ? ranking.filter((p) => p.votes === maxVotes) : [];

  return { ranking, winners, maxVotes };
}

/**
 * Top 3 jugadores para la ruleta final.
 * Ordena por rondas ganadas y luego por votos de la última ronda.
 */
export function getTopThreeForRoulette(players, lastVotes = {}) {
  return players
    .map((p) => ({
      ...p,
      lastVotes: lastVotes[p.id] ?? 0,
    }))
    .sort((a, b) => b.roundWins - a.roundWins || b.lastVotes - a.lastVotes || a.id - b.id)
    .slice(0, 3);
}

export function pickRouletteWinnerIndex(candidatesCount) {
  return randInt(Math.max(1, candidatesCount));
}
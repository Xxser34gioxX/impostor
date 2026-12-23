import { randInt } from '../../../componets/lib/random';

export function pickQuestion(questions, previousQuestion) {
  if (!questions.length) return '¿Quién se lleva la ronda?';
  if (questions.length === 1) return questions[0];

  const pool = questions.filter(q => q !== previousQuestion);
  return pool[randInt(pool.length)];
}

export function pickStarterIndex(playersCount) {
  return randInt(playersCount);
}

export function tallyVotes(players, votesByVoterId) {
  const counts = Object.fromEntries(players.map(p => [p.id, 0]));

  Object.values(votesByVoterId).forEach(targetId => {
    if (counts[targetId] !== undefined) {
      counts[targetId] += 1;
    }
  });

  const ranking = players
    .map(p => ({ ...p, votes: counts[p.id] ?? 0 }))
    .sort((a, b) => b.votes - a.votes);

  const maxVotes = ranking[0]?.votes ?? 0;
  const winners = maxVotes > 0 ? ranking.filter(p => p.votes === maxVotes) : [];

  return { ranking, winners, maxVotes };
}
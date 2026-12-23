// src/games/impostor/logic/scoring.js
export function applyRoundPoints(players, impostorIds, winner) {
  const impostorSet = new Set(impostorIds);
  return players.map(p => {
    if (winner === 'players') {
      const gain = !impostorSet.has(p.id) && p.alive ? 200 : 0;
      return { ...p, points: p.points + gain, lastGain: gain };
    }
    if (winner === 'impostors') {
      const gain = impostorSet.has(p.id) ? 500 : 0;
      return { ...p, points: p.points + gain, lastGain: gain };
    }
    return p;
  });
}

export function applyQuestionRoundPoints(players, impostorIds, winner) {
  const impostorSet = new Set(impostorIds);
  return players.map((player) => {
    const gain =
      winner === "players" ? 100 : impostorSet.has(player.id) ? 300 : 0;
    return {
      ...player,
      points: player.points + gain,
      lastGain: gain,
    };
  });
}

export function evaluateElimination({ totalPlayers, eliminatedCount, remainingImpostors, wasImpostor }) {
  const nextRemaining = wasImpostor ? remainingImpostors - 1 : remainingImpostors;
  const activePlayers = totalPlayers - eliminatedCount;
  const remainingCitizens = activePlayers - nextRemaining;

  let winner = null;
  if (wasImpostor && nextRemaining === 0) winner = 'players';
  else if (nextRemaining > 0 && nextRemaining >= remainingCitizens) winner = 'impostors';

  return { nextRemaining, winner };
}
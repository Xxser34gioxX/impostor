import { useState, useMemo } from "react";
import QUESTIONS from "../data/questions.json";
import {
  pickQuestion,
  pickStarterIndex,
  tallyVotes,
  getTopThreeForRoulette,
  pickRouletteWinnerIndex,
} from "../logic/VotingEngine";

const MIN_PLAYERS = 3;

function buildTurnOrder(count) {
  if (count <= 0) return [];
  const startIdx = pickStarterIndex(count);
  return Array.from({ length: count }, (_, i) => (startIdx + i) % count);
}

export function useVotingGame(initialPlayers = [], spicyMode = false) {
  const questions = spicyMode ? QUESTIONS.calientes : QUESTIONS.tranquilas;
  const [players, setPlayers] = useState(() =>
    initialPlayers.map((p) => ({ ...p, roundWins: p.roundWins ?? 0 }))
  );
  const [phase, setPhase] = useState("playing"); // 'playing' | 'results' | 'roulette'
  const [question, setQuestion] = useState(() => pickQuestion(questions, ""));
  const [turnOrder, setTurnOrder] = useState(() => buildTurnOrder(initialPlayers.length));
  const [turnIndex, setTurnIndex] = useState(0);
  const [showTurnIntro, setShowTurnIntro] = useState(true);
  const [votes, setVotes] = useState({});
  const [roulette, setRoulette] = useState({
    candidates: [],
    winnerId: null,
    spinning: false,
    spinDeg: 0,
  });

  function startGame() {
    if (players.length < MIN_PLAYERS) {
      return alert(`Necesitas al menos ${MIN_PLAYERS} jugadores`);
    }
    setQuestion((prev) => pickQuestion(questions, prev));
    setTurnOrder(buildTurnOrder(players.length));
    setTurnIndex(0);
    setShowTurnIntro(true);
    setVotes({});
    setPhase("playing");
  }

  function beginTurn() {
    setShowTurnIntro(false);
  }

  function finishRoundAndScore(finalVotes) {
    const { winners, maxVotes } = tallyVotes(players, finalVotes);
    if (maxVotes > 0 && winners.length > 0) {
      const winnerIds = new Set(winners.map((w) => w.id));
      setPlayers((prev) =>
        prev.map((p) => (winnerIds.has(p.id) ? { ...p, roundWins: p.roundWins + 1 } : p))
      );
    }
    setPhase("results");
  }

  function castVote(targetPlayerId) {
    const voter = players[turnOrder[turnIndex]];
    if (!voter) return;

    const nextVotes = { ...votes, [voter.id]: targetPlayerId };
    setVotes(nextVotes);

    if (turnIndex + 1 < turnOrder.length) {
      setTurnIndex((prev) => prev + 1);
      setShowTurnIntro(true);
    } else {
      finishRoundAndScore(nextVotes);
    }
  }

  function openRoulette() {
    const candidates = getTopThreeForRoulette(players, votes);
    setRoulette({
      candidates,
      winnerId: null,
      spinning: false,
      spinDeg: 0,
    });
    setPhase("roulette");
  }

  function spinRoulette() {
    const { candidates, spinning, spinDeg } = roulette;
    if (spinning || candidates.length === 0) return;

    const winnerIdx = pickRouletteWinnerIndex(candidates.length);
    const winner = candidates[winnerIdx];
    const sliceAngle = 360 / candidates.length;
    const targetCenter = winnerIdx * sliceAngle + sliceAngle / 2;
    const extraTurns = 5 * 360;
    const nextDeg = spinDeg + extraTurns + (360 - (targetCenter % 360));

    setRoulette((prev) => ({ ...prev, spinning: true, winnerId: null, spinDeg: nextDeg }));

    setTimeout(() => {
      setRoulette((prev) => ({ ...prev, spinning: false, winnerId: winner.id }));
    }, 2600);
  }

  const currentVoter = phase === "playing" ? players[turnOrder[turnIndex]] : null;
  const results = useMemo(() => tallyVotes(players, votes), [players, votes]);

  return {
    players,
    phase,
    question,
    currentVoter,
    turnIndex,
    totalTurns: turnOrder.length,
    showTurnIntro,
    results,
    roulette,
    actions: {
      startGame,
      playAgain: startGame,
      beginTurn,
      castVote,
      openRoulette,
      spinRoulette,
    },
  };
}
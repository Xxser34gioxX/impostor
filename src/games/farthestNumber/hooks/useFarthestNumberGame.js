import { useEffect, useRef, useState } from "react";
import QUESTIONS from "../data/questions.json";

const MIN_PLAYERS = 3;

function createPlayers(count = 4) {
  return Array.from({ length: count }, (_, index) => ({
    id: index + 1,
    name: `Jugador ${index + 1}`,
    points: 0,
    payments: 0,
  }));
}

function chooseQuestion(usedQuestionIds, previousQuestionId) {
  const available = QUESTIONS.filter(
    (item) => !usedQuestionIds.includes(item.id)
  );
  const candidates =
    available.length > 0
      ? available
      : QUESTIONS.filter((item) => item.id !== previousQuestionId);
  const question = candidates[Math.floor(Math.random() * candidates.length)];

  return {
    question,
    usedQuestionIds:
      available.length > 0 ? [...usedQuestionIds, question.id] : [question.id],
  };
}

export function useFarthestNumberGame() {
  const [players, setPlayers] = useState(() => createPlayers());
  const [phase, setPhase] = useState("lobby");
  const [question, setQuestion] = useState(null);
  const [usedQuestionIds, setUsedQuestionIds] = useState([]);
  const [turnIndex, setTurnIndex] = useState(0);
  const [draftGuess, setDraftGuess] = useState("");
  const [draftPredictionId, setDraftPredictionId] = useState("");
  const [answers, setAnswers] = useState([]);
  const [results, setResults] = useState(null);
  const [roulette, setRoulette] = useState({
    candidates: [],
    winnerId: null,
    spinning: false,
    spinDeg: 0,
  });
  const rouletteTimer = useRef(null);

  useEffect(() => () => window.clearTimeout(rouletteTimer.current), []);

  const currentPlayer = players[turnIndex] ?? null;

  function startRound() {
    if (players.length < MIN_PLAYERS) {
      window.alert(`Necesitas al menos ${MIN_PLAYERS} jugadores`);
      return;
    }

    const picked = chooseQuestion(usedQuestionIds, question?.id);
    setQuestion(picked.question);
    setUsedQuestionIds(picked.usedQuestionIds);
    setTurnIndex(0);
    setDraftGuess("");
    setDraftPredictionId("");
    setAnswers([]);
    setResults(null);
    setPhase("playerIntro");
  }

  function beginTurn() {
    if (phase === "playerIntro") setPhase("answering");
  }

  function finishRound(roundAnswers) {
    if (!question) return;

    const distances = roundAnswers.map((answer) =>
      Math.abs(answer.guess - question.answer)
    );
    const closestDistance = Math.min(...distances);
    const farthestDistance = Math.max(...distances);
    const closestPlayerIds = roundAnswers
      .filter(
        (answer) => Math.abs(answer.guess - question.answer) === closestDistance
      )
      .map((answer) => answer.playerId);
    const farthestPlayerIds = roundAnswers
      .filter(
        (answer) => Math.abs(answer.guess - question.answer) === farthestDistance
      )
      .map((answer) => answer.playerId);
    const farthestIds = new Set(farthestPlayerIds);
    const closestIds = new Set(closestPlayerIds);
    const voteCounts = new Map(players.map((player) => [player.id, 0]));

    roundAnswers.forEach((answer) => {
      voteCounts.set(
        answer.predictedPlayerId,
        (voteCounts.get(answer.predictedPlayerId) ?? 0) + 1
      );
    });

    const scoredAnswers = roundAnswers.map((answer) => {
      const isClosest = closestIds.has(answer.playerId);
      const isFarthest = farthestIds.has(answer.playerId);
      const predictedFarthest = farthestIds.has(answer.predictedPlayerId);
      const votedForSelf = answer.predictedPlayerId === answer.playerId;
      const votesReceived = voteCounts.get(answer.playerId) ?? 0;
      const selfVoteExcluded = isFarthest && votedForSelf;
      const selfVotePenalty = votedForSelf && !isFarthest;
      const paymentVotes = Math.max(
        0,
        votesReceived - (selfVoteExcluded ? 1 : 0)
      );

      return {
        ...answer,
        distance: Math.abs(answer.guess - question.answer),
        isClosest,
        isFarthest,
        predictedFarthest,
        votesReceived,
        pointsEarned: (predictedFarthest ? 1 : 0) + (isClosest ? 2 : 0),
        paymentsDue: isFarthest ? 1 + paymentVotes : selfVotePenalty ? 1 : 0,
        selfVoteExcluded,
        selfVotePenalty,
      };
    });

    setPlayers((previous) =>
      previous.map((player) => {
        const answer = scoredAnswers.find(
          (item) => item.playerId === player.id
        );
        return answer
          ? {
              ...player,
              points: player.points + answer.pointsEarned,
              payments: player.payments + answer.paymentsDue,
            }
          : player;
      })
    );
    setResults({
      question,
      answers: scoredAnswers,
      closestPlayerIds,
      farthestPlayerIds,
    });
    setPhase("roundResults");
  }

  function submitTurn() {
    const guess = Number(draftGuess);
    const predictedPlayerId = Number(draftPredictionId);
    if (
      phase !== "answering" ||
      !currentPlayer ||
      draftGuess.trim() === "" ||
      !Number.isFinite(guess) ||
      !players.some((player) => player.id === predictedPlayerId)
    ) {
      return;
    }

    const nextAnswers = [
      ...answers,
      { playerId: currentPlayer.id, guess, predictedPlayerId },
    ];
    setAnswers(nextAnswers);

    if (turnIndex + 1 < players.length) {
      setTurnIndex((previous) => previous + 1);
      setDraftGuess("");
      setDraftPredictionId("");
      setPhase("playerIntro");
      return;
    }

    finishRound(nextAnswers);
  }

  function openFinalRoulette() {
    if (phase !== "roundResults") return;

    const ranked = [...players].sort(
      (first, second) => first.points - second.points
    );
    const cutoffIndex = Math.min(2, ranked.length - 1);
    const cutoffPoints = ranked[cutoffIndex].points;
    const candidates = players
      .filter((player) => player.points <= cutoffPoints)
      .map((player) => ({ ...player, roundWins: player.points }));

    setRoulette({
      candidates,
      winnerId: null,
      spinning: false,
      spinDeg: 0,
    });
    setPhase("roulette");
  }

  function spinRoulette() {
    const { candidates, winnerId, spinning, spinDeg } = roulette;
    if (
      phase !== "roulette" ||
      spinning ||
      winnerId !== null ||
      candidates.length === 0
    ) {
      return;
    }

    const winnerIndex = Math.floor(Math.random() * candidates.length);
    const winner = candidates[winnerIndex];
    const sliceAngle = 360 / candidates.length;
    const targetCenter = winnerIndex * sliceAngle + sliceAngle / 2;
    const nextDegrees = spinDeg + 5 * 360 + (360 - (targetCenter % 360));

    setRoulette((previous) => ({
      ...previous,
      spinning: true,
      spinDeg: nextDegrees,
    }));
    rouletteTimer.current = window.setTimeout(() => {
      setPlayers((previous) =>
        previous.map((player) =>
          player.id === winner.id
            ? { ...player, payments: player.payments + 3 }
            : player
        )
      );
      setRoulette((previous) => ({
        ...previous,
        spinning: false,
        winnerId: winner.id,
      }));
    }, 2600);
  }

  function returnToLobby() {
    window.clearTimeout(rouletteTimer.current);
    setPhase("lobby");
    setQuestion(null);
    setUsedQuestionIds([]);
    setTurnIndex(0);
    setDraftGuess("");
    setDraftPredictionId("");
    setAnswers([]);
    setResults(null);
    setRoulette({
      candidates: [],
      winnerId: null,
      spinning: false,
      spinDeg: 0,
    });
  }

  function addPlayer() {
    setPlayers((previous) => {
      const nextId = previous.length
        ? Math.max(...previous.map((player) => player.id)) + 1
        : 1;
      return [
        ...previous,
        { id: nextId, name: `Jugador ${nextId}`, points: 0, payments: 0 },
      ];
    });
  }

  function removePlayer(id) {
    setPlayers((previous) =>
      previous.length > MIN_PLAYERS
        ? previous.filter((player) => player.id !== id)
        : previous
    );
  }

  function updatePlayer(id, name) {
    setPlayers((previous) =>
      previous.map((player) => (player.id === id ? { ...player, name } : player))
    );
  }

  return {
    players,
    phase,
    question,
    currentPlayer,
    turnIndex,
    draftGuess,
    draftPredictionId,
    results,
    roulette,
    actions: {
      setDraftGuess,
      setDraftPredictionId,
      startRound,
      beginTurn,
      submitTurn,
      nextRound: startRound,
      openFinalRoulette,
      spinRoulette,
      returnToLobby,
      addPlayer,
      removePlayer,
      updatePlayer,
    },
  };
}

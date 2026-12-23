import { useEffect, useMemo, useRef, useState } from "react";
import SITUATIONS from "../data/situations.json";

const MIN_PLAYERS = 3;
const DEFAULT_PLAYERS = 4;

function createPlayers(count = DEFAULT_PLAYERS) {
  return Array.from({ length: count }, (_, index) => ({
    id: index + 1,
    name: `Jugador ${index + 1}`,
    points: 0,
    payments: 0,
  }));
}

function chooseRandom(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function getSituationPool(categories) {
  return categories.flatMap((category) => SITUATIONS[category]);
}

export function useIntensityGame() {
  const [players, setPlayers] = useState(() => createPlayers());
  const [categories, setCategories] = useState(["normales"]);
  const [phase, setPhase] = useState("lobby");
  const [turnOrder, setTurnOrder] = useState([]);
  const [turnIndex, setTurnIndex] = useState(0);
  const [situation, setSituation] = useState("");
  const [usedSituations, setUsedSituations] = useState([]);
  const [intensity, setIntensity] = useState(5);
  const [guessIndex, setGuessIndex] = useState(0);
  const [selectedGuess, setSelectedGuess] = useState(null);
  const [guesses, setGuesses] = useState([]);
  const [roundResult, setRoundResult] = useState(null);
  const [roulette, setRoulette] = useState({
    candidates: [],
    winnerId: null,
    spinning: false,
    spinDeg: 0,
  });
  const rouletteTimer = useRef(null);

  useEffect(() => () => window.clearTimeout(rouletteTimer.current), []);

  const turnPlayers = useMemo(
    () => turnOrder.map((id) => players.find((player) => player.id === id)).filter(Boolean),
    [players, turnOrder]
  );
  const actor = turnPlayers[turnIndex] ?? null;
  const guessers = turnPlayers.filter((player) => player.id !== actor?.id);
  const currentGuesser = guessers[guessIndex] ?? null;

  function prepareRound(order, index, previousUsed = [], previousSituation = "") {
    const pool = getSituationPool(categories);
    const available = pool.filter((item) => !previousUsed.includes(item));
    const choices =
      available.length > 0
        ? available
        : pool.filter((item) => item !== previousSituation);
    const nextSituation = chooseRandom(choices.length > 0 ? choices : pool);

    setSituation(nextSituation);
    setIntensity(Math.floor(Math.random() * 10) + 1);
    setUsedSituations(
      available.length > 0 ? [...previousUsed, nextSituation] : [nextSituation]
    );
    setTurnOrder(order);
    setTurnIndex(index);
    setGuessIndex(0);
    setSelectedGuess(null);
    setGuesses([]);
    setRoundResult(null);
    setPhase("actorIntro");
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

  function startGame() {
    if (players.length < MIN_PLAYERS) {
      window.alert(`Necesitas al menos ${MIN_PLAYERS} jugadores`);
      return;
    }

    const startIndex = Math.floor(Math.random() * players.length);
    const order = players.map(
      (_, offset) => players[(startIndex + offset) % players.length].id
    );
    prepareRound(order, 0, []);
  }

  function beginActing() {
    setPhase("acting");
  }

  function finishActing() {
    setGuessIndex(0);
    setSelectedGuess(null);
    setPhase("guessIntro");
  }

  function beginGuess() {
    setPhase("guessing");
  }

  function finishRound(finalGuesses) {
    const correctCount = finalGuesses.filter(
      (guess) => guess.value === intensity
    ).length;
    const majorityCorrect = correctCount > finalGuesses.length / 2;
    const payers = majorityCorrect
      ? players.filter((player) => player.id !== actor.id).map((player) => player.id)
      : [actor.id];

    setPlayers((previous) =>
      previous.map((player) => {
        if (majorityCorrect && player.id === actor.id) {
          return { ...player, points: player.points + 1 };
        }
        if (majorityCorrect && player.id !== actor.id) {
          return { ...player, payments: player.payments + 1 };
        }
        if (!majorityCorrect && player.id === actor.id) {
          return { ...player, payments: player.payments + 2 };
        }
        return player;
      })
    );
    setRoundResult({
      actorId: actor.id,
      intensity,
      situation,
      guesses: finalGuesses,
      correctCount,
      majorityCorrect,
      payers,
    });
    setPhase("roundResults");
  }

  function submitGuess() {
    if (!currentGuesser || selectedGuess === null) return;
    const updatedGuesses = [
      ...guesses,
      { playerId: currentGuesser.id, value: selectedGuess },
    ];
    setGuesses(updatedGuesses);
    setSelectedGuess(null);

    if (updatedGuesses.length === guessers.length) {
      finishRound(updatedGuesses);
      return;
    }
    setGuessIndex((previous) => previous + 1);
    setPhase("guessIntro");
  }

  function nextRound() {
    const nextIndex = (turnIndex + 1) % turnOrder.length;
    prepareRound(turnOrder, nextIndex, usedSituations, situation);
  }

  function changeSettings() {
    setPhase("lobby");
    setRoundResult(null);
  }

  function openRoulette() {
    const candidates = [...players]
      .sort((a, b) => b.points - a.points || b.payments - a.payments)
      .slice(0, 3)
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
    const { candidates, spinning, spinDeg } = roulette;
    if (spinning || candidates.length === 0) return;

    const winnerIndex = Math.floor(Math.random() * candidates.length);
    const winner = candidates[winnerIndex];
    const sliceAngle = 360 / candidates.length;
    const targetCenter = winnerIndex * sliceAngle + sliceAngle / 2;
    const nextDegrees = spinDeg + 5 * 360 + (360 - (targetCenter % 360));

    setRoulette((previous) => ({
      ...previous,
      spinning: true,
      winnerId: null,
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

  function returnFromRoulette() {
    setPhase("gameSummary");
  }

  return {
    players,
    categories,
    phase,
    actor,
    currentGuesser,
    situation,
    intensity,
    selectedGuess,
    guesses,
    roundResult,
    roulette,
    actions: {
      setCategories,
      updatePlayer: (id, name) =>
        setPlayers((previous) =>
          previous.map((player) =>
            player.id === id ? { ...player, name } : player
          )
        ),
      addPlayer,
      removePlayer: (id) =>
        setPlayers((previous) =>
          previous.length > MIN_PLAYERS
            ? previous.filter((player) => player.id !== id)
            : previous
        ),
      startGame,
      beginActing,
      finishActing,
      beginGuess,
      setSelectedGuess,
      submitGuess,
      nextRound,
      changeSettings,
      finishGame: () => setPhase("gameSummary"),
      openRoulette,
      spinRoulette,
      returnFromRoulette,
    },
  };
}

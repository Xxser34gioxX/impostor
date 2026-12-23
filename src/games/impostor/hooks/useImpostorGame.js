import { useEffect, useMemo, useRef, useState } from "react";
import WORD_BANK from "../data/words.json";
import { DEFAULT_PLAYERS, MIN_PLAYERS } from "../logic/config";
import { getCategories, filterWordBank } from "../logic/words";
import { pickRoundSetup } from "../logic/roles";
import { applyRoundPoints, evaluateElimination } from "../logic/scoring";

function makePlayers(count = DEFAULT_PLAYERS) {
  return Array.from({ length: count }, (_, index) => ({
    id: index + 1,
    name: `Jugador ${index + 1}`,
    clicked: false,
    roleRevealed: null,
    alive: true,
    points: 0,
    lastGain: 0,
  }));
}

export function useImpostorGame() {
  const allCategories = useMemo(() => getCategories(WORD_BANK), []);
  const [players, setPlayers] = useState(() => makePlayers());
  const [selectedCategories, setSelectedCategories] = useState(() => allCategories.slice());
  const [lightMode, setLightMode] = useState(false);
  const [showClassForAll, setShowClassForAll] = useState(true);
  const [gameDirection, setGameDirection] = useState("LTR");
  const [numImpostors, setNumImpostors] = useState(1);
  const [randomImpostors, setRandomImpostors] = useState(false);
  const [minImpostors, setMinImpostors] = useState(1);
  const [maxImpostors, setMaxImpostors] = useState(2);
  const [revealImpostors, setRevealImpostors] = useState(false);
  const [revealStarter, setRevealStarter] = useState(false);
  const [phase, setPhase] = useState("lobby");
  const [round, setRound] = useState(null);
  const [modal, setModal] = useState(null);
  const [cardPlayerId, setCardPlayerId] = useState(null);
  const startTimer = useRef(null);

  useEffect(() => () => window.clearTimeout(startTimer.current), []);

  useEffect(() => {
    const maxAllowed = Math.max(1, players.length - 1);
    if (numImpostors > maxAllowed) setNumImpostors(maxAllowed);
    if (maxImpostors > maxAllowed) setMaxImpostors(maxAllowed);
    if (minImpostors > maxImpostors) setMinImpostors(maxImpostors);
  }, [players.length, numImpostors, maxImpostors, minImpostors]);

  const filteredWords = useMemo(
    () => filterWordBank(WORD_BANK, { selectedCategories, lightMode }),
    [selectedCategories, lightMode]
  );

  const categoryCounts = useMemo(() => {
    const counts = Object.fromEntries(allCategories.map((category) => [category, 0]));
    for (const word of filterWordBank(WORD_BANK, {
      selectedCategories: allCategories,
      lightMode,
    })) {
      counts[word.category] += 1;
    }
    return counts;
  }, [allCategories, lightMode]);

  function startRoundNow() {
    const setup = pickRoundSetup({
      players,
      wordPool: filteredWords,
      randomImpostors,
      numImpostors,
      minImpostors,
      maxImpostors,
    });

    setPlayers((previous) =>
      previous.map((player) => ({
        ...player,
        clicked: false,
        roleRevealed: null,
        alive: true,
        lastGain: 0,
      }))
    );
    setRound({
      word: setup.selectedWord,
      impostorIds: setup.impostorIds,
      remaining: setup.impostorIds.length,
      starter: setup.startingPlayer,
      eliminated: [],
    });
    setCardPlayerId(null);
    setRevealImpostors(false);
    setRevealStarter(false);
    setModal(null);
    setPhase("playing");
  }

  function startRoundWithAnimation() {
    if (players.length < MIN_PLAYERS) {
      window.alert(`Necesitas al menos ${MIN_PLAYERS} jugadores`);
      return;
    }
    if (filteredWords.length === 0) {
      window.alert("Selecciona al menos una categoría con palabras");
      return;
    }

    window.clearTimeout(startTimer.current);
    setPhase("starting");
    startTimer.current = window.setTimeout(startRoundNow, 800);
  }

  function revealPlayer(id) {
    if (!round) return;
    const isImpostor = round.impostorIds.includes(id);
    setPlayers((previous) =>
      previous.map((player) =>
        player.id === id
          ? {
              ...player,
              clicked: true,
              roleRevealed: isImpostor ? "impostor" : "word",
            }
          : player
      )
    );
  }

  function eliminatePlayer(id) {
    if (!round || round.eliminated.includes(id)) return;

    const eliminated = [...round.eliminated, id];
    const wasImpostor = round.impostorIds.includes(id);
    const { nextRemaining, winner } = evaluateElimination({
      totalPlayers: players.length,
      eliminatedCount: eliminated.length,
      remainingImpostors: round.remaining,
      wasImpostor,
    });

    setPlayers((previous) =>
      previous.map((player) =>
        player.id === id ? { ...player, alive: false } : player
      )
    );
    setRound((previous) => ({
      ...previous,
      eliminated,
      remaining: nextRemaining,
    }));

    if (winner) {
      setPlayers((previous) =>
        applyRoundPoints(previous, round.impostorIds, winner)
      );
      setModal(winner === "players" ? "victory" : "impostorVictory");
    }
  }

  function returnToLobby() {
    window.clearTimeout(startTimer.current);
    setRound(null);
    setModal(null);
    setCardPlayerId(null);
    setPhase("lobby");
  }

  function nextRound() {
    if (!players.every((player) => player.clicked)) {
      setModal("notAllRevealed");
      return;
    }
    startRoundWithAnimation();
  }

  return {
    allCategories,
    categoryCounts,
    filteredWords,
    players,
    phase,
    round,
    modal,
    cardPlayerId,
    revealImpostors,
    revealStarter,
    settings: {
      selectedCategories,
      lightMode,
      showClassForAll,
      gameDirection,
      numImpostors,
      randomImpostors,
      minImpostors,
      maxImpostors,
    },
    actions: {
      setModal,
      setCardPlayerId,
      setLightMode,
      setShowClassForAll,
      setGameDirection,
      setNumImpostors,
      setRandomImpostors,
      setMinImpostors,
      setMaxImpostors,
      toggleCategory: (category) =>
        setSelectedCategories((previous) =>
          previous.includes(category)
            ? previous.filter((item) => item !== category)
            : [...previous, category]
        ),
      selectAllCategories: () => setSelectedCategories(allCategories.slice()),
      clearAllCategories: () => setSelectedCategories([]),
      updatePlayer: (id, patch) =>
        setPlayers((previous) =>
          previous.map((player) =>
            player.id === id ? { ...player, ...patch } : player
          )
        ),
      markPlayerVisited: (id) =>
        setPlayers((previous) =>
          previous.map((player) =>
            player.id === id ? { ...player, clicked: true } : player
          )
        ),
      addPlayer: () =>
        setPlayers((previous) => {
          const nextId = previous.length
            ? Math.max(...previous.map((player) => player.id)) + 1
            : 1;
          return [
            ...previous,
            {
              id: nextId,
              name: `Jugador ${nextId}`,
              clicked: false,
              roleRevealed: null,
              alive: true,
              points: 0,
              lastGain: 0,
            },
          ];
        }),
      removePlayer: (id) =>
        setPlayers((previous) =>
          previous.length > MIN_PLAYERS
            ? previous.filter((player) => player.id !== id)
            : previous
        ),
      resetNames: () =>
        setPlayers((previous) =>
          previous.map((player, index) => ({
            ...player,
            name: `Jugador ${index + 1}`,
          }))
        ),
      resetPoints: () =>
        setPlayers((previous) =>
          previous.map((player) => ({ ...player, points: 0, lastGain: 0 }))
        ),
      startRoundWithAnimation,
      nextRound,
      returnToLobby,
      revealPlayer,
      eliminatePlayer,
      toggleRevealImpostors: () => setRevealImpostors((previous) => !previous),
      revealStarterInfo: () => setRevealStarter(true),
    },
  };
}

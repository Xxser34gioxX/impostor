import { useEffect, useMemo, useRef, useState } from "react";
import WORD_BANK from "../data/words.json";
import QUESTION_BANK from "../data/questions.json";
import { DEFAULT_PLAYERS, MIN_PLAYERS } from "../logic/config";
import { getCategories, filterWordBank } from "../logic/words";
import { filterQuestionBank } from "../logic/questions";
import { pickRoundSetup } from "../logic/roles";
import {
  applyQuestionRoundPoints,
  applyRoundPoints,
  evaluateElimination,
} from "../logic/scoring";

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
  const [gameMode, setGameMode] = useState("words");
  const [showClassForAll, setShowClassForAll] = useState(true);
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
  const [questionTurnIndex, setQuestionTurnIndex] = useState(0);
  const [questionAnswers, setQuestionAnswers] = useState([]);
  const [draftQuestionAnswer, setDraftQuestionAnswer] = useState("");
  const [roulette, setRoulette] = useState({
    candidates: [],
    winnerId: null,
    spinning: false,
    spinDeg: 0,
  });
  const startTimer = useRef(null);
  const rouletteTimer = useRef(null);

  useEffect(
    () => () => {
      window.clearTimeout(startTimer.current);
      window.clearTimeout(rouletteTimer.current);
    },
    []
  );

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
  const filteredQuestions = useMemo(
    () => filterQuestionBank(QUESTION_BANK, { lightMode }),
    [lightMode]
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
  const questionTurnPlayer =
    round?.gameMode === "questions"
      ? players.find(
          (player) => player.id === round.answerOrder[questionTurnIndex]
        ) ?? null
      : null;

  function allPlayersReady() {
    return round?.gameMode === "questions"
      ? questionAnswers.length === players.length
      : players.every((player) => player.clicked);
  }

  function startRoundNow() {
    const setup = pickRoundSetup({
      players,
      wordPool: filteredWords,
      questionPool: filteredQuestions,
      gameMode,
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
      gameMode,
      word: setup.selectedWord,
      questions: setup.selectedQuestions,
      impostorIds: setup.impostorIds,
      remaining: setup.impostorIds.length,
      starter: setup.startingPlayer,
      answerOrder: setup.answerOrder,
      eliminated: [],
    });
    setCardPlayerId(null);
    setQuestionTurnIndex(0);
    setQuestionAnswers([]);
    setDraftQuestionAnswer("");
    setRoulette({
      candidates: [],
      winnerId: null,
      spinning: false,
      spinDeg: 0,
    });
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
    if (gameMode === "words" && filteredWords.length === 0) {
      window.alert("Selecciona al menos una categoría con palabras");
      return;
    }
    if (gameMode === "questions" && filteredQuestions.length === 0) {
      window.alert("No hay preguntas disponibles con el modo Light seleccionado");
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

  function submitQuestionAnswer(playerId, answer) {
    if (
      phase !== "playing" ||
      round?.gameMode !== "questions" ||
      cardPlayerId !== playerId ||
      round.answerOrder[questionTurnIndex] !== playerId ||
      !answer.trim() ||
      questionAnswers.some((item) => item.playerId === playerId)
    ) {
      return;
    }

    const isImpostor = round.impostorIds.includes(playerId);
    const question = isImpostor
      ? round.questions.impostor
      : round.questions.normal;
    const nextAnswers = [
      ...questionAnswers,
      { playerId, question, answer: answer.trim() },
    ];
    setQuestionAnswers(nextAnswers);
    setPlayers((previous) =>
      previous.map((player) =>
        player.id === playerId
          ? {
              ...player,
              clicked: true,
              roleRevealed: isImpostor ? "impostor" : "word",
            }
          : player
      )
    );
    setDraftQuestionAnswer("");
    setCardPlayerId(null);
    if (nextAnswers.length < players.length) {
      setQuestionTurnIndex((previous) => previous + 1);
    }
  }

  function eliminatePlayer(id) {
    if (!round || round.eliminated.includes(id)) return;
    if (!allPlayersReady()) {
      setModal("notAllRevealed");
      return;
    }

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

    if (round.gameMode === "questions") {
      const questionWinner = wasImpostor ? "players" : "impostors";
      setPlayers((previous) =>
        applyQuestionRoundPoints(previous, round.impostorIds, questionWinner)
      );
      setModal(questionWinner === "players" ? "victory" : "impostorVictory");
    } else if (winner) {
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
    setQuestionTurnIndex(0);
    setQuestionAnswers([]);
    setDraftQuestionAnswer("");
    setRoulette({
      candidates: [],
      winnerId: null,
      spinning: false,
      spinDeg: 0,
    });
    setPhase("lobby");
  }

  function nextRound() {
    if (!allPlayersReady()) {
      setModal("notAllRevealed");
      return;
    }
    setModal(null);
    startRoundWithAnimation();
  }

  function revealStarterInfo() {
    if (!allPlayersReady()) {
      setModal("notAllRevealed");
      return;
    }
    setRevealStarter(true);
  }

  function toggleRevealImpostors() {
    if (!round || round.eliminated.length === 0) return;
    setRevealImpostors((previous) => !previous);
  }

  function openFinalRoulette() {
    if (
      round?.gameMode !== "questions" ||
      (modal !== "victory" && modal !== "impostorVictory")
    ) {
      return;
    }

    const ranked = [...players].sort(
      (first, second) => first.points - second.points
    );
    const cutoffPoints = ranked[Math.min(2, ranked.length - 1)].points;
    const candidates = players
      .filter((player) => player.points <= cutoffPoints)
      .map((player) => ({ ...player, roundWins: player.points }));

    setRoulette({
      candidates,
      winnerId: null,
      spinning: false,
      spinDeg: 0,
    });
    setModal(null);
    setPhase("roulette");
  }

  function spinFinalRoulette() {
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
      setRoulette((previous) => ({
        ...previous,
        spinning: false,
        winnerId: winner.id,
      }));
    }, 2600);
  }

  return {
    allCategories,
    categoryCounts,
    filteredWords,
    filteredQuestions,
    players,
    phase,
    round,
    modal,
    cardPlayerId,
    questionTurnPlayer,
    questionAnswers,
    draftQuestionAnswer,
    roulette,
    revealImpostors,
    revealStarter,
    settings: {
      selectedCategories,
      lightMode,
      gameMode,
      showClassForAll,
      numImpostors,
      randomImpostors,
      minImpostors,
      maxImpostors,
    },
    actions: {
      setModal,
      setCardPlayerId,
      setDraftQuestionAnswer,
      setLightMode,
      setGameMode,
      setShowClassForAll,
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
      submitQuestionAnswer,
      eliminatePlayer,
      toggleRevealImpostors,
      revealStarterInfo,
      openFinalRoulette,
      spinFinalRoulette,
    },
  };
}

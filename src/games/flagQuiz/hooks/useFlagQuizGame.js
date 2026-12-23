import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  DIFFICULTY_LEVELS,
  getCountryDifficulty,
} from "../data/difficultyLevels";

const COUNTRY_CATALOG_URL = "https://flagcdn.com/en/codes.json";
const MIN_COUNTRIES = 20;
const MIN_GROUP_PLAYERS = 3;

function shuffle(items) {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [
      shuffled[swapIndex],
      shuffled[index],
    ];
  }
  return shuffled;
}

function chooseRandom(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function createQuestion(countries, country = chooseRandom(countries)) {
  const distractors = shuffle(
    countries.filter((candidate) => candidate.code !== country.code)
  ).slice(0, 3);

  return {
    country,
    options: shuffle([country, ...distractors]),
  };
}

function createQuestionSet(countries, count, allowRepeatedCountries = false) {
  const selectedCountries = allowRepeatedCountries
    ? Array.from({ length: count }, () => chooseRandom(countries))
    : shuffle(countries).slice(0, count);

  return selectedCountries.map((country) => createQuestion(countries, country));
}

function getSpanishCountryName(code, englishName, displayNames) {
  const localizedName = displayNames?.of(code.toUpperCase());
  return localizedName && localizedName.toUpperCase() !== code.toUpperCase()
    ? localizedName
    : englishName;
}

function getAvailableFlags(flags, difficulty, includePreviousDifficulties) {
  return flags.filter(
    (flag) =>
      flag.difficulty === difficulty ||
      (includePreviousDifficulties && flag.difficulty < difficulty)
  );
}

function createPlayers(count = 4) {
  return Array.from({ length: count }, (_, index) => ({
    id: index + 1,
    name: `Jugador ${index + 1}`,
    points: 0,
    correct: 0,
    payments: 0,
  }));
}

function emptyRoulette() {
  return {
    candidates: [],
    winnerId: null,
    spinning: false,
    spinDeg: 0,
  };
}

export function useFlagQuizGame() {
  const [flags, setFlags] = useState([]);
  const [isLoadingFlags, setIsLoadingFlags] = useState(true);
  const [flagLoadError, setFlagLoadError] = useState("");
  const [players, setPlayers] = useState(() => createPlayers());
  const [playerMode, setPlayerMode] = useState("solo");
  const [difficulty, setDifficulty] = useState(1);
  const [includePreviousDifficulties, setIncludePreviousDifficulties] =
    useState(false);
  const [phase, setPhase] = useState("lobby");
  const [quiz, setQuiz] = useState([]);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedOptionCode, setSelectedOptionCode] = useState("");
  const [lastAnswerCorrect, setLastAnswerCorrect] = useState(false);
  const [roundNumber, setRoundNumber] = useState(1);
  const [roundsAtDifficulty, setRoundsAtDifficulty] = useState(0);
  const [roundCorrectCount, setRoundCorrectCount] = useState(0);
  const [roulette, setRoulette] = useState(emptyRoulette);
  const countryRequestRef = useRef(null);
  const rouletteTimer = useRef(null);

  const loadFlags = useCallback(async () => {
    countryRequestRef.current?.abort();
    const controller = new AbortController();
    countryRequestRef.current = controller;
    setIsLoadingFlags(true);
    setFlagLoadError("");

    try {
      const response = await fetch(COUNTRY_CATALOG_URL, {
        signal: controller.signal,
      });
      if (!response.ok) {
        throw new Error(`El catálogo respondió con el error ${response.status}.`);
      }

      const countryNames = await response.json();
      if (
        !countryNames ||
        typeof countryNames !== "object" ||
        Array.isArray(countryNames)
      ) {
        throw new Error("El catálogo de banderas tiene un formato inesperado.");
      }

      const displayNames =
        typeof Intl.DisplayNames === "function"
          ? new Intl.DisplayNames(["es"], { type: "region" })
          : null;
      const loadedFlags = Object.entries(countryNames)
        .filter(
          ([code, name]) =>
            /^[a-z]{2}$/.test(code) && typeof name === "string" && name
        )
        .map(([code, englishName]) => ({
          code,
          name: getSpanishCountryName(code, englishName, displayNames),
          difficulty: getCountryDifficulty(code),
          flagUrl: `https://flagcdn.com/w320/${code}.png`,
        }));

      if (loadedFlags.length < MIN_COUNTRIES) {
        throw new Error("El catálogo no contiene suficientes banderas.");
      }

      loadedFlags.sort((first, second) =>
        first.name.localeCompare(second.name, "es")
      );
      setFlags(loadedFlags);
    } catch (error) {
      if (controller.signal.aborted) return;
      setFlagLoadError(
        error instanceof Error
          ? error.message
          : "No se pudo cargar el catálogo de banderas."
      );
    } finally {
      if (!controller.signal.aborted) setIsLoadingFlags(false);
    }
  }, []);

  useEffect(() => {
    loadFlags();
    return () => {
      countryRequestRef.current?.abort();
      window.clearTimeout(rouletteTimer.current);
    };
  }, [loadFlags]);

  const activePlayers = useMemo(() => {
    if (playerMode === "solo") return players.slice(0, 1);
    if (playerMode === "duo") return players.slice(0, 2);
    return players;
  }, [playerMode, players]);
  const poolDifficulty =
    playerMode === "group" && phase === "lobby" ? 1 : difficulty;
  const availableFlags = useMemo(
    () =>
      getAvailableFlags(
        flags,
        poolDifficulty,
        includePreviousDifficulties
      ),
    [flags, includePreviousDifficulties, poolDifficulty]
  );
  const questionCount =
    playerMode === "solo" ? 15 : playerMode === "duo" ? 20 : null;
  const currentQuestion = quiz[questionIndex] ?? null;
  const roundStarterIndex =
    activePlayers.length > 0 ? (roundNumber - 1) % activePlayers.length : 0;
  const currentPlayerIndex =
    playerMode === "solo"
      ? 0
      : playerMode === "duo"
        ? questionIndex % 2
        : (roundStarterIndex + questionIndex) % activePlayers.length;
  const currentPlayer = activePlayers[currentPlayerIndex] ?? null;
  const currentPlayerQuestion =
    playerMode === "duo"
      ? Math.floor(questionIndex / 2) + 1
      : questionIndex + 1;
  const roundsPlayed = roundNumber - 1;

  function startGame() {
    const startingDifficulty = playerMode === "group" ? 1 : difficulty;
    const startingFlags = getAvailableFlags(
      flags,
      startingDifficulty,
      includePreviousDifficulties
    );
    const requiredFlagCount =
      playerMode === "group" ? 4 : questionCount;

    if (
      isLoadingFlags ||
      flagLoadError ||
      startingFlags.length < requiredFlagCount
    ) {
      return;
    }

    const questionTotal =
      playerMode === "group" ? activePlayers.length : questionCount;
    setPlayers((previous) =>
      previous.map((player) => ({
        ...player,
        points: 0,
        correct: 0,
        payments: 0,
      }))
    );
    setDifficulty(startingDifficulty);
    setQuiz(
      createQuestionSet(
        startingFlags,
        questionTotal,
        playerMode === "group"
      )
    );
    setQuestionIndex(0);
    setSelectedOptionCode("");
    setLastAnswerCorrect(false);
    setRoundNumber(1);
    setRoundsAtDifficulty(0);
    setRoundCorrectCount(0);
    setRoulette(emptyRoulette());
    setPhase("playing");
  }

  function submitAnswer(countryCode) {
    if (
      phase !== "playing" ||
      !currentQuestion ||
      !currentPlayer ||
      !currentQuestion.options.some((option) => option.code === countryCode)
    ) {
      return;
    }

    const isCorrect = countryCode === currentQuestion.country.code;
    setSelectedOptionCode(countryCode);
    setLastAnswerCorrect(isCorrect);
    if (isCorrect) {
      setPlayers((previous) =>
        previous.map((player) =>
          player.id === currentPlayer.id
            ? {
                ...player,
                correct: player.correct + 1,
                points: player.points + 100,
              }
            : player
        )
      );
      if (playerMode === "group") {
        setRoundCorrectCount((previous) => previous + 1);
      }
    } else if (playerMode === "group") {
      setPlayers((previous) =>
        previous.map((player) =>
          player.id === currentPlayer.id
            ? { ...player, payments: player.payments + 1 }
            : player
        )
      );
    }
    setPhase("feedback");
  }

  function continueGame() {
    if (phase !== "feedback") return;

    if (playerMode === "group") {
      if (questionIndex + 1 < activePlayers.length) {
        setQuestionIndex((previous) => previous + 1);
        setSelectedOptionCode("");
        setLastAnswerCorrect(false);
        setPhase("playing");
        return;
      }

      const allPlayersCorrect = roundCorrectCount === activePlayers.length;
      let nextDifficulty = difficulty;
      let nextRoundsAtDifficulty = roundsAtDifficulty + 1;
      if (
        difficulty < DIFFICULTY_LEVELS.length &&
        (allPlayersCorrect || nextRoundsAtDifficulty >= 2)
      ) {
        nextDifficulty += 1;
        nextRoundsAtDifficulty = 0;
      }

      const nextFlags = getAvailableFlags(
        flags,
        nextDifficulty,
        includePreviousDifficulties
      );
      setDifficulty(nextDifficulty);
      setRoundsAtDifficulty(nextRoundsAtDifficulty);
      setRoundNumber((previous) => previous + 1);
      setRoundCorrectCount(0);
      setQuiz(
        createQuestionSet(nextFlags, activePlayers.length, true)
      );
      setQuestionIndex(0);
      setSelectedOptionCode("");
      setLastAnswerCorrect(false);
      setPhase("playing");
      return;
    }

    if (questionIndex + 1 >= quiz.length) {
      setPhase("summary");
      return;
    }

    setQuestionIndex((previous) => previous + 1);
    setSelectedOptionCode("");
    setLastAnswerCorrect(false);
    setPhase("playing");
  }

  function openFinalRoulette() {
    if (
      playerMode !== "group" ||
      roundsPlayed < 1 ||
      questionIndex !== 0 ||
      (phase !== "playing" && phase !== "feedback")
    ) {
      return;
    }

    const ranked = [...activePlayers].sort(
      (first, second) => first.points - second.points
    );
    const cutoffIndex = Math.min(2, ranked.length - 1);
    const cutoffPoints = ranked[cutoffIndex].points;
    const candidates = activePlayers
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

  function returnFromRoulette() {
    if (phase === "roulette") setPhase("summary");
  }

  function returnToLobby() {
    window.clearTimeout(rouletteTimer.current);
    setPhase("lobby");
    setQuiz([]);
    setQuestionIndex(0);
    setSelectedOptionCode("");
    setLastAnswerCorrect(false);
    setDifficulty(1);
    setRoundNumber(1);
    setRoundsAtDifficulty(0);
    setRoundCorrectCount(0);
    setRoulette(emptyRoulette());
  }

  function addPlayer() {
    if (phase !== "lobby" || playerMode !== "group") return;
    setPlayers((previous) => {
      const nextId = previous.length
        ? Math.max(...previous.map((player) => player.id)) + 1
        : 1;
      return [
        ...previous,
        {
          id: nextId,
          name: `Jugador ${nextId}`,
          points: 0,
          correct: 0,
          payments: 0,
        },
      ];
    });
  }

  function removePlayer(id) {
    if (phase !== "lobby" || playerMode !== "group") return;
    setPlayers((previous) =>
      previous.length > MIN_GROUP_PLAYERS
        ? previous.filter((player) => player.id !== id)
        : previous
    );
  }

  function updatePlayerName(id, name) {
    if (phase !== "lobby") return;
    setPlayers((previous) =>
      previous.map((player) => (player.id === id ? { ...player, name } : player))
    );
  }

  return {
    flags,
    isLoadingFlags,
    flagLoadError,
    players,
    activePlayers,
    playerMode,
    difficulty,
    includePreviousDifficulties,
    availableFlags,
    questionCount,
    currentQuestion,
    currentPlayer,
    currentPlayerQuestion,
    questionIndex,
    phase,
    selectedOptionCode,
    lastAnswerCorrect,
    roundNumber,
    roundsPlayed,
    roulette,
    actions: {
      loadFlags,
      setPlayerMode: (mode) => {
        if (
          phase === "lobby" &&
          ["solo", "duo", "group"].includes(mode)
        ) {
          setPlayerMode(mode);
        }
      },
      setDifficulty,
      setIncludePreviousDifficulties,
      updatePlayerName,
      addPlayer,
      removePlayer,
      startGame,
      submitAnswer,
      continueGame,
      openFinalRoulette,
      spinRoulette,
      returnFromRoulette,
      returnToLobby,
    },
    difficultyLevels: DIFFICULTY_LEVELS,
  };
}

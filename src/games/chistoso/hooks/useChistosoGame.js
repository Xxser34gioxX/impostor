import { useEffect, useRef, useState } from "react";
import QUESTIONS from "../data/questions.json";

const MIN_PLAYERS = 3;
const QUESTION_POOLS = {
  ...QUESTIONS,
  todos: [...QUESTIONS.normal, ...QUESTIONS.picante, ...QUESTIONS.absurdo],
};

function createPlayers(count = 4) {
  return Array.from({ length: count }, (_, index) => ({
    id: index + 1,
    name: `Jugador ${index + 1}`,
    points: 0,
    payments: 0,
  }));
}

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

function chooseQuestion(pool, usedQuestions, previousQuestion) {
  const available = pool.filter((question) => !usedQuestions.includes(question));
  const candidates =
    available.length > 0
      ? available
      : pool.filter((question) => question !== previousQuestion);
  const question = candidates[Math.floor(Math.random() * candidates.length)];
  return {
    question,
    usedQuestions: available.length > 0 ? [...usedQuestions, question] : [question],
  };
}

export function useChistosoGame() {
  const [players, setPlayers] = useState(() => createPlayers());
  const [mode, setMode] = useState("normal");
  const [phase, setPhase] = useState("lobby");
  const [question, setQuestion] = useState("");
  const [usedQuestions, setUsedQuestions] = useState([]);
  const [questionNumber, setQuestionNumber] = useState(0);
  const [answerOrder, setAnswerOrder] = useState([]);
  const [voteOrder, setVoteOrder] = useState([]);
  const [turnIndex, setTurnIndex] = useState(0);
  const [draft, setDraft] = useState("");
  const [answers, setAnswers] = useState([]);
  const [anonymousAnswers, setAnonymousAnswers] = useState([]);
  const [votes, setVotes] = useState({});
  const [selectedAnswerId, setSelectedAnswerId] = useState(null);
  const [results, setResults] = useState(null);
  const [history, setHistory] = useState([]);
  const [finalRouletteDone, setFinalRouletteDone] = useState(false);
  const [finalPayerId, setFinalPayerId] = useState(null);
  const [roulette, setRoulette] = useState({
    candidates: [],
    winnerId: null,
    spinning: false,
    spinDeg: 0,
  });
  const rouletteTimer = useRef(null);

  useEffect(() => () => window.clearTimeout(rouletteTimer.current), []);

  const currentAnswerer =
    phase === "answerIntro" || phase === "answering"
      ? players.find((player) => player.id === answerOrder[turnIndex])
      : null;
  const currentVoter =
    phase === "voteIntro" || phase === "voting"
      ? players.find((player) => player.id === voteOrder[turnIndex])
      : null;

  function startRound() {
    if (players.length < MIN_PLAYERS) {
      window.alert(`Necesitas al menos ${MIN_PLAYERS} jugadores`);
      return;
    }

    const picked = chooseQuestion(QUESTION_POOLS[mode], usedQuestions, question);
    const order = shuffle(players.map((player) => player.id));
    setQuestion(picked.question);
    setUsedQuestions(picked.usedQuestions);
    setQuestionNumber((previous) => previous + 1);
    setAnswerOrder(order);
    setVoteOrder([]);
    setTurnIndex(0);
    setDraft("");
    setAnswers([]);
    setAnonymousAnswers([]);
    setVotes({});
    setSelectedAnswerId(null);
    setResults(null);
    setPhase("answerIntro");
  }

  function beginAnswer() {
    setDraft("");
    setPhase("answering");
  }

  function submitAnswer() {
    const text = draft.trim();
    const playerId = answerOrder[turnIndex];
    if (phase !== "answering" || !playerId || !text) return;

    const nextAnswers = [...answers, { playerId, text }];
    setAnswers(nextAnswers);
    setDraft("");

    if (turnIndex + 1 < answerOrder.length) {
      setTurnIndex((previous) => previous + 1);
      setPhase("answerIntro");
      return;
    }

    setAnonymousAnswers(shuffle(nextAnswers));
    setVoteOrder(shuffle(players.map((player) => player.id)));
    setTurnIndex(0);
    setPhase("voteIntro");
  }

  function beginVote() {
    setSelectedAnswerId(null);
    setPhase("voting");
  }

  function castVote() {
    const voterId = voteOrder[turnIndex];
    const selectedAnswer = anonymousAnswers.find(
      (answer) => answer.playerId === selectedAnswerId
    );
    if (phase !== "voting" || !voterId || !selectedAnswer) return;

    const nextVotes = { ...votes, [voterId]: selectedAnswer.playerId };
    setVotes(nextVotes);

    if (turnIndex + 1 < voteOrder.length) {
      setTurnIndex((previous) => previous + 1);
      setSelectedAnswerId(null);
      setPhase("voteIntro");
      return;
    }

    const voteCounts = Object.fromEntries(
      players.map((player) => [player.id, 0])
    );
    Object.values(nextVotes).forEach((answerPlayerId) => {
      voteCounts[answerPlayerId] += 1;
    });

    const minimumVotes = Math.min(...Object.values(voteCounts));
    const lowestVotedPlayers = players.filter(
      (player) => voteCounts[player.id] === minimumVotes
    );
    const roundResult = {
      questionNumber,
      question,
      answers: nextAnswersWithCounts(answers, voteCounts),
      voteCounts,
      lowVotePlayerIds: lowestVotedPlayers.map((player) => player.id),
      payerId: null,
      lowestTieCount: lowestVotedPlayers.length,
    };

    setResults(roundResult);
    setHistory((previous) => [...previous, roundResult]);
    setPlayers((previous) =>
      previous.map((player) =>
        ({
          ...player,
          points: player.points + voteCounts[player.id] * 100,
        })
      )
    );
    setPhase("results");
  }

  function nextRound() {
    startRound();
  }

  function finishGame() {
    setPhase("finished");
  }

  function openLoserRoulette() {
    if (!results || results.payerId !== null) return;
    const loserIds = new Set(results.lowVotePlayerIds);
    const candidates = players
      .filter((player) => loserIds.has(player.id))
      .map((player) => ({
        ...player,
        roundWins: results.voteCounts[player.id],
      }));
    setRoulette({
      candidates,
      winnerId: null,
      spinning: false,
      spinDeg: 0,
      kind: "losers",
    });
    setPhase("loserRoulette");
  }

  function openFinalRoulette() {
    if (finalRouletteDone) return;
    const minimumPoints = Math.min(...players.map((player) => player.points));
    const candidates = players
      .filter((player) => player.points === minimumPoints)
      .map((player) => ({ ...player, roundWins: player.points }));
    setRoulette({
      candidates,
      winnerId: null,
      spinning: false,
      spinDeg: 0,
      kind: "final",
    });
    setPhase("finalRoulette");
  }

  function spinRoulette() {
    const { candidates, spinning, spinDeg, kind } = roulette;
    if (spinning || candidates.length === 0) return;

    const winnerIndex = Math.floor(Math.random() * candidates.length);
    const rouletteWinner = candidates[winnerIndex];
    const sliceAngle = 360 / candidates.length;
    const targetCenter = winnerIndex * sliceAngle + sliceAngle / 2;
    const nextDegrees = spinDeg + 5 * 360 + (360 - (targetCenter % 360));
    const paymentAmount = kind === "losers" ? 2 : 3;

    setRoulette((previous) => ({
      ...previous,
      spinning: true,
      winnerId: null,
      spinDeg: nextDegrees,
    }));
    rouletteTimer.current = window.setTimeout(() => {
      setPlayers((previous) =>
        previous.map((player) =>
          player.id === rouletteWinner.id
            ? { ...player, payments: player.payments + paymentAmount }
            : player
        )
      );
      if (kind === "losers") {
        setResults((previous) =>
          previous ? { ...previous, payerId: rouletteWinner.id } : previous
        );
        setHistory((previous) =>
          previous.map((round) =>
            round.questionNumber === results?.questionNumber
              ? { ...round, payerId: rouletteWinner.id }
              : round
          )
        );
      } else {
        setFinalPayerId(rouletteWinner.id);
        setFinalRouletteDone(true);
      }
      setRoulette((previous) => ({
        ...previous,
        spinning: false,
        winnerId: rouletteWinner.id,
      }));
      if (kind === "losers") setPhase("results");
    }, 2600);
  }

  function returnFromLoserRoulette() {
    setPhase("results");
  }

  function returnToLobby() {
    window.clearTimeout(rouletteTimer.current);
    setPhase("lobby");
    setQuestion("");
    setUsedQuestions([]);
    setQuestionNumber(0);
    setAnswerOrder([]);
    setVoteOrder([]);
    setTurnIndex(0);
    setDraft("");
    setAnswers([]);
    setAnonymousAnswers([]);
    setVotes({});
    setSelectedAnswerId(null);
    setResults(null);
    setHistory([]);
    setFinalRouletteDone(false);
    setFinalPayerId(null);
    setRoulette({
      candidates: [],
      winnerId: null,
      spinning: false,
      spinDeg: 0,
    });
    setPlayers((previous) =>
      previous.map((player) => ({ ...player, points: 0, payments: 0 }))
    );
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
    mode,
    phase,
    question,
    questionNumber,
    currentAnswerer,
    currentVoter,
    turnIndex,
    totalPlayers: players.length,
    draft,
    anonymousAnswers,
    selectedAnswerId,
    results,
    history,
    roulette,
    finalRouletteDone,
    finalPayerId,
    actions: {
      setMode,
      setDraft,
      selectAnswer: setSelectedAnswerId,
      startRound,
      beginAnswer,
      submitAnswer,
      beginVote,
      castVote,
      nextRound,
      finishGame,
      openLoserRoulette,
      openFinalRoulette,
      spinRoulette,
      returnFromLoserRoulette,
      returnToLobby,
      addPlayer,
      removePlayer,
      updatePlayer,
    },
  };
}

function nextAnswersWithCounts(answers, voteCounts) {
  return answers.map((answer) => ({
    ...answer,
    votes: voteCounts[answer.playerId] ?? 0,
  }));
}

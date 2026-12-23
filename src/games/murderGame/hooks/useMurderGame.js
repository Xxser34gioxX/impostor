import { useEffect, useRef, useState } from "react";

const MIN_PLAYERS = 6;
const ACCUSATION_SECONDS = 45;

function createPlayers(count = MIN_PLAYERS) {
  return Array.from({ length: count }, (_, index) => ({
    id: index + 1,
    name: `Jugador ${index + 1}`,
    alive: true,
    points: 0,
    payments: 0,
  }));
}

function randomItem(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function getAssassinWinReason(livingCount) {
  if (livingCount === 3) {
    return "Quedan el asesino y dos jugadores. Gana el asesino.";
  }
  if (livingCount === 2) {
    return "Quedan el asesino y un jugador. Gana el asesino.";
  }
  return "Solo queda el asesino. Gana el asesino.";
}

export function useMurderGame() {
  const [players, setPlayers] = useState(() => createPlayers());
  const [phase, setPhase] = useState("lobby");
  const [assassinId, setAssassinId] = useState(null);
  const [visitedPlayerIds, setVisitedPlayerIds] = useState([]);
  const [rolePlayerId, setRolePlayerId] = useState(null);
  const [timeLeft, setTimeLeft] = useState(ACCUSATION_SECONDS);
  const [deathLog, setDeathLog] = useState([]);
  const [victimId, setVictimId] = useState(null);
  const [accuserId, setAccuserId] = useState("");
  const [suspectId, setSuspectId] = useState("");
  const [feedback, setFeedback] = useState("");
  const [winner, setWinner] = useState(null);
  const [endReason, setEndReason] = useState("");
  const [roulette, setRoulette] = useState({
    candidates: [],
    winnerId: null,
    spinning: false,
    spinDeg: 0,
  });
  const rouletteTimer = useRef(null);
  const timeoutHandled = useRef(false);

  useEffect(() => () => window.clearTimeout(rouletteTimer.current), []);

  useEffect(() => {
    if (phase !== "accusation") return undefined;
    const interval = window.setInterval(() => {
      setTimeLeft((previous) => Math.max(0, previous - 1));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [phase]);

  useEffect(() => {
    if (phase !== "accusation" || timeLeft !== 0 || timeoutHandled.current) return;

    timeoutHandled.current = true;
    setPlayers((previous) =>
      previous.map((player) =>
        player.id === assassinId
          ? { ...player, points: player.points + 1 }
          : player
      )
    );
    setFeedback("Se acabó el tiempo sin acusación. El asesino gana 1 punto.");
    setAccuserId("");
    setSuspectId("");
    setTimeLeft(ACCUSATION_SECONDS);
    const livingCount = players.filter((player) => player.alive).length;
    if (livingCount <= 3) {
      setWinner("assassin");
      setEndReason(getAssassinWinReason(livingCount));
      setPhase("finished");
    } else {
      setPhase("playing");
    }
  }, [assassinId, phase, players, timeLeft]);

  function dealRoles() {
    if (players.length < MIN_PLAYERS) {
      window.alert(`Necesitas al menos ${MIN_PLAYERS} jugadores`);
      return;
    }

    setAssassinId(randomItem(players).id);
    setVisitedPlayerIds([]);
    setRolePlayerId(null);
    setPhase("roleLobby");
  }

  function closeRoleReveal() {
    setRolePlayerId(null);
    setPhase("roleLobby");
  }

  function openRole(id) {
    setVisitedPlayerIds((previous) =>
      previous.includes(id) ? previous : [...previous, id]
    );
    setRolePlayerId(id);
    setPhase("roleReveal");
  }

  function startRound() {
    if (visitedPlayerIds.length !== players.length) {
      window.alert("Todos los jugadores deben ver su rol antes de empezar");
      return;
    }

    timeoutHandled.current = false;
    setPlayers((previous) =>
      previous.map((player) => ({ ...player, alive: true }))
    );
    setDeathLog([]);
    setVictimId(null);
    setAccuserId("");
    setSuspectId("");
    setFeedback("");
    setWinner(null);
    setEndReason("");
    setTimeLeft(ACCUSATION_SECONDS);
    setPhase("playing");
  }

  function finishForCitizens(
    reason,
    correctAccuserId = null,
    otherEliminatedIds = []
  ) {
    const eliminatedIds = new Set(otherEliminatedIds);
    setPlayers((previous) =>
      previous.map((player) => {
        if (player.id === assassinId) {
          return {
            ...player,
            alive: false,
            payments: player.payments + 2,
          };
        }
        if (player.id === correctAccuserId) {
          return { ...player, points: player.points + 1 };
        }
        if (eliminatedIds.has(player.id)) {
          return { ...player, alive: false };
        }
        return player;
      })
    );
    setWinner("citizens");
    setEndReason(reason);
    setPhase("finished");
  }

  function finishForAssassin(reason, playersToEliminate = []) {
    const eliminatedIds = new Set(playersToEliminate);
    setPlayers((previous) =>
      previous.map((player) => {
        if (player.id === assassinId) {
          return { ...player, points: player.points + 1 };
        }
        if (eliminatedIds.has(player.id)) {
          return { ...player, alive: false };
        }
        return player;
      })
    );
    setWinner("assassin");
    setEndReason(reason);
    setPhase("finished");
  }

  function reportDeath(id) {
    const victim = players.find(
      (player) => player.id === id && player.alive && player.id !== assassinId
    );
    if (!victim) return;

    const livingInnocents = players.filter(
      (player) =>
        player.alive && player.id !== assassinId && player.id !== victim.id
    );
    const lastInnocent = livingInnocents.length === 0;
    setDeathLog((previous) => [
      ...previous,
      { playerId: victim.id, reason: "Asesinado" },
    ]);
    setVictimId(victim.id);
    setFeedback("");
    setPlayers((previous) =>
      previous.map((player) =>
        player.id === victim.id
          ? { ...player, alive: false }
          : lastInnocent && player.id === assassinId
            ? { ...player, points: player.points + 1 }
            : player
      )
    );

    if (lastInnocent) {
      setWinner("assassin");
      setEndReason(`${victim.name} fue la última víctima. El asesino gana.`);
      setPhase("finished");
      return;
    }

    timeoutHandled.current = false;
    setTimeLeft(ACCUSATION_SECONDS);
    setAccuserId("");
    setSuspectId("");
    setPhase("accusation");
  }

  function beginVictimSelection() {
    setVictimId(null);
    setPhase("victimSelection");
  }

  function cancelVictimSelection() {
    setPhase("playing");
  }

  function accuse() {
    const accuser = players.find(
      (player) => player.id === Number(accuserId) && player.alive
    );
    const suspect = players.find(
      (player) => player.id === Number(suspectId) && player.alive
    );
    if (
      phase !== "accusation" ||
      timeLeft <= 0 ||
      !accuser ||
      !suspect ||
      accuser.id === suspect.id
    ) {
      return;
    }

    if (suspect.id === assassinId) {
      setDeathLog((previous) => [
        ...previous,
        { playerId: suspect.id, reason: `Acusado correctamente por ${accuser.name}` },
      ]);
      finishForCitizens(
        `${accuser.name} descubrió al asesino.`,
        accuser.id
      );
      return;
    }

    setDeathLog((previous) => [
      ...previous,
      { playerId: suspect.id, reason: `Acusado por ${accuser.name}` },
      { playerId: accuser.id, reason: `Acusó a ${suspect.name}` },
    ]);
    const remaining = players.filter(
      (player) =>
        player.alive &&
        player.id !== accuser.id &&
        player.id !== suspect.id
    );
    const assassinWasEliminated = accuser.id === assassinId;
    const innocentSurvivors = remaining.filter(
      (player) => player.id !== assassinId
    );

    if (assassinWasEliminated) {
      finishForCitizens(
        `La acusación equivocada eliminó al asesino junto con ${suspect.name}.`,
        null,
        [suspect.id]
      );
      return;
    }
    if (remaining.length <= 3) {
      finishForAssassin(
        getAssassinWinReason(remaining.length),
        [accuser.id, suspect.id]
      );
      return;
    }

    setPlayers((previous) =>
      previous.map((player) =>
        player.id === accuser.id || player.id === suspect.id
          ? { ...player, alive: false }
          : player
      )
    );
    setFeedback(
      `Acusación incorrecta: ${suspect.name} y ${accuser.name} quedan eliminados.`
    );
    setAccuserId("");
    setSuspectId("");
  }

  function addPlayer() {
    setPlayers((previous) => {
      const nextId = previous.length
        ? Math.max(...previous.map((player) => player.id)) + 1
        : 1;
      return [
        ...previous,
        {
          id: nextId,
          name: `Jugador ${nextId}`,
          alive: true,
          points: 0,
          payments: 0,
        },
      ];
    });
  }

  function removePlayer(id) {
    if (players.length <= MIN_PLAYERS) return;
    setPlayers((previous) => previous.filter((player) => player.id !== id));
  }

  function startNewGame() {
    window.clearTimeout(rouletteTimer.current);
    setAssassinId(null);
    setVisitedPlayerIds([]);
    setRolePlayerId(null);
    setDeathLog([]);
    setVictimId(null);
    setAccuserId("");
    setSuspectId("");
    setFeedback("");
    setWinner(null);
    setEndReason("");
    setPhase("lobby");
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
    const rouletteWinner = candidates[winnerIndex];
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
          player.id === rouletteWinner.id
            ? { ...player, payments: player.payments + 3 }
            : player
        )
      );
      setRoulette((previous) => ({
        ...previous,
        spinning: false,
        winnerId: rouletteWinner.id,
      }));
    }, 2600);
  }

  return {
    players,
    phase,
    assassinId,
    visitedPlayerIds,
    rolePlayerId,
    timeLeft,
    deathLog,
    victimId,
    accuserId,
    suspectId,
    feedback,
    winner,
    endReason,
    roulette,
    livingPlayers: players.filter((player) => player.alive),
    livingVictims: players.filter(
      (player) => player.alive && player.id !== assassinId
    ),
    actions: {
      updatePlayer: (id, name) =>
        setPlayers((previous) =>
          previous.map((player) =>
            player.id === id ? { ...player, name } : player
          )
        ),
      addPlayer,
      removePlayer,
      dealRoles,
      openRole,
      closeRoleReveal,
      startRound,
      beginVictimSelection,
      cancelVictimSelection,
      reportDeath,
      chooseAccuser: setAccuserId,
      chooseSuspect: setSuspectId,
      accuse,
      startNewGame,
      openRoulette,
      spinRoulette,
      returnFromRoulette: () => setPhase("finished"),
    },
  };
}

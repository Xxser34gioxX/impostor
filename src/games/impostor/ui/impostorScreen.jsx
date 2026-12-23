import React from "react";
import { useImpostorGame } from "../hooks/useImpostorGame";
import ImpostorLobby from "./ImpostorLobby";
import ImpostorRound from "./ImpostorRound";
import {
  CategoriesDialog,
  FinalScoresDialog,
  NoticeDialog,
  VictoryDialog,
} from "./ImpostorDialogs";

export default function ImpostorScreen({ onBack }) {
  const game = useImpostorGame();
  const {
    allCategories,
    categoryCounts,
    players,
    phase,
    round,
    modal,
    cardPlayerId,
    revealImpostors,
    revealStarter,
    settings,
    actions,
  } = game;

  return (
    <div className="mx-auto max-w-2xl">
      {phase === "playing" && round ? (
        <ImpostorRound
          players={players}
          round={round}
          settings={settings}
          cardPlayerId={cardPlayerId}
          revealImpostors={revealImpostors}
          revealStarter={revealStarter}
          actions={actions}
        />
      ) : (
        <ImpostorLobby
          players={players}
          settings={settings}
          allCategories={allCategories}
          categoryCounts={categoryCounts}
          actions={actions}
          onBack={onBack}
          onOpenCategories={() => actions.setModal("categories")}
        />
      )}

      {phase === "starting" && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40">
          <div
            className="flex flex-col items-center gap-3 rounded-xl bg-white p-6 shadow-xl"
            role="status"
            aria-live="polite"
          >
            <div className="h-14 w-14 animate-spin rounded-full border-4 border-slate-200 border-t-rose-600" />
            <span className="font-semibold">Iniciando partida…</span>
          </div>
        </div>
      )}

      {modal === "categories" && (
        <CategoriesDialog
          categories={allCategories}
          lightMode={settings.lightMode}
          onClose={() => actions.setModal(null)}
        />
      )}
      {modal === "finalResults" && (
        <FinalScoresDialog
          players={players}
          onClose={() => actions.setModal(null)}
          onResetScores={() => {
            actions.resetPoints();
            actions.setModal(null);
          }}
        />
      )}
      {modal === "notAllRevealed" && (
        <NoticeDialog onClose={() => actions.setModal(null)} />
      )}
      {(modal === "victory" || modal === "impostorVictory") && (
        <VictoryDialog
          winner={modal === "victory" ? "players" : "impostors"}
          players={players}
          onBackToLobby={actions.returnToLobby}
          onNextRound={() => {
            actions.setModal(null);
            actions.startRoundWithAnimation();
          }}
        />
      )}
    </div>
  );
}

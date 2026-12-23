import React, { useRef, useState } from "react";
import HowToPlayButton from "./HowToPlayButton";

function DraggableRevealCard({
  playerName,
  roleContent,
  revealedContent,
  onReveal,
  revealType,
}) {
  const trackRef = useRef(null);
  const startXRef = useRef(null);
  const availableTravelRef = useRef(1);
  const isDraggingRef = useRef(false);
  const [isDragging, setIsDragging] = useState(false);
  const [position, setPosition] = useState(0);
  const [revealedThisVisit, setRevealedThisVisit] = useState(false);

  function reveal() {
    if (revealedThisVisit) return;
    onReveal?.();
    setRevealedThisVisit(true);
    setPosition(100);
  }

  function getPosition(clientX) {
    if (!trackRef.current || startXRef.current === null) return 0;
    return Math.min(
      100,
      Math.max(
        0,
        ((clientX - startXRef.current) / availableTravelRef.current) * 100
      )
    );
  }

  function startDrag(event) {
    if (revealedThisVisit) return;
    if (event.button !== 0 && event.pointerType === "mouse") return;
    event.preventDefault();
    startXRef.current = event.clientX;
    const bounds = trackRef.current.getBoundingClientRect();
    availableTravelRef.current = Math.max(1, bounds.right - event.clientX);
    isDraggingRef.current = true;
    setIsDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function moveDrag(event) {
    if (isDraggingRef.current) setPosition(getPosition(event.clientX));
  }

  function finishDrag(event) {
    if (!isDraggingRef.current) return;
    const finalPosition = getPosition(event.clientX);
    isDraggingRef.current = false;
    startXRef.current = null;
    setPosition(0);
    setIsDragging(false);
    if (
      revealType === "question"
        ? finalPosition > 50
        : finalPosition >= 92
    ) {
      reveal();
    }
  }

  function cancelDrag() {
    isDraggingRef.current = false;
    startXRef.current = null;
    setPosition(0);
    setIsDragging(false);
  }

  function handleKeyDown(event) {
    if (revealedThisVisit) return;
    if (event.key === "Home") {
      setPosition(0);
    } else if (event.key === "End") {
      setPosition(0);
      reveal();
    } else if (event.key === "ArrowRight") {
      const next = Math.min(100, position + 20);
      if (
        revealType === "question"
          ? next > 50
          : next === 100
      ) {
        setPosition(0);
        reveal();
      } else {
        setPosition(next);
      }
    } else if (event.key === "ArrowLeft") {
      setPosition(Math.max(0, position - 20));
    }
  }

  function resetKeyboardDrag(event) {
    if (
      revealType !== "question" &&
      (event.key === "ArrowLeft" || event.key === "ArrowRight")
    ) {
      setPosition(0);
    }
  }

  return (
    <div>
      <div
        ref={trackRef}
        className="relative h-72 overflow-hidden rounded-3xl border-2 border-blue-200 bg-blue-50 shadow-inner"
      >
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-amber-50 to-rose-100 p-6 text-center">
          <div aria-hidden={!revealedThisVisit}>{roleContent}</div>
        </div>
        <button
          type="button"
          role="slider"
          aria-label={`Arrastrar la tarjeta para revelar ${
            revealType === "question" ? "tu pregunta" : "tu rol"
          }`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(position)}
          aria-valuetext={
            revealedThisVisit
              ? "Revelado"
              : position === 0
                ? "Oculto"
                : `${Math.round(position)} por ciento revelado`
          }
          onPointerDown={startDrag}
          onPointerMove={moveDrag}
          onPointerUp={finishDrag}
          onPointerCancel={cancelDrag}
          onKeyDown={handleKeyDown}
          onKeyUp={resetKeyboardDrag}
          className="absolute inset-0 z-10 flex touch-none select-none flex-col items-center justify-center rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-800 p-6 text-white shadow-xl"
          style={{
            transform: `translateX(${revealedThisVisit ? 105 : position}%)`,
            transition: isDragging ? "none" : "transform 220ms ease-out",
          }}
        >
          {revealedThisVisit ? (
            revealedContent
          ) : (
            <>
              <span aria-hidden="true" className="text-7xl font-black">
                ?
              </span>
              <span className="mt-3 text-sm font-bold uppercase tracking-widest text-blue-100">
                {playerName}
              </span>
            </>
          )}
        </button>
      </div>
      <p className="mt-5 text-center font-semibold text-slate-700">
        {revealedThisVisit
          ? revealType === "question"
            ? "Pregunta revelada"
            : "Rol revelado"
          : `Desliza para ver ${
              revealType === "question" ? "tu pregunta" : "tu rol"
            }`}
      </p>
    </div>
  );
}

export default function PrivateRoleCardPage({
  gameId,
  playerName,
  detail,
  roleContent,
  revealedContent,
  onReveal,
  onBack,
  revealType = "role",
  revealedForm,
  backLabel = "← Jugadores",
}) {
  const [cardRevealed, setCardRevealed] = useState(false);

  function revealCard() {
    onReveal?.();
    setCardRevealed(true);
  }

  return (
    <div className="fixed inset-0 z-40 flex min-h-screen flex-col items-center overflow-y-auto bg-slate-900/70 p-4 text-white backdrop-blur-sm">
      <header className="flex w-full max-w-xl items-center justify-between gap-4">
        <button
          onClick={onBack}
          className="rounded-lg bg-white/15 px-4 py-2 font-semibold hover:bg-white/25"
        >
          {backLabel}
        </button>
        <div className="flex items-center gap-2">
          <HowToPlayButton gameId={gameId} />
          <span className="text-sm text-slate-300">
            {revealType === "question" ? "Pregunta privada" : "Carta privada"}
          </span>
        </div>
      </header>

      <main className="my-auto w-full max-w-md py-10">
        <section className="animate-scale-up rounded-3xl bg-white p-6 text-slate-900 shadow-2xl sm:p-8">
          <p className="text-center text-sm font-bold uppercase tracking-widest text-blue-700">
            Turno de
          </p>
          <h1 className="mt-2 break-words text-center text-4xl font-black sm:text-5xl">
            {playerName}
          </h1>
          {detail}
          <div className="mt-6">
            <DraggableRevealCard
              playerName={playerName}
              roleContent={roleContent}
              revealedContent={revealedContent}
              onReveal={revealCard}
              revealType={revealType}
            />
          </div>
          {cardRevealed && revealedForm}
        </section>
      </main>
    </div>
  );
}

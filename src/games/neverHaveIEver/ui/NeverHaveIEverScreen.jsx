import React, { useMemo, useState } from "react";
import QUESTIONS from "../data/questions.json";
import HowToPlayButton from "../../../ui/HowToPlayButton";

const MODES = [
  {
    id: "normal",
    title: "Normal",
    description: "Preguntas cotidianas, sin temas atrevidos.",
  },
  {
    id: "picante",
    title: "Picante",
    description: "Preguntas normales y preguntas picantes.",
  },
  {
    id: "muyPicante",
    title: "Muy picante",
    description: "Preguntas normales, picantes y muy picantes.",
  },
  {
    id: "soloMuyPicante",
    title: "Solo muy picante",
    description: "Incluye únicamente preguntas muy picantes.",
  },
];

function getQuestionPool(mode) {
  if (mode === "normal") return QUESTIONS.normal;
  if (mode === "picante") return [...QUESTIONS.normal, ...QUESTIONS.picante];
  if (mode === "muyPicante") {
    return [...QUESTIONS.normal, ...QUESTIONS.picante, ...QUESTIONS.muyPicante];
  }
  return QUESTIONS.muyPicante;
}

function chooseRandomQuestion(pool) {
  return pool[Math.floor(Math.random() * pool.length)];
}

export default function NeverHaveIEverScreen({ onBack }) {
  const [mode, setMode] = useState("normal");
  const [phase, setPhase] = useState("lobby");
  const [question, setQuestion] = useState("");
  const [usedQuestions, setUsedQuestions] = useState([]);
  const [questionNumber, setQuestionNumber] = useState(0);

  const modeTitle = useMemo(
    () => MODES.find((item) => item.id === mode)?.title ?? MODES[0].title,
    [mode]
  );

  function startGame() {
    const firstQuestion = chooseRandomQuestion(getQuestionPool(mode));
    setQuestion(firstQuestion);
    setUsedQuestions([firstQuestion]);
    setQuestionNumber(1);
    setPhase("playing");
  }

  function nextQuestion() {
    const pool = getQuestionPool(mode);
    const availableQuestions = pool.filter(
      (item) => !usedQuestions.includes(item)
    );
    const candidates =
      availableQuestions.length > 0
        ? availableQuestions
        : pool.filter((item) => item !== question);
    const next = chooseRandomQuestion(candidates);

    setQuestion(next);
    setUsedQuestions(
      availableQuestions.length > 0 ? [...usedQuestions, next] : [next]
    );
    setQuestionNumber((previous) => previous + 1);
  }

  function changeMode() {
    setPhase("lobby");
    setQuestion("");
    setUsedQuestions([]);
    setQuestionNumber(0);
  }

  return (
    <main className="space-y-4 rounded-2xl border border-white/50 bg-white/80 p-5 shadow-xl backdrop-blur-sm">
      <header className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-black text-slate-900">Yo nunca nunca</h1>
        <div className="flex gap-2">
          <HowToPlayButton gameId="neverHaveIEver" />
          <button
            onClick={onBack}
            className="rounded-lg bg-slate-800 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-900"
          >
            Inicio
          </button>
        </div>
      </header>

      {phase === "lobby" ? (
        <section>
          <p className="mb-4 text-slate-700">
            Elegid el tipo de preguntas para la partida.
          </p>
          <fieldset className="space-y-3">
            <legend className="sr-only">Nivel de las preguntas</legend>
            {MODES.map((item) => (
              <label
                key={item.id}
                className={`flex cursor-pointer items-start gap-3 rounded-xl border-2 p-4 transition ${
                  mode === item.id
                    ? "border-blue-600 bg-blue-50"
                    : "border-slate-200 bg-white/70 hover:border-blue-300"
                }`}
              >
                <input
                  type="radio"
                  name="never-have-i-ever-mode"
                  value={item.id}
                  checked={mode === item.id}
                  onChange={() => setMode(item.id)}
                  className="mt-1 h-4 w-4 accent-blue-600"
                />
                <span>
                  <span className="block font-bold text-slate-900">
                    {item.title}
                  </span>
                  <span className="text-sm text-slate-600">
                    {item.description}
                  </span>
                </span>
              </label>
            ))}
          </fieldset>
          <button
            onClick={startGame}
            className="mt-5 w-full rounded-xl bg-green-600 px-4 py-3 text-lg font-bold text-white shadow transition hover:bg-green-700 active:scale-[0.99]"
          >
            Siguiente
          </button>
        </section>
      ) : (
        <section className="space-y-5 text-center">
          <div className="flex items-center justify-between gap-3 text-sm text-slate-600">
            <span>{modeTitle}</span>
            <span>Pregunta {questionNumber}</span>
          </div>
          <div
            key={questionNumber}
            className="animate-scale-up flex min-h-64 items-center justify-center rounded-2xl border border-amber-300 bg-amber-50/90 p-6 shadow-inner"
            aria-live="polite"
          >
            <p className="text-2xl font-extrabold leading-relaxed text-slate-900 sm:text-3xl">
              {question}
            </p>
          </div>
          <p className="text-sm text-slate-700">
            Lee la frase en voz alta. Quienes lo hayan hecho dicen: «¡Yo
            nunca!».
          </p>
          <div className="flex gap-3">
            <button
              onClick={changeMode}
              className="rounded-xl bg-slate-200 px-4 py-3 font-semibold text-slate-900 hover:bg-slate-300"
            >
              Cambiar modo
            </button>
            <button
              onClick={nextQuestion}
              className="flex-1 rounded-xl bg-blue-600 px-4 py-3 text-lg font-bold text-white shadow transition hover:bg-blue-700 active:scale-[0.99]"
            >
              Pasar
            </button>
          </div>
        </section>
      )}
    </main>
  );
}

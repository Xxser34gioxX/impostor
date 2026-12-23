import React, { useState } from "react";

const GAME_RULES = {
  impostor: {
    title: "El Impostor",
    steps: [
      "Configurad los jugadores y elegid el modo Palabras o Preguntas, el número de impostores y el modo Light.",
      "En Palabras, cada jugador ve su rol y quienes no son impostores reciben la misma palabra.",
      "En Preguntas, cada jugador revela su pregunta en privado, escribe una respuesta y la envía. El impostor recibe otra pregunta parecida sin saber que es el impostor; las respuestas permanecen ocultas hasta que todos envían.",
      "Después se muestran todas las preguntas y respuestas. En Preguntas, la primera eliminación termina la ronda: si elimináis al impostor, cada jugador suma 100 puntos; si no, cada impostor suma 300. En Palabras, revelad quién empieza e intentad encontrar al impostor sin decir la palabra.",
      "Con Light activado no salen preguntas ofensivas; desactivado se mezclan preguntas normales y ofensivas.",
      "En Palabras, eliminad por turnos a quien sospechéis; los impostores ganan cuando igualan o superan en número a los demás jugadores vivos.",
      "Al acabar la partida en modo Preguntas, la ruleta entre los tres jugadores con menos puntos (incluidos los empates en el corte) elige quién paga x3.",
    ],
  },
  votacion: {
    title: "Votación",
    steps: [
      "Elegid los jugadores y si queréis preguntas picantes.",
      "Leed la pregunta y pasad el móvil para que cada persona vote en secreto a quién le toca pagar.",
      "Al terminar, se muestran los votos y quién ha sido el más votado.",
      "Podéis jugar otra ronda o hacer la ruleta final, cuyo elegido paga el triple.",
    ],
  },
  neverHaveIEver: {
    title: "Yo nunca nunca",
    steps: [
      "Elegid el nivel de las preguntas y pulsad «Siguiente».",
      "Leed la frase en voz alta. Quienes lo hayan hecho dicen «¡Yo nunca!».",
      "Pulsad «Pasar» para obtener otra pregunta. Podéis cambiar el modo cuando queráis.",
    ],
  },
  intensity: {
    title: "Actúa y adivina",
    steps: [
      "Configurad los jugadores y las categorías de situaciones.",
      "La persona que actúa recibe una situación y una intensidad secreta del 1 al 10; debe representarla.",
      "El resto, por turnos, intenta adivinar la intensidad.",
      "Si acierta más de la mitad, quien actuó gana un punto y pagan los demás; si no, quien actuó paga el doble.",
      "Al acabar la partida, la ruleta final elige a quien paga el triple.",
    ],
  },
  murder: {
    title: "El Asesino",
    steps: [
      "Configurad al menos seis jugadores y repartid los roles en secreto.",
      "El asesino guiña un ojo a su víctima. La víctima cuenta hasta cinco y alguien registra su muerte.",
      "Tras cada muerte hay 45 segundos para acusar a alguien.",
      "Si acusan al asesino, ganan los ciudadanos. Si la acusación es errónea, mueren el acusador y el acusado.",
      "Si quedan el asesino y dos jugadores más, gana el asesino.",
    ],
  },
  chistoso: {
    title: "El Chistoso",
    steps: [
      "Elegid jugadores y un modo: Normal, Picante, Absurdo o Todos para mezclar todas las categorías.",
      "Cada jugador responde en privado a la misma pregunta.",
      "Después, todos votan anónimamente la respuesta que más gracia les hace; también se puede votar la propia.",
      "Cada voto da 100 puntos a quien escribió la respuesta. Quien tenga menos votos paga el doble; si hay empate en el mínimo, la ruleta decide.",
      "El modo solo se puede cambiar en la lobby, entre partidas.",
      "Podéis jugar otra ronda o acabar la partida con la ruleta final entre quienes tengan menos puntos; el elegido paga el triple.",
    ],
  },
  farthestNumber: {
    title: "El Más Lejos",
    steps: [
      "Configurad al menos tres jugadores y empezad una ronda.",
      "Por turnos, cada jugador escribe una estimación numérica y elige quién cree que quedará más lejos. También puede elegirse a sí mismo; hay que completar ambas cosas para continuar.",
      "Cada acierto al señalar a alguien del grupo más alejado suma 1 punto, y cada jugador del grupo más cercano suma 2 puntos. Los empates cuentan para todos.",
      "Cada jugador más alejado paga x1 más un pago por cada voto recibido. Si se vota a sí mismo y queda más lejos, su propio voto no suma al pago; si se vota a sí mismo y falla, paga x1.",
      "Se pueden jugar varias rondas. Al acabar, la ruleta entre los tres jugadores con menos puntos elige quién paga x3; si hay empate en el corte, entran todos los empatados.",
    ],
  },
  flagQuiz: {
    title: "Adivina la bandera",
    steps: [
      "Elige jugar en solitario, a dos o en grupo (mínimo tres personas). En grupo puedes añadir o quitar jugadores.",
      "En los modos individuales y a dos, elige uno de los cinco niveles. Si quieres mezclarlo con los anteriores, activa «Añadir dificultades anteriores».",
      "En cada turno verás una bandera y cuatro países posibles.",
      "En solitario hay 15 banderas y el resumen muestra cuántas acertaste. A dos, se alternan 10 banderas por persona y cada acierto suma 100 puntos.",
      "En grupo, cada jugador responde una bandera por turno. Cada acierto suma 100 puntos; al fallar aparece una pantalla roja y se paga x1.",
      "El grupo empieza en Fácil y sube un nivel cada dos rondas. Si todas las personas aciertan en una ronda, sube inmediatamente un nivel.",
      "Desde la segunda ronda, quien la inicia puede acabar la partida. La ruleta incluye a las tres personas con menos puntos (también los empates en el corte) y quien salga paga x3.",
      "El resumen grupal muestra las rondas jugadas y la dificultad al terminar.",
    ],
  },
};

export default function HowToPlayButton({ gameId }) {
  const [isOpen, setIsOpen] = useState(false);
  const game = GAME_RULES[gameId];

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="whitespace-nowrap rounded-lg bg-blue-100 px-3 py-2 text-sm font-semibold text-blue-950 hover:bg-blue-200"
      >
        ¿Cómo se juega?
      </button>
      {isOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby={`how-to-play-${gameId}`}
            className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-5 text-left shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4">
              <h2
                id={`how-to-play-${gameId}`}
                className="text-2xl font-black text-slate-900"
              >
                ¿Cómo se juega a {game.title}?
              </h2>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Cerrar instrucciones"
                className="rounded-lg bg-slate-200 px-3 py-1 font-bold text-slate-800 hover:bg-slate-300"
              >
                ×
              </button>
            </div>
            <ol className="mt-4 list-decimal space-y-3 pl-5 text-slate-700">
              {game.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </section>
        </div>
      )}
    </>
  );
}

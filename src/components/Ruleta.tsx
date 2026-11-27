"use client";

import { useState } from "react";

const COLORES = [
  "#ef4444",
  "#f97316",
  "#eab308",
  "#22c55e",
  "#06b6d4",
  "#3b82f6",
  "#8b5cf6",
  "#ec4899",
];

const DURACION_MS = 5000;
const RADIO = 150;
const CENTRO = 160;

// Punto en la circunferencia; 0° = arriba, sentido horario.
function punto(angulo: number, radio = RADIO) {
  const rad = ((angulo - 90) * Math.PI) / 180;
  return { x: CENTRO + radio * Math.cos(rad), y: CENTRO + radio * Math.sin(rad) };
}

function sector(inicio: number, fin: number) {
  const a = punto(inicio);
  const b = punto(fin);
  const grande = fin - inicio > 180 ? 1 : 0;
  return `M ${CENTRO} ${CENTRO} L ${a.x} ${a.y} A ${RADIO} ${RADIO} 0 ${grande} 1 ${b.x} ${b.y} Z`;
}

function colorDe(i: number, total: number) {
  // Evita que el último y el primero tengan el mismo color.
  if (total > 1 && i === total - 1 && i % COLORES.length === 0) return COLORES[1];
  return COLORES[i % COLORES.length];
}

export default function Ruleta() {
  const [nombres, setNombres] = useState<string[]>([]);
  const [nuevo, setNuevo] = useState("");
  const [rotacion, setRotacion] = useState(0);
  const [girando, setGirando] = useState(false);
  const [ganador, setGanador] = useState<string | null>(null);

  const segmento = nombres.length > 0 ? 360 / nombres.length : 360;

  function anadir(e: React.FormEvent) {
    e.preventDefault();
    const nombre = nuevo.trim();
    if (!nombre || girando) return;
    if (nombres.some((n) => n.toLowerCase() === nombre.toLowerCase())) {
      setNuevo("");
      return;
    }
    setNombres([...nombres, nombre]);
    setNuevo("");
    setGanador(null);
  }

  function quitar(i: number) {
    if (girando) return;
    setNombres(nombres.filter((_, j) => j !== i));
    setGanador(null);
  }

  function girar() {
    if (girando || nombres.length < 2) return;
    setGanador(null);
    setGirando(true);

    const indice = Math.floor(Math.random() * nombres.length);
    // Ángulo dentro del sector elegido (evitando los bordes).
    const margen = segmento * 0.15;
    const dentro = margen + Math.random() * (segmento - 2 * margen);
    const objetivo = 360 - (indice * segmento + dentro); // ángulo final mod 360
    const actual = ((rotacion % 360) + 360) % 360;
    const delta = ((objetivo - actual + 360) % 360) + 360 * (5 + Math.floor(Math.random() * 3));

    setRotacion(rotacion + delta);

    setTimeout(() => {
      setGirando(false);
      setGanador(nombres[indice]);
    }, DURACION_MS);
  }

  return (
    <div className="flex w-full max-w-5xl flex-col items-center gap-8 sm:gap-10 lg:flex-row lg:items-start lg:justify-center">
      {/* Ruleta */}
      <div className="flex w-full flex-col items-center gap-5 sm:gap-6 lg:w-auto">
        <div className="relative aspect-square w-full max-w-[min(85vw,22rem)] sm:max-w-md lg:w-[28rem] lg:max-w-none">
          {/* Flecha */}
          <div className="absolute left-1/2 -top-3 z-10 -translate-x-1/2">
            <div className="h-0 w-0 border-x-[12px] border-t-[22px] sm:border-x-[14px] sm:border-t-[26px] border-x-transparent border-t-white drop-shadow-lg" />
          </div>

          <svg
            viewBox="0 0 320 320"
            className="h-full w-full drop-shadow-2xl"
            style={{
              transform: `rotate(${rotacion}deg)`,
              transition: girando
                ? `transform ${DURACION_MS}ms cubic-bezier(0.15, 0.85, 0.2, 1)`
                : "none",
            }}
          >
            <circle cx={CENTRO} cy={CENTRO} r={RADIO + 6} fill="#1f2937" />
            {nombres.length === 0 && (
              <circle cx={CENTRO} cy={CENTRO} r={RADIO} fill="#374151" />
            )}
            {nombres.length === 1 && (
              <circle cx={CENTRO} cy={CENTRO} r={RADIO} fill={COLORES[0]} />
            )}
            {nombres.length > 1 &&
              nombres.map((n, i) => (
                <path
                  key={n}
                  d={sector(i * segmento, (i + 1) * segmento)}
                  fill={colorDe(i, nombres.length)}
                  stroke="#1f2937"
                  strokeWidth={2}
                />
              ))}
            {nombres.map((n, i) => {
              const medio = i * segmento + segmento / 2;
              const p = punto(medio, RADIO * 0.6);
              const texto = n.length > 12 ? n.slice(0, 11) + "…" : n;
              return (
                <text
                  key={n}
                  x={p.x}
                  y={p.y}
                  fill="white"
                  fontSize={nombres.length > 8 ? 12 : 16}
                  fontWeight="bold"
                  textAnchor="middle"
                  dominantBaseline="middle"
                  transform={
                    nombres.length > 1 ? `rotate(${medio - 90} ${p.x} ${p.y})` : undefined
                  }
                  style={{ textShadow: "0 1px 2px rgba(0,0,0,.5)" }}
                >
                  {texto}
                </text>
              );
            })}
            <circle cx={CENTRO} cy={CENTRO} r={18} fill="#111827" stroke="white" strokeWidth={3} />
          </svg>
        </div>

        <button
          onClick={girar}
          disabled={girando || nombres.length < 2}
          className="rounded-full bg-yellow-400 px-8 py-3 text-lg font-black sm:px-10 sm:py-4 sm:text-xl uppercase tracking-wide text-gray-900 shadow-lg transition hover:scale-105 hover:bg-yellow-300 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:scale-100"
        >
          {girando ? "Girando..." : "¡Girar!"}
        </button>

        <div className="min-h-16 w-full max-w-md px-2 text-center">
          {ganador && (
            <p className="animate-bounce break-words text-2xl font-black sm:text-3xl">
              💸 Paga <span className="text-yellow-400">{ganador}</span>
            </p>
          )}
          {!ganador && nombres.length < 2 && (
            <p className="text-gray-400">Añade al menos 2 nombres para girar</p>
          )}
        </div>
      </div>

      {/* Lista de nombres */}
      <div className="w-full max-w-md rounded-2xl bg-gray-800/60 p-4 shadow-xl sm:p-6 lg:max-w-sm">
        <h2 className="mb-4 text-xl font-bold">Participantes</h2>
        <form onSubmit={anadir} className="mb-4 flex gap-2">
          <input
            value={nuevo}
            onChange={(e) => setNuevo(e.target.value)}
            placeholder="Escribe un nombre"
            maxLength={30}
            disabled={girando}
            className="min-w-0 flex-1 rounded-lg bg-gray-900 px-3 py-2 text-base outline-none sm:px-4 ring-yellow-400 focus:ring-2"
          />
          <button
            type="submit"
            disabled={girando || !nuevo.trim()}
            className="rounded-lg bg-yellow-400 px-4 py-2 font-bold text-gray-900 hover:bg-yellow-300 disabled:opacity-40"
          >
            Añadir
          </button>
        </form>

        {nombres.length === 0 ? (
          <p className="text-sm text-gray-400">Todavía no hay nadie.</p>
        ) : (
          <ul className="flex max-h-80 flex-col gap-2 overflow-y-auto pr-1 lg:max-h-[26rem]">
            {nombres.map((n, i) => (
              <li
                key={n}
                className="flex items-center justify-between rounded-lg bg-gray-900 px-4 py-2"
              >
                <span className="flex min-w-0 items-center gap-3">
                  <span
                    className="h-3 w-3 shrink-0 rounded-full"
                    style={{ background: colorDe(i, nombres.length) }}
                  />
                  <span className="truncate">{n}</span>
                </span>
                <button
                  onClick={() => quitar(i)}
                  disabled={girando}
                  aria-label={`Quitar ${n}`}
                  className="ml-2 shrink-0 p-1 text-gray-400 hover:text-red-400 disabled:opacity-40"
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

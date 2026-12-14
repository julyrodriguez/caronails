// src/components/SantaSleighOverlay.tsx
import React, { useEffect, useState } from "react";

const SANTA_EVENT = "caronails:santa-sleigh";

export function triggerSantaSleigh() {
  window.dispatchEvent(new CustomEvent(SANTA_EVENT));
}

type GiftSpec = {
  id: number;
  leftPercent: number;
  delayMs: number;
  boxColor: string;
  ribbonColor: string;
  size: number;
  spinDeg: number;
};

const GIFTS: GiftSpec[] = [
  { id: 1, leftPercent: 16, delayMs: 320, boxColor: "#D9535F", ribbonColor: "#F4C44E", size: 28, spinDeg: -22 },
  { id: 2, leftPercent: 30, delayMs: 620, boxColor: "#4E9B78", ribbonColor: "#FFFFFF", size: 26, spinDeg: 18 },
  { id: 3, leftPercent: 45, delayMs: 920, boxColor: "#D48C9E", ribbonColor: "#F4C44E", size: 30, spinDeg: -15 },
  { id: 4, leftPercent: 59, delayMs: 1220, boxColor: "#F4C44E", ribbonColor: "#D9535F", size: 26, spinDeg: 24 },
  { id: 5, leftPercent: 73, delayMs: 1520, boxColor: "#D9535F", ribbonColor: "#FFFFFF", size: 28, spinDeg: -18 },
  { id: 6, leftPercent: 85, delayMs: 1800, boxColor: "#4E9B78", ribbonColor: "#F4C44E", size: 24, spinDeg: 16 },
];

const SPARKLES = [
  { left: 20, delay: 420 },
  { left: 36, delay: 740 },
  { left: 52, delay: 1050 },
  { left: 67, delay: 1360 },
  { left: 80, delay: 1660 },
];

function GiftBoxSvg({
  boxColor,
  ribbonColor,
  size,
}: {
  boxColor: string;
  ribbonColor: string;
  size: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="drop-shadow-sm"
    >
      {/* Moño */}
      <path
        d="M16 9C13.5 5 9 5.5 9.8 8.3C10.3 9.8 13.4 9.8 16 9Z"
        fill={ribbonColor}
      />
      <path
        d="M16 9C18.5 5 23 5.5 22.2 8.3C21.7 9.8 18.6 9.8 16 9Z"
        fill={ribbonColor}
      />
      {/* Tapa */}
      <rect x="4" y="9" width="24" height="5.5" rx="1.8" fill={boxColor} />
      {/* Caja */}
      <rect x="5.5" y="14.5" width="21" height="14" rx="2" fill={boxColor} />
      {/* Sombra bajo tapa */}
      <rect x="5.5" y="14.5" width="21" height="1.8" fill="#2E1E2F" opacity="0.14" />
      {/* Cinta vertical */}
      <rect x="14" y="9" width="4" height="19.5" fill={ribbonColor} />
      {/* Cinta horizontal */}
      <rect x="5.5" y="19.8" width="21" height="3.2" fill={ribbonColor} />
    </svg>
  );
}

function SantaSleighSvg() {
  return (
    <svg
      viewBox="0 0 260 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-[240px] sm:w-[290px] h-auto drop-shadow-[0_6px_12px_rgba(46,30,47,0.18)]"
    >
      {/* Estela dorada detrás del trineo */}
      <circle cx="14" cy="56" r="2.2" fill="#F4C44E" opacity="0.85" />
      <circle cx="24" cy="48" r="1.5" fill="#D48C9E" opacity="0.8" />
      <circle cx="8" cy="64" r="1.6" fill="#F4C44E" opacity="0.6" />
      <circle cx="28" cy="66" r="1.8" fill="#FFFFFF" opacity="0.9" />

      {/* === TRINEO Y PAPÁ NOEL === */}
      {/* Bolsa de regalos */}
      <ellipse cx="46" cy="52" rx="13" ry="12" fill="#9E6240" />
      <path d="M40 42L45 36L51 42Z" fill="#9E6240" />
      <path d="M40 43H51" stroke="#F4C44E" strokeWidth="2" strokeLinecap="round" />
      {/* Regalito asomando de la bolsa */}
      <rect x="40" y="34" width="7" height="7" rx="1" fill="#4E9B78" />
      <rect x="42.8" y="34" width="1.5" height="7" fill="#F4C44E" />

      {/* Papá Noel */}
      {/* Cuerpo rojo */}
      <ellipse cx="68" cy="53" rx="11" ry="12" fill="#D6404E" />
      {/* Cinturón */}
      <rect x="58" y="54" width="20" height="3.2" rx="1" fill="#2E1E2F" />
      <rect x="66.5" y="53.6" width="4" height="4" rx="0.8" fill="#F4C44E" />
      {/* Cara */}
      <circle cx="69" cy="36" r="7" fill="#FAD7C3" />
      {/* Barba blanca */}
      <path
        d="M62.5 37.5C63.5 45.5 74.5 45.5 76 37.5C73 39.5 66 39.5 62.5 37.5Z"
        fill="#FFFFFF"
      />
      {/* Ojo y mejilla */}
      <circle cx="72" cy="34.5" r="1" fill="#2E1E2F" />
      <circle cx="71" cy="36.8" r="1.3" fill="#F29CA8" opacity="0.7" />
      {/* Gorro de Papá Noel */}
      <path
        d="M61.5 32.5C62.5 25 70 23.5 75.5 29.5L61.5 32.5Z"
        fill="#D6404E"
      />
      <rect x="61" y="30.5" width="14.5" height="3.2" rx="1.6" fill="#FFFFFF" />
      <circle cx="60.5" cy="27" r="2.4" fill="#FFFFFF" />
      {/* Brazo saludando / sosteniendo riendas */}
      <path
        d="M75 48L86 43"
        stroke="#D6404E"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <circle cx="87" cy="42.5" r="2.6" fill="#FFFFFF" />

      {/* Cuerpo del trineo */}
      <path
        d="M32 54C32 67 42 74 56 74H88C95 74 100 68 100 60V53C96 58 90 59 83 59H54C44 59 38 56 32 54Z"
        fill="#C93342"
        stroke="#9E222F"
        strokeWidth="1.2"
      />
      {/* Borde dorado superior del trineo */}
      <path
        d="M32 54C38 56 44 59 54 59H83C90 59 96 58 100 53"
        stroke="#F4C44E"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      {/* Patines dorados del trineo */}
      <path
        d="M28 82H96C103 82 108 77 108 71"
        stroke="#E5B23A"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <line x1="46" y1="74" x2="46" y2="82" stroke="#E5B23A" strokeWidth="2.4" />
      <line x1="82" y1="74" x2="82" y2="82" stroke="#E5B23A" strokeWidth="2.4" />

      {/* === RIENDAS === */}
      <path
        d="M87 43C115 47 140 50 164 46"
        stroke="#E5B23A"
        strokeWidth="1.4"
        strokeDasharray="2 1"
      />
      <path
        d="M87 43C132 45 178 44 218 42"
        stroke="#E5B23A"
        strokeWidth="1.4"
      />

      {/* === RENO 1 (TRASERO) === */}
      <g transform="translate(132, 34)">
        {/* Patas corriendo */}
        <path d="M12 24L4 36" stroke="#8C5A3C" strokeWidth="3.2" strokeLinecap="round" />
        <path d="M16 25L12 38" stroke="#75482E" strokeWidth="3" strokeLinecap="round" />
        <path d="M32 23L42 34" stroke="#8C5A3C" strokeWidth="3.2" strokeLinecap="round" />
        <path d="M29 25L35 37" stroke="#75482E" strokeWidth="3" strokeLinecap="round" />
        {/* Cuerpo */}
        <ellipse cx="22" cy="21" rx="14" ry="7.5" fill="#9E6847" />
        {/* Colita */}
        <circle cx="8" cy="18" r="2.3" fill="#F6E5D8" />
        {/* Cuello y cabeza */}
        <path d="M31 18L37 8" stroke="#9E6847" strokeWidth="6.5" strokeLinecap="round" />
        <ellipse cx="40" cy="7.5" rx="6" ry="4.2" fill="#9E6847" />
        {/* Collar rojo con cascabel */}
        <path d="M31 15L36 16" stroke="#D6404E" strokeWidth="2.8" strokeLinecap="round" />
        <circle cx="36.5" cy="17.5" r="1.8" fill="#F4C44E" />
        {/* Astas */}
        <path
          d="M36 4L33 -3M34.5 0.5L31 -1M38 4L40 -3M39 0.5L42 -1"
          stroke="#6E442B"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        {/* Ojo y nariz */}
        <circle cx="41.5" cy="6.5" r="1" fill="#2E1E2F" />
        <circle cx="45.8" cy="8" r="1.5" fill="#2E1E2F" />
      </g>

      {/* === RENO 2 (RODOLFO AL FRENTE) === */}
      <g transform="translate(192, 26)">
        {/* Patas corriendo */}
        <path d="M12 24L3 35" stroke="#8C5A3C" strokeWidth="3.2" strokeLinecap="round" />
        <path d="M17 25L13 38" stroke="#75482E" strokeWidth="3" strokeLinecap="round" />
        <path d="M32 23L43 32" stroke="#8C5A3C" strokeWidth="3.2" strokeLinecap="round" />
        <path d="M29 25L36 37" stroke="#75482E" strokeWidth="3" strokeLinecap="round" />
        {/* Cuerpo */}
        <ellipse cx="22" cy="21" rx="14.5" ry="7.8" fill="#A6704E" />
        {/* Colita */}
        <circle cx="7.5" cy="18" r="2.3" fill="#F6E5D8" />
        {/* Cuello y cabeza */}
        <path d="M31 18L37 8" stroke="#A6704E" strokeWidth="6.5" strokeLinecap="round" />
        <ellipse cx="40.5" cy="7.5" rx="6.2" ry="4.2" fill="#A6704E" />
        {/* Collar rojo con cascabel */}
        <path d="M31 15L36 16" stroke="#D6404E" strokeWidth="2.8" strokeLinecap="round" />
        <circle cx="36.5" cy="17.5" r="1.8" fill="#F4C44E" />
        {/* Astas */}
        <path
          d="M36 4L33 -3M34.5 0.5L31 -1M38 4L40 -3M39 0.5L42 -1"
          stroke="#6E442B"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        {/* Ojo */}
        <circle cx="41.5" cy="6.5" r="1" fill="#2E1E2F" />
        {/* Nariz roja brillante de Rodolfo */}
        <circle cx="46.5" cy="8" r="4" fill="#FF4D5E" opacity="0.35" />
        <circle cx="46.5" cy="8" r="2.2" fill="#E62E40" />
      </g>
    </svg>
  );
}

export default function SantaSleighOverlay() {
  const [runs, setRuns] = useState<number[]>([]);

  useEffect(() => {
    function handleTrigger() {
      const id = Date.now() + Math.random();
      setRuns((prev) => [...prev.slice(-2), id]);

      window.setTimeout(() => {
        setRuns((prev) => prev.filter((r) => r !== id));
      }, 3600);
    }

    window.addEventListener(SANTA_EVENT, handleTrigger);
    return () => window.removeEventListener(SANTA_EVENT, handleTrigger);
  }, []);

  if (runs.length === 0) return null;

  return (
    <div
      className="fixed inset-0 z-50 pointer-events-none overflow-hidden select-none"
      aria-hidden="true"
    >
      {runs.map((runId) => (
        <div key={runId} className="absolute inset-0">
          {/* Trineo con Papá Noel y los renos cruzando la pantalla */}
          <div className="santa-sleigh-fly absolute top-[18%] left-0">
            <SantaSleighSvg />
          </div>

          {/* Regalos cayendo desde el trineo */}
          {GIFTS.map((g) => (
            <div
              key={`${runId}-gift-${g.id}`}
              className="santa-gift-drop absolute top-[24%]"
              style={
                {
                  left: `${g.leftPercent}%`,
                  animationDelay: `${g.delayMs}ms`,
                  "--gift-spin": `${g.spinDeg}deg`,
                } as React.CSSProperties
              }
            >
              <GiftBoxSvg
                boxColor={g.boxColor}
                ribbonColor={g.ribbonColor}
                size={g.size}
              />
            </div>
          ))}

          {/* Destellos dorados acompañando el vuelo */}
          {SPARKLES.map((s, idx) => (
            <div
              key={`${runId}-spark-${idx}`}
              className="santa-sparkle-drop absolute top-[22%] text-[#F4C44E] text-sm font-black"
              style={{
                left: `${s.left}%`,
                animationDelay: `${s.delay}ms`,
              }}
            >
              ✦
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

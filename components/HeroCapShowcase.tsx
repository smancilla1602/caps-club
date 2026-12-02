"use client";

import { useState, useEffect, useRef } from "react";

const ANGLES = [
  {
    id: "frente",
    label: "Frente",
    src: "/gorras/gorra-hero-frente.webp",
  },
  {
    id: "lado",
    label: "Perfil",
    src: "/gorras/gorra-hero-lado.webp",
  },
  {
    id: "atras",
    label: "Atrás",
    src: "/gorras/gorra-hero-atras.webp",
  },
];

export default function HeroCapShowcase() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % ANGLES.length);
    }, 4200);
    return () => clearInterval(timer);
  }, [isPaused]);

  const handleTouchStart = (e: React.TouchEvent) => {
    setIsPaused(true);
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 35) {
      if (diff > 0) {
        setActiveIndex((prev) => (prev + 1) % ANGLES.length);
      } else {
        setActiveIndex((prev) => (prev - 1 + ANGLES.length) % ANGLES.length);
      }
    }
    touchStartX.current = null;
  };

  return (
    <div
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative mx-auto flex w-full max-w-[640px] select-none flex-col items-center justify-center"
    >
      {/* Halo neutro de estudio detrás de la gorra */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 h-[340px] w-[340px] -translate-y-1/2 rounded-full bg-zinc-700/20 blur-[110px] sm:h-[460px] sm:w-[460px]"
      />

      {/* Escenario gigante con giro fluido */}
      <div className="relative flex h-[340px] w-full items-center justify-center sm:h-[420px] lg:h-[450px]">
        {ANGLES.map((angle, idx) => {
          const isActive = idx === activeIndex;
          const isPrev =
            idx === (activeIndex - 1 + ANGLES.length) % ANGLES.length;

          return (
            <img
              key={angle.id}
              src={angle.src}
              alt={`Gorra CAPS-CLUB vista ${angle.label}`}
              draggable={false}
              style={{
                transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
              }}
              className={`absolute max-h-[400px] w-auto object-contain drop-shadow-[0_38px_36px_rgba(0,0,0,0.92)] transition-all duration-1000 sm:max-h-[540px] lg:max-h-[620px] ${
                isActive
                  ? "translate-x-0 translate-y-0 scale-100 opacity-100 blur-0"
                  : isPrev
                    ? "pointer-events-none -translate-x-8 translate-y-1 scale-[0.94] opacity-0 blur-[3px]"
                    : "pointer-events-none translate-x-8 translate-y-1 scale-[0.94] opacity-0 blur-[3px]"
              }`}
            />
          );
        })}
      </div>

      {/* Sombra de contacto proyectada */}
      <div
        aria-hidden="true"
        className="-mt-4 h-4 w-56 rounded-full bg-black/80 blur-xl sm:w-72"
      />

      {/* Selector con píldora deslizante animada */}
      <div className="relative mt-6 grid grid-cols-3 rounded-full border border-[#2A2A2A] bg-[#141414]/90 p-1.5 shadow-[0_12px_30px_rgba(0,0,0,0.65)] backdrop-blur-md">
        <div
          aria-hidden="true"
          style={{
            transform: `translateX(${activeIndex * 100}%)`,
            transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
          }}
          className="pointer-events-none absolute inset-y-1.5 left-1.5 w-[calc((100%-12px)/3)] rounded-full bg-[#F4F4F0] shadow-sm transition-transform duration-500"
        />

        {ANGLES.map((angle, idx) => {
          const isActive = idx === activeIndex;
          return (
            <button
              key={angle.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`relative z-10 w-24 rounded-full py-1.5 text-center text-xs tracking-wide transition-colors duration-300 ${
                isActive
                  ? "font-semibold text-[#080808]"
                  : "font-medium text-zinc-400 hover:text-white"
              }`}
            >
              {angle.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
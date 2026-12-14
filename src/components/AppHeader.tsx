// src/components/AppHeader.tsx
import React from "react";
import { signOut } from "firebase/auth";
import { useLocation } from "wouter";
import { LogOut } from "lucide-react";
import { auth } from "../lib/firebase";

type Props = {
  title?: string;
  subtitle?: string;
  showLogout?: boolean;
  hideSettings?: boolean;
};

function SantaHatIcon({ className = "w-[46px] h-[29px]" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 30"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Sombra del borde apoyado sobre el logo */}
      <path
        d="M5.5 21.5C13 18.8 26 18.8 35.5 21.5C36.8 21.9 37 23.6 35.4 23.8C25.8 21.6 13.5 21.6 5.8 23.8C4.3 23.6 4.3 21.9 5.5 21.5Z"
        fill="#2E1E2F"
        opacity="0.16"
      />
      {/* Cuerpo rojo del gorro cayendo hacia la derecha */}
      <path
        d="M6.5 18.5C8.2 9.2 15.8 2.8 25.5 2.8C34.2 2.8 40.5 7.8 42.4 15.8C42.6 16.7 41.7 17.4 40.8 17.1C37.8 16.1 35.8 13.8 34.4 11.4C33.8 14 34 16.3 34.6 18.5H6.5Z"
        fill="#D6404E"
      />
      {/* Brillo suave en la copa del gorro */}
      <path
        d="M11.5 15.5C13.2 9.4 18.2 5.4 24.8 5.2C20.5 7.4 17.2 11 16 15.5H11.5Z"
        fill="#F06B78"
        opacity="0.45"
      />
      {/* Sombra del pliegue derecho */}
      <path
        d="M27.5 4.2C33.5 5 38.2 8.8 40.6 15.2C38.1 13.8 36 11.2 34.5 9.2C33.2 11.8 33.4 15 34.2 18H29.5C29.8 13 29.8 7.5 27.5 4.2Z"
        fill="#B52B38"
        opacity="0.35"
      />
      {/* Borde blanco esponjoso curvado que abraza el logo */}
      <path
        d="M4.2 19.6C4.2 17.7 5.8 16.4 7.7 16.2C15.5 15.1 25.2 15.1 33.3 16.2C35.2 16.4 36.8 17.7 36.8 19.6C36.8 21.3 35.4 22.5 33.7 22.3C25.3 20.9 15.7 20.9 7.3 22.3C5.6 22.5 4.2 21.3 4.2 19.6Z"
        fill="#FFFFFF"
        stroke="#EED7E2"
        strokeWidth="0.9"
      />
      {/* Textura sutil de peluche en el borde */}
      <path
        d="M10.5 18.4C14.5 17.8 18.5 17.6 22.5 17.7"
        stroke="#F3E5EC"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      {/* Pompón blanco colgando a la derecha */}
      <circle
        cx="42.2"
        cy="17.2"
        r="3.8"
        fill="#FFFFFF"
        stroke="#EED7E2"
        strokeWidth="0.9"
      />
    </svg>
  );
}

export default function AppHeader({
  title = "Caro Nails",
  subtitle,
  showLogout = true,
  hideSettings = false,
}: Props) {
  const [, setLocation] = useLocation();
  const isDecember = new Date().getMonth() === 11;

  async function onLogout() {
    await signOut(auth);
    setLocation("/login");
  }

  function goToFaculty() {
    setLocation("/faculty");
  }

  return (
    <header className="sticky top-0 z-30 w-full glass-header px-4 sm:px-6 py-3.5 flex items-center justify-between border-b border-[#EED7E2]/70 shadow-xs">
      <div className="flex items-center gap-3">
        <div className="relative shrink-0">
          <img
            src="/iconCaro.jpeg"
            alt="Caro Nails"
            className="w-10 h-10 rounded-2xl object-cover border border-[#EED7E2] shadow-md shadow-[#D48C9E]/20"
          />
          {isDecember && (
            <SantaHatIcon className="w-[46px] h-[29px] absolute -top-[13px] -left-[1px] pointer-events-none drop-shadow-[0_1px_1px_rgba(46,30,47,0.12)]" />
          )}
        </div>
        <div>
          <div className="flex items-center gap-1.5">
            <h1 className="text-lg sm:text-xl font-extrabold tracking-tight text-[#2E1E2F]">
              {title}
            </h1>
            {title === "Caro Nails" && (
              <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-[#FBF0F4] text-[#D48C9E] border border-[#EED7E2]">
                Studio ✨
              </span>
            )}
          </div>
          {subtitle && (
            <p className="text-xs text-[#826F84] font-medium leading-none mt-0.5">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      {showLogout && (
        <button
          onClick={onLogout}
          title="Cerrar Sesión"
          className="h-9 px-3.5 rounded-xl flex items-center gap-1.5 bg-[#FAF5F8] text-[#826F84] border border-[#EED7E2] hover:text-[#2E1E2F] hover:bg-white active:scale-95 transition-all text-xs font-bold"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Salir</span>
        </button>
      )}
    </header>
  );
}

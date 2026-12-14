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

function SantaHatIcon({ className = "w-6 h-6" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Cuerpo rojo del gorrito */}
      <path
        d="M5 22C7.5 11.5 15 6.5 23.5 8.5C25.2 8.9 26.8 10 27.6 11.8C24.2 11.5 22.3 13 21.8 16.5C21.5 18.5 21.2 20.3 21 22H5Z"
        fill="#D9535F"
        stroke="#B83B47"
        strokeWidth="0.8"
        strokeLinejoin="round"
      />
      {/* Sombra suave interior */}
      <path
        d="M15.5 10.5C19 10 22.2 10.8 25.5 11.6C23.5 11.9 22.1 13.4 21.6 16.5L21 21.5H17.5C18.2 16.5 17.7 13 15.5 10.5Z"
        fill="#C4414D"
        opacity="0.45"
      />
      {/* Borde blanco esponjoso */}
      <rect
        x="3.5"
        y="20.2"
        width="19"
        height="4.8"
        rx="2.4"
        fill="#FFFFFF"
        stroke="#EED7E2"
        strokeWidth="0.9"
      />
      {/* Pompón blanco */}
      <circle
        cx="27.2"
        cy="12.6"
        r="2.7"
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
            <SantaHatIcon className="w-7 h-7 absolute -top-2.5 -left-2 -rotate-12 pointer-events-none drop-shadow-xs" />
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

"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { playAudio, toggleMute, isMuted } from "@/lib/audio";

interface SplashScreenProps {
  onEnter: () => void;
}

export default function SplashScreen({ onEnter }: SplashScreenProps) {
  const [muted, setMuted] = useState(false);
  const [audioStarted, setAudioStarted] = useState(false);

  function handleMuteToggle() {
    const nowMuted = toggleMute();
    setMuted(nowMuted);
  }

  function handleEnter() {
    // El click del usuario es el gesto requerido por el browser para autoplay
    if (!audioStarted) {
      playAudio();
      setAudioStarted(true);
    }
    onEnter();
  }

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-6 relative overflow-hidden">
      {/* Fondo decorativo */}
      <div className="absolute inset-0 pointer-events-none select-none">
        <div className="absolute top-8 left-6 text-6xl opacity-5 rotate-12">⚽</div>
        <div className="absolute top-24 right-8 text-5xl opacity-5 -rotate-12">🏆</div>
        <div className="absolute bottom-32 left-10 text-5xl opacity-5 rotate-6">⚽</div>
        <div className="absolute bottom-16 right-6 text-4xl opacity-5 -rotate-6">⚽</div>
        <div className="absolute top-1/2 left-4 text-3xl opacity-5 rotate-45">⚽</div>
        <div className="absolute top-1/3 right-4 text-3xl opacity-5 -rotate-45">⚽</div>
      </div>

      {/* Botón mute top-right */}
      {audioStarted && (
        <button
          onClick={handleMuteToggle}
          className="absolute top-4 right-4 text-zinc-500 hover:text-zinc-300 transition-colors p-2 z-20"
          aria-label={muted ? "Activar música" : "Silenciar música"}
        >
          {muted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
        </button>
      )}

      <motion.div
        className="flex flex-col items-center text-center gap-6 max-w-sm w-full z-10"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
      >
        {/* Icono */}
        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.1, duration: 0.5, type: "spring", stiffness: 200 }}
          className="text-7xl"
        >
          ⚽
        </motion.div>

        {/* Título */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="flex flex-col items-center gap-1"
        >
          <h1 className="text-5xl font-extrabold tracking-tight text-white">
            Cracks HL
          </h1>
          <p className="text-zinc-400 text-sm tracking-widest uppercase">
            Wordle de futbolistas argentinos
          </p>
        </motion.div>

        {/* Bienvenida */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="bg-zinc-800/80 border border-zinc-700 rounded-2xl px-6 py-5 flex flex-col gap-1"
        >
          <p className="text-zinc-300 text-base leading-relaxed">
            Bienvenido al juego de
          </p>
          <p className="text-white font-bold text-xl">Hernán López</p>
          <p className="text-zinc-500 text-xs mt-2 tracking-wide uppercase">
            creado por
          </p>
          <p className="text-green-400 font-semibold text-sm tracking-wide">
            Juniors Productions
          </p>
        </motion.div>

        {/* Descripción rápida */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.55 }}
          className="text-zinc-500 text-sm leading-relaxed"
        >
          Adiviná el crack del día en{" "}
          <span className="text-zinc-300 font-semibold">6 intentos</span>.
          Un nuevo jugador cada 24 horas.
        </motion.p>

        {/* Botón */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="w-full flex flex-col gap-2"
        >
          <Button
            onClick={handleEnter}
            className="w-full h-14 text-lg font-bold bg-green-600 hover:bg-green-500 text-white rounded-xl transition-all active:scale-95"
          >
            ¡A jugar! 🎵
          </Button>
          <p className="text-zinc-600 text-xs text-center">
            Se activa música de hinchada al entrar
          </p>
        </motion.div>

        {/* Footer */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.85 }}
          className="text-zinc-700 text-xs"
        >
          Juniors Productions © 2026
        </motion.p>
      </motion.div>
    </div>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  loadStats,
  winRate,
  loadPlayerName,
  savePlayerName,
  type Stats,
} from "@/lib/stats";

function defaultStats(): Stats {
  return {
    played: 0,
    wins: 0,
    currentStreak: 0,
    maxStreak: 0,
    distribution: { "1": 0, "2": 0, "3": 0, "4": 0, "5": 0, "6": 0 },
    lastPlayed: null,
  };
}

export default function StatsPage() {
  const [stats, setStats] = useState<Stats>(defaultStats());
  const [playerName, setPlayerName] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [editing, setEditing] = useState(false);
  const [nameInput, setNameInput] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setStats(loadStats());
    setPlayerName(loadPlayerName());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (editing) inputRef.current?.focus();
  }, [editing]);

  function handleSaveName(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = nameInput.trim();
    if (!trimmed) return;
    savePlayerName(trimmed);
    setPlayerName(trimmed);
    setNameInput("");
    setEditing(false);
  }

  const maxDist = Math.max(...Object.values(stats.distribution), 1);

  if (!hydrated) {
    return (
      <div className="min-h-screen bg-background">
        <div className="animate-pulse max-w-lg mx-auto px-4 py-8 space-y-4">
          <div className="h-10 bg-zinc-800 rounded w-48" />
          <div className="h-24 bg-zinc-800 rounded" />
          <div className="h-48 bg-zinc-800 rounded" />
        </div>
      </div>
    );
  }

  // First visit — ask for name
  if (!playerName && !editing) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center px-6">
        <motion.div
          className="flex flex-col items-center text-center gap-6 max-w-sm w-full"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        >
          <div className="text-5xl">🏆</div>
          <div className="flex flex-col gap-1">
            <h1 className="text-2xl font-bold text-white">¿Cómo te llamás?</h1>
            <p className="text-zinc-400 text-sm">
              Guardamos tus estadísticas con tu nombre
            </p>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const trimmed = nameInput.trim();
              if (!trimmed) return;
              savePlayerName(trimmed);
              setPlayerName(trimmed);
              setNameInput("");
            }}
            className="w-full flex flex-col gap-3"
          >
            <input
              autoFocus
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder="Tu nombre..."
              maxLength={30}
              className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-white placeholder-zinc-500 text-center text-lg focus:outline-none focus:border-green-500 transition-colors"
            />
            <Button
              type="submit"
              disabled={!nameInput.trim()}
              className="w-full h-12 text-base font-bold bg-green-600 hover:bg-green-500 disabled:opacity-40 text-white rounded-xl"
            >
              Ver mis estadísticas
            </Button>
          </form>
          <Link href="/" className="text-zinc-500 text-sm hover:text-zinc-300 transition-colors">
            Volver al juego
          </Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-zinc-800 sticky top-0 bg-background/95 backdrop-blur z-40">
        <div className="max-w-lg mx-auto px-4 py-3 flex items-center gap-3">
          <Link href="/">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div className="flex-1 flex items-center gap-2">
            {editing ? (
              <form onSubmit={handleSaveName} className="flex items-center gap-2 flex-1">
                <input
                  ref={inputRef}
                  type="text"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder={playerName ?? "Tu nombre..."}
                  maxLength={30}
                  className="bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-1 text-white text-sm focus:outline-none focus:border-green-500 transition-colors flex-1"
                />
                <Button type="submit" size="sm" className="bg-green-600 hover:bg-green-500 text-white h-8 px-3 text-xs">
                  Guardar
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-8 px-2 text-zinc-400"
                  onClick={() => { setEditing(false); setNameInput(""); }}
                >
                  ✕
                </Button>
              </form>
            ) : (
              <>
                <h1 className="font-bold text-white text-lg">
                  Estadísticas de {playerName}
                </h1>
                <button
                  onClick={() => { setEditing(true); setNameInput(playerName ?? ""); }}
                  className="text-zinc-500 hover:text-zinc-300 transition-colors"
                  aria-label="Editar nombre"
                >
                  <Pencil className="w-4 h-4" />
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 py-8">
        <motion.div
          className="space-y-8"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          {/* Summary cards */}
          <div className="grid grid-cols-4 gap-3">
            {[
              { label: "Jugados", value: stats.played },
              { label: "% Victorias", value: winRate(stats) },
              { label: "Racha actual", value: stats.currentStreak },
              { label: "Mejor racha", value: stats.maxStreak },
            ].map(({ label, value }) => (
              <div
                key={label}
                className="flex flex-col items-center justify-center bg-zinc-800 rounded-lg p-3 text-center"
              >
                <span className="text-2xl font-bold text-white">{value}</span>
                <span className="text-[10px] text-zinc-400 mt-1 leading-tight">
                  {label}
                </span>
              </div>
            ))}
          </div>

          {/* Distribution */}
          <div>
            <h2 className="text-zinc-300 font-semibold mb-4 text-sm uppercase tracking-wide">
              Distribución de intentos
            </h2>
            <div className="space-y-2">
              {[1, 2, 3, 4, 5, 6].map((n) => {
                const count = stats.distribution[String(n)] ?? 0;
                const pct = maxDist > 0 ? (count / maxDist) * 100 : 0;
                return (
                  <div key={n} className="flex items-center gap-3">
                    <span className="text-zinc-300 text-sm w-3 text-right">{n}</span>
                    <div className="flex-1 bg-zinc-800 rounded-sm h-7 overflow-hidden">
                      <div
                        className="h-full bg-green-600 flex items-center justify-end pr-2 rounded-sm transition-all duration-500"
                        style={{ width: `${Math.max(pct, count > 0 ? 10 : 0)}%` }}
                      >
                        {count > 0 && (
                          <span className="text-white text-xs font-bold">{count}</span>
                        )}
                      </div>
                    </div>
                    {count === 0 && (
                      <span className="text-zinc-600 text-xs w-4">0</span>
                    )}
                  </div>
                );
              })}

              {/* Losses row */}
              {(() => {
                const losses = stats.distribution["X"] ?? 0;
                const pct = maxDist > 0 ? (losses / maxDist) * 100 : 0;
                return (
                  <div className="flex items-center gap-3 pt-1 border-t border-zinc-800 mt-1">
                    <span className="text-zinc-400 text-sm w-3 text-right font-bold">✕</span>
                    <div className="flex-1 bg-zinc-800 rounded-sm h-7 overflow-hidden">
                      <div
                        className="h-full bg-zinc-600 flex items-center justify-end pr-2 rounded-sm transition-all duration-500"
                        style={{ width: `${Math.max(pct, losses > 0 ? 10 : 0)}%` }}
                      >
                        {losses > 0 && (
                          <span className="text-white text-xs font-bold">{losses}</span>
                        )}
                      </div>
                    </div>
                    {losses === 0 && (
                      <span className="text-zinc-600 text-xs w-4">0</span>
                    )}
                  </div>
                );
              })()}
            </div>
          </div>

          {stats.played === 0 && (
            <div className="text-center py-8">
              <p className="text-zinc-500 text-sm">
                Todavía no jugaste ninguna partida, {playerName}.
              </p>
              <Link href="/" className="mt-4 inline-block">
                <Button className="bg-green-600 hover:bg-green-500 text-white">
                  Jugar ahora
                </Button>
              </Link>
            </div>
          )}
        </motion.div>
      </main>
    </div>
  );
}

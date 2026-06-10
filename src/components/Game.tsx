"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { BarChart2, Info, Trophy, RotateCcw, Volume2, VolumeX } from "lucide-react";
import GuessRow from "@/components/GuessRow";
import PlayerInput from "@/components/PlayerInput";
import ShareButton from "@/components/ShareButton";
import SplashScreen from "@/components/SplashScreen";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  compare,
  isWin,
  type CompareResult,
  type Player,
} from "@/lib/game-logic";
import {
  getDailyPlayer,
  getDailyNumber,
  getTodayDateStr,
} from "@/lib/daily-player";
import {
  loadDayState,
  saveDayState,
  clearDayState,
  recordResult,
  type DayState,
} from "@/lib/stats";
import { toggleMute, isMuted } from "@/lib/audio";
import allPlayers from "@/data/players.json";

const MAX_GUESSES = 6;

const DIMENSION_LABELS = [
  "Década",
  "Posición",
  "Nación",
  "Club",
  "Títulos",
  "Selección",
];

function winMessage(attempts: number): string {
  if (attempts <= 2) return "¡Sos un crack! 🏆";
  if (attempts <= 4) return "Bien ahí, la rompiste 💪";
  if (attempts === 5) return "Por poquito, pero entraste 😅";
  return "Lo tenías, pero al final llegaste 🤌";
}

function isSanLorenzoPlayer(player: Player): boolean {
  return player.mainArgClub === "San Lorenzo";
}

function getPlayerByName(name: string): Player | undefined {
  return allPlayers.find((p) => p.name === name) as Player | undefined;
}

export default function Game() {
  const [dateStr] = useState(() => getTodayDateStr());
  const [target] = useState<Player>(() => getDailyPlayer(dateStr) as Player);
  const [dailyNumber] = useState(() => getDailyNumber(dateStr));

  const [guesses, setGuesses] = useState<Player[]>([]);
  const [results, setResults] = useState<CompareResult[]>([]);
  const [finished, setFinished] = useState(false);
  const [won, setWon] = useState(false);
  const [showResult, setShowResult] = useState(false);
  // FIX: arrancaba en true → stats nunca se guardaban
  const [resultRecorded, setResultRecorded] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [showSplash, setShowSplash] = useState(false);
  const [audioMuted, setAudioMuted] = useState(() => isMuted());
  const lastGuessRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const seen = sessionStorage.getItem("cracks_hl_seen");
    const needsSplash = !seen;
    if (needsSplash) setShowSplash(true);

    const targetPlayer = getDailyPlayer(dateStr) as Player;
    const saved = loadDayState(dateStr);

    if (saved && saved.guesses.length > 0) {
      const restoredGuesses: Player[] = [];
      const restoredResults: CompareResult[] = [];

      for (const name of saved.guesses) {
        const p = getPlayerByName(name);
        if (p) {
          restoredGuesses.push(p);
          restoredResults.push(compare(p, targetPlayer));
        }
      }

      setGuesses(restoredGuesses);
      setResults(restoredResults);
      setFinished(saved.finished);
      setWon(saved.won);
      setResultRecorded(true);

      // FIX: solo abrir el dialog automáticamente si NO hay splash.
      // Si hay splash, el dialog se abre cuando el usuario hace click en "¡A jugar!".
      if (saved.finished && !needsSplash) {
        setShowResult(true);
      }
    }

    setHydrated(true);
  }, [dateStr]);

  useEffect(() => {
    if (guesses.length > 0) {
      setTimeout(() => {
        lastGuessRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }, guesses.length * 150 + 100);
    }
  }, [guesses.length]);

  function handleGuess(player: Player) {
    if (finished) return;
    const result = compare(player, target);
    const newGuesses = [...guesses, player];
    const newResults = [...results, result];
    const win = isWin(result);
    const lost = !win && newGuesses.length >= MAX_GUESSES;
    const done = win || lost;

    setGuesses(newGuesses);
    setResults(newResults);

    if (done) {
      setFinished(true);
      setWon(win);
      setTimeout(() => setShowResult(true), newGuesses.length * 200 + 300);

      if (!resultRecorded) {
        recordResult(dateStr, win, newGuesses.length);
        setResultRecorded(true);
      }
    }

    const state: DayState = {
      date: dateStr,
      guesses: newGuesses.map((g) => g.name),
      won: win && done,
      lost: lost,
      finished: done,
    };
    saveDayState(state);
  }

  // FIX: reset para poder jugar de nuevo
  const handleReset = useCallback(() => {
    clearDayState();
    setGuesses([]);
    setResults([]);
    setFinished(false);
    setWon(false);
    setShowResult(false);
    setResultRecorded(false);
  }, []);

  if (showSplash) {
    return (
      <SplashScreen
        onEnter={() => {
          sessionStorage.setItem("cracks_hl_seen", "1");
          setShowSplash(false);
          // Ahora sí abrimos el dialog si la partida estaba terminada
          if (finished) {
            setShowResult(true);
          }
        }}
      />
    );
  }

  if (!hydrated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse space-y-4 w-full max-w-2xl px-4">
          <div className="h-10 bg-zinc-800 rounded w-48 mx-auto" />
          <div className="h-6 bg-zinc-800 rounded w-32 mx-auto" />
          <div className="space-y-2">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-16 bg-zinc-800 rounded" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  const usedNames = guesses.map((g) => g.name);
  const attemptsLeft = MAX_GUESSES - guesses.length;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="border-b border-zinc-800 sticky top-0 z-40 bg-background/95 backdrop-blur">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between">
          <h1 className="text-xl font-bold tracking-tight text-white">
            ⚽ Cracks HL
          </h1>
          <div className="flex gap-2">
            <Button
              variant="ghost"
              size="icon"
              title={audioMuted ? "Activar música" : "Silenciar música"}
              onClick={() => {
                const nowMuted = toggleMute();
                setAudioMuted(nowMuted);
              }}
            >
              {audioMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
            </Button>
            {finished && (
              <Button
                variant="ghost"
                size="icon"
                title="Jugar de nuevo"
                onClick={handleReset}
              >
                <RotateCcw className="w-5 h-5" />
              </Button>
            )}
            <Link href="/stats">
              <Button variant="ghost" size="icon" title="Estadísticas">
                <BarChart2 className="w-5 h-5" />
              </Button>
            </Link>
            <Link href="/about">
              <Button variant="ghost" size="icon" title="Cómo jugar">
                <Info className="w-5 h-5" />
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-2xl mx-auto w-full px-3 sm:px-4 py-4 flex flex-col gap-4">
        {/* Day info */}
        <div className="text-center">
          <p className="text-zinc-400 text-sm">
            Cracks HL #{dailyNumber} ·{" "}
            {finished
              ? won
                ? "¡Lo adivinaste!"
                : "Se acabó el tiempo"
              : `${attemptsLeft} intento${attemptsLeft !== 1 ? "s" : ""} restante${attemptsLeft !== 1 ? "s" : ""}`}
          </p>
        </div>

        {/* Column headers */}
        <div className="flex gap-1 sm:gap-2 w-full text-zinc-500 text-[9px] sm:text-[10px] uppercase tracking-wide">
          <div className="min-w-[120px] sm:min-w-[160px] pr-2">Jugador</div>
          <div className="flex gap-1 sm:gap-2 flex-1">
            {DIMENSION_LABELS.map((label) => (
              <div key={label} className="flex-1 text-center">
                {label}
              </div>
            ))}
          </div>
        </div>

        {/* Guess grid */}
        <div className="flex flex-col gap-2">
          <AnimatePresence>
            {guesses.map((player, i) => (
              <motion.div
                key={`${player.name}-${i}`}
                ref={i === guesses.length - 1 ? lastGuessRef : null}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <GuessRow player={player} result={results[i]} rowIndex={i} />
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Empty rows */}
          {!finished &&
            [...Array(MAX_GUESSES - guesses.length)].map((_, i) => (
              <div
                key={`empty-${i}`}
                className="flex gap-1 sm:gap-2 w-full opacity-20"
              >
                <div className="min-w-[120px] sm:min-w-[160px] h-[50px] sm:h-[60px] border border-dashed border-zinc-700 rounded" />
                <div className="flex gap-1 sm:gap-2 flex-1">
                  {[...Array(6)].map((_, j) => (
                    <div
                      key={j}
                      className="flex-1 h-[50px] sm:h-[60px] border border-dashed border-zinc-700 rounded"
                    />
                  ))}
                </div>
              </div>
            ))}
        </div>

        {/* Input */}
        {!finished && (
          <motion.div
            className="flex flex-col items-center gap-2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <PlayerInput
              onGuess={handleGuess}
              usedNames={usedNames}
              disabled={finished}
            />
            {guesses.length === 0 && (
              <p className="text-zinc-500 text-xs text-center">
                Escribí el nombre de un futbolista para empezar
              </p>
            )}
          </motion.div>
        )}

        {/* Finished but dialog closed */}
        {finished && !showResult && (
          <div className="flex justify-center gap-3 mt-2">
            <Button
              onClick={() => setShowResult(true)}
              className="bg-green-600 hover:bg-green-500 text-white"
            >
              Ver resultado
            </Button>
            <Button
              variant="outline"
              onClick={handleReset}
              className="border-zinc-600 text-zinc-300 hover:text-white gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              Jugar de nuevo
            </Button>
          </div>
        )}
      </main>

      {/* Result dialog */}
      <Dialog open={showResult} onOpenChange={setShowResult}>
        <DialogContent className="bg-zinc-900 border-zinc-700 text-white max-w-sm mx-4">
          <DialogHeader>
            <DialogTitle className="text-center text-xl">
              {won ? (
                <span className="flex flex-col items-center gap-2">
                  <Trophy className="w-8 h-8 text-yellow-400" />
                  {winMessage(guesses.length)}
                  {isSanLorenzoPlayer(target) && (
                    <span className="text-blue-400 text-sm font-normal">
                      ¡Cuervo de alma! 💙❤️
                    </span>
                  )}
                </span>
              ) : (
                <span className="flex flex-col items-center gap-2">
                  <span className="text-2xl">😔</span>
                  ¡La próxima la rompés!
                </span>
              )}
            </DialogTitle>
          </DialogHeader>

          <div className="flex flex-col items-center gap-4 pt-2">
            <div className="bg-zinc-800 rounded-lg p-4 w-full text-center">
              <p className="text-zinc-400 text-sm mb-1">El jugador era</p>
              <p className="text-2xl font-bold text-white">{target.name}</p>
              <p className="text-zinc-400 text-sm mt-1">
                {target.position} · {target.mainArgClub} · {target.debutDecade}
              </p>
            </div>

            <div className="flex flex-col gap-2 w-full">
              <ShareButton
                dailyNumber={dailyNumber}
                guessCount={guesses.length}
                maxGuesses={MAX_GUESSES}
                results={results}
                won={won}
              />
              <Button
                variant="outline"
                className="w-full border-zinc-600 text-zinc-300 hover:text-white gap-2"
                onClick={handleReset}
              >
                <RotateCcw className="w-4 h-4" />
                Jugar de nuevo
              </Button>
              <Link href="/stats" className="w-full">
                <Button
                  variant="outline"
                  className="w-full border-zinc-600 text-zinc-300 hover:text-white"
                  onClick={() => setShowResult(false)}
                >
                  Ver mis estadísticas
                </Button>
              </Link>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

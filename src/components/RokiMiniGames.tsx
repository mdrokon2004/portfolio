"use client";

import React, { useEffect, useState } from "react";
import { Fish, Sparkles, Tag, Trophy, Zap } from "lucide-react";

type GameId = "fish" | "yarn" | "energy" | "annotate";

export function RokiMiniGames({ onRokiReact }: { onRokiReact: (mood: "happy" | "playful") => void }) {
  const [activeGame, setActiveGame] = useState<GameId>("fish");
  const [score, setScore] = useState(0);

  // Catch the Fish state
  const [fishPos, setFishPos] = useState({ x: 50, y: 40 });

  // Yarn Ball state
  const [yarnPos, setYarnPos] = useState({ x: 50, y: 50 });
  const [yarnBounces, setYarnBounces] = useState(0);

  // Energy Hunt state
  const [orbPos, setOrbPos] = useState({ x: 35, y: 55 });

  // Annotation Challenge state
  const [challengeFeedback, setChallengeFeedback] = useState<string>("");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("roki_game_score");
      if (saved) setScore(Number(saved) || 0);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const addScore = (pts: number) => {
    setScore((prev) => {
      const next = prev + pts;
      try {
        localStorage.setItem("roki_game_score", String(next));
      } catch {
        // Ignore
      }
      return next;
    });
  };

  useEffect(() => {
    if (activeGame !== "fish" && activeGame !== "energy") return;
    const id = setInterval(() => {
      if (activeGame === "fish") {
        setFishPos({
          x: 15 + Math.random() * 70,
          y: 18 + Math.random() * 64,
        });
      } else {
        setOrbPos({
          x: 15 + Math.random() * 70,
          y: 18 + Math.random() * 64,
        });
      }
    }, 1350);
    return () => clearInterval(id);
  }, [activeGame]);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs">
        <span className="inline-flex items-center gap-1.5 font-semibold text-[#00E5FF]">
          <Trophy className="h-3.5 w-3.5" />
          Local Score: {score}
        </span>
        <span className="text-[10px] text-slate-400">Stored locally only</span>
      </div>

      {/* Game Tabs */}
      <div className="grid grid-cols-2 gap-1.5">
        {[
          { id: "fish" as const, label: "Catch Fish", icon: <Fish className="h-3 w-3" /> },
          { id: "yarn" as const, label: "Yarn Ball", icon: <Sparkles className="h-3 w-3" /> },
          { id: "energy" as const, label: "Energy Hunt", icon: <Zap className="h-3 w-3" /> },
          { id: "annotate" as const, label: "Label Quiz", icon: <Tag className="h-3 w-3" /> },
        ].map((g) => (
          <button
            key={g.id}
            type="button"
            onClick={() => setActiveGame(g.id)}
            className={`flex items-center justify-center gap-1.5 rounded-lg border px-2 py-1.5 text-[11px] font-medium transition ${
              activeGame === g.id
                ? "border-[#00E5FF] bg-[#00E5FF]/15 text-[#00E5FF]"
                : "border-white/10 bg-[#07090F]/70 text-slate-300 hover:bg-white/5"
            }`}
          >
            {g.icon}
            {g.label}
          </button>
        ))}
      </div>

      {/* Game Arena */}
      {activeGame === "fish" && (
        <div className="relative h-44 w-full overflow-hidden rounded-xl border border-white/10 bg-[#07090F]">
          <div className="p-2 text-[10px] text-slate-400">Tap the virtual fish for ROKI!</div>
          <button
            type="button"
            onClick={() => {
              addScore(10);
              onRokiReact("happy");
              setFishPos({ x: 15 + Math.random() * 70, y: 20 + Math.random() * 60 });
            }}
            style={{ left: `${fishPos.x}%`, top: `${fishPos.y}%` }}
            aria-label="Catch virtual fish"
            className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#00E5FF]/50 bg-[#00E5FF]/20 p-2.5 text-[#00E5FF] transition-all duration-300 hover:scale-110 active:scale-95"
          >
            <Fish className="h-5 w-5" />
          </button>
        </div>
      )}

      {activeGame === "yarn" && (
        <div className="relative h-44 w-full overflow-hidden rounded-xl border border-white/10 bg-[#07090F]">
          <div className="flex items-center justify-between p-2 text-[10px] text-slate-400">
            <span>Tap the yarn ball to bounce it!</span>
            <span>Bounces: {yarnBounces}</span>
          </div>
          <button
            type="button"
            onClick={() => {
              setYarnBounces((b) => b + 1);
              addScore(5);
              onRokiReact("playful");
              setYarnPos({ x: 18 + Math.random() * 64, y: 24 + Math.random() * 58 });
            }}
            style={{ left: `${yarnPos.x}%`, top: `${yarnPos.y}%` }}
            aria-label="Bounce yarn ball"
            className="absolute h-11 w-11 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#C4B5FD] bg-gradient-to-br from-[#8B5CF6] to-[#EC4899] shadow-[0_0_20px_rgba(139,92,246,0.55)] transition-all duration-300 active:scale-90"
          />
        </div>
      )}

      {activeGame === "energy" && (
        <div className="relative h-44 w-full overflow-hidden rounded-xl border border-white/10 bg-[#07090F]">
          <div className="p-2 text-[10px] text-slate-400">Collect glowing energy orbs!</div>
          <button
            type="button"
            onClick={() => {
              addScore(15);
              onRokiReact("playful");
              setOrbPos({ x: 15 + Math.random() * 70, y: 20 + Math.random() * 60 });
            }}
            style={{ left: `${orbPos.x}%`, top: `${orbPos.y}%` }}
            aria-label="Collect energy orb"
            className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#8B5CF6] bg-[#8B5CF6]/25 p-2.5 text-[#00E5FF] shadow-[0_0_22px_#00E5FF] transition-all duration-200 hover:scale-110"
          >
            <Zap className="h-5 w-5" />
          </button>
        </div>
      )}

      {activeGame === "annotate" && (
        <div className="rounded-xl border border-white/10 bg-[#07090F] p-3">
          <div className="text-[11px] font-medium text-slate-200">
            Annotation Challenge: Which label fits a bounding box tightly enclosing a crosswalk
            signal?
          </div>
          <div className="mt-2.5 grid grid-cols-2 gap-2">
            {["Traffic Signal", "Pedestrian", "Vehicle", "Background"].map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => {
                  if (opt === "Traffic Signal") {
                    addScore(20);
                    onRokiReact("happy");
                    setChallengeFeedback("Correct! Tight bounding boxes + Traffic Signal label (+20).");
                  } else {
                    setChallengeFeedback("Not quite — try selecting the exact signal category.");
                  }
                }}
                className="rounded-lg border border-white/10 bg-[#151B28] px-2.5 py-1.5 text-[11px] text-slate-200 hover:border-[#00E5FF]/50"
              >
                {opt}
              </button>
            ))}
          </div>
          {challengeFeedback && (
            <p className="mt-2 text-[11px] text-[#00E5FF]">{challengeFeedback}</p>
          )}
        </div>
      )}
    </div>
  );
}

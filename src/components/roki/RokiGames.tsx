"use client";

import React, { useEffect, useRef, useState } from "react";
import { Star, Tag, Trophy } from "lucide-react";
import type { ReactFn } from "./RokiCompanion";

const W = 320;
const H = 210;
const ROUND = 30; // seconds

function saved(key: string) {
  try {
    return Number(localStorage.getItem(key)) || 0;
  } catch {
    return 0;
  }
}
function save(key: string, value: number) {
  try {
    localStorage.setItem(key, String(value));
  } catch {
    // Ignore
  }
}

export default function RokiGames({ react }: { react: ReactFn }) {
  const [game, setGame] = useState<"stars" | "label">("stars");
  const [total, setTotal] = useState(0);
  useEffect(() => setTotal(saved("roki_game_score")), []);

  const addScore = (points: number) => {
    const next = saved("roki_game_score") + points;
    save("roki_game_score", next);
    setTotal(next);
  };

  return (
    <div className="flex h-full flex-col gap-3 overflow-y-auto">
      <div className="flex items-center gap-1.5">
        {([["stars", "Catch the Star", Star], ["label", "Label Quiz", Tag]] as const).map(([id, label, Icon]) => (
          <button
            key={id}
            type="button"
            aria-pressed={game === id}
            onClick={() => setGame(id)}
            className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition ${
              game === id ? "border-[#A566FF] bg-[#A566FF]/20 text-white" : "border-white/10 text-slate-300 hover:bg-white/5"
            }`}
          >
            <Icon className="h-3 w-3" />
            {label}
          </button>
        ))}
        <span className="ml-auto inline-flex items-center gap-1 text-[11px] font-semibold text-[#00DDF5]" title="Saved only in this browser">
          <Trophy className="h-3 w-3" />
          {total}
        </span>
      </div>
      {game === "stars" ? <StarGame react={react} onScore={addScore} /> : <LabelQuiz react={react} onScore={addScore} />}
    </div>
  );
}

interface Falling {
  x: number;
  y: number;
  speed: number;
  gold: boolean;
  spin: number;
}

function drawStar(g: CanvasRenderingContext2D, s: Falling) {
  g.save();
  g.translate(s.x, s.y);
  g.rotate(s.spin);
  const r = s.gold ? 13 : 10;
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const d = i % 2 ? r * 0.45 : r;
    g.lineTo(Math.cos(a) * d, Math.sin(a) * d);
  }
  g.closePath();
  g.fillStyle = s.gold ? "#FFD75E" : "#7DEBFA";
  g.fill();
  g.restore();
}

function StarGame({ react, onScore }: { react: ReactFn; onScore: (n: number) => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const basket = useRef(W / 2);
  const keys = useRef({ left: false, right: false });
  const [playing, setPlaying] = useState(false);
  const [result, setResult] = useState<number | null>(null);
  const [best, setBest] = useState(0);
  useEffect(() => setBest(saved("roki_star_best")), []);

  const reactRef = useRef(react);
  const scoreRef = useRef(onScore);
  scoreRef.current = onScore;

  useEffect(() => {
    const el = canvas.current;
    const g = el?.getContext("2d");
    if (!el || !g) return;
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    el.width = W * ratio;
    el.height = H * ratio;
    g.scale(ratio, ratio);
    const head = new Image();
    head.src = "/sprites/roki/head.webp";

    let stars: Falling[] = [];
    let score = 0;
    let time = ROUND;
    let next = 0;
    let glow = 0;
    const paint = () => {
      g.clearRect(0, 0, W, H);
      stars.forEach((s) => drawStar(g, s));
      if (glow > 0) {
        g.globalAlpha = glow;
        g.strokeStyle = "#78D943";
        g.lineWidth = 3;
        g.beginPath();
        g.arc(basket.current, H - 26, 34, 0, Math.PI * 2);
        g.stroke();
        g.globalAlpha = 1;
      }
      if (head.complete && head.naturalWidth) g.drawImage(head, basket.current - 27, H - 54, 54, 54);
      g.font = "600 12px sans-serif";
      g.fillStyle = "#E8EDF5";
      g.textAlign = "left";
      g.fillText(`Stars ${score}`, 10, 19);
      g.textAlign = "right";
      g.fillText(`${Math.ceil(time)}s`, W - 10, 19);
    };
    if (!playing) {
      stars = [40, 110, 190, 270].map((x, i) => ({ x, y: 48 + (i % 2) * 34, speed: 0, gold: i === 2, spin: i }));
      head.onload = paint;
      paint();
      return;
    }

    el.focus({ preventScroll: true });
    const say = reactRef.current;
    say("playing", 0);
    let last = performance.now();
    let raf = requestAnimationFrame(function tick(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      time -= dt;
      next -= dt;
      glow = Math.max(0, glow - dt * 3);
      const k = keys.current;
      basket.current = Math.max(26, Math.min(W - 26, basket.current + (Number(k.right) - Number(k.left)) * 260 * dt));
      if (next <= 0) {
        next = 0.5 + Math.random() * 0.4;
        const hurry = 1 + (ROUND - time) / ROUND;
        const gold = Math.random() < 0.2;
        stars.push({ x: 20 + Math.random() * (W - 40), y: -14, speed: (62 + Math.random() * 38) * hurry * (gold ? 1.25 : 1), gold, spin: 0 });
      }
      stars = stars.filter((s) => {
        s.y += s.speed * dt;
        s.spin += dt * 1.6;
        if (s.y > H - 48 && s.y < H - 4 && Math.abs(s.x - basket.current) < 32) {
          score += s.gold ? 3 : 1;
          glow = 1;
          return false;
        }
        return s.y < H + 16;
      });
      paint();
      if (time <= 0) {
        scoreRef.current(score);
        const top = Math.max(score, saved("roki_star_best"));
        save("roki_star_best", top);
        setBest(top);
        setResult(score);
        setPlaying(false);
        say("happy", 2600, score >= 20 ? "Star champion!" : "That was fun!", "win");
        return;
      }
      raf = requestAnimationFrame(tick);
    });
    return () => {
      cancelAnimationFrame(raf);
      keys.current = { left: false, right: false };
      if (time > 0) say("idle", 0);
    };
  }, [playing]);

  const aim = (e: React.PointerEvent) => {
    const box = e.currentTarget.getBoundingClientRect();
    basket.current = Math.max(26, Math.min(W - 26, ((e.clientX - box.left) / box.width) * W));
  };
  const key = (down: boolean) => (e: React.KeyboardEvent) => {
    const side = { ArrowLeft: "left", ArrowRight: "right", a: "left", d: "right" }[e.key] as "left" | "right" | undefined;
    if (!side) return;
    e.preventDefault();
    keys.current[side] = down;
  };

  return (
    <div>
      <div className="relative">
        <canvas
          ref={canvas}
          tabIndex={0}
          role="img"
          aria-label="Catch the Star. Move Roki with the mouse, a finger, or the left and right arrow keys."
          onPointerMove={aim}
          onPointerDown={aim}
          onKeyDown={key(true)}
          onKeyUp={key(false)}
          style={{ aspectRatio: `${W} / ${H}` }}
          className="block w-full touch-none rounded-2xl border border-white/10 bg-gradient-to-b from-[#080D14] to-[#1b1636]"
        />
        {!playing && (
          <div className="absolute inset-x-0 top-1/2 flex -translate-y-1/2 flex-col items-center gap-2">
            {result !== null && (
              <p role="status" className="rounded-full bg-[#080D14]/80 px-3 py-1 text-sm font-semibold text-[#E8EDF5]">
                You caught {result} {result === 1 ? "point" : "points"}!
              </p>
            )}
            <button
              type="button"
              onClick={() => setPlaying(true)}
              className="rounded-xl bg-[#00DDF5] px-5 py-2.5 text-sm font-semibold text-[#080D14] transition hover:brightness-110"
            >
              {result === null ? "Start" : "Play again"}
            </button>
          </div>
        )}
      </div>
      <p className="mt-2 text-center text-[11px] text-slate-400">
        Move with your mouse, finger or arrow keys. Gold stars count 3. Best: {best}
      </p>
    </div>
  );
}

const QUIZ = [
  { ask: "A tight box is drawn around a crosswalk signal. Which label fits?", options: ["Traffic Signal", "Pedestrian", "Vehicle", "Background"], right: 0 },
  { ask: "Someone is riding a bicycle. What should the box around the person say?", options: ["Vehicle", "Cyclist", "Tree", "Road"], right: 1 },
  { ask: "Which box is best for training data?", options: ["Very loose", "Cuts off edges", "Tight around the object", "Whole image"], right: 2 },
];

function LabelQuiz({ react, onScore }: { react: ReactFn; onScore: (n: number) => void }) {
  const [n, setN] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const q = QUIZ[n % QUIZ.length];
  const correct = picked === q.right;
  return (
    <div className="rounded-2xl border border-white/10 bg-[#080D14] p-4">
      <p className="text-sm font-medium text-slate-200">{q.ask}</p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {q.options.map((option, i) => (
          <button
            key={option}
            type="button"
            disabled={correct}
            onClick={() => {
              setPicked(i);
              if (i === q.right) {
                onScore(20);
                react("happy", 1800, "Correct!", "win");
              } else react("curious", 1400);
            }}
            className={`rounded-lg border px-2.5 py-2 text-xs text-slate-200 transition ${
              picked === i ? (correct ? "border-[#78D943] bg-[#78D943]/15" : "border-pink-400/70") : "border-white/10 bg-[#141C28] hover:border-[#00DDF5]/50"
            }`}
          >
            {option}
          </button>
        ))}
      </div>
      <div role="status" className="mt-3 flex min-h-8 items-center justify-between text-xs">
        {picked !== null && <span className="text-slate-300">{correct ? "Correct! +20" : "Not quite, try another one."}</span>}
        {correct && (
          <button
            type="button"
            onClick={() => {
              setPicked(null);
              setN(n + 1);
            }}
            className="rounded-lg bg-[#00DDF5] px-3 py-1.5 font-semibold text-[#080D14]"
          >
            Next
          </button>
        )}
      </div>
    </div>
  );
}

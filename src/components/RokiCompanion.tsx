"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import {
  Bot,
  EyeOff,
  Fish,
  Gamepad2,
  Heart,
  MessageSquare,
  Minimize2,
  Send,
  Sparkles,
  Volume2,
  VolumeX,
} from "lucide-react";
import { ROKI_SUGGESTED_QUESTIONS, RokiAction, queryRokiAssistant } from "@/lib/roki-kb";
import type { RokiMood } from "./RokiCat3D";
import { RokiMiniGames } from "./RokiMiniGames";
import { useTheme } from "./ThemeContext";

const RokiCat3D = dynamic(() => import("./RokiCat3D"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center">
      <img src="/icon.svg" alt="ROKI companion" className="h-16 w-16" />
    </div>
  ),
});

interface ChatMsg {
  id: string;
  sender: "user" | "roki";
  text: string;
  actions?: RokiAction[];
}

const SPEECH_BUBBLES = [
  "Meow! Want to explore?",
  "Ask me about Rokon.",
  "Let's play!",
];

export function RokiCompanion() {
  const { theme, themeChangeCount } = useTheme();
  const [expanded, setExpanded] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [muted, setMuted] = useState(true); // Sound OFF by default
  const [tab, setTab] = useState<"pet" | "assistant" | "games">("pet");
  const [mood, setMood] = useState<RokiMood>("walking");
  const [statusText, setStatusText] = useState("ROKI is exploring its corner.");
  const [speechBubble, setSpeechBubble] = useState<string | null>(null);
  const [petStreak, setPetStreak] = useState(0);
  const [heartSecret, setHeartSecret] = useState(false);
  const [pointerPos, setPointerPos] = useState({ x: 0, y: 0 });
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      id: "init",
      sender: "roki",
      text: "Meow! I'm ROKI, a local portfolio assistant (not a generative AI). Ask me about Rokon's experience, skills, projects, education, or resume!",
    },
  ]);

  const idleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Remember sound preference locally (OFF by default)
  useEffect(() => {
    try {
      const savedMute = localStorage.getItem("rokon-roki-muted");
      if (savedMute === "false") setMuted(false);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const toggleMute = () => {
    setMuted((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("rokon-roki-muted", String(next));
      } catch {
        // Ignore
      }
      return next;
    });
  };

  const playSound = useCallback(
    (kind: "meow" | "purr" | "chime" | "win") => {
      if (muted || typeof window === "undefined") return;
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        if (kind === "meow") {
          osc.type = "triangle";
          osc.frequency.setValueAtTime(520, ctx.currentTime);
          osc.frequency.exponentialRampToValueAtTime(780, ctx.currentTime + 0.08);
          osc.frequency.exponentialRampToValueAtTime(480, ctx.currentTime + 0.22);
          gain.gain.setValueAtTime(0.05, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.24);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start();
          osc.stop(ctx.currentTime + 0.25);
        } else if (kind === "purr") {
          osc.type = "sine";
          osc.frequency.setValueAtTime(140, ctx.currentTime);
          gain.gain.setValueAtTime(0.04, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.28);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start();
          osc.stop(ctx.currentTime + 0.3);
        } else if (kind === "win") {
          osc.type = "sine";
          osc.frequency.setValueAtTime(523, ctx.currentTime);
          osc.frequency.setValueAtTime(659, ctx.currentTime + 0.09);
          osc.frequency.setValueAtTime(784, ctx.currentTime + 0.18);
          gain.gain.setValueAtTime(0.05, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start();
          osc.stop(ctx.currentTime + 0.36);
        } else {
          osc.type = "sine";
          osc.frequency.setValueAtTime(680, ctx.currentTime);
          osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.12);
          gain.gain.setValueAtTime(0.04, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start();
          osc.stop(ctx.currentTime + 0.16);
        }
      } catch {
        // Ignore Web Audio errors
      }
    },
    [muted]
  );

  const resetIdleTimer = useCallback(() => {
    if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    idleTimerRef.current = setTimeout(() => {
      setMood("sleeping");
      setStatusText("ROKI is napping... tap to wake!");
    }, 32000);
  }, []);

  // Autonomous corner playground behaviors
  useEffect(() => {
    resetIdleTimer();
    const onPointerMove = (e: PointerEvent) => {
      const x = (e.clientX / window.innerWidth) * 2 - 1;
      const y = -((e.clientY / window.innerHeight) * 2 - 1);
      setPointerPos({ x, y });
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const autoBehavior = setInterval(() => {
      setMood((curr) => {
        if (curr === "sleeping") return curr;
        const pool: RokiMood[] = ["walking", "sitting", "stretching", "peeking", "playful", "curious"];
        return pool[Math.floor(Math.random() * pool.length)];
      });
    }, 7500);

    // Occasional friendly speech bubble (never intrusive)
    const bubbleTimer = setInterval(() => {
      if (expanded || minimized || hidden) return;
      const msg = SPEECH_BUBBLES[Math.floor(Math.random() * SPEECH_BUBBLES.length)];
      setSpeechBubble(msg);
      setTimeout(() => setSpeechBubble(null), 4000);
    }, 22000);

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      clearInterval(autoBehavior);
      clearInterval(bubbleTimer);
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    };
  }, [expanded, minimized, hidden, resetIdleTimer]);

  // Secret Easter Egg: ROKI reacts when visitor switches theme!
  useEffect(() => {
    if (themeChangeCount === 0) return;
    setMood("curious");
    const msg = theme === "light" ? "Ooh, Pearl Glass mode!" : "Back to Obsidian Glass!";
    setSpeechBubble(msg);
    setStatusText(msg);
    playSound("chime");
    const t = setTimeout(() => setSpeechBubble(null), 3200);
    return () => clearTimeout(t);
  }, [theme, themeChangeCount, playSound]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, tab]);

  if (hidden) {
    return (
      <button
        type="button"
        onClick={() => setHidden(false)}
        className="liquid-pill no-print fixed right-4 bottom-5 z-40 flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-medium shadow-lg transition hover:border-[#00E5FF]"
      >
        <img src="/icon.svg" alt="" className="h-5 w-5" />
        Restore ROKI
      </button>
    );
  }

  const triggerReaction = (
    nextMood: RokiMood,
    msg: string,
    sound: "meow" | "purr" | "chime" | "win" = "chime"
  ) => {
    setMood(nextMood);
    setStatusText(msg);
    playSound(sound);
    resetIdleTimer();
  };

  const handlePet = () => {
    const nextStreak = petStreak + 1;
    setPetStreak(nextStreak);
    if (nextStreak >= 5) {
      setHeartSecret(true);
      triggerReaction("jumping", "ROKI adores you! ♥ (Secret unlocked)", "win");
      setSpeechBubble("Purr~ ♥");
      setTimeout(() => {
        setHeartSecret(false);
        setSpeechBubble(null);
        setPetStreak(0);
      }, 3500);
    } else {
      triggerReaction("happy", "Purr~ ROKI loved the petting!", "purr");
    }
  };

  const handleSendQuery = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const res = queryRokiAssistant(trimmed);
    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, sender: "user", text: trimmed },
      { id: `r-${Date.now() + 1}`, sender: "roki", text: res.text, actions: res.actions },
    ]);
    setInput("");
    triggerReaction("happy", "ROKI found that in the portfolio!", "chime");
  };

  const handleActionClick = (action: RokiAction) => {
    if (action.type === "section") {
      const target = document.getElementById(action.href.slice(1));
      if (target) target.scrollIntoView({ behavior: "smooth" });
    } else {
      window.open(action.href, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <div className="no-print fixed right-3 bottom-4 z-40 pb-[env(safe-area-inset-bottom)] sm:right-5 sm:bottom-5">
      {!expanded ? (
        minimized ? (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setHidden(true)}
              aria-label="Hide ROKI"
              className="liquid-pill flex h-8 w-8 items-center justify-center rounded-full text-slate-400"
            >
              <EyeOff className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setMinimized(false)}
              aria-label="Open ROKI playground"
              className="liquid-pill flex items-center gap-2 rounded-full py-1.5 pr-3.5 pl-2 text-xs font-semibold shadow-lg"
            >
              <img src="/icon.svg" alt="ROKI" className="h-7 w-7" />
              <span>ROKI</span>
            </button>
          </div>
        ) : (
          /* Visible Autonomous Corner Playground */
          <div className="relative flex flex-col items-end gap-1.5">
            {speechBubble && (
              <div className="liquid-glass-strong max-w-[190px] rounded-2xl rounded-br-sm px-3 py-1.5 text-[11px] font-medium shadow-lg">
                {speechBubble}
              </div>
            )}

            <div className="liquid-glass-strong relative w-32 overflow-hidden rounded-3xl p-2 shadow-2xl sm:w-40">
              {/* Heart Easter Egg Overlay */}
              {heartSecret && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center text-2xl text-pink-400 animate-bounce"
                >
                  ♥ ♥ ♥
                </div>
              )}

              {/* Top Mini Controls */}
              <div className="flex items-center justify-between px-1 pb-1">
                <span className="font-display text-[10px] font-bold tracking-wider text-[#00E5FF]">
                  ROKI
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={toggleMute}
                    aria-label={muted ? "Unmute ROKI sound" : "Mute ROKI sound"}
                    className="rounded p-1 text-slate-400 hover:text-[#00E5FF]"
                  >
                    {muted ? <VolumeX className="h-3 w-3" /> : <Volume2 className="h-3 w-3 text-[#00E5FF]" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => setMinimized(true)}
                    aria-label="Minimize ROKI playground"
                    className="rounded p-1 text-slate-400 hover:text-white"
                  >
                    <Minimize2 className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setHidden(true)}
                    aria-label="Hide ROKI"
                    className="rounded p-1 text-slate-400 hover:text-white"
                  >
                    <EyeOff className="h-3 w-3" />
                  </button>
                </div>
              </div>

              {/* Bounded 3D Corner Playground */}
              <div className="h-24 w-full overflow-hidden rounded-2xl border border-white/10 bg-[#07090F]/80 sm:h-28">
                <RokiCat3D
                  mood={mood}
                  pointerPos={pointerPos}
                  onPet={handlePet}
                  showYarn={mood === "playful"}
                />
              </div>

              {/* Quick Corner Actions */}
              <div className="mt-1.5 flex items-center justify-between gap-1">
                <button
                  type="button"
                  onClick={handlePet}
                  className="flex-1 rounded-xl bg-white/5 py-1 text-[10px] font-medium hover:bg-white/10"
                >
                  Pet
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setExpanded(true);
                    setTab("assistant");
                  }}
                  aria-label="Open ROKI Assistant and Games"
                  className="flex flex-1 items-center justify-center gap-1 rounded-xl bg-[#00E5FF] py-1 text-[10px] font-semibold text-[#07090F]"
                >
                  <MessageSquare className="h-2.5 w-2.5" />
                  Open
                </button>
              </div>
            </div>
          </div>
        )
      ) : (
        /* Expanded ROKI Panel */
        <div
          role="dialog"
          aria-label="ROKI Companion and Portfolio Assistant"
          className="liquid-glass-strong flex w-[calc(100vw-1.5rem)] max-w-[360px] flex-col overflow-hidden rounded-3xl shadow-2xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
            <div className="flex items-center gap-2">
              <img src="/icon.svg" alt="" className="h-6 w-6" />
              <div>
                <div className="font-display text-xs font-bold tracking-wider">
                  ROKI PLAYGROUND
                </div>
                <div className="text-[10px] text-slate-400">Local Robotic Cat Assistant</div>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={toggleMute}
                aria-label={muted ? "Unmute ROKI audio" : "Mute ROKI audio"}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10"
              >
                {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4 text-[#00E5FF]" />}
              </button>
              <button
                type="button"
                onClick={() => setHidden(true)}
                aria-label="Hide ROKI"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10"
              >
                <EyeOff className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setExpanded(false)}
                aria-label="Collapse ROKI panel"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10"
              >
                <Minimize2 className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Mode Tabs */}
          <div className="grid grid-cols-3 border-b border-white/10 bg-[#07090F]/40 p-1.5 text-xs">
            <button
              type="button"
              onClick={() => setTab("pet")}
              className={`flex items-center justify-center gap-1 rounded-xl py-1.5 font-medium transition ${
                tab === "pet" ? "bg-[#00E5FF]/15 text-[#00E5FF]" : "text-slate-300"
              }`}
            >
              <Heart className="h-3.5 w-3.5" />
              Pet
            </button>
            <button
              type="button"
              onClick={() => setTab("assistant")}
              className={`flex items-center justify-center gap-1 rounded-xl py-1.5 font-medium transition ${
                tab === "assistant" ? "bg-[#00E5FF]/15 text-[#00E5FF]" : "text-slate-300"
              }`}
            >
              <Bot className="h-3.5 w-3.5" />
              Ask
            </button>
            <button
              type="button"
              onClick={() => setTab("games")}
              className={`flex items-center justify-center gap-1 rounded-xl py-1.5 font-medium transition ${
                tab === "games" ? "bg-[#00E5FF]/15 text-[#00E5FF]" : "text-slate-300"
              }`}
            >
              <Gamepad2 className="h-3.5 w-3.5" />
              Games
            </button>
          </div>

          {/* Tab Content */}
          <div className="p-4">
            {tab === "pet" && (
              <div>
                <div className="relative h-48 w-full overflow-hidden rounded-2xl border border-white/10 bg-[#07090F]">
                  <RokiCat3D
                    mood={mood}
                    pointerPos={pointerPos}
                    onPet={handlePet}
                    showYarn={mood === "playful"}
                  />
                  <div className="pointer-events-none absolute right-2.5 bottom-2 left-2.5 text-center text-[11px] text-slate-300">
                    {statusText}
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={handlePet}
                    className="liquid-pill flex items-center justify-center gap-1 rounded-xl py-2 text-xs font-medium"
                  >
                    <Heart className="h-3.5 w-3.5 text-pink-400" />
                    Pet
                  </button>
                  <button
                    type="button"
                    onClick={() => triggerReaction("jumping", "Yum! Virtual fish delivered!", "meow")}
                    className="liquid-pill flex items-center justify-center gap-1 rounded-xl py-2 text-xs font-medium"
                  >
                    <Fish className="h-3.5 w-3.5 text-[#00E5FF]" />
                    Fish
                  </button>
                  <button
                    type="button"
                    onClick={() => triggerReaction("playful", "ROKI is chasing the yarn ball!", "chime")}
                    className="liquid-pill flex items-center justify-center gap-1 rounded-xl py-2 text-xs font-medium"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-[#8B5CF6]" />
                    Yarn
                  </button>
                </div>
              </div>
            )}

            {tab === "assistant" && (
              <div className="flex h-80 flex-col">
                <div className="flex-1 space-y-2.5 overflow-y-auto pr-1 text-xs">
                  {messages.map((m) => (
                    <div
                      key={m.id}
                      className={`flex flex-col ${
                        m.sender === "user" ? "items-end" : "items-start"
                      }`}
                    >
                      <div
                        className={`max-w-[90%] whitespace-pre-line rounded-2xl px-3 py-2 leading-relaxed ${
                          m.sender === "user"
                            ? "bg-[#00E5FF] font-medium text-[#07090F]"
                            : "border border-white/10 bg-[#07090F] text-slate-200"
                        }`}
                      >
                        {m.text}
                      </div>
                      {m.actions && m.actions.length > 0 && (
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {m.actions.map((act) => (
                            <button
                              key={act.label}
                              type="button"
                              onClick={() => handleActionClick(act)}
                              className="rounded-lg border border-[#00E5FF]/40 bg-[#00E5FF]/10 px-2.5 py-1 text-[11px] font-medium text-[#00E5FF] hover:bg-[#00E5FF]/20"
                            >
                              {act.label}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                  <div ref={chatEndRef} />
                </div>

                {/* Suggested Questions */}
                <div className="my-2 flex gap-1.5 overflow-x-auto pb-1">
                  {ROKI_SUGGESTED_QUESTIONS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => handleSendQuery(q)}
                      className="shrink-0 rounded-full border border-white/10 bg-[#151B28] px-2.5 py-1 text-[10px] text-slate-300 hover:border-[#00E5FF]/40"
                    >
                      {q}
                    </button>
                  ))}
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSendQuery(input);
                  }}
                  className="flex items-center gap-2"
                >
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Ask ROKI about Rokon..."
                    aria-label="Ask ROKI portfolio assistant"
                    className="w-full rounded-xl border border-white/15 bg-[#07090F] px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-[#00E5FF] focus:outline-none"
                  />
                  <button
                    type="submit"
                    aria-label="Send message to ROKI"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#00E5FF] text-[#07090F]"
                  >
                    <Send className="h-3.5 w-3.5" />
                  </button>
                </form>
              </div>
            )}

            {tab === "games" && (
              <RokiMiniGames
                onRokiReact={(m) => triggerReaction(m, "ROKI is playing with you!", "win")}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}

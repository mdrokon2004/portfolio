"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import {
  Bot,
  EyeOff,
  Fish,
  Gamepad2,
  Heart,
  Minimize2,
  Send,
  Sparkles,
  Volume2,
  VolumeX,
} from "lucide-react";
import { ROKI_SUGGESTED_QUESTIONS, RokiAction, queryRokiAssistant } from "@/lib/roki-kb";
import type { RokiMood } from "./RokiCat3D";
import { RokiMiniGames } from "./RokiMiniGames";

const RokiCat3D = dynamic(() => import("./RokiCat3D"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center">
      <img src="/icon.svg" alt="ROKI companion" className="h-20 w-20" />
    </div>
  ),
});

interface ChatMsg {
  id: string;
  sender: "user" | "roki";
  text: string;
  actions?: RokiAction[];
}

export function RokiCompanion({ recruiterMode }: { recruiterMode: boolean }) {
  const [expanded, setExpanded] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [muted, setMuted] = useState(true); // Muted by default
  const [tab, setTab] = useState<"pet" | "assistant" | "games">("pet");
  const [mood, setMood] = useState<RokiMood>("idle");
  const [statusText, setStatusText] = useState("ROKI is awake & curious.");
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

  const playChirp = (freq = 640) => {
    if (muted || typeof window === "undefined") return;
    try {
      const AudioCtx =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.35, ctx.currentTime + 0.12);
      gain.gain.setValueAtTime(0.05, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.16);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.17);
    } catch {
      // Ignore Web Audio errors
    }
  };

  const resetIdleTimer = () => {
    if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    idleTimerRef.current = setTimeout(() => {
      setMood("sleeping");
      setStatusText("ROKI fell asleep... tap to wake!");
    }, 28000);
  };

  useEffect(() => {
    resetIdleTimer();
    const onPointerMove = (e: PointerEvent) => {
      const x = (e.clientX / window.innerWidth) * 2 - 1;
      const y = -((e.clientY / window.innerHeight) * 2 - 1);
      setPointerPos({ x, y });
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    };
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, tab]);

  if (recruiterMode) return null;

  if (hidden) {
    return (
      <button
        type="button"
        onClick={() => setHidden(false)}
        className="no-print fixed right-5 bottom-6 z-40 flex items-center gap-2 rounded-full border border-[#00E5FF]/35 bg-[#151B28]/90 px-3.5 py-2 text-xs font-medium text-slate-200 shadow-lg backdrop-blur-md transition hover:border-[#00E5FF]"
      >
        <img src="/icon.svg" alt="" className="h-5 w-5" />
        Show ROKI
      </button>
    );
  }

  const triggerReaction = (nextMood: RokiMood, msg: string, freq = 660) => {
    setMood(nextMood);
    setStatusText(msg);
    playChirp(freq);
    resetIdleTimer();
    setTimeout(() => {
      setMood((curr) => (curr === nextMood ? "curious" : curr));
    }, 2600);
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
    triggerReaction("happy", "ROKI found that in the portfolio!", 720);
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
    <div className="no-print fixed right-4 bottom-5 z-40 sm:right-6">
      {!expanded ? (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setHidden(true)}
            aria-label="Hide ROKI companion"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-[#151B28]/90 text-slate-400 shadow-md backdrop-blur-md hover:text-white"
          >
            <EyeOff className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => {
              setExpanded(true);
              if (mood === "sleeping") {
                triggerReaction("curious", "ROKI woke up!", 580);
              }
            }}
            aria-label="Open ROKI AI Cat Companion and Portfolio Assistant"
            className="group flex items-center gap-2.5 rounded-full border border-[#00E5FF]/40 bg-[#0B101B]/95 py-2 pr-4 pl-2.5 shadow-[0_0_28px_rgba(0,229,255,0.22)] backdrop-blur-xl transition hover:scale-[1.03] hover:border-[#00E5FF]"
          >
            <img src="/icon.svg" alt="ROKI" className="h-9 w-9" />
            <div className="text-left">
              <div className="font-display text-xs font-bold tracking-wider text-white">
                ROKI
              </div>
              <div className="text-[10px] text-[#00E5FF]">Pet · Ask · Play</div>
            </div>
          </button>
        </div>
      ) : (
        <div
          role="dialog"
          aria-label="ROKI Companion and Portfolio Assistant"
          className="glass-panel-strong flex w-[calc(100vw-2rem)] max-w-[360px] flex-col overflow-hidden rounded-3xl shadow-2xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
            <div className="flex items-center gap-2">
              <img src="/icon.svg" alt="" className="h-6 w-6" />
              <div>
                <div className="font-display text-xs font-bold tracking-wider text-white">
                  ROKI COMPANION
                </div>
                <div className="text-[10px] text-slate-400">Local Robotic Cat Assistant</div>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setMuted((m) => !m)}
                aria-label={muted ? "Unmute ROKI audio" : "Mute ROKI audio"}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4 text-[#00E5FF]" />}
              </button>
              <button
                type="button"
                onClick={() => setHidden(true)}
                aria-label="Hide ROKI"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <EyeOff className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setExpanded(false)}
                aria-label="Minimize ROKI"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <Minimize2 className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Mode Tabs */}
          <div className="grid grid-cols-3 border-b border-white/10 bg-[#07090F]/60 p-1.5 text-xs">
            <button
              type="button"
              onClick={() => setTab("pet")}
              className={`flex items-center justify-center gap-1 rounded-xl py-1.5 font-medium transition ${
                tab === "pet" ? "bg-[#00E5FF]/15 text-[#00E5FF]" : "text-slate-300 hover:text-white"
              }`}
            >
              <Heart className="h-3.5 w-3.5" />
              Pet
            </button>
            <button
              type="button"
              onClick={() => setTab("assistant")}
              className={`flex items-center justify-center gap-1 rounded-xl py-1.5 font-medium transition ${
                tab === "assistant"
                  ? "bg-[#00E5FF]/15 text-[#00E5FF]"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              <Bot className="h-3.5 w-3.5" />
              Ask
            </button>
            <button
              type="button"
              onClick={() => setTab("games")}
              className={`flex items-center justify-center gap-1 rounded-xl py-1.5 font-medium transition ${
                tab === "games"
                  ? "bg-[#00E5FF]/15 text-[#00E5FF]"
                  : "text-slate-300 hover:text-white"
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
                    onPet={() => triggerReaction("happy", "Purr~ ROKI loved the petting!", 740)}
                  />
                  <div className="pointer-events-none absolute right-2.5 bottom-2 left-2.5 text-center text-[11px] text-slate-300">
                    {statusText}
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => triggerReaction("happy", "Purr~ ROKI loved the petting!", 740)}
                    className="flex items-center justify-center gap-1 rounded-xl border border-white/10 bg-[#151B28] py-2 text-xs font-medium text-slate-200 hover:border-[#00E5FF]/40"
                  >
                    <Heart className="h-3.5 w-3.5 text-pink-400" />
                    Pet
                  </button>
                  <button
                    type="button"
                    onClick={() => triggerReaction("happy", "Yum! Virtual fish delivered!", 820)}
                    className="flex items-center justify-center gap-1 rounded-xl border border-white/10 bg-[#151B28] py-2 text-xs font-medium text-slate-200 hover:border-[#00E5FF]/40"
                  >
                    <Fish className="h-3.5 w-3.5 text-[#00E5FF]" />
                    Fish
                  </button>
                  <button
                    type="button"
                    onClick={() => triggerReaction("playful", "ROKI is chasing the yarn ball!", 620)}
                    className="flex items-center justify-center gap-1 rounded-xl border border-white/10 bg-[#151B28] py-2 text-xs font-medium text-slate-200 hover:border-[#8B5CF6]/40"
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
                      className="shrink-0 rounded-full border border-white/10 bg-[#151B28] px-2.5 py-1 text-[10px] text-slate-300 hover:border-[#00E5FF]/40 hover:text-white"
                    >
                      {q}
                    </button>
                  ))}
                </div>

                {/* Input */}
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
                onRokiReact={(m) => triggerReaction(m, "ROKI is playing with you!", 780)}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}

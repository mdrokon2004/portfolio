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
  loading: () => <div className="h-full w-full" aria-hidden="true" />,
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
  const [muted, setMuted] = useState(true); // Muted by default
  const [tab, setTab] = useState<"pet" | "assistant" | "games">("pet");
  const [mood, setMood] = useState<RokiMood>("walking");
  const [facingDir, setFacingDir] = useState<1 | -1>(-1);
  const [roamX, setRoamX] = useState(0); // Horizontal offset in px within safe bottom roaming zone
  const [showControls, setShowControls] = useState(false);
  const [statusText, setStatusText] = useState("ROKI is exploring!");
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

  useEffect(() => {
    try {
      const savedMute = localStorage.getItem("rokon-roki-muted");
      if (savedMute === "false") setMuted(false);
    } catch {
      // Ignore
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
          osc.frequency.setValueAtTime(540, ctx.currentTime);
          osc.frequency.exponentialRampToValueAtTime(820, ctx.currentTime + 0.08);
          osc.frequency.exponentialRampToValueAtTime(500, ctx.currentTime + 0.22);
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
        // Ignore
      }
    },
    [muted]
  );

  const resetIdleTimer = useCallback(() => {
    if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    idleTimerRef.current = setTimeout(() => {
      setMood("sleeping");
      setStatusText("ROKI fell asleep... tap to wake!");
    }, 34000);
  }, []);

  // Free-roaming autonomous state machine along safe bottom roaming area
  useEffect(() => {
    resetIdleTimer();
    const onPointerMove = (e: PointerEvent) => {
      const x = (e.clientX / window.innerWidth) * 2 - 1;
      const y = -((e.clientY / window.innerHeight) * 2 - 1);
      setPointerPos({ x, y });
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const roamInterval = setInterval(() => {
      if (expanded || minimized || hidden) return;
      setMood((curr) => {
        if (curr === "sleeping") return curr;
        const states: RokiMood[] = [
          "walking",
          "running",
          "sitting",
          "stretching",
          "peeking",
          "playful",
          "curious",
          "idle",
        ];
        const next = states[Math.floor(Math.random() * states.length)];
        if (next === "walking" || next === "running" || next === "playful") {
          const maxRange = window.innerWidth < 640 ? 90 : 220;
          const nextX = -Math.round(Math.random() * maxRange);
          setRoamX((prevX) => {
            setFacingDir(nextX < prevX ? -1 : 1);
            return nextX;
          });
        } else if (next === "peeking") {
          setRoamX(12);
          setFacingDir(-1);
        }
        return next;
      });
    }, 5200);

    const bubbleTimer = setInterval(() => {
      if (expanded || minimized || hidden) return;
      const msg = SPEECH_BUBBLES[Math.floor(Math.random() * SPEECH_BUBBLES.length)];
      setSpeechBubble(msg);
      setTimeout(() => setSpeechBubble(null), 3800);
    }, 22000);

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      clearInterval(roamInterval);
      clearInterval(bubbleTimer);
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    };
  }, [expanded, minimized, hidden, resetIdleTimer]);

  // Secret Easter Egg: ROKI reacts to Dark/Light theme switching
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
        <span>Restore ROKI</span>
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
      triggerReaction("jumping", "ROKI adores you! ♥", "win");
      setSpeechBubble("Purr~ ♥");
      setTimeout(() => {
        setHeartSecret(false);
        setSpeechBubble(null);
        setPetStreak(0);
      }, 3400);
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
    <div className="no-print pointer-events-none fixed right-3 bottom-3 z-40 pb-[env(safe-area-inset-bottom)] sm:right-6 sm:bottom-4">
      {!expanded ? (
        minimized ? (
          <div className="pointer-events-auto flex items-center gap-2">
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
              aria-label="Wake ROKI"
              className="liquid-pill flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-semibold shadow-lg"
            >
              <span className="h-2 w-2 rounded-full bg-[#00E5FF]" />
              ROKI
            </button>
          </div>
        ) : (
          /* Box-free Free-Roaming Chibi ROKI directly on the website */
          <div
            onMouseEnter={() => setShowControls(true)}
            onMouseLeave={() => setShowControls(false)}
            style={{
              transform: `translate3d(${roamX}px, 0, 0)`,
              transition: "transform 2.4s cubic-bezier(0.22, 1, 0.36, 1)",
            }}
            className="pointer-events-auto relative flex flex-col items-center"
          >
            {/* Occasional Friendly Speech Bubble */}
            {speechBubble && (
              <div className="liquid-glass-strong mb-1 max-w-[180px] rounded-2xl px-3 py-1.5 text-center text-[11px] font-medium shadow-lg">
                {speechBubble}
              </div>
            )}

            {/* Heart Easter Egg */}
            {heartSecret && (
              <div
                aria-hidden="true"
                className="pointer-events-none mb-1 text-lg text-pink-400 animate-bounce"
              >
                ♥ ♥ ♥
              </div>
            )}

            {/* Discreet Contextual Interaction Menu (appears on hover/tap, never a permanent box) */}
            <div
              className={`mb-1 flex items-center gap-1 transition-all duration-200 ${
                showControls ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-1 opacity-0"
              }`}
            >
              <button
                type="button"
                onClick={handlePet}
                aria-label="Pet ROKI"
                className="liquid-pill flex h-7 w-7 items-center justify-center rounded-full text-pink-400"
              >
                <Heart className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => triggerReaction("eating", "Yum! Virtual fish!", "meow")}
                aria-label="Feed ROKI virtual fish"
                className="liquid-pill flex h-7 w-7 items-center justify-center rounded-full text-[#00E5FF]"
              >
                <Fish className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setExpanded(true);
                  setTab("assistant");
                }}
                aria-label="Ask ROKI Assistant"
                className="liquid-pill flex h-7 items-center gap-1 rounded-full px-2.5 text-[10px] font-semibold text-[#00E5FF]"
              >
                <MessageSquare className="h-3 w-3" />
                Ask
              </button>
              <button
                type="button"
                onClick={toggleMute}
                aria-label={muted ? "Unmute ROKI" : "Mute ROKI"}
                className="liquid-pill flex h-7 w-7 items-center justify-center rounded-full"
              >
                {muted ? <VolumeX className="h-3 w-3" /> : <Volume2 className="h-3 w-3 text-[#00E5FF]" />}
              </button>
              <button
                type="button"
                onClick={() => setHidden(true)}
                aria-label="Hide ROKI"
                className="liquid-pill flex h-7 w-7 items-center justify-center rounded-full"
              >
                <EyeOff className="h-3 w-3" />
              </button>
            </div>

            {/* Transparent 3D Chibi Cat Canvas + Subtle Contact Shadow */}
            <div
              onClick={() => setShowControls((s) => !s)}
              className="relative h-28 w-28 sm:h-32 sm:w-32"
            >
              <RokiCat3D
                mood={mood}
                facingDir={facingDir}
                pointerPos={pointerPos}
                onPet={handlePet}
                showYarn={mood === "playful"}
              />
              {/* Subtle Ground Contact Shadow */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute right-6 bottom-1 left-6 h-2 rounded-full bg-black/35 blur-sm"
              />
            </div>
          </div>
        )
      ) : (
        /* Separate Liquid Glass Assistant & Mini-Games Panel */
        <div
          role="dialog"
          aria-label="ROKI Companion and Portfolio Assistant"
          className="liquid-glass-strong pointer-events-auto flex w-[calc(100vw-1.5rem)] max-w-[360px] flex-col overflow-hidden rounded-3xl shadow-2xl"
        >
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-[#00E5FF]" />
              <div>
                <div className="font-display text-xs font-bold tracking-wider">
                  ROKI COMPANION
                </div>
                <div className="text-[10px] text-slate-400">Local Chibi Cat Assistant</div>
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
                aria-label="Close ROKI panel"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10"
              >
                <Minimize2 className="h-4 w-4" />
              </button>
            </div>
          </div>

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

          <div className="p-4">
            {tab === "pet" && (
              <div>
                <div className="relative h-48 w-full overflow-hidden rounded-2xl border border-white/10 bg-[#07090F]/80">
                  <RokiCat3D
                    mood={mood}
                    facingDir={facingDir}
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
                    onClick={() => triggerReaction("eating", "Yum! Virtual fish delivered!", "meow")}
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

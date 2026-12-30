"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useTheme } from "../ThemeContext";
import { RokiSprite, type RokiMood } from "./RokiSprite";
import type { ChatMessage } from "./RokiPanel";
import { playRokiSound, type RokiSound } from "./rokiSound";

// Chat, feeding and games are only downloaded when somebody opens them.
const RokiPanel = dynamic(() => import("./RokiPanel"), {
  ssr: false,
  loading: () => <div className="p-6 text-center text-xs text-slate-300">Roki is coming...</div>,
});

const BUBBLES = ["Want a quick tour?", "Ask me about Rokon!", "Got a cookie?", "Let's catch some stars!"];

/** Things Roki must never sit on top of. */
const KEEP_CLEAR =
  "#main-content :is(a, button, input, textarea, select, [role='button'], [data-no-custom-cursor='true']):not([data-roki-ok])";

const NEAR = 280; // px: he notices a cursor this close
const LEASH = 110; // px: how far he leaves his corner to greet it
const NAP_AFTER = 40000;

export type ReactFn = (mood: RokiMood, ms: number, say?: string, sound?: RokiSound) => void;

export default function RokiCompanion() {
  const { theme, themeChangeCount } = useTheme();
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [muted, setMuted] = useState(true);
  const [mood, setMood] = useState<RokiMood>("idle");
  const [ducked, setDucked] = useState(false); // Out of sight while there is no free space
  const [onLeftSide, setOnLeftSide] = useState(false);
  const [still, setStill] = useState(false);
  const [bubble, setBubble] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const walker = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLButtonElement>(null);
  const roamX = useRef(0); // px from the bottom-right corner
  const pets = useRef({ count: 0, last: 0 });
  const moodRef = useRef<RokiMood>("idle");
  moodRef.current = mood;
  const mutedRef = useRef(true);
  mutedRef.current = muted;
  const moodTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const bubbleTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const react = useCallback<ReactFn>((next, ms, say, sound) => {
    clearTimeout(moodTimer.current);
    setMood(next);
    if (ms) moodTimer.current = setTimeout(() => setMood("idle"), ms);
    if (say) {
      clearTimeout(bubbleTimer.current);
      setBubble(say);
      bubbleTimer.current = setTimeout(() => setBubble(null), Math.max(2600, ms));
    }
    if (sound && !mutedRef.current) playRokiSound(sound);
  }, []);

  useEffect(() => {
    try {
      if (localStorage.getItem("rokon-roki-muted") === "false") setMuted(false);
    } catch {
      // Ignore
    }
    return () => {
      clearTimeout(moodTimer.current);
      clearTimeout(bubbleTimer.current);
    };
  }, []);

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    try {
      localStorage.setItem("rokon-roki-muted", String(next));
    } catch {
      // Ignore
    }
  };

  // Moving about. Positions are written straight to the element, never through React.
  useEffect(() => {
    if (hidden) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setStill(reduced);
    const roaming = !open;
    let raf = 0;
    let target = open ? 0 : roamX.current;
    let velocity = 0;
    let lastActive = performance.now();
    let greetedAt = 0;

    const place = (hop = 0, lean = 0) => {
      if (walker.current) walker.current.style.transform = `translate3d(${roamX.current}px, ${-hop}px, 0) rotate(${lean}deg)`;
    };
    const arrive = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      velocity = 0;
      place();
      if (body.current) body.current.style.pointerEvents = "";
      const box = body.current?.getBoundingClientRect();
      if (box) setOnLeftSide(box.left + box.width / 2 < window.innerWidth / 2);
    };
    const goTo = (x: number, fast: boolean) => {
      target = x;
      if (reduced) {
        roamX.current = x;
        arrive();
        return;
      }
      const top = fast ? Math.max(260, Math.abs(x - roamX.current) * 2) : 80;
      // Clicks go straight through him while he hurries past a button.
      if (fast && body.current) body.current.style.pointerEvents = "none";
      let last = performance.now();
      let phase = 0;
      cancelAnimationFrame(raf);
      const tick = (now: number) => {
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        const gap = target - roamX.current;
        velocity += (Math.min(top, Math.abs(gap) * 3.5 + 14) - velocity) * Math.min(1, dt * 7);
        roamX.current += Math.sign(gap) * Math.min(Math.abs(gap), velocity * dt);
        if (Math.abs(target - roamX.current) < 1) {
          arrive();
          return;
        }
        // Little hops, bigger when he is in a hurry
        phase += dt * (fast ? 13 : 9);
        const effort = Math.min(1, velocity / 80);
        place(Math.abs(Math.sin(phase)) * (fast ? 12 : 8) * effort, Math.sign(gap) * 5 * effort);
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };

    /** Offsets where he covers nothing clickable, nearest first. */
    const freeSpots = (from: number) => {
      const el = body.current;
      if (!el) return [];
      const size = el.offsetWidth;
      const margin = window.innerWidth < 640 ? 12 : 24;
      const home = window.innerWidth - margin - size;
      const top = window.innerHeight - el.offsetHeight - 24;
      const blocked: [number, number][] = [];
      document.querySelectorAll(KEEP_CLEAR).forEach((node) => {
        const r = node.getBoundingClientRect();
        if (r.width && r.bottom > top && r.top < window.innerHeight) blocked.push([r.left - 4, r.right + 4]);
      });
      const spots: number[] = [];
      for (let x = 0; x >= margin - home; x -= 6) {
        const l = home + x;
        if (!blocked.some(([a, b]) => l + size > a && l < b)) spots.push(x);
      }
      return spots.sort((a, b) => Math.abs(a - from) - Math.abs(b - from));
    };
    const keepClear = () => {
      if (!roaming) return;
      const spots = freeSpots(target);
      setDucked(!spots.length);
      if (spots.length && Math.abs(spots[0] - target) > 6) goTo(spots[0], true);
    };
    const goHome = () => {
      if (roaming && !raf && target !== 0 && freeSpots(0)[0] === 0) goTo(0, false);
    };

    let settle: ReturnType<typeof setTimeout> | undefined;
    let lastCheck = 0;
    const active = () => {
      lastActive = performance.now();
      if (moodRef.current === "sleeping") setMood("idle");
    };
    const onScroll = () => {
      active();
      const now = performance.now();
      if (now - lastCheck > 140) {
        lastCheck = now;
        keepClear();
      }
      clearTimeout(settle);
      settle = setTimeout(() => {
        keepClear();
        settle = setTimeout(goHome, 900);
      }, 160);
    };

    // A cursor nearby: look (RokiSprite does that) and shuffle over to say hello.
    let lastMove = 0;
    const onPointer = (e: PointerEvent) => {
      const now = performance.now();
      if (e.pointerType !== "mouse" || now - lastMove < 120) return;
      lastMove = now;
      active();
      const box = body.current?.getBoundingClientRect();
      if (!roaming || !box || raf) return;
      const dx = e.clientX - (box.left + box.width / 2);
      const near = Math.hypot(dx, e.clientY - (box.top + box.height / 2)) < NEAR;
      if (near) {
        greetedAt = now;
        const gap = Math.abs(dx) - box.width * 0.8; // stay a polite distance away
        if (gap < 24) return;
        const wish = Math.max(-LEASH, Math.min(0, target + Math.sign(dx) * gap));
        const spot = freeSpots(wish)[0];
        if (spot !== undefined && spot >= -LEASH && Math.abs(spot - target) > 20) goTo(spot, false);
      } else if (now - greetedAt > 2500) {
        goHome();
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    window.addEventListener("pointermove", onPointer, { passive: true });
    if (open) {
      setDucked(false);
      if (roamX.current !== 0) goTo(0, true);
    } else {
      place();
      keepClear();
    }

    const life = setInterval(() => {
      if (!roaming || document.hidden || raf || moodRef.current !== "idle") return;
      if (performance.now() - lastActive > NAP_AFTER) {
        setBubble(null);
        setMood("sleeping");
        return;
      }
      const r = Math.random();
      if (r < 0.2) react("wink", 900);
      else if (r < 0.35) react("curious", 1300);
      else if (r < 0.5) react("happy", 1200, BUBBLES[Math.floor(Math.random() * BUBBLES.length)]);
      else if (r < 0.75 && !reduced) body.current?.firstElementChild?.animate(
        [{ translate: "0 0" }, { translate: "0 -14px" }, { translate: "0 0" }, { translate: "0 -6px" }, { translate: "0 0" }],
        { duration: 720, easing: "ease-in-out" }
      );
    }, 7000);

    const button = body.current;
    return () => {
      cancelAnimationFrame(raf);
      if (button) button.style.pointerEvents = "";
      clearTimeout(settle);
      clearInterval(life);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("pointermove", onPointer);
    };
  }, [open, hidden, react]);

  // Roki notices the dark/light switch.
  useEffect(() => {
    if (themeChangeCount) react("curious", 2600, theme === "light" ? "Ooh, so bright!" : "Cosy and dark again!", "chime");
  }, [theme, themeChangeCount, react]);

  const close = useCallback(() => {
    setOpen(false);
    body.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close]);

  const pet = () => {
    const now = performance.now();
    const p = pets.current;
    p.count = now - p.last < 1500 ? p.count + 1 : 1;
    p.last = now;
    if (p.count >= 9) {
      p.count = 0;
      react("dizzy", 1800, "Whoa, dizzy...", "pet");
    } else if (p.count === 5) react("loved", 2400, "Roki adores you! ♥", "win");
    else react("loved", 1500, undefined, "pet");
  };

  if (hidden) {
    return (
      <button
        type="button"
        onClick={() => setHidden(false)}
        className="liquid-pill no-print fixed right-4 bottom-5 z-40 rounded-full px-3.5 py-2 text-xs font-medium shadow-lg transition hover:border-[#78D943]"
      >
        Bring Roki back
      </button>
    );
  }

  return (
    <div className="no-print pointer-events-none fixed right-3 bottom-3 z-40 flex flex-col items-end pb-[env(safe-area-inset-bottom)] sm:right-6 sm:bottom-4">
      <div ref={walker} inert={ducked} className={`relative ${open ? "z-10 mr-3 -mb-3" : ""}`}>
        <div className={`transition duration-300 ${ducked ? "translate-y-16 opacity-0" : ""}`}>
          {bubble && (
            <div
              className={`liquid-glass-strong absolute w-max max-w-[190px] rounded-2xl px-3 py-1.5 text-center text-[11px] font-medium shadow-lg ${
                open ? "top-1/3 right-full mr-1" : `bottom-full mb-1 ${onLeftSide ? "left-0" : "right-0"}`
              }`}
            >
              {bubble}
            </div>
          )}
          <button
            ref={body}
            type="button"
            aria-label={open ? "Pet Roki" : "Open Roki, the portfolio helper"}
            aria-expanded={open}
            onPointerEnter={(e) => {
              if (e.pointerType === "mouse") react("loved", 1600, open ? undefined : "Hehe! Click me to chat.");
            }}
            onClick={() => {
              if (open) pet();
              else {
                setOpen(true);
                setBubble(null);
                react("happy", 1600, undefined, "hello");
              }
            }}
            className={`relative block cursor-pointer rounded-full ${ducked ? "" : "pointer-events-auto"} ${
              open ? "h-20 w-20 sm:h-24 sm:w-24" : "h-20 w-20 sm:h-32 sm:w-32"
            }`}
          >
            <span className="absolute inset-0 block">
              <RokiSprite mood={mood} still={still} />
            </span>
          </button>
        </div>
      </div>

      {open && (
        <div
          role="dialog"
          aria-label="Chat and play with Roki"
          className="roki-panel liquid-glass-strong pointer-events-auto w-[calc(100vw-1.5rem)] max-w-[380px] overflow-hidden rounded-3xl"
        >
          <RokiPanel
            messages={messages}
            setMessages={setMessages}
            react={react}
            muted={muted}
            onToggleMute={toggleMute}
            onHide={() => {
              setOpen(false);
              setHidden(true);
            }}
            onClose={close}
          />
        </div>
      )}
    </div>
  );
}

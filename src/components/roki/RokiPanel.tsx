"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { ArrowUpRight, Cookie, EyeOff, Gamepad2, MessageSquare, Send, Volume2, VolumeX, X } from "lucide-react";
import { ROKI_GREETING, queryRokiAssistant, type RokiAction } from "@/lib/roki-kb";
import type { ReactFn } from "./RokiCompanion";

const RokiGames = dynamic(() => import("./RokiGames"), { ssr: false });

export interface ChatMessage {
  from: "visitor" | "roki";
  text: string;
  actions?: RokiAction[];
}

type Tab = "chat" | "feed" | "play";

const TABS = [
  { id: "chat", label: "Chat", Icon: MessageSquare },
  { id: "feed", label: "Feed", Icon: Cookie },
  { id: "play", label: "Play", Icon: Gamepad2 },
] as const;

const QUICK: { label: string; ask?: string; tab?: Tab }[] = [
  { label: "About Me", ask: "Who is Rokon?" },
  { label: "Explore Projects", ask: "Show me his projects" },
  { label: "Skills", ask: "What are his skills?" },
  { label: "Feed Roki", tab: "feed" },
  { label: "Play a Game", tab: "play" },
  { label: "Experience", ask: "Where does he work?" },
  { label: "Education", ask: "What does he study?" },
  { label: "Resume", ask: "Download his resume" },
  { label: "Contact", ask: "How can I contact him?" },
];

interface RokiPanelProps {
  messages: ChatMessage[];
  setMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  react: ReactFn;
  muted: boolean;
  onToggleMute: () => void;
  onHide: () => void;
  onClose: () => void;
}

export default function RokiPanel(props: RokiPanelProps) {
  const { react, muted, onToggleMute, onHide, onClose } = props;
  const [tab, setTab] = useState<Tab>("chat");
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => root.current?.focus({ preventScroll: true }), []);

  const iconButton = "flex h-9 w-9 items-center justify-center rounded-xl text-slate-300 transition hover:bg-white/10";
  return (
    <div ref={root} tabIndex={-1} className="outline-none">
      <div className="flex items-center gap-1 border-b border-white/10 py-2.5 pr-24 pl-4 sm:pr-32">
        <div className="mr-auto min-w-0">
          <p className="font-display text-sm font-bold text-white">Roki</p>
          <p className="text-[11px] whitespace-nowrap text-slate-400">Portfolio buddy</p>
        </div>
        <button type="button" onClick={onToggleMute} aria-label={muted ? "Turn Roki's sounds on" : "Turn Roki's sounds off"} className={iconButton}>
          {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4 text-[#00DDF5]" />}
        </button>
        <button type="button" onClick={onHide} aria-label="Hide Roki" className={iconButton}>
          <EyeOff className="h-4 w-4" />
        </button>
        <button type="button" onClick={onClose} aria-label="Close chat" className={iconButton}>
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="grid grid-cols-3 gap-1 p-2">
        {TABS.map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            aria-pressed={tab === id}
            onClick={() => setTab(id)}
            className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-medium transition ${
              tab === id ? "bg-[#00DDF5]/15 text-[#00DDF5]" : "text-slate-300 hover:bg-white/5"
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            {label}
          </button>
        ))}
      </div>

      <div className="h-[min(23rem,calc(100dvh-16rem))] px-4 pb-4">
        {tab === "chat" && <Chat {...props} openTab={setTab} />}
        {tab === "feed" && <Feed react={react} />}
        {tab === "play" && <RokiGames react={react} />}
      </div>
    </div>
  );
}

function Chat({ messages, setMessages, react, onClose, openTab }: RokiPanelProps & { openTab: (t: Tab) => void }) {
  const [input, setInput] = useState("");
  const list = useRef<HTMLDivElement>(null);

  // Show the start of the newest answer, scrolling only inside the chat.
  useEffect(() => {
    const el = list.current;
    const last = el?.lastElementChild?.previousElementSibling as HTMLElement | null | undefined;
    if (el && last && messages.length) el.scrollTo({ top: last.offsetTop - 8, behavior: "smooth" });
  }, [messages]);

  const ask = (text: string) => {
    const question = text.trim();
    if (!question) return;
    const answer = queryRokiAssistant(question);
    setMessages((m) => [...m, { from: "visitor", text: question }, { from: "roki", ...answer }]);
    setInput("");
    react(answer.known === false ? "curious" : "happy", 1800, undefined, "chime");
  };

  const chip =
    "shrink-0 rounded-full border border-white/15 bg-[#141C28] px-3 py-1.5 text-[11px] font-medium text-slate-200 transition hover:border-[#A566FF]";
  return (
    <div className="flex h-full flex-col">
      <div ref={list} aria-live="polite" className="relative flex-1 space-y-2.5 overflow-y-auto overscroll-contain pr-1 text-[13px]">
        {[{ from: "roki", text: ROKI_GREETING } as ChatMessage, ...messages].map((m, i) => (
          <div key={i} className={`flex flex-col ${m.from === "visitor" ? "items-end" : "items-start"}`}>
            <div
              className={`max-w-[92%] rounded-2xl px-3 py-2 leading-relaxed whitespace-pre-line ${
                m.from === "visitor"
                  ? "rounded-br-md bg-[#00DDF5] font-medium text-[#080D14]"
                  : "rounded-bl-md border border-[#A566FF]/25 bg-[#080D14] text-slate-200"
              }`}
            >
              {m.text}
            </div>
            {m.actions && (
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {m.actions.map((a) => (
                  <a
                    key={a.label}
                    href={a.href}
                    {...(a.type === "external" && { target: "_blank", rel: "noopener noreferrer" })}
                    onClick={() => a.type === "section" && window.innerWidth < 640 && onClose()}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#00DDF5]/40 bg-[#00DDF5]/10 px-2.5 py-1.5 text-[11px] font-medium text-[#00DDF5] transition hover:bg-[#00DDF5]/20"
                  >
                    {a.label}
                    {a.type === "external" && <ArrowUpRight className="h-3 w-3" />}
                  </a>
                ))}
              </div>
            )}
          </div>
        ))}
        <div />
      </div>

      <div className="my-2 flex gap-1.5 overflow-x-auto pb-1.5" role="group" aria-label="Quick actions">
        {QUICK.map((q) => (
          <button key={q.label} type="button" onClick={() => (q.tab ? openTab(q.tab) : ask(q.ask!))} className={chip}>
            {q.label}
          </button>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          ask(input);
        }}
        className="flex items-center gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about Rokon..."
          aria-label="Ask Roki about Rokon"
          className="w-full rounded-xl border border-white/15 bg-[#080D14] px-3 py-2.5 text-base text-white placeholder-slate-500 focus:border-[#00DDF5] focus:outline-none sm:text-[13px]"
        />
        <button
          type="submit"
          aria-label="Send"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#00DDF5] text-[#080D14] transition hover:brightness-110"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}

const FOODS = {
  cookie: { label: "Cookie", yum: ["Crunchy! Thank you!", "Cookies are the best!", "Mmm, chocolate chips!"] },
  berry: { label: "Berry", yum: ["So juicy!", "Berry, berry good!", "Sweet! One more?"] },
} as const;
type Food = keyof typeof FOODS;

function FoodArt({ food }: { food: Food }) {
  return food === "cookie" ? (
    <svg viewBox="0 0 48 48" className="h-full w-full" aria-hidden="true">
      <circle cx="24" cy="24" r="19" fill="#d99a52" stroke="#8a5626" strokeWidth="2" />
      <path d="M10 19a15 15 0 0 1 14-10" stroke="#f3c78c" strokeWidth="3" fill="none" strokeLinecap="round" />
      {[[17, 20], [29, 15], [33, 27], [22, 32], [13, 28], [25, 23]].map(([x, y]) => (
        <circle key={`${x}${y}`} cx={x} cy={y} r="2.8" fill="#5a3216" />
      ))}
    </svg>
  ) : (
    <svg viewBox="0 0 48 48" className="h-full w-full" aria-hidden="true">
      <path d="M24 15q3-9 11-9-1 8-11 9Z" fill="#78D943" stroke="#3c7d1c" strokeWidth="1.5" />
      <circle cx="16" cy="27" r="10" fill="#8f4bf0" stroke="#4b1d92" strokeWidth="2" />
      <circle cx="32" cy="27" r="10" fill="#A566FF" stroke="#4b1d92" strokeWidth="2" />
      <circle cx="24" cy="35" r="10" fill="#7a35de" stroke="#4b1d92" strokeWidth="2" />
      <g fill="#fff" opacity=".7">
        <circle cx="13" cy="23" r="2.4" />
        <circle cx="29" cy="23" r="2.4" />
        <circle cx="21" cy="31" r="2.4" />
      </g>
    </svg>
  );
}

function Feed({ react }: { react: ReactFn }) {
  const [flying, setFlying] = useState<{ food: Food; id: number } | null>(null);
  const [eaten, setEaten] = useState(0);
  const [status, setStatus] = useState("Roki is a little hungry. What should he eat?");
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const feed = (food: Food) => {
    if (flying) return;
    setFlying({ food, id: Date.now() });
    setStatus("Here it comes...");
    react("curious", 0);
    timers.current = [
      setTimeout(() => {
        setStatus("Munch, munch, munch...");
        react("eating", 0, undefined, "munch");
      }, 620),
      setTimeout(() => {
        const yum = FOODS[food].yum;
        const say = yum[Math.floor(Math.random() * yum.length)];
        setStatus(say);
        setEaten((n) => n + 1);
        setFlying(null);
        react("loved", 2400, say, "win");
      }, 2300),
    ];
  };

  return (
    <div className="relative flex h-full flex-col items-center justify-center gap-5 text-center">
      <p role="status" className="min-h-5 text-sm font-medium text-slate-200">
        {status}
      </p>
      <div className="flex gap-4">
        {(Object.keys(FOODS) as Food[]).map((food) => (
          <button
            key={food}
            type="button"
            onClick={() => feed(food)}
            aria-disabled={!!flying}
            className="liquid-pill flex w-32 flex-col items-center gap-2 rounded-2xl p-4 text-sm font-semibold transition hover:border-[#78D943]/70 active:scale-95 aria-disabled:opacity-60"
          >
            <span className="h-14 w-14">
              <FoodArt food={food} />
            </span>
            {FOODS[food].label}
          </button>
        ))}
      </div>
      <p className="text-xs text-slate-400">{eaten ? `Snacks shared: ${eaten}` : "He loves both. Click Roki to pet him, too."}</p>
      {flying && (
        <div key={flying.id} aria-hidden="true" className="roki-food pointer-events-none fixed h-10 w-10">
          <FoodArt food={flying.food} />
        </div>
      )}
    </div>
  );
}

"use client";

import React, { useEffect, useRef } from "react";

/*
 * Roki's artwork is "Kibo" from Pippo Mascot (MIT, see public/sprites/roki/LICENSE.txt).
 * Two 3 x 3 sheets: where he looks, and how he feels. Only the visible cell changes,
 * straight on the element, so React never re-renders while he looks around.
 */

export type RokiMood = "idle" | "happy" | "loved" | "eating" | "playing" | "sleeping" | "curious" | "wink" | "dizzy";

const BLINK = 0;
/** Faces per mood; more than one means he alternates between them. */
const FACES: Record<RokiMood, { cells: number[]; every?: number }> = {
  idle: { cells: [] },
  happy: { cells: [2] },
  loved: { cells: [1] },
  eating: { cells: [8, BLINK], every: 170 },
  playing: { cells: [8, 2], every: 420 },
  sleeping: { cells: [6] },
  curious: { cells: [3] },
  wink: { cells: [4] },
  dizzy: { cells: [7] },
};
const CALM = 60; // looks straight ahead when the pointer is this close

const position = (cell: number) => `${(cell % 3) * 50}% ${Math.floor(cell / 3) * 50}%`;

export function RokiSprite({ mood, still }: { mood: RokiMood; still: boolean }) {
  const look = useRef<HTMLDivElement>(null);
  const face = useRef<HTMLDivElement>(null);

  // Eyes and head follow the pointer.
  useEffect(() => {
    let raf = 0;
    let shown = 4;
    let px = 0;
    let py = 0;
    const update = () => {
      raf = 0;
      const el = look.current;
      if (!el) return;
      const box = el.getBoundingClientRect();
      const dx = px - (box.left + box.width / 2);
      const dy = py - (box.top + box.height / 2);
      let cell = 4;
      if (Math.hypot(dx, dy) > CALM) {
        const a = Math.atan2(dy, dx);
        const col = Math.round(Math.cos(a) * 1.2);
        const row = Math.round(Math.sin(a) * 1.2);
        cell = (Math.sign(row) + 1) * 3 + Math.sign(col) + 1;
      }
      if (cell !== shown) {
        shown = cell;
        el.style.backgroundPosition = position(cell);
      }
    };
    const onPointer = (e: PointerEvent) => {
      px = e.clientX;
      py = e.clientY;
      raf ||= requestAnimationFrame(update);
    };
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("pointerdown", onPointer, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("pointerdown", onPointer);
    };
  }, []);

  // Feelings, and a blink now and then while calm.
  useEffect(() => {
    const show = (cell: number | null) => {
      if (!look.current || !face.current) return;
      face.current.style.opacity = cell === null ? "0" : "1";
      look.current.style.opacity = cell === null ? "1" : "0";
      if (cell !== null) face.current.style.backgroundPosition = position(cell);
    };
    const { cells, every } = FACES[mood];
    show(cells[0] ?? null);
    if (still) return;

    let timer: ReturnType<typeof setTimeout> | undefined;
    if (every) {
      let n = 0;
      const id = setInterval(() => show(cells[++n % cells.length]), every);
      return () => clearInterval(id);
    }
    if (mood === "idle") {
      const blinkSoon = () => {
        timer = setTimeout(() => {
          show(BLINK);
          timer = setTimeout(() => {
            show(null);
            blinkSoon();
          }, 130);
        }, 2200 + Math.random() * 3600);
      };
      blinkSoon();
    }
    return () => clearTimeout(timer);
  }, [mood, still]);

  return (
    <div aria-hidden="true" className={`roki-body roki-${mood} absolute inset-0`}>
      <div ref={look} className="roki-sheet absolute inset-0 bg-[url(/sprites/roki/directions.webp)]" />
      <div ref={face} className="roki-sheet absolute inset-0 bg-[url(/sprites/roki/reactions.webp)] opacity-0" />
    </div>
  );
}

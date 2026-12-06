"use client";

import React from "react";
import { motion } from "motion/react";
import { Compass, Cpu, GraduationCap, Layers, MapPin } from "lucide-react";
import { CURRENTLY_WORKING_ON, PERSONAL_INFO } from "@/data/portfolio";
import { LiquidGlassCard } from "./LiquidGlassCard";

export function AboutSection() {
  return (
    <section id="about" className="relative py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5 }}
          className="mb-12 max-w-2xl"
        >
          <span className="font-display text-xs font-semibold tracking-[0.22em] text-[#00E5FF] uppercase">
            01 · Digital Identity
          </span>
          <h2 className="font-display mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            About Me
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Editorial Portrait Composition with Floating Glass & Subtle Scanning Light */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55 }}
            className="lg:col-span-5"
          >
            <LiquidGlassCard className="mx-auto max-w-sm rounded-3xl p-3">
              <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#0B101B]">
                <img
                  src={PERSONAL_INFO.photo}
                  alt={`Professional portrait of ${PERSONAL_INFO.fullName}`}
                  className="aspect-square w-full object-cover object-top"
                />
                {/* Subtle diagonal glass sheen */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-transparent"
                />
                <div className="border-t border-white/10 bg-[#07090F]/85 px-4 py-3 backdrop-blur-md">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-white">{PERSONAL_INFO.fullName}</span>
                    <span className="inline-flex items-center gap-1 text-[#00E5FF]">
                      <MapPin className="h-3 w-3" />
                      {PERSONAL_INFO.location}
                    </span>
                  </div>
                </div>
              </div>
            </LiquidGlassCard>
          </motion.div>

          {/* Editorial Bio & Core Pillars */}
          <motion.div
            initial={{ opacity: 0, x: 18 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55 }}
            className="space-y-6 lg:col-span-7"
          >
            <div className="space-y-4 text-sm leading-relaxed text-slate-300 sm:text-base">
              {PERSONAL_INFO.aboutParagraphs.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-3">
              <div className="liquid-glass rounded-2xl p-4">
                <GraduationCap className="h-5 w-5 text-[#00E5FF]" />
                <h3 className="mt-2.5 text-sm font-semibold text-white">Academic Focus</h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">
                  B.Sc. in Computer Science &amp; Engineering at {PERSONAL_INFO.university}.
                </p>
              </div>

              <div className="liquid-glass rounded-2xl p-4">
                <Layers className="h-5 w-5 text-[#8B5CF6]" />
                <h3 className="mt-2.5 text-sm font-semibold text-white">AI Data Practice</h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">
                  Practical part-time experience in AI data annotation and image labeling.
                </p>
              </div>

              <div className="liquid-glass rounded-2xl p-4">
                <Cpu className="h-5 w-5 text-[#00E5FF]" />
                <h3 className="mt-2.5 text-sm font-semibold text-white">Growth Mindset</h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">
                  Analytical problem-solving, software development, and continuous learning.
                </p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Currently Working On */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5 }}
          className="liquid-glass mt-14 rounded-3xl p-6 sm:p-8"
        >
          <div className="flex items-center gap-2.5">
            <Compass className="h-5 w-5 text-[#00E5FF]" />
            <h3 className="font-display text-lg font-bold text-white">Currently Working On</h3>
          </div>
          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
            {CURRENTLY_WORKING_ON.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-white/10 bg-[#07090F]/60 p-4"
              >
                <div className="text-sm font-semibold text-white">{item.title}</div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{item.detail}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}

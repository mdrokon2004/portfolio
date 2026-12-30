import React from "react";
import type { ProjectItem } from "@/data/portfolio";

/** Real screenshot when the project has one, otherwise a clearly labelled drawing. */
export function ProjectPreview({ project }: { project: ProjectItem }) {
  if (project.image) {
    return (
      <div className="project-shot relative aspect-[16/9] overflow-hidden rounded-xl border border-white/10 bg-[#0E1520]">
        <img
          src={project.image.src}
          alt={project.image.alt}
          width={1000}
          height={563}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover object-top"
        />
      </div>
    );
  }

  return (
    <div className="project-shot relative aspect-[16/9] overflow-hidden rounded-xl border border-white/10 bg-gradient-to-br from-[#0d1526] via-[#11182a] to-[#0a0d18]">
      <Drawing type={project.previewType} />
      <span className="absolute top-3 left-3 rounded-md border border-white/15 bg-black/40 px-2 py-0.5 text-[10px] text-[#cbd5e1]">
        Illustration
      </span>
    </div>
  );
}

function Drawing({ type }: { type: ProjectItem["previewType"] }) {
  const common = {
    viewBox: "0 0 400 225",
    className: "h-full w-full",
    "aria-hidden": true,
    fill: "none",
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  if (type === "network") {
    const nodes = [[70, 150], [165, 75], [250, 160], [335, 85]];
    const route = "M70 150L165 75L250 160L335 85";
    return (
      <svg {...common}>
        <path d={`${route}M165 75L335 85M70 150L250 160`} stroke="#A566FF" strokeOpacity=".45" strokeWidth="1.5" />
        <path d={route} stroke="#00DDF5" strokeWidth="2.5" className="packet-line" />
        {nodes.map(([x, y]) => (
          <g key={x} transform={`translate(${x} ${y})`}>
            <circle r="24" fill="#0E1520" stroke="#00DDF5" strokeWidth="1.8" />
            <path d="M-11 0H11M0 -11V11M7 -4L11 0L7 4M-7 -4L-11 0L-7 4M-4 -7L0 -11L4 -7M-4 7L0 11L4 7" stroke="#e2f8ff" strokeWidth="1.8" />
          </g>
        ))}
      </svg>
    );
  }

  if (type === "lost-found") {
    const steps = ["Report", "Search", "Claim"];
    const icons = [
      "M-9 -12H9V12H-9ZM-4 -5H4M-4 0H4M-4 5H1",
      "M-3 -3m-8 0a8 8 0 1 0 16 0a8 8 0 1 0 -16 0M4 4L12 12",
      "M-11 1L-3 9L12 -8",
    ];
    return (
      <svg {...common}>
        <path d="M100 105H300" stroke="#00DDF5" strokeWidth="2.5" className="packet-line" />
        {steps.map((s, i) => (
          <g key={s} transform={`translate(${80 + i * 120} 105)`}>
            <circle r="34" fill="#0E1520" stroke={i === 1 ? "#A566FF" : "#00DDF5"} strokeWidth="1.8" />
            <path d={icons[i]} stroke="#e2f8ff" strokeWidth="2.4" />
            <text y="62" textAnchor="middle" fill="#cbd5e1" fontSize="14">{s}</text>
          </g>
        ))}
      </svg>
    );
  }

  // Linked records, for the C data-structures project
  return (
    <svg {...common}>
      <path d="M125 112H275" stroke="#A566FF" strokeWidth="2.5" className="packet-line" />
      {[80, 200, 320].map((x, i) => (
        <g key={x} transform={`translate(${x} 112)`}>
          <rect x="-44" y="-42" width="88" height="84" rx="12" fill="#0E1520" stroke={i === 1 ? "#00DDF5" : "#A566FF"} strokeWidth="1.8" />
          <path d="M-6 -30H6V-22H14V-10H6V-2H-6V-10H-14V-22H-6Z" fill="#00DDF5" fillOpacity=".85" />
          <path d="M-26 14H26M-26 26H10" stroke="#94a3b8" strokeWidth="3" />
        </g>
      ))}
    </svg>
  );
}

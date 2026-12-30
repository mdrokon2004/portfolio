import React from "react";

const BALLS: [number, number, number, string][] = [
  [172, 226, 30, "c"], [232, 232, 26, "v"], [200, 178, 34, "v"], [146, 182, 22, "d"],
  [256, 188, 24, "c"], [204, 128, 22, "c"], [166, 138, 18, "v"], [240, 146, 17, "d"], [206, 270, 20, "d"],
];

/** A still drawing of the cube: shown while 3D loads, and kept when 3D is not available. */
export function CubeFallback() {
  return (
    <svg viewBox="0 0 400 400" className="h-full w-full" role="img" aria-label="Glass cube holding cyan and purple spheres">
      <defs>
        {[["c", "#b8f7ff", "#00c2dc", "#04394a"], ["v", "#eedcff", "#9a55f5", "#2b1058"], ["d", "#c6d6ee", "#33445f", "#0b1220"]].map(
          ([id, a, b, c]) => (
            <radialGradient key={id} id={`cube-${id}`} cx=".34" cy=".28" r=".85">
              <stop offset="0" stopColor={a} />
              <stop offset=".35" stopColor={b} />
              <stop offset="1" stopColor={c} />
            </radialGradient>
          )
        )}
        <linearGradient id="cube-edge" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#00DDF5" />
          <stop offset="1" stopColor="#A566FF" />
        </linearGradient>
      </defs>
      <ellipse cx="200" cy="362" rx="120" ry="14" fill="#A566FF" opacity=".13" />
      <g fill="none" stroke="url(#cube-edge)" strokeWidth="1.5" opacity=".35">
        <path d="M200 200V48M200 200L68 276M200 200L332 276" />
      </g>
      {BALLS.map(([x, y, r, c]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill={`url(#cube-${c})`} />
      ))}
      <g stroke="url(#cube-edge)" strokeWidth="2.5" strokeLinejoin="round">
        <path d="M200 48L332 124V276L200 352L68 276V124Z" fill="#9be9ff" fillOpacity=".05" />
        <path d="M68 124L200 200L332 124M200 200V352" fill="none" />
      </g>
      <path d="M84 142L128 167V210L84 185Z" fill="#fff" opacity=".07" />
    </svg>
  );
}

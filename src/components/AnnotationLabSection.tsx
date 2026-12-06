"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Download,
  Eye,
  EyeOff,
  Maximize2,
  Minimize2,
  Redo2,
  RotateCcw,
  Trash2,
  Undo2,
  Upload,
} from "lucide-react";

interface BoundingBox {
  id: string;
  label: string;
  // Normalized coordinates [0..1] so annotations stay accurate on any viewport resize
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
}

const CATEGORIES: { label: string; color: string }[] = [
  { label: "Vehicle", color: "#00E5FF" },
  { label: "Pedestrian", color: "#8B5CF6" },
  { label: "Traffic Signal", color: "#F59E0B" },
  { label: "Device / Object", color: "#10B981" },
];

type SampleKey = "street" | "workspace";

function generateSyntheticScene(key: SampleKey): string {
  const canvas = document.createElement("canvas");
  canvas.width = 960;
  canvas.height = 540;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  if (key === "street") {
    const sky = ctx.createLinearGradient(0, 0, 0, 320);
    sky.addColorStop(0, "#0F172A");
    sky.addColorStop(1, "#1E293B");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 960, 320);

    // Road
    ctx.fillStyle = "#0B101B";
    ctx.fillRect(0, 320, 960, 220);
    ctx.strokeStyle = "#475569";
    ctx.setLineDash([28, 22]);
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 430);
    ctx.lineTo(960, 430);
    ctx.stroke();
    ctx.setLineDash([]);

    // Buildings
    ctx.fillStyle = "#1E293B";
    ctx.fillRect(40, 120, 120, 200);
    ctx.fillRect(190, 80, 150, 240);
    ctx.fillRect(680, 100, 180, 220);

    // Car 1
    ctx.fillStyle = "#38BDF8";
    ctx.fillRect(140, 345, 190, 62);
    ctx.fillStyle = "#0284C7";
    ctx.fillRect(180, 315, 105, 34);
    ctx.fillStyle = "#0F172A";
    ctx.beginPath();
    ctx.arc(185, 412, 18, 0, Math.PI * 2);
    ctx.arc(290, 412, 18, 0, Math.PI * 2);
    ctx.fill();

    // Traffic Signal
    ctx.fillStyle = "#334155";
    ctx.fillRect(510, 175, 14, 145);
    ctx.fillStyle = "#1E293B";
    ctx.fillRect(496, 120, 42, 78);
    ctx.fillStyle = "#EF4444";
    ctx.beginPath();
    ctx.arc(517, 140, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#22C55E";
    ctx.beginPath();
    ctx.arc(517, 176, 8, 0, Math.PI * 2);
    ctx.fill();

    // Pedestrian silhouette
    ctx.fillStyle = "#A78BFA";
    ctx.beginPath();
    ctx.arc(725, 295, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(713, 312, 24, 58);
    ctx.fillRect(715, 370, 8, 32);
    ctx.fillRect(727, 370, 8, 32);
  } else {
    // Synthetic Desk Workspace
    ctx.fillStyle = "#0B101B";
    ctx.fillRect(0, 0, 960, 540);
    ctx.fillStyle = "#1E293B";
    ctx.fillRect(0, 360, 960, 180);

    // Monitor
    ctx.fillStyle = "#334155";
    ctx.fillRect(320, 110, 320, 190);
    ctx.fillStyle = "#0F172A";
    ctx.fillRect(334, 124, 292, 162);
    ctx.fillStyle = "#00E5FF";
    ctx.fillRect(360, 155, 140, 14);
    ctx.fillStyle = "#8B5CF6";
    ctx.fillRect(360, 185, 210, 10);
    ctx.fillStyle = "#475569";
    ctx.fillRect(465, 300, 30, 60);

    // Keyboard
    ctx.fillStyle = "#475569";
    ctx.fillRect(340, 395, 280, 44);

    // Mug
    ctx.fillStyle = "#38BDF8";
    ctx.fillRect(710, 315, 58, 72);
  }

  return canvas.toDataURL("image/png");
}

const INITIAL_BOXES: Record<SampleKey, BoundingBox[]> = {
  street: [
    { id: "b1", label: "Vehicle", x: 0.14, y: 0.58, w: 0.21, h: 0.22, color: "#00E5FF" },
    { id: "b2", label: "Traffic Signal", x: 0.51, y: 0.22, w: 0.055, h: 0.16, color: "#F59E0B" },
    { id: "b3", label: "Pedestrian", x: 0.73, y: 0.51, w: 0.055, h: 0.24, color: "#8B5CF6" },
  ],
  workspace: [
    { id: "w1", label: "Device / Object", x: 0.33, y: 0.2, w: 0.34, h: 0.46, color: "#10B981" },
    { id: "w2", label: "Device / Object", x: 0.35, y: 0.72, w: 0.3, h: 0.1, color: "#00E5FF" },
  ],
};

export function AnnotationLabSection() {
  const [sampleKey, setSampleKey] = useState<SampleKey>("street");
  const [imageSrc, setImageSrc] = useState<string>("");
  const [isCustomImage, setIsCustomImage] = useState(false);
  const [boxes, setBoxes] = useState<BoundingBox[]>(INITIAL_BOXES.street);
  const [history, setHistory] = useState<BoundingBox[][]>([INITIAL_BOXES.street]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState(CATEGORIES[0]);
  const [selectedBoxId, setSelectedBoxId] = useState<string | null>(null);
  const [showAnnotations, setShowAnnotations] = useState(true);
  const [fullscreen, setFullscreen] = useState(false);

  const [drawing, setDrawing] = useState<{
    startX: number;
    startY: number;
    curX: number;
    curY: number;
  } | null>(null);

  const stageRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isCustomImage) {
      setImageSrc(generateSyntheticScene(sampleKey));
    }
  }, [sampleKey, isCustomImage]);

  const commitBoxes = (nextBoxes: BoundingBox[]) => {
    const sliced = history.slice(0, historyIndex + 1);
    const nextHistory = [...sliced, nextBoxes];
    setHistory(nextHistory);
    setHistoryIndex(nextHistory.length - 1);
    setBoxes(nextBoxes);
  };

  const handleUndo = () => {
    if (historyIndex <= 0) return;
    const prevIdx = historyIndex - 1;
    setHistoryIndex(prevIdx);
    setBoxes(history[prevIdx]);
  };

  const handleRedo = () => {
    if (historyIndex >= history.length - 1) return;
    const nextIdx = historyIndex + 1;
    setHistoryIndex(nextIdx);
    setBoxes(history[nextIdx]);
  };

  const handleSwitchSample = (key: SampleKey) => {
    setIsCustomImage(false);
    setSampleKey(key);
    const seed = INITIAL_BOXES[key];
    setBoxes(seed);
    setHistory([seed]);
    setHistoryIndex(0);
    setSelectedBoxId(null);
  };

  const handleReset = () => {
    const seed = isCustomImage ? [] : INITIAL_BOXES[sampleKey];
    commitBoxes(seed);
    setSelectedBoxId(null);
  };

  const handleUploadImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const localUrl = URL.createObjectURL(file);
    setIsCustomImage(true);
    setImageSrc(localUrl);
    setBoxes([]);
    setHistory([[]]);
    setHistoryIndex(0);
    setSelectedBoxId(null);
  };

  const getNormalizedPoint = (clientX: number, clientY: number) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return { x: 0, y: 0 };
    const x = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    const y = Math.min(1, Math.max(0, (clientY - rect.top) / rect.height));
    return { x, y };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!showAnnotations) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = getNormalizedPoint(e.clientX, e.clientY);
    setDrawing({ startX: pt.x, startY: pt.y, curX: pt.x, curY: pt.y });
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!drawing) return;
    const pt = getNormalizedPoint(e.clientX, e.clientY);
    setDrawing((prev) => (prev ? { ...prev, curX: pt.x, curY: pt.y } : null));
  };

  const handlePointerUp = () => {
    if (!drawing) return;
    const x = Math.min(drawing.startX, drawing.curX);
    const y = Math.min(drawing.startY, drawing.curY);
    const w = Math.abs(drawing.curX - drawing.startX);
    const h = Math.abs(drawing.curY - drawing.startY);
    setDrawing(null);

    if (w < 0.02 || h < 0.02) return;

    const newBox: BoundingBox = {
      id: `box-${Date.now()}`,
      label: selectedCategory.label,
      x: Number(x.toFixed(4)),
      y: Number(y.toFixed(4)),
      w: Number(w.toFixed(4)),
      h: Number(h.toFixed(4)),
      color: selectedCategory.color,
    };
    commitBoxes([...boxes, newBox]);
    setSelectedBoxId(newBox.id);
  };

  const handleDeleteBox = (id: string) => {
    commitBoxes(boxes.filter((b) => b.id !== id));
    if (selectedBoxId === id) setSelectedBoxId(null);
  };

  const handleChangeBoxLabel = (id: string, label: string) => {
    const cat = CATEGORIES.find((c) => c.label === label) ?? CATEGORIES[0];
    commitBoxes(
      boxes.map((b) => (b.id === id ? { ...b, label: cat.label, color: cat.color } : b))
    );
  };

  const handleExportJson = () => {
    const payload = {
      tool: "ROKON.DEV Interactive Annotation Lab (Demo)",
      source: isCustomImage ? "local-visitor-image" : `synthetic-${sampleKey}`,
      exportedAt: new Date().toISOString(),
      coordinateFormat: "normalized [0..1] (x, y, width, height)",
      annotations: boxes.map(({ id, label, x, y, w, h }) => ({
        id,
        category: label,
        bbox: { x, y, width: w, height: h },
      })),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `annotations-${sampleKey}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section id="ai-lab" className="relative py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <span className="font-display text-xs font-semibold tracking-[0.22em] text-[#00E5FF] uppercase">
              05 · Interactive AI Annotation Lab
            </span>
            <h2 className="font-display mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Annotation Playground
            </h2>
            <p className="mt-2 text-sm text-slate-300">
              Interactive bounding-box demonstration (manual annotation workflow — not automated AI
              object detection). All uploaded images are processed 100% locally in your browser.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-[#00E5FF]/35 bg-[#00E5FF]/10 px-3.5 py-1.5 font-mono text-xs font-semibold text-[#00E5FF]">
              Annotations: {boxes.length}
            </span>
            <button
              type="button"
              onClick={() => setShowAnnotations((s) => !s)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#151B28] px-3.5 py-1.5 text-xs font-medium text-slate-200 transition hover:border-[#00E5FF]/40"
            >
              {showAnnotations ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              {showAnnotations ? "View Original" : "Show Annotated"}
            </button>
            <button
              type="button"
              onClick={() => setFullscreen((f) => !f)}
              aria-label={fullscreen ? "Exit fullscreen workspace" : "Enter fullscreen workspace"}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#151B28] px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-[#00E5FF]/40"
            >
              {fullscreen ? (
                <Minimize2 className="h-3.5 w-3.5" />
              ) : (
                <Maximize2 className="h-3.5 w-3.5" />
              )}
              <span className="hidden sm:inline">{fullscreen ? "Exit" : "Fullscreen"}</span>
            </button>
          </div>
        </div>

        <div
          className={`glass-panel rounded-3xl p-4 sm:p-6 ${
            fullscreen ? "fixed inset-3 z-[75] overflow-y-auto bg-[#07090F]/98" : ""
          }`}
        >
          {/* Toolbar */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
            {/* Sample & Upload Controls */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleSwitchSample("street")}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  !isCustomImage && sampleKey === "street"
                    ? "bg-[#00E5FF] text-[#07090F]"
                    : "bg-[#151B28] text-slate-300 hover:bg-white/10"
                }`}
              >
                Street Scene
              </button>
              <button
                type="button"
                onClick={() => handleSwitchSample("workspace")}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  !isCustomImage && sampleKey === "workspace"
                    ? "bg-[#00E5FF] text-[#07090F]"
                    : "bg-[#151B28] text-slate-300 hover:bg-white/10"
                }`}
              >
                Workspace
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleUploadImage}
                className="sr-only"
                aria-label="Upload local image for annotation"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#151B28] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-[#00E5FF]/50"
              >
                <Upload className="h-3.5 w-3.5 text-[#00E5FF]" />
                Local Image
              </button>
            </div>

            {/* Category Selector */}
            <div className="flex flex-wrap items-center gap-1.5">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.label}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                    selectedCategory.label === cat.label
                      ? "border-white/50 bg-white/15 text-white"
                      : "border-white/10 bg-[#07090F]/70 text-slate-300"
                  }`}
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: cat.color }}
                  />
                  {cat.label}
                </button>
              ))}
            </div>

            {/* History & Export */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleUndo}
                disabled={historyIndex <= 0}
                aria-label="Undo annotation"
                className="rounded-lg border border-white/10 bg-[#151B28] p-1.5 text-slate-200 disabled:opacity-40"
              >
                <Undo2 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleRedo}
                disabled={historyIndex >= history.length - 1}
                aria-label="Redo annotation"
                className="rounded-lg border border-white/10 bg-[#151B28] p-1.5 text-slate-200 disabled:opacity-40"
              >
                <Redo2 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-[#151B28] px-2.5 py-1.5 text-xs text-slate-200 hover:border-white/25"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
              <button
                type="button"
                onClick={handleExportJson}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#8B5CF6] px-3 py-1.5 text-xs font-semibold text-white transition hover:brightness-110"
              >
                <Download className="h-3.5 w-3.5" />
                Export JSON
              </button>
            </div>
          </div>

          {/* Interactive Canvas & Box List */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <div
                ref={stageRef}
                data-no-custom-cursor="true"
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                className="relative aspect-video w-full touch-none overflow-hidden rounded-2xl border border-white/15 bg-[#07090F] select-none cursor-crosshair"
              >
                {imageSrc && (
                  <img
                    src={imageSrc}
                    alt="Annotation workspace canvas"
                    draggable={false}
                    className="h-full w-full object-cover"
                  />
                )}

                {/* Existing Bounding Boxes */}
                {showAnnotations &&
                  boxes.map((box) => {
                    const isSelected = box.id === selectedBoxId;
                    return (
                      <div
                        key={box.id}
                        onPointerDown={(e) => {
                          e.stopPropagation();
                          setSelectedBoxId(box.id);
                        }}
                        style={{
                          left: `${box.x * 100}%`,
                          top: `${box.y * 100}%`,
                          width: `${box.w * 100}%`,
                          height: `${box.h * 100}%`,
                          borderColor: box.color,
                          backgroundColor: isSelected ? `${box.color}22` : `${box.color}10`,
                        }}
                        className="absolute border-2 transition-colors"
                      >
                        <span
                          style={{ backgroundColor: box.color }}
                          className="absolute -top-5 left-0 rounded px-1.5 py-0.5 text-[10px] font-bold text-[#07090F] whitespace-nowrap"
                        >
                          {box.label}
                        </span>
                      </div>
                    );
                  })}

                {/* Active Drawing Box */}
                {drawing && showAnnotations && (
                  <div
                    style={{
                      left: `${Math.min(drawing.startX, drawing.curX) * 100}%`,
                      top: `${Math.min(drawing.startY, drawing.curY) * 100}%`,
                      width: `${Math.abs(drawing.curX - drawing.startX) * 100}%`,
                      height: `${Math.abs(drawing.curY - drawing.startY) * 100}%`,
                      borderColor: selectedCategory.color,
                      backgroundColor: `${selectedCategory.color}22`,
                    }}
                    className="pointer-events-none absolute border-2 border-dashed"
                  />
                )}
              </div>
              <p className="mt-2.5 text-xs text-slate-400">
                Click and drag (or touch and drag on mobile) on the image to draw a bounding box
                with the selected category.
              </p>
            </div>

            {/* Annotation Inspector Panel */}
            <div className="flex flex-col rounded-2xl border border-white/10 bg-[#07090F]/80 p-4 lg:col-span-4">
              <h3 className="font-display text-sm font-bold text-white">
                Bounding Boxes ({boxes.length})
              </h3>
              <div className="mt-3 max-h-72 flex-1 space-y-2 overflow-y-auto pr-1">
                {boxes.length === 0 ? (
                  <p className="py-6 text-center text-xs text-slate-400">
                    No annotations yet. Draw a box on the image to begin.
                  </p>
                ) : (
                  boxes.map((box, index) => (
                    <div
                      key={box.id}
                      onClick={() => setSelectedBoxId(box.id)}
                      className={`flex items-center justify-between gap-2 rounded-xl border p-2.5 text-xs transition ${
                        selectedBoxId === box.id
                          ? "border-[#00E5FF] bg-[#151B28]"
                          : "border-white/10 bg-[#151B28]/50"
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span
                            className="h-2.5 w-2.5 shrink-0 rounded-full"
                            style={{ backgroundColor: box.color }}
                          />
                          <select
                            aria-label={`Category for box ${index + 1}`}
                            value={box.label}
                            onChange={(e) => handleChangeBoxLabel(box.id, e.target.value)}
                            className="w-full rounded bg-[#07090F] px-1.5 py-0.5 text-xs text-white focus:outline-none"
                          >
                            {CATEGORIES.map((c) => (
                              <option key={c.label} value={c.label}>
                                {c.label}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="mt-1 font-mono text-[10px] text-slate-400">
                          x:{box.x.toFixed(2)} y:{box.y.toFixed(2)} w:{box.w.toFixed(2)} h:
                          {box.h.toFixed(2)}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteBox(box.id);
                        }}
                        aria-label={`Delete box ${index + 1}`}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-red-500/15 hover:text-red-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

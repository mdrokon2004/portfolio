export type RokiSound = "hello" | "pet" | "munch" | "chime" | "win";

/** [frequency, start, length] notes, made in the browser so there are no audio files. */
const TUNES: Record<RokiSound, [number, number, number][]> = {
  hello: [[520, 0, 0.1], [780, 0.09, 0.16]],
  pet: [[620, 0, 0.1], [740, 0.08, 0.18]],
  munch: [[210, 0, 0.06], [180, 0.14, 0.06], [220, 0.28, 0.06]],
  chime: [[720, 0, 0.14]],
  win: [[523, 0, 0.12], [659, 0.09, 0.12], [784, 0.18, 0.22]],
};

let ctx: AudioContext | null = null;

export function playRokiSound(name: RokiSound) {
  try {
    ctx ??= new AudioContext();
    void ctx.resume();
    for (const [freq, at, length] of TUNES[name]) {
      const start = ctx.currentTime + at;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = name === "munch" ? "triangle" : "sine";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.05, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + length);
      osc.connect(gain).connect(ctx.destination);
      osc.start(start);
      osc.stop(start + length);
    }
  } catch {
    // Sound is optional
  }
}

import { useEffect, useRef } from "react";

// EDIT HERE: look and feel of the animation.
const SPACING = 9; // px between dots
const CLUSTER_SIZE = [340, 760]; // px, smallest and largest swells that shape the clusters
const BLANK_SPACE = 0.2; // higher leaves more blank space (0 is about half the page)
const WAVE_SPEED = 230; // px per second
const WAVE_WIDTH = 150; // px, half the width of the lit band
const WAVE_EVERY = 5.5; // seconds between waves
const COLORS = [ // front of the wave to back, as r, g, b
  [45, 95, 255],
  [240, 110, 175],
  [255, 170, 20],
];

const SHADES = 16;
const GLOW_SCALE = 0.25; // the glow is blurry, so drawing it small looks the same and is much faster

const random = (min: number, max: number) => min + Math.random() * (max - min);

// Each shape is drawn once and stamped, far cheaper than canvas shadows.
function radialSprite(size: number, stops: [number, string][]) {
  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = size;
  const ctx = sprite.getContext("2d")!;
  const r = size / 2;
  const gradient = ctx.createRadialGradient(r, r, 0, r, r, r);
  for (const [offset, color] of stops) gradient.addColorStop(offset, color);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  return sprite;
}

function createShades() {
  return Array.from({ length: SHADES }, (_, i) => {
    const position = (i / (SHADES - 1)) * (COLORS.length - 1);
    const from = Math.min(Math.floor(position), COLORS.length - 2);
    const color = COLORS[from].map((v, c) => Math.round(v + (COLORS[from + 1][c] - v) * (position - from)));
    const dark = color.map((v) => Math.round(v * 0.62));
    return {
      // Eased falloff, so the light has no visible edge.
      glow: radialSprite(16, Array.from({ length: 11 }, (_, k) => [k / 10, `rgba(${color}, ${(1 - k / 10) ** 2})`])),
      dot: radialSprite(12, [[0, `rgb(${dark})`], [0.8, `rgb(${dark})`], [1, `rgba(${dark}, 0)`]]),
    };
  });
}

// Overlapping swells in random directions make a rolling terrain. Only its high
// ground gets dots, which gives large clusters with no two outlines alike.
function createPins(width: number, height: number) {
  const swells = Array.from({ length: 14 }, (_, i) => {
    const fine = i >= 9; // small swells that only roughen the outlines
    const angle = random(0, Math.PI * 2);
    const k = (Math.PI * 2) / (fine ? random(110, 210) : random(CLUSTER_SIZE[0], CLUSTER_SIZE[1]));
    return { kx: Math.cos(angle) * k, ky: Math.sin(angle) * k, phase: random(0, Math.PI * 2), size: fine ? 0.16 : 0.47 };
  });
  const pins: { x: number; y: number }[] = [];
  const rowHeight = SPACING * 0.87;
  for (let row = 0; row * rowHeight < height; row++) {
    for (let col = 0; col * SPACING < width; col++) {
      const x = (col + (row % 2) / 2) * SPACING;
      const y = row * rowHeight;
      const terrain = swells.reduce((sum, s) => sum + s.size * Math.sin(s.kx * x + s.ky * y + s.phase), 0);
      if (Math.random() < (terrain - BLANK_SPACE) * 4) pins.push({ x, y });
    }
  }
  return pins;
}

function createCanvas(width: number, height: number, scale: number) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(width * scale);
  canvas.height = Math.ceil(height * scale);
  const ctx = canvas.getContext("2d")!;
  ctx.scale(scale, scale);
  return { canvas, ctx };
}

function stamp(ctx: CanvasRenderingContext2D, sprite: HTMLCanvasElement, x: number, y: number, size: number, alpha: number) {
  ctx.globalAlpha = alpha;
  ctx.drawImage(sprite, x - size / 2, y - size / 2, size, size);
}

// Each wave is one bent front that crosses the whole screen from its own angle.
function activeWaves(seconds: number, reach: number) {
  const waves = [];
  const lifetime = (reach * 2) / WAVE_SPEED;
  for (let i = Math.ceil((seconds - lifetime) / WAVE_EVERY); i * WAVE_EVERY <= seconds; i++) {
    const angle = i * 2.4 + Math.sin(i * 7.3) * 0.5; // about 137 degrees apart, so neighbors always differ
    waves.push({ i, cos: Math.cos(angle), sin: Math.sin(angle), front: (seconds - i * WAVE_EVERY) * WAVE_SPEED - reach });
  }
  return waves;
}

export function PinArtBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    const shades = createShades();
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0;
    let height = 0;
    let reach = 0; // how far a wave travels each side of the center
    let pins: ReturnType<typeof createPins> = [];
    let unlit = createCanvas(1, 1, 1);
    let glow = createCanvas(1, 1, 1);
    let frame = 0;

    const draw = (seconds: number) => {
      const waves = activeWaves(seconds, reach);
      const lit = [];
      for (const { x, y } of pins) {
        const u = x - width / 2;
        const v = y - height / 2;
        let light = 0;
        let offset = 0;
        for (const { i, cos, sin, front } of waves) {
          const along = u * cos + v * sin;
          const across = v * cos - u * sin;
          const bend = Math.sin(across / 210 + i * 1.7) * 70 + Math.sin(across / 85 + i) * 16;
          const distance = (along + bend - front) / WAVE_WIDTH;
          const strength = Math.exp(-distance * distance * 1.6);
          if (strength > light) {
            light = strength;
            offset = distance;
          }
        }
        if (light < 0.02) continue;
        const shade = Math.min(1, Math.max(0, 0.5 - offset * 0.75));
        lit.push({ x, y, light, shade: shades[Math.round(shade * (SHADES - 1))] });
      }

      ctx.clearRect(0, 0, width, height);
      ctx.globalAlpha = 1;
      ctx.drawImage(unlit.canvas, 0, 0, width, height);
      glow.ctx.clearRect(0, 0, width, height);
      for (const { x, y, light, shade } of lit) stamp(glow.ctx, shade.glow, x, y, 30 + light * 40, light * 0.3);
      ctx.drawImage(glow.canvas, 0, 0, glow.canvas.width / GLOW_SCALE, glow.canvas.height / GLOW_SCALE);
      for (const { x, y, light, shade } of lit) stamp(ctx, shade.dot, x, y, 1.8 + light * 3, light);
    };
    const loop = (ms: number) => {
      draw(ms / 1000);
      frame = requestAnimationFrame(loop);
    };
    const start = () => {
      cancelAnimationFrame(frame);
      // The still image shows a wave halfway across.
      if (reducedMotion.matches) draw(reach / WAVE_SPEED);
      else frame = requestAnimationFrame(loop);
    };
    const resize = () => {
      // A hidden canvas has no size and cannot be drawn. This runs again once it is shown.
      cancelAnimationFrame(frame);
      if (!canvas.clientWidth || !canvas.clientHeight) return;
      const scale = Math.min(window.devicePixelRatio, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      reach = Math.hypot(width, height) / 2 + WAVE_WIDTH * 2;
      canvas.width = width * scale;
      canvas.height = height * scale;
      ctx.scale(scale, scale);
      pins = createPins(width, height);
      glow = createCanvas(width, height, GLOW_SCALE);
      unlit = createCanvas(width, height, scale);
      for (const { x, y } of pins) stamp(unlit.ctx, shades[0].dot, x, y, 1.8, 0.32);
      start();
    };

    // Fires once on observe, so this also does the first draw.
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    reducedMotion.addEventListener("change", start);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      reducedMotion.removeEventListener("change", start);
    };
  }, []);

  // h-lvh keeps the size fixed while mobile browser bars show and hide.
  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-lvh w-full" />;
}

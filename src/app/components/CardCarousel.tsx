import { useEffect, useRef, useState } from "react";
import type { LucideIcon } from "lucide-react";
import { Card, CardDescription, CardTitle } from "./ui/card";
import { cn } from "./ui/utils";

const TILT_DEG = 45; // how far side cards turn toward the middle
const EASE_MS = 130; // higher is slower
const DRAG_PX = 260; // drag distance that moves the ring by one card

type Item = { icon: LucideIcon; title: string; description: string };

/** Cards on a ring, like a jukebox. `position` counts cards turned and may pass either end. */
export function CardCarousel({ label, items }: { label: string; items: Item[] }) {
  const [position, setPosition] = useState(0);
  const positionRef = useRef(0);
  const targetRef = useRef(0);
  const frameRef = useRef(0);
  const dragRef = useRef<{ x: number; from: number; lastX: number; lastT: number; speed: number; moved: boolean } | null>(null);

  const count = items.length;
  const current = ((Math.round(position) % count) + count) % count;

  useEffect(() => () => cancelAnimationFrame(frameRef.current), []);

  function moveTo(next: number) {
    positionRef.current = next;
    setPosition(next);
  }

  function glideTo(target: number) {
    cancelAnimationFrame(frameRef.current);
    targetRef.current = target;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return moveTo(target);
    let last = performance.now();
    const step = (now: number) => {
      const left = target - positionRef.current;
      if (Math.abs(left) < 0.002) return moveTo(target);
      moveTo(positionRef.current + left * (1 - Math.exp(-Math.max(0, now - last) / EASE_MS)));
      last = now;
      frameRef.current = requestAnimationFrame(step);
    };
    frameRef.current = requestAnimationFrame(step);
  }

  const turn = (by: number) => glideTo(targetRef.current + by);

  function show(index: number) {
    const distance = index - targetRef.current;
    turn(distance - count * Math.round(distance / count)); // the short way around
  }

  function onPointerDown(e: React.PointerEvent) {
    if (e.button !== 0) return;
    cancelAnimationFrame(frameRef.current);
    dragRef.current = { x: e.clientX, from: positionRef.current, lastX: e.clientX, lastT: e.timeStamp, speed: 0, moved: false };
  }

  function onPointerMove(e: React.PointerEvent) {
    const drag = dragRef.current;
    if (!drag) return;
    if (!drag.moved) {
      if (Math.abs(e.clientX - drag.x) < 6) return;
      drag.moved = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    drag.speed = (e.clientX - drag.lastX) / Math.max(1, e.timeStamp - drag.lastT);
    drag.lastX = e.clientX;
    drag.lastT = e.timeStamp;
    moveTo(drag.from - (e.clientX - drag.x) / DRAG_PX);
  }

  function onPointerEnd(e: React.PointerEvent) {
    const drag = dragRef.current;
    if (!drag) return;
    dragRef.current = null;
    if (!drag.moved) {
      const card = (e.target as Element).closest<HTMLElement>("[data-index]");
      targetRef.current = Math.round(positionRef.current);
      if (e.type === "pointerup" && card) show(Number(card.dataset.index));
      else glideTo(targetRef.current);
      return;
    }
    // A quick flick moves one card even when the drag was short.
    const flick = e.timeStamp - drag.lastT < 80 && Math.abs(drag.speed) > 0.35 ? -Math.sign(drag.speed) * 0.5 : 0;
    glideTo(Math.round(positionRef.current + flick));
  }

  return (
    <div
      role="group"
      aria-roledescription="carousel"
      aria-label={label}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") turn(-1);
        if (e.key === "ArrowRight") turn(1);
      }}
    >
      <ul
        className="relative h-80 cursor-grab touch-pan-y select-none perspective-[1100px] [--radius-x:235px] active:cursor-grabbing md:h-96 md:[--radius-x:400px]"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onPointerLeave={(e) => !dragRef.current?.moved && onPointerEnd(e)}
      >
        {items.map(({ icon: Icon, title, description }, index) => {
          const angle = ((index - position) / count) * 2 * Math.PI;
          const side = Math.sin(angle);
          const depth = Math.cos(angle); // 1 at the front, -1 at the back
          return (
            <li
              key={title}
              data-index={index}
              className="absolute left-1/2 top-1/2 size-68 -translate-1/2 md:size-76"
              style={{
                transform: `translate3d(calc(var(--radius-x) * ${side}), 0, calc(var(--radius-x) * ${depth - 1})) rotateY(${-side * TILT_DEG}deg)`,
                zIndex: Math.round(depth * 100) + 100,
                opacity: Math.min(1, (depth + 1) * 0.9),
              }}
            >
              <Card className="h-full items-center justify-center gap-3 px-6 text-center [--card-base:white]">
                <div className="mb-2 flex size-14 items-center justify-center rounded-2xl bg-primary/10">
                  <Icon className="size-7 text-primary" />
                </div>
                <CardTitle className="text-lg">{title}</CardTitle>
                <CardDescription>{description}</CardDescription>
              </Card>
            </li>
          );
        })}
      </ul>

      <div className="relative mt-6 flex justify-center">
        {items.map(({ title }, index) => (
          <button
            key={title}
            type="button"
            aria-label={`Show ${title}`}
            aria-current={index === current}
            onClick={() => show(index)}
            className="group px-1 py-2"
          >
            <span
              className={cn(
                "block h-2 rounded-full transition-all duration-300 motion-reduce:transition-none",
                index === current ? "w-6 bg-gradient-to-r from-blue-600 to-cyan-500" : "w-2 bg-[#4169e1]/25 group-hover:bg-[#4169e1]/50",
              )}
            />
          </button>
        ))}
      </div>
      <p className="sr-only" aria-live="polite">{items[current].title}</p>
    </div>
  );
}

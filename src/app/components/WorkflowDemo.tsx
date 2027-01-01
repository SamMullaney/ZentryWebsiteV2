import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { cn } from "./ui/utils";
import { WORKFLOWS } from "./workflows";

const lastStep = (index: number) => WORKFLOWS[index].stepMs.length - 1;

export function WorkflowDemo() {
  // Reduced motion starts on a finished workflow. Pressing play still works.
  const [playing, setPlaying] = useState(
    () => !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [index, setIndex] = useState(0);
  const [step, setStep] = useState(playing ? 0 : lastStep(0));
  const [picked, setPicked] = useState(false);
  const tabsRef = useRef<HTMLDivElement>(null);
  const { name, stepMs, Scene } = WORKFLOWS[index];

  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => {
      if (step < lastStep(index)) return setStep(step + 1);
      setStep(0);
      if (!picked) setIndex((index + 1) % WORKFLOWS.length);
    }, stepMs[step]);
    return () => clearTimeout(timer);
  }, [playing, step, index, picked, stepMs]);

  // Keep the active tab in view on small screens, without scrolling the page itself.
  useEffect(() => {
    const tabs = tabsRef.current;
    const tab = tabs?.children[index] as HTMLElement | undefined;
    if (tabs && tab) tabs.scrollTo({ left: tab.offsetLeft - (tabs.clientWidth - tab.offsetWidth) / 2 });
  }, [index]);

  function pick(next: number) {
    setPicked(true);
    setIndex(next);
    setStep(playing ? 0 : lastStep(next));
  }

  function togglePlaying() {
    if (!playing && step === lastStep(index)) setStep(0);
    setPlaying(!playing);
  }

  return (
    <section
      aria-label="Example AI workflows"
      className="relative isolate overflow-hidden rounded-3xl border border-white bg-white/80 p-4 shadow-[0_24px_60px_-20px_rgb(65_105_225/0.4),0_1px_4px_rgb(0_0_0/0.05)]"
    >
      <div
        aria-hidden
        className="absolute -bottom-32 -right-32 -z-10 h-72 w-96 rounded-full bg-gradient-to-r from-[#2d5fff] via-[#f06eaf] to-[#ffaa14] opacity-30 blur-3xl"
      />

      <div className="mb-3 flex items-center gap-1">
        <div ref={tabsRef} className="relative flex min-w-0 flex-1 gap-0.5 overflow-x-auto [scrollbar-width:none]">
          {WORKFLOWS.map((workflow, i) => (
            <button
              key={workflow.name}
              type="button"
              aria-pressed={i === index}
              onClick={() => pick(i)}
              className={cn(
                "shrink-0 rounded-full px-2.5 py-1.5 text-[0.8125rem] whitespace-nowrap transition-colors focus-visible:outline-offset-[-2px]",
                i === index ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-[#4169e1]/10",
              )}
            >
              {workflow.name}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={togglePlaying}
          aria-label={playing ? "Pause animation" : "Play animation"}
          className="shrink-0 rounded-full p-2 text-muted-foreground transition-colors hover:bg-[#4169e1]/10"
        >
          {playing ? <Pause className="size-4" /> : <Play className="size-4" />}
        </button>
      </div>

      {/* Fixed height, so the page does not move when the workflow changes. */}
      <div key={name} className="h-[33rem] text-[0.8125rem] leading-snug animate-in fade-in duration-500 motion-reduce:animate-none sm:h-[26rem]">
        <Scene step={step} />
      </div>
      <p className="mt-3 text-center text-xs text-muted-foreground">Example workflow</p>
    </section>
  );
}

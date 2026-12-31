import { useEffect, useState } from "react";
import { Bell, CalendarCheck, Pause, Play } from "lucide-react";
import { cn } from "./ui/utils";

// Example stories, not real customers. Each one plays in five steps:
// trigger, AI question, customer reply, booking, summary for the owner.
const STORIES = [
  {
    business: "Roofing",
    customer: "Dana",
    trigger: "Missed call, 6:42 PM",
    question: "Hi, sorry we missed you! What do you need help with?",
    reply: "My roof is leaking",
    booking: "Roof inspection",
    when: "Tomorrow, 9:00 AM",
    summary: "Dana has a roof leak. Inspection booked for tomorrow at 9:00 AM.",
  },
  {
    business: "Salon",
    customer: "Maya",
    trigger: "After-hours text, 9:15 PM",
    question: "Hi Maya! We have Saturday at 11:30 AM. Want it?",
    reply: "Yes please! Cut and color",
    booking: "Cut and color",
    when: "Saturday, 11:30 AM",
    summary: "Maya is booked for Saturday. A reminder text is scheduled.",
  },
  {
    business: "Real Estate",
    customer: "Chris",
    trigger: "Website inquiry, 1:08 PM",
    question: "14 Oak Street is still available! When would you like to see it?",
    reply: "Sunday afternoon works",
    booking: "Home showing",
    when: "Sunday, 2:00 PM",
    summary: "Chris wants to see 14 Oak Street. Showing set for Sunday.",
  },
];

const LAST_STEP = 4;
const STEP_MS = [1500, 2300, 2100, 2300, 4500];

export function WorkflowDemo() {
  // Reduced motion starts on the finished story. Pressing play still works.
  const [playing, setPlaying] = useState(
    () => !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [step, setStep] = useState(playing ? 0 : LAST_STEP);
  const [storyIndex, setStoryIndex] = useState(0);
  const [picked, setPicked] = useState(false);
  const story = STORIES[storyIndex];

  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => {
      if (step < LAST_STEP) return setStep(step + 1);
      setStep(0);
      if (!picked) setStoryIndex((storyIndex + 1) % STORIES.length);
    }, STEP_MS[step]);
    return () => clearTimeout(timer);
  }, [playing, step, storyIndex, picked]);

  function pickStory(index: number) {
    setPicked(true);
    setStoryIndex(index);
    setStep(playing ? 0 : LAST_STEP);
  }

  function togglePlaying() {
    if (!playing && step === LAST_STEP) setStep(0);
    setPlaying(!playing);
  }

  // Later steps are only transparent, so nothing jumps and screen readers get the whole story.
  const appear = (at: number) =>
    cn(
      "transition-[opacity,translate,scale] duration-500 ease-[cubic-bezier(0.34,1.5,0.64,1)] motion-reduce:transition-none",
      step < at && "translate-y-3 scale-90 opacity-0 duration-0",
    );

  const deskCard = (at: number) =>
    cn(
      "min-w-0 flex-1 rounded-2xl bg-card p-3.5 transition-[opacity,scale,box-shadow] duration-500 motion-reduce:transition-none sm:flex-none",
      step < at && "scale-95 opacity-35",
      step === at
        ? "shadow-[0_16px_36px_-10px_rgb(65_105_225/0.55),0_0_0_1.5px_rgb(65_105_225/0.35)]"
        : "shadow-[0_4px_16px_-5px_rgb(0_0_0/0.13)]",
    );

  const deskIcon = (at: number) =>
    cn(
      "flex size-9 shrink-0 items-center justify-center rounded-xl",
      step === at ? "bg-gradient-to-br from-blue-600 to-cyan-500 text-white" : "bg-[#e9eeff] text-[#4169e1]",
    );

  const aiMessage = (at: number, text: string) => (
    <p className={cn("relative ml-auto w-fit max-w-[88%] rounded-2xl rounded-br-md bg-[#4169e1] px-3 py-2 text-white", appear(at))}>
      <span className={cn(step === at && playing && "animate-in fade-in fill-mode-backwards delay-700 motion-reduce:animate-none")}>
        {text}
      </span>
      {step === at && playing && (
        <span
          aria-hidden
          className="absolute left-3 top-3.5 flex gap-1 animate-out fade-out fill-mode-forwards delay-700 motion-reduce:hidden"
        >
          {[0, 1, 2].map((dot) => (
            <span key={dot} className="size-1.5 rounded-full bg-white" />
          ))}
        </span>
      )}
    </p>
  );

  return (
    <section
      aria-label="Example AI workflows"
      className="relative isolate overflow-hidden rounded-3xl border border-white bg-white/80 p-4 shadow-[0_24px_60px_-20px_rgb(65_105_225/0.4),0_1px_4px_rgb(0_0_0/0.05)]"
    >
      <div
        aria-hidden
        className="absolute -bottom-32 -right-32 -z-10 h-72 w-96 rounded-full bg-gradient-to-r from-[#2d5fff] via-[#f06eaf] to-[#ffaa14] opacity-30 blur-3xl"
      />

      <div className="mb-4 flex items-center gap-1">
        {STORIES.map(({ business }, index) => (
          <button
            key={business}
            type="button"
            aria-pressed={index === storyIndex}
            onClick={() => pickStory(index)}
            className={cn(
              "rounded-full px-3 py-1.5 text-sm whitespace-nowrap transition-colors",
              index === storyIndex ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-[#4169e1]/10",
            )}
          >
            {business}
          </button>
        ))}
        <button
          type="button"
          onClick={togglePlaying}
          aria-label={playing ? "Pause animation" : "Play animation"}
          className="ml-auto rounded-full p-2 text-muted-foreground transition-colors hover:bg-[#4169e1]/10"
        >
          {playing ? <Pause className="size-4" /> : <Play className="size-4" />}
        </button>
      </div>

      <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center xl:gap-6">
        {/* The key restarts the messages cleanly when the story changes. */}
        <div
          key={story.business}
          className="flex h-[25rem] w-60 shrink-0 flex-col gap-2 rounded-[2.1rem] border-[7px] border-primary bg-white p-3 text-[0.8125rem] leading-snug shadow-[0_20px_42px_-16px_rgb(3_2_19/0.4)]"
        >
          <div className="flex items-center gap-2.5 border-b pb-2.5">
            <span className="flex size-8 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-cyan-500 font-semibold text-white">
              {story.customer[0]}
            </span>
            <div>
              <p className="text-sm font-semibold leading-tight">{story.customer}</p>
              <p className="text-[0.6875rem] text-muted-foreground">Zentry AI is replying for you</p>
            </div>
          </div>
          <p className="mx-auto rounded-full bg-[#e9eeff] px-3 py-1 text-xs text-[#2f50c0]">{story.trigger}</p>
          {aiMessage(1, story.question)}
          <p className={cn("w-fit max-w-[88%] rounded-2xl rounded-bl-md bg-muted px-3 py-2", appear(2))}>{story.reply}</p>
          {aiMessage(3, `You're booked: ${story.when}. See you then!`)}
          <p className={cn("w-fit rounded-2xl rounded-bl-md bg-muted px-3 py-2", appear(4))}>Perfect, thank you!</p>
          <div aria-hidden className="mt-auto rounded-full border px-3 py-1.5 text-xs text-muted-foreground">
            Text message
          </div>
        </div>

        <div className="flex w-full min-w-0 gap-3 sm:w-auto sm:max-w-60 sm:flex-1 sm:flex-col sm:gap-0">
          <div className={deskCard(3)}>
            <div className="mb-2 flex items-center gap-2.5 text-sm font-semibold leading-tight">
              <span className={deskIcon(3)}>
                <CalendarCheck className="size-5" />
              </span>
              Your calendar
            </div>
            <p className="font-semibold leading-tight">{story.when}</p>
            <p className="mt-1 text-[0.8125rem] text-muted-foreground">
              {story.booking} with {story.customer}
            </p>
          </div>
          <div aria-hidden className="mx-auto hidden h-10 w-1 bg-[#e4e5ee] sm:block">
            <div
              className={cn(
                "h-full origin-top bg-gradient-to-b from-[#2d5fff] via-[#f06eaf] to-[#ffaa14] transition-[scale] duration-700 motion-reduce:transition-none",
                step < LAST_STEP && "scale-y-0",
              )}
            />
          </div>
          <div className={deskCard(4)}>
            <div className="mb-2 flex items-center gap-2.5 text-sm font-semibold leading-tight">
              <span className={deskIcon(4)}>
                <Bell className="size-5" />
              </span>
              Sent to you
            </div>
            <p className="text-[0.8125rem] leading-snug text-muted-foreground">{story.summary}</p>
          </div>
        </div>
      </div>
      <p className="mt-4 text-center text-xs text-muted-foreground">Example workflow</p>
    </section>
  );
}

import type { ReactNode } from "react";
import {
  Bell,
  CalendarCheck,
  Check,
  Clock,
  FileText,
  MessageSquare,
  PencilLine,
  Phone,
  UserPlus,
  type LucideIcon,
} from "lucide-react";
import { cn } from "./ui/utils";

// Example automations for WorkflowDemo, not real customers or results.
// Each scene draws itself from the current step. Later steps are transparent
// instead of missing, so nothing jumps and screen readers get the whole story.

type SceneProps = { step: number };
type Workflow = { name: string; stepMs: number[]; Scene: (props: SceneProps) => ReactNode };

const CARD = "rounded-2xl bg-white p-3 shadow-[0_4px_16px_-5px_rgb(0_0_0/0.13)]";
const HOT = "shadow-[0_14px_34px_-10px_rgb(65_105_225/0.55),0_0_0_1.5px_rgb(65_105_225/0.35)]";
const SPRING = "ease-[cubic-bezier(0.34,1.5,0.64,1)]";

function Reveal({ when, className, children }: { when: boolean; className?: string; children: ReactNode }) {
  return (
    <div
      className={cn(
        "transition-[opacity,translate,scale] duration-500 motion-reduce:transition-none",
        SPRING,
        !when && "translate-y-3 scale-95 opacity-0",
        className,
      )}
    >
      {children}
    </div>
  );
}

function Bubble({ when, from, children }: { when: boolean; from: "ai" | "customer"; children: ReactNode }) {
  return (
    <Reveal
      when={when}
      className={cn(
        "w-fit max-w-[90%] rounded-2xl px-3 py-2",
        from === "ai" ? "ml-auto rounded-br-md bg-[#4169e1] text-white" : "rounded-bl-md bg-muted",
      )}
    >
      {children}
    </Reveal>
  );
}

function IconTile({ icon: Icon, small, className }: { icon: LucideIcon; small?: boolean; className?: string }) {
  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center bg-[#e9eeff] text-[#4169e1]",
        small ? "size-6.5 rounded-lg" : "size-9 rounded-xl",
        className,
      )}
    >
      <Icon className={small ? "size-3.5" : "size-4.5"} />
    </span>
  );
}

function ZentryTile() {
  return (
    <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-cyan-500 text-base font-bold text-white">
      Z
    </span>
  );
}

function Tag({ tone = "blue", children }: { tone?: "blue" | "red" | "green" | "gold"; children: ReactNode }) {
  const tones = {
    blue: "bg-[#e9eeff] text-[#2f50c0]",
    red: "bg-[#ffe6ea] text-[#b3263f]",
    green: "bg-[#def7e8] text-[#12713c]",
    gold: "bg-[#fff0d2] text-[#8a5a00]",
  };
  return <span className={cn("rounded-full px-2.5 py-0.5 text-[0.71875rem] whitespace-nowrap", tones[tone])}>{children}</span>;
}

/** A tile, a title and a detail line. */
function Line({ tile, title, detail, end }: { tile: ReactNode; title: string; detail: string; end?: ReactNode }) {
  return (
    <div className="flex items-center gap-2.5">
      {tile}
      <div className="min-w-0 flex-1">
        <p className="font-semibold leading-tight">{title}</p>
        <p className="mt-0.5 text-muted-foreground">{detail}</p>
      </div>
      {end}
    </div>
  );
}

function Texts({ step }: SceneProps) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 sm:flex-row">
      <div className="flex h-[22.5rem] w-58 shrink-0 flex-col gap-2 rounded-[2.1rem] border-[7px] border-primary bg-white p-3 shadow-[0_20px_42px_-16px_rgb(3_2_19/0.4)] sm:h-full">
        <div className="flex items-center gap-2.5 border-b pb-2.5">
          <span className="flex size-8 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-cyan-500 font-semibold text-white">
            D
          </span>
          <div>
            <p className="text-sm font-semibold leading-tight">Dana</p>
            <p className="text-[0.6875rem] text-muted-foreground">Zentry AI is replying for you</p>
          </div>
        </div>
        <div className="mx-auto">
          <Tag>Missed call, 6:42 PM</Tag>
        </div>
        <Bubble when={step >= 1} from="ai">Hi, sorry we missed you! What do you need help with?</Bubble>
        <Bubble when={step >= 2} from="customer">My roof is leaking</Bubble>
        <Bubble when={step >= 3} from="ai">You're booked: Tomorrow, 9:00 AM. See you then!</Bubble>
        <Bubble when={step >= 4} from="customer">Perfect, thank you!</Bubble>
        <div aria-hidden className="mt-auto hidden rounded-full border px-3 py-1.5 text-xs text-muted-foreground sm:block">
          Text message
        </div>
      </div>
      <div className="flex w-full min-w-0 gap-3 sm:w-auto sm:flex-1 sm:flex-col">
        <Reveal when={step >= 3} className={cn(CARD, "flex-1 sm:flex-none")}>
          <Line tile={<IconTile icon={CalendarCheck} className="max-sm:hidden" />} title="Your calendar" detail="Roof inspection, tomorrow 9:00 AM" />
        </Reveal>
        <Reveal when={step >= 4} className={cn(CARD, HOT, "flex-1 sm:flex-none")}>
          <Line tile={<IconTile icon={Bell} className="max-sm:hidden" />} title="Sent to you" detail="Dana has a roof leak. Inspection booked." />
        </Reveal>
      </div>
    </div>
  );
}

const CALL_STATUS = ["Incoming call", "On call, 0:04", "On call, 0:08", "On call, 0:15", "On call, 0:19", "Call ended, 0:24"];
const WAVE = Array.from({ length: 17 }, (_, i) => 0.35 + 0.6 * Math.abs(Math.sin(i * 1.7)));

function VoiceAI({ step }: SceneProps) {
  const talking = step >= 1 && step <= 4;
  return (
    <div className="flex h-full flex-col justify-center gap-4 sm:flex-row sm:items-center">
      <div className="flex h-52 shrink-0 flex-col items-center rounded-[2.1rem] border-[7px] border-primary bg-gradient-to-br from-[#0b1030] via-[#1b2a6b] to-[#5b3b86] p-3 text-center text-white shadow-[0_20px_42px_-16px_rgb(3_2_19/0.4)] sm:h-full sm:w-54 sm:py-6">
        <div className="relative mb-2 sm:mb-3">
          {step < 5 && <span aria-hidden className="absolute inset-0 animate-ping rounded-full bg-[#6ea0ff]/40 motion-reduce:hidden" />}
          <span className="relative flex size-12 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-cyan-500 text-xl font-semibold sm:size-18 sm:text-3xl">
            D
          </span>
        </div>
        <p className="text-lg font-semibold leading-tight">Dana Miller</p>
        <p className="text-[#cdd5ff]">{CALL_STATUS[step]}</p>
        <div aria-hidden className="my-auto flex h-11 items-center gap-1 sm:h-16">
          {WAVE.map((height, i) => (
            <span
              key={i}
              style={{ "--wave": height, animationDelay: `${i * -0.23}s` } as React.CSSProperties}
              className={cn(
                "h-full w-[5px] rounded-full bg-gradient-to-b from-[#7fb0ff] via-[#f06eaf] to-[#ffc24d]",
                talking ? "animate-voice motion-reduce:animate-none motion-reduce:scale-y-(--wave)" : "scale-y-[0.08]",
              )}
            />
          ))}
        </div>
        <p className="text-[#cdd5ff]">Answered by Zentry AI</p>
        <span aria-hidden className="mt-3 hidden size-12 items-center justify-center rounded-full bg-[#ef4056] sm:flex">
          <Phone className="size-5 rotate-[135deg]" />
        </span>
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-2 max-sm:flex-none">
        <Bubble when={step >= 1} from="ai">Thanks for calling! How can I help today?</Bubble>
        <Bubble when={step >= 2} from="customer">Hi, my roof is leaking.</Bubble>
        <Bubble when={step >= 3} from="ai">I'm sorry to hear that. We can come tomorrow at 9. Does that work?</Bubble>
        <Bubble when={step >= 4} from="customer">That's perfect.</Bubble>
        <Reveal when={step >= 5} className={cn(CARD, HOT)}>
          <Line tile={<IconTile icon={CalendarCheck} />} title="Inspection booked" detail="Tomorrow, 9:00 AM" />
        </Reveal>
      </div>
    </div>
  );
}

const CRM_LOG = [
  { at: 0, icon: UserPlus, text: "Lead created from phone call", time: "6:42 PM" },
  { at: 1, icon: PencilLine, text: "Details filled in from the call", time: "6:43 PM" },
  { at: 2, icon: MessageSquare, text: "Follow-up text sent", time: "6:43 PM" },
  { at: 3, icon: Check, text: "Inspection booked", time: "6:45 PM" },
];

function Crm({ step }: SceneProps) {
  const column = [0, 0, 1, 2][step];
  return (
    <div className="flex h-full flex-col justify-center gap-3">
      <div className="relative grid h-54 grid-cols-3 gap-2.5">
        {["New lead", "Contacted", "Booked"].map((name) => (
          <div key={name} className="flex flex-col justify-between rounded-2xl bg-[#eef0f7] p-2.5 text-xs font-semibold">
            {name}
            <span aria-hidden className="h-9 rounded-xl bg-white/60" />
          </div>
        ))}
        <div
          style={{ translate: `calc(${column} * (100% + 1.5rem))` }}
          className={cn(
            CARD,
            HOT,
            "absolute left-[0.4375rem] top-9 h-29 w-[calc((100%-1.25rem)/3-0.875rem)] p-2 transition-[translate] sm:p-2.5 duration-900 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
          )}
        >
          <p className="font-semibold leading-tight">Dana Miller</p>
          {["Roof leak", "2 stories", "Mornings"].map((detail, i) => (
            <p
              key={detail}
              style={{ transitionDelay: `${i * 350}ms` }}
              className={cn(
                "mt-1 text-[0.71875rem] text-muted-foreground transition-[clip-path] duration-700 [clip-path:inset(0)] motion-reduce:transition-none sm:text-xs",
                step < 1 && "[clip-path:inset(0_100%_0_0)]",
              )}
            >
              {detail}
            </p>
          ))}
        </div>
      </div>
      <div className="flex flex-col gap-1.5">
        {CRM_LOG.map(({ at, icon, text, time }) => (
          <Reveal key={text} when={step >= at} className="flex items-center gap-2.5 rounded-xl bg-white px-2.5 py-1.5 shadow-[0_2px_9px_rgb(0_0_0/0.05)]">
            <IconTile icon={icon} small />
            {text}
            <span className="ml-auto text-xs whitespace-nowrap text-muted-foreground">{time}</span>
          </Reveal>
        ))}
      </div>
    </div>
  );
}

// `before` and `after` are row positions, before and after sorting.
const EMAILS = [
  { from: "Supply Co.", subject: "January prices", tag: "Vendor", tone: "blue", before: 0, after: 1 },
  { from: "Weekly Deals", subject: "Weekend sale", tag: "Promo", tone: "gold", before: 1, after: 3 },
  { from: "Dana Miller", subject: "Water coming in!", tag: "Urgent", tone: "red", before: 2, after: 0 },
  { from: "Jordan Lee", subject: "Gutter quote?", tag: "New lead", tone: "green", before: 3, after: 2 },
] as const;

function Inbox({ step }: SceneProps) {
  return (
    <div className="flex h-full flex-col justify-center gap-3">
      <div className="relative h-58">
        {EMAILS.map(({ from, subject, tag, tone, before, after }) => (
          <div
            key={from}
            style={{ translate: `0 ${(step >= 2 ? after : before) * 3.65}rem` }}
            className={cn(CARD, "absolute inset-x-0 top-0 h-13 py-2 transition-[translate] duration-900 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none")}
          >
            <Line
              tile={<span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-[#e9eeff] font-semibold text-[#4169e1]">{from[0]}</span>}
              title={from}
              detail={subject}
              end={
                <Reveal when={step >= 1}>
                  <Tag tone={tone}>{tag}</Tag>
                </Reveal>
              }
            />
          </div>
        ))}
        {step === 1 && <ScanBeam />}
      </div>
      <Reveal when={step >= 3} className={cn(CARD, HOT)}>
        <Line tile={<ZentryTile />} title="Reply drafted to Dana" detail="Nothing is sent until you approve" />
        <p
          className={cn(
            "mt-2 text-sm transition-[clip-path] duration-1500 ease-linear [clip-path:inset(0)] motion-reduce:transition-none",
            step < 3 && "[clip-path:inset(0_100%_0_0)]",
          )}
        >
          Hi Dana, we can be there at 9:00 AM tomorrow.
        </p>
        <Reveal when={step >= 4} className="mt-2 ml-auto w-fit rounded-full bg-gradient-to-br from-blue-600 to-cyan-500 px-3.5 py-1.5 text-white">
          Approve and send
        </Reveal>
      </Reveal>
    </div>
  );
}

function ScanBeam() {
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute inset-x-0 h-11 animate-scan border-b-2 border-[#4169e1] bg-gradient-to-b from-transparent to-[#4169e1]/25 motion-reduce:hidden"
    />
  );
}

const INVOICE = [
  { label: "Vendor", value: "Supply Co." },
  { label: "Due", value: "Jan 15" },
  { label: "Total", value: "$1,240.00" },
];

function Invoices({ step }: SceneProps) {
  const found = (field: number) => step >= field + 2;
  const mark = (field: number) =>
    cn(
      "-mx-1.5 flex justify-between rounded-md px-1.5 py-1 transition-[background-color,box-shadow] duration-400",
      found(field) && "bg-[#dfe7ff] shadow-[0_0_0_1.5px_rgb(65_105_225/0.4)]",
    );
  const rule = "h-1.5 rounded-full bg-[#e6e7ee]";
  return (
    <div className="flex h-full flex-col items-center justify-center gap-5 sm:flex-row">
      <div className="relative flex h-60 w-49 shrink-0 -rotate-2 flex-col justify-between overflow-hidden rounded-lg bg-white p-4 shadow-[0_14px_34px_-12px_rgb(0_0_0/0.27)] sm:h-76">
        <p className="text-lg font-semibold tracking-wide">INVOICE</p>
        <p className={cn(mark(0), "font-semibold")}>{INVOICE[0].value}</p>
        <span className={cn(rule, "w-3/4")} />
        <span className={rule} />
        <span className={cn(rule, "w-5/6")} />
        <p className={mark(1)}>
          Due date <span className="font-semibold">{INVOICE[1].value}</span>
        </p>
        <span className={rule} />
        <p className={cn(mark(2), "text-sm font-semibold")}>
          Total <span>{INVOICE[2].value}</span>
        </p>
        {step === 1 && <ScanBeam />}
      </div>
      <div className="flex w-full min-w-0 flex-col gap-3 sm:w-auto sm:flex-1">
        <div className={CARD}>
          <div className="mb-1 flex items-center gap-2.5 font-semibold">
            <ZentryTile />
            Reading invoice
          </div>
          {INVOICE.map(({ label, value }, field) => (
            <div key={label} className="flex justify-between gap-2 border-b py-2 last:border-0 last:pb-0">
              <span className="text-muted-foreground">{label}</span>
              <Reveal when={found(field)} className="font-semibold">{value}</Reveal>
            </div>
          ))}
        </div>
        <Reveal when={step >= 5} className={cn(CARD, HOT)}>
          <Line tile={<IconTile icon={Check} />} title="Added to your books" detail="Payment reminder set" />
        </Reveal>
      </div>
    </div>
  );
}

function FollowUps({ step }: SceneProps) {
  const today = [0, 1, 2, 2, 4][step];
  return (
    <div className="flex h-full flex-col justify-center gap-2.5">
      <div className="relative mb-2 grid grid-cols-5 text-center text-xs text-muted-foreground">
        <div aria-hidden className="absolute inset-x-[10%] bottom-[7px] h-1 rounded-full bg-[#e2e4ee]">
          <div
            style={{ scale: `${today / 4} 1` }}
            className="h-full origin-left rounded-full bg-gradient-to-r from-[#2d5fff] via-[#f06eaf] to-[#ffaa14] transition-[scale] duration-1000 motion-reduce:transition-none"
          />
        </div>
        {["Mon", "Tue", "Wed", "Thu", "Fri"].map((day, i) => (
          <div key={day}>
            {day}
            <span
              className={cn(
                "relative mx-auto mt-2 block size-4.5 rounded-full border-4 border-[#d5d8e6] bg-white transition-[border-color,box-shadow] delay-300 duration-400",
                i === today && "border-[#4169e1] shadow-[0_0_0_6px_rgb(65_105_225/0.15)]",
              )}
            />
          </div>
        ))}
      </div>
      <div className={CARD}>
        <Line tile={<IconTile icon={FileText} />} title="Quote sent to Dana" detail="Roof repair" end={<Tag>Monday</Tag>} />
      </div>
      <Reveal when={step >= 2} className={CARD}>
        <Line tile={<IconTile icon={Clock} />} title="No reply yet" detail="Zentry AI writes a follow-up" end={<Tag tone="gold">Wednesday</Tag>} />
      </Reveal>
      <Bubble when={step >= 3} from="ai">Hi Dana, any questions about the roof quote? Happy to help.</Bubble>
      <Bubble when={step >= 4} from="customer">Looks good, let's do it!</Bubble>
      <Reveal when={step >= 4} className={cn(CARD, HOT)}>
        <Line tile={<IconTile icon={Check} />} title="Quote accepted" detail="You were notified right away" end={<Tag tone="green">Friday</Tag>} />
      </Reveal>
    </div>
  );
}

const JOBS = [
  { day: "Mon", jobs: 3 },
  { day: "Tue", jobs: 5 },
  { day: "Wed", jobs: 4 },
  { day: "Thu", jobs: 7 },
  { day: "Fri", jobs: 5 },
];

function Reports({ step }: SceneProps) {
  return (
    <div className="flex h-full flex-col justify-center gap-3">
      <Bubble when from="ai">How did we do this week?</Bubble>
      <Reveal when={step >= 1} className={CARD}>
        <Line tile={<ZentryTile />} title="Jobs booked this week" detail="From your calendar and CRM" />
        <div className="mt-2 grid grid-cols-5 gap-4 text-center text-xs text-muted-foreground">
          {JOBS.map(({ day, jobs }, i) => (
            <div key={day} className="flex h-40 flex-col justify-end gap-1">
              {jobs}
              <span
                style={{ height: `${jobs * 1.05}rem`, transitionDelay: `${i * 90}ms` }}
                className={cn(
                  "mx-auto w-full max-w-11 origin-bottom rounded-t-lg transition-[scale] duration-700 motion-reduce:transition-none",
                  SPRING,
                  jobs === 7 ? "bg-gradient-to-br from-blue-600 to-cyan-500" : "bg-[#b9c8f7]",
                  step < 2 && "scale-y-0",
                )}
              />
              {day}
            </div>
          ))}
        </div>
      </Reveal>
      <Reveal when={step >= 3} className={cn(CARD, HOT, "flex gap-2.5 text-sm")}>
        <ZentryTile />
        <p>
          You booked <span className="font-semibold">24 jobs</span>. Thursday was your best day with 7. Three quotes are still waiting for a reply.
        </p>
      </Reveal>
    </div>
  );
}

export const WORKFLOWS: Workflow[] = [
  { name: "Texts", stepMs: [1300, 2000, 1800, 2200, 3600], Scene: Texts },
  { name: "Voice AI", stepMs: [1800, 2300, 1900, 2700, 1700, 3600], Scene: VoiceAI },
  { name: "CRM", stepMs: [1500, 2300, 2100, 3600], Scene: Crm },
  { name: "Inbox", stepMs: [1300, 1700, 1700, 2300, 3600], Scene: Inbox },
  { name: "Invoices", stepMs: [1300, 1700, 1100, 1100, 1500, 3600], Scene: Invoices },
  { name: "Follow-ups", stepMs: [1700, 1300, 1900, 2500, 3800], Scene: FollowUps },
  { name: "Reports", stepMs: [1500, 1300, 2300, 4200], Scene: Reports },
];

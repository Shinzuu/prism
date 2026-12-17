import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';

export type WalkLane = { id: string; label: string };
export type WalkStep = { title: string; line: string; /** id of the lane that owns this step */ lane: string };

const DEFAULT_LANES: WalkLane[] = [
  { id: 'you', label: 'You' },
  { id: 'both', label: 'Together' },
  { id: 'us', label: 'Us' },
];
const DEFAULT_STEPS: WalkStep[] = [
  { lane: 'both', title: 'Kick-off call', line: 'Thirty minutes to agree goals and a launch date.' },
  { lane: 'you', title: 'Share access', line: 'Invite us to the tools we will connect.' },
  { lane: 'us', title: 'Set up', line: 'We build the workspace and import your data.' },
  { lane: 'you', title: 'Review', line: 'Try it with real cases and send notes.' },
  { lane: 'both', title: 'Train the team', line: 'A live session, recorded for new starters.' },
  { lane: 'us', title: 'Go live', line: 'We switch it on and watch the first week.' },
];

export interface OnboardingStepWalkProps {
  /** Section heading. */
  title?: string;
  /** One line under the heading. Empty string hides it. */
  intro?: string;
  /** Tracks of the wide map, top to bottom. */
  lanes?: WalkLane[];
  /** Steps in order; each sits on its lane's track in the map. */
  steps?: WalkStep[];
  /** Time on each step, in ms. */
  stepMs?: number;
  /** Extra hold on the last step before the walk loops, in ms. */
  holdMs?: number;
  /** Delay before the first step once the section is in view, in ms. */
  arrivalMs?: number;
  /** Stops the walk; every step is shown, as under reduced motion. */
  paused?: boolean;
  /** Fires with the index of the step the walk moves to. */
  onStepChange?: (index: number) => void;
  /** Extra classes for the root element. */
  className?: string;
}

export default function OnboardingStepWalk({
  title = 'How onboarding works',
  intro = 'Six steps from the first call to launch. You know who does what at every one.',
  lanes = DEFAULT_LANES,
  steps = DEFAULT_STEPS,
  stepMs = 1900,
  holdMs = 2600,
  arrivalMs = 1200,
  paused = false,
  onStepChange,
  className = '',
}: OnboardingStepWalkProps) {
  const id = useId();
  const n = steps.length;
  const rootRef = useRef<HTMLElement>(null);
  const plotRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLOListElement>(null);
  const [cur, setCur] = useState(0);
  const [walk, setWalk] = useState(false);   // the walk is armed: highlight, bar, runner
  const [run, setRun] = useState(false);     // in view and tab visible: pulses may play
  const [plot, setPlot] = useState({ w: 0, h: 0 });
  const api = useRef({ hold: (_k: number) => {}, release: () => {} });
  const cb = useRef(onStepChange);
  cb.current = onStepChange;

  const laneIdx = new Map(lanes.map((l, i) => [l.id, i]));
  const pts = steps.map((s, i) => [((i + 0.5) / n) * 100, (((laneIdx.get(s.lane) ?? 0) + 0.5) / lanes.length) * 100] as const);
  const poly = pts.map((p) => p.join(',')).join(' ');

  /* The plot is measured, not guessed: the runner moves by transform in px,
     and the plot's size changes with the container. */
  useEffect(() => {
    const el = plotRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setPlot({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  /* Layout effect: the walk arms before the first paint, so the narrow layout
     does not flash as a grid and then jump into a rail. */
  useLayoutEffect(() => {
    const root = rootRef.current;
    const rail = railRef.current;
    if (!root || !rail || n < 2) return;
    const mq = matchMedia('(prefers-reduced-motion: reduce)');
    let i = 0, timer = 0, seen = false, started = false, held = false, touched = false, on = false;

    const railTo = (k: number) => {
      if (touched || rail.scrollWidth <= rail.clientWidth + 4) return;
      const card = rail.children[k] as HTMLElement | undefined;
      if (!card) return;
      const pad = parseFloat(getComputedStyle(rail).scrollPaddingInlineStart) || 0;
      /* Scroll the rail only. scrollIntoView would also scroll the page under
         a visitor who is reading something else. */
      rail.scrollTo({ left: card.offsetLeft - rail.offsetLeft - pad, behavior: 'smooth' });
    };
    const go = (k: number) => { i = k; setCur(k); cb.current?.(k); railTo(k); };
    const stop = () => { clearTimeout(timer); timer = 0; };
    const live = () => on && seen && !document.hidden;
    const tick = () => {
      if (held || !live()) return stop();
      go(i >= n - 1 ? 0 : i + 1);
      timer = window.setTimeout(tick, i === n - 1 ? stepMs + holdMs : stepMs);
    };
    const play = (delay = stepMs) => {
      stop();
      setRun(live());
      if (!held && live()) timer = window.setTimeout(tick, delay);
    };
    const arm = () => {
      on = !mq.matches && !paused;
      setWalk(on);
      if (!on) { stop(); setRun(false); return; }
      go(i);
      play(started ? stepMs : arrivalMs);
    };

    const io = new IntersectionObserver(([e]) => {
      const was = seen;
      seen = !!e?.isIntersecting;
      if (seen && !was) { play(started ? 1400 : arrivalMs); started = true; }
      else if (!seen) { stop(); setRun(false); }
    }, { threshold: 0.35 });
    io.observe(root);
    const vis = () => play();
    document.addEventListener('visibilitychange', vis);
    mq.addEventListener('change', arm);
    /* Once the visitor touches the rail, it is theirs: never scroll it again. */
    const mine = () => { touched = true; };
    const kinds = ['pointerdown', 'wheel', 'touchstart', 'keydown'] as const;
    kinds.forEach((t) => rail.addEventListener(t, mine, { passive: true }));

    api.current = {
      hold: (k) => { if (!on) return; held = true; stop(); i = k; setCur(k); cb.current?.(k); },
      release: () => { if (!on) return; held = false; play(); },
    };
    arm();

    return () => {
      stop(); io.disconnect();
      document.removeEventListener('visibilitychange', vis);
      mq.removeEventListener('change', arm);
      kinds.forEach((t) => rail.removeEventListener(t, mine));
    };
  }, [n, stepMs, holdMs, arrivalMs, paused]);

  const [rx, ry] = pts[cur] ?? [0, 0];
  const clipRight = (100 - ((cur + 0.5) / n) * 100).toFixed(2);

  return (
    <section
      ref={rootRef}
      aria-labelledby={`${id}-h`}
      data-walk={walk ? '' : undefined}
      data-run={run ? '' : undefined}
      className={`osw grid gap-[12px] ${className}`}
      style={{ ['--n' as string]: n }}
    >
      <div className="grid gap-[3px]">
        <h2 id={`${id}-h`} className="m-0 font-display text-[1.05rem] font-semibold">{title}</h2>
        {intro && <p className="m-0 text-[.76rem] text-text-dim">{intro}</p>}
      </div>

      {/* Wide containers: a lane map, one node per step on its owner's track. Visual only; every card names its owner in text. */}
      <div className="osw-map relative" aria-hidden="true">
        <div ref={plotRef} className="osw-plot relative">
          {lanes.map((l, i) => (
            <span key={l.id} className="osw-lane absolute inset-x-0 border-t border-dashed border-border font-mono text-[.56rem] uppercase tracking-[.06em] text-text-dim"
              style={{ top: `${(i / lanes.length) * 100}%`, height: `${100 / lanes.length}%` }}>{l.label}</span>
          ))}
          <svg className="osw-svg absolute inset-0 size-full" viewBox="0 0 100 100" preserveAspectRatio="none">
            <polyline points={poly} fill="none" stroke="var(--border)" strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          </svg>
          <svg className="osw-svg osw-done absolute inset-0 size-full" viewBox="0 0 100 100" preserveAspectRatio="none"
            style={{ clipPath: `inset(0 ${clipRight}% 0 0)` }}>
            <polyline points={poly} fill="none" stroke="var(--accent)" strokeWidth="2.5" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          </svg>
          <span className="osw-runner" style={{ transform: `translate(${(rx / 100) * plot.w}px, ${(ry / 100) * plot.h}px)` }} />
          {pts.map(([x, y], i) => (
            <span key={i}
              className={`osw-node ${walk && i === cur ? 'is-on' : ''} ${walk && i < cur ? 'is-done' : ''}`}
              style={{ left: `${x}%`, top: `${y}%` }}>{i + 1}</span>
          ))}
        </div>
      </div>

      {/* Narrow containers: a bar and a count stand in for the map. */}
      <div className="osw-prog flex items-center gap-[10px]" aria-hidden="true">
        <span className="h-[3px] flex-1 overflow-hidden rounded-[3px] bg-[color-mix(in_oklab,var(--accent)_16%,transparent)]">
          <span className="osw-prog-fill block h-full bg-accent" style={{ transform: `scaleX(${(cur + 1) / n})` }} />
        </span>
        <span className="font-mono text-[.66rem] tabular-nums text-text-dim"><b className="font-medium text-text">{cur + 1}</b> / {n}</span>
      </div>

      <ol ref={railRef} className="osw-steps m-0 list-none p-0" aria-label="Onboarding steps">
        {steps.map((s, i) => {
          const owner = lanes.find((l) => l.id === s.lane)?.label ?? s.lane;
          return (
            <li
              key={i}
              tabIndex={0}
              className={`osw-step relative grid content-start gap-[4px] rounded-[10px] border border-border bg-raised px-[10px] pb-[10px] pt-[9px] focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2 ${walk && i === cur ? 'is-on' : ''} ${walk && i < cur ? 'is-done' : ''}`}
              onPointerEnter={(e) => { if (e.pointerType === 'mouse') api.current.hold(i); }}
              onPointerLeave={(e) => { if (e.pointerType === 'mouse') api.current.release(); }}
              onFocus={() => api.current.hold(i)}
              onBlur={() => api.current.release()}
            >
              <span className="osw-num" aria-hidden="true">{i + 1}</span>
              <p className="osw-pill m-0 justify-self-start rounded-full bg-accent-dim px-[7px] py-[1px] font-mono text-[.56rem] text-text">
                <span className="sr-only">Step {i + 1} of {n}, </span>{owner}
              </p>
              <h3 className="osw-title m-0 text-[.8rem] font-semibold leading-snug">{s.title}</h3>
              <p className="osw-line m-0 text-[.7rem] leading-snug text-text-dim">{s.line}</p>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

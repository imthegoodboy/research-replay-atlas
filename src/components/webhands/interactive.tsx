import { useEffect, useRef, useState } from "react";
import { Moon, Pause, Play, RotateCcw, Sun } from "lucide-react";

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Adds `is-visible` to every `[data-reveal]` element as it scrolls into view. */
export function useReveal() {
  useEffect(() => {
    const items = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    document.documentElement.classList.add("reveal-ready");
    if (prefersReducedMotion() || !("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0 },
    );
    items.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
}

export function ScrollProgress() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? window.scrollY / max : 0;
      if (ref.current) ref.current.style.transform = `scaleX(${ratio})`;
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return <div ref={ref} className="scroll-progress" aria-hidden="true" />;
}

export function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const stored = window.localStorage.getItem("webhands-theme");
    const initial = stored
      ? stored === "dark"
      : window.matchMedia("(prefers-color-scheme: dark)").matches;
    setDark(initial);
    document.documentElement.classList.toggle("dark", initial);
  }, []);
  const toggle = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    window.localStorage.setItem("webhands-theme", next ? "dark" : "light");
  };
  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={toggle}
      aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
    >
      <span className="theme-toggle-icon" data-dark={dark}>
        {dark ? <Sun aria-hidden="true" size={18} /> : <Moon aria-hidden="true" size={18} />}
      </span>
    </button>
  );
}

/** Counts up to `value` once visible; renders the exact final text on the server. */
export function CountUp({
  value,
  decimals = 0,
  suffix = "",
}: {
  value: number;
  decimals?: number;
  suffix?: string;
}) {
  const final = `${value.toFixed(decimals)}${suffix}`;
  const ref = useRef<HTMLSpanElement>(null);
  const [text, setText] = useState(final);
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion() || !("IntersectionObserver" in window)) return;
    let raf = 0;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const duration = 1100;
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        setText(`${(value * eased).toFixed(decimals)}${suffix}`);
        if (t < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [value, decimals, suffix]);
  return (
    <span ref={ref} className="count-up" aria-label={final}>
      <span aria-hidden="true">{text}</span>
    </span>
  );
}

type Metric = {
  label: string;
  stock: number;
  webhands: number;
  group: "browser" | "general";
  lowerIsBetter?: boolean;
};

const metrics: Metric[] = [
  { label: "Practice-site full-task completion", stock: 60.27, webhands: 86.3, group: "browser" },
  { label: "Held-out practice tasks (12)", stock: 44.47, webhands: 94.47, group: "browser" },
  { label: "Mind2Web cross-task", stock: 16.0, webhands: 35.67, group: "browser" },
  { label: "Mind2Web cross-website", stock: 15.67, webhands: 30.37, group: "browser" },
  { label: "Mind2Web cross-domain", stock: 22.23, webhands: 42.03, group: "browser" },
  { label: "MiniWoB++ task completion", stock: 34.57, webhands: 34.77, group: "browser" },
  {
    label: "No valid action after retry",
    stock: 0.53,
    webhands: 0.05,
    group: "browser",
    lowerIsBetter: true,
  },
  {
    label: "MiniWoB++ environment errors / step",
    stock: 5.37,
    webhands: 13.93,
    group: "browser",
    lowerIsBetter: true,
  },
  { label: "GSM8K test accuracy", stock: 96.0, webhands: 95.33, group: "general" },
  { label: "MMLU-Pro test accuracy", stock: 71.47, webhands: 70.4, group: "general" },
];

const filters = [
  { id: "all", label: "All ten" },
  { id: "browser", label: "Browser tasks" },
  { id: "general", label: "General skills" },
] as const;

export function BenchmarkChart() {
  const [filter, setFilter] = useState<(typeof filters)[number]["id"]>("all");
  const shown = metrics.filter((m) => filter === "all" || m.group === filter);
  return (
    <figure className="bench-chart" data-reveal aria-labelledby="bench-chart-title">
      <figcaption className="bench-head">
        <div>
          <span id="bench-chart-title" className="bench-title">
            All benchmark results
          </span>
          <span className="chart-unit">Percent, mean of three seeds · Δ in percentage points</span>
        </div>
        <div className="bench-filters" role="group" aria-label="Filter benchmarks">
          {filters.map((f) => (
            <button
              key={f.id}
              type="button"
              className="bench-filter"
              aria-pressed={filter === f.id}
              onClick={() => setFilter(f.id)}
            >
              {f.label}
            </button>
          ))}
        </div>
      </figcaption>
      <div className="chart-legend" aria-hidden="true">
        <span>
          <i className="legend-swatch legend-stock" /> Stock gpt-oss-20b
        </span>
        <span>
          <i className="legend-swatch legend-webhands" /> WebHands, step 380
        </span>
      </div>
      <ul className="bench-rows" key={filter}>
        {shown.map((m, i) => {
          const delta = m.webhands - m.stock;
          const better = m.lowerIsBetter ? delta < 0 : delta > 0;
          return (
            <li key={m.label} className="bench-row" style={{ animationDelay: `${i * 45}ms` }}>
              <div className="bench-label">
                <span>{m.label}</span>
                {m.lowerIsBetter ? <em>lower is better</em> : null}
              </div>
              <div className="bench-bars">
                <div className="bench-bar-line">
                  <span className="bench-track">
                    <span
                      className="bench-fill bench-fill-stock"
                      style={{ width: `${m.stock}%` }}
                    />
                  </span>
                  <span className="bench-num">{m.stock.toFixed(2)}%</span>
                </div>
                <div className="bench-bar-line">
                  <span className="bench-track">
                    <span
                      className="bench-fill bench-fill-webhands"
                      style={{ width: `${m.webhands}%` }}
                    />
                  </span>
                  <span className="bench-num">{m.webhands.toFixed(2)}%</span>
                </div>
              </div>
              <span className={`bench-delta ${better ? "is-better" : "is-worse"}`}>
                {delta > 0 ? "+" : "−"}
                {Math.abs(delta).toFixed(2)}
              </span>
            </li>
          );
        })}
      </ul>
    </figure>
  );
}

const stockSteps = [
  "click",
  "click",
  "fill",
  "click",
  "click",
  "click",
  "fill",
  "click",
  "click",
  "report_infeasible",
];
const webhandsSteps = ["click", "click", "fill", "click", "send_msg_to_user"];

export function ActionReplay() {
  const total = stockSteps.length;
  const [step, setStep] = useState(total);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    if (step >= total) {
      setPlaying(false);
      return;
    }
    const id = window.setTimeout(() => setStep((s) => s + 1), 420);
    return () => window.clearTimeout(id);
  }, [playing, step, total]);

  const play = () => {
    if (playing) return setPlaying(false);
    if (step >= total) setStep(0);
    setPlaying(true);
  };

  const lane = (name: string, steps: string[], passed: boolean) => (
    <div className="replay-lane">
      <div className="replay-lane-head">
        <strong>{name}</strong>
        <span
          className={`outcome ${passed ? "outcome-passed" : "outcome-failed"}`}
          data-shown={step >= steps.length}
        >
          {passed ? "Passed" : "Failed"}
        </span>
      </div>
      <ol className="replay-steps">
        {steps.map((s, i) => (
          <li
            key={i}
            className="replay-step"
            data-shown={i < step}
            data-final={i === steps.length - 1}
          >
            <span className="replay-step-n">{i + 1}</span>
            <code>{s}</code>
          </li>
        ))}
      </ol>
    </div>
  );

  return (
    <figure className="replay" data-reveal aria-label="Bill payment action comparison">
      <figcaption className="replay-bar">
        <span className="bench-title">Recorded actions, step by step</span>
        <div className="replay-controls">
          <span className="replay-counter" aria-live="polite">
            Step {Math.min(step, total)} / {total}
          </span>
          <button type="button" className="bench-filter" onClick={play}>
            {playing ? (
              <Pause aria-hidden="true" size={14} />
            ) : (
              <Play aria-hidden="true" size={14} />
            )}
            {playing ? "Pause" : "Play replay"}
          </button>
          <button
            type="button"
            className="bench-filter"
            onClick={() => {
              setPlaying(false);
              setStep(total);
            }}
            aria-label="Show all steps"
          >
            <RotateCcw aria-hidden="true" size={14} />
          </button>
        </div>
      </figcaption>
      {lane("Stock gpt-oss-20b", stockSteps, false)}
      {lane("WebHands, step 380", webhandsSteps, true)}
    </figure>
  );
}

const RAIL_SECTIONS = [
  { id: "top", label: "Overview" },
  { id: "what-the-model-sees", label: "What the model sees" },
  { id: "training", label: "Training" },
  { id: "results", label: "Results" },
  { id: "new-workflows", label: "New workflows" },
  { id: "reproduce", label: "Reproduce" },
  { id: "credits", label: "Third-party materials" },
  { id: "platforms-used", label: "Platforms used" },
];

/** Quiet side rail of section dots plus a back-to-top button; keyboard: T toggles theme. */
export function SectionRail() {
  const [active, setActive] = useState("top");
  const [showTop, setShowTop] = useState(false);
  useEffect(() => {
    const els = RAIL_SECTIONS.map((s) => document.getElementById(s.id)).filter(
      (el): el is HTMLElement => el !== null,
    );
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setActive(entry.target.id);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((el) => observer.observe(el));
    const onScroll = () => setShowTop(window.scrollY > window.innerHeight);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
      if (e.key.toLowerCase() === "t" && !e.metaKey && !e.ctrlKey && !e.altKey) {
        document.querySelector<HTMLButtonElement>(".theme-toggle")?.click();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("keydown", onKey);
    };
  }, []);
  return (
    <>
      <nav className="section-rail" aria-label="Sections">
        {RAIL_SECTIONS.map((s) => (
          <a
            key={s.id}
            href={`#${s.id}`}
            className="section-rail-dot"
            data-active={active === s.id}
            aria-current={active === s.id ? "true" : undefined}
          >
            <span className="section-rail-label">{s.label}</span>
          </a>
        ))}
      </nav>
      <a href="#top" className="floating-top" data-visible={showTop} aria-label="Back to top">
        ↑
      </a>
    </>
  );
}

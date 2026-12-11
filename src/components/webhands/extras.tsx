import { useState, type ReactNode } from "react";

/* ---------- Colourful Bash highlighting ---------- */
const tokenRe =
  /("(?:[^"\\]|\\.)*")|(\$\{?[A-Za-z_][A-Za-z0-9_]*\}?|\$\()|((?<=\s)--?[A-Za-z][\w-]*(?:=[^\s\\]*)?)|(\b[A-Z_][A-Z0-9_]*=)|(\b(?:for|in|do|done|unset|cd|export)\b)|(\\$)|(\b\d+\b)/g;

function highlightLine(line: string, lineIndex: number): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  let first = true;
  const pushPlain = (text: string) => {
    if (!text) return;
    if (first) {
      const m = /^(\s*)([A-Za-z][\w./-]*)/.exec(text);
      if (m && m[2]) {
        out.push(m[1] ?? "");
        out.push(
          <span key={`c${lineIndex}-${out.length}`} className="tok-cmd">
            {m[2]}
          </span>,
        );
        out.push(text.slice(m[0].length));
        first = false;
        return;
      }
      if (text.trim()) first = false;
    }
    out.push(text);
  };
  for (const m of line.matchAll(tokenRe)) {
    const idx = m.index ?? 0;
    pushPlain(line.slice(last, idx));
    const cls = m[1]
      ? "tok-str"
      : m[2]
        ? "tok-var"
        : m[3]
          ? "tok-flag"
          : m[4]
            ? "tok-env"
            : m[5]
              ? "tok-kw"
              : m[6]
                ? "tok-cont"
                : "tok-num";
    first = false;
    out.push(
      <span key={`t${lineIndex}-${idx}`} className={cls}>
        {m[0]}
      </span>,
    );
    last = idx + m[0].length;
  }
  pushPlain(line.slice(last));
  return out;
}

export function BashCode({ code }: { code: string }) {
  const lines = code.split("\n");
  return (
    <pre className="bash-pre">
      <code>
        {lines.map((line, i) => (
          <span key={i} className="code-line">
            <span className="code-ln" aria-hidden="true">
              {i + 1}
            </span>
            <span>{highlightLine(line, i)}</span>
            {i < lines.length - 1 ? "\n" : null}
          </span>
        ))}
      </code>
    </pre>
  );
}

/* ---------- Interactive "what the model sees" demo ---------- */
type DemoNode = { id: string; role: string; name: string; kind: "click" | "fill"; value?: string };
const demoNodes: DemoNode[] = [
  { id: "12", role: "link", name: "Pay bills", kind: "click" },
  { id: "18", role: "combobox", name: "Payee", kind: "click" },
  { id: "21", role: "textbox", name: "Amount", kind: "fill", value: "40.00" },
  { id: "25", role: "button", name: "Review payment", kind: "click" },
];

export function ModelViewDemo() {
  const [history, setHistory] = useState<string[]>([]);
  const [sent, setSent] = useState(false);
  const act = (n: DemoNode) => {
    if (sent) return;
    const a = n.kind === "fill" ? `fill('${n.id}', '${n.value ?? ""}')` : `click('${n.id}')`;
    setHistory((h) => [...h, a]);
  };
  const reset = () => {
    setHistory([]);
    setSent(false);
  };
  return (
    <figure className="demo" data-reveal aria-labelledby="demo-title">
      <figcaption className="demo-head">
        <div>
          <span id="demo-title" className="bench-title">
            Try it: be the model
          </span>
          <span className="chart-unit">
            Illustrative demo of the observation → action loop. Not a recorded run.
          </span>
        </div>
        <button type="button" className="bench-filter" onClick={reset}>
          Reset
        </button>
      </figcaption>
      <div className="demo-grid">
        <div className="demo-panel">
          <p className="demo-panel-title">Observation · accessibility tree</p>
          <p className="demo-goal">
            <strong>Goal:</strong> pay part of the electricity bill
          </p>
          <ul className="demo-tree">
            <li className="demo-root">RootWebArea 'PayWise'</li>
            {demoNodes.map((n) => (
              <li key={n.id}>
                <button type="button" className="demo-node" onClick={() => act(n)} disabled={sent}>
                  <span className="tok-num">[{n.id}]</span> <span className="tok-kw">{n.role}</span>{" "}
                  <span className="tok-str">'{n.name}'</span>
                </button>
              </li>
            ))}
          </ul>
          <p className="demo-hint">Click a node to choose an action.</p>
        </div>
        <div className="demo-panel demo-terminal">
          <p className="demo-panel-title">Action history</p>
          <ol className="demo-history" aria-live="polite">
            {history.length === 0 ? <li className="demo-empty">No actions yet</li> : null}
            {history.map((h, i) => (
              <li key={i} className="demo-action">
                <span className="code-ln">{i + 1}</span>
                <span className="tok-cmd">{h}</span>
              </li>
            ))}
            {sent ? (
              <li className="demo-action">
                <span className="code-ln">{history.length + 1}</span>
                <span className="tok-cmd">send_msg_to_user</span>
                <span className="tok-str">('Payment submitted')</span>
              </li>
            ) : null}
          </ol>
          <button
            type="button"
            className="bench-filter demo-send"
            disabled={sent || history.length === 0}
            onClick={() => setSent(true)}
          >
            Finish with send_msg_to_user
          </button>
          {sent ? (
            <p className="demo-note">
              {history.length + 1} actions. In the recorded PayWise task, step 380 finished in 5.
            </p>
          ) : null}
        </div>
      </div>
    </figure>
  );
}

/* ---------- Comparison charts ---------- */
type Pair = { label: string; stock: number; ours: number; total: number; oursLabel?: string };
const compareSets: { id: string; label: string; note: string; rows: Pair[] }[] = [
  {
    id: "new",
    label: "New workflows",
    note: "CareBook and MedMart, 80 tasks × seeds 3 and 7. Episodes completed.",
    rows: [
      { label: "Original policy", stock: 1, ours: 0, total: 160 },
      { label: "Matched run, original policy", stock: 0, ours: 0, total: 160 },
      { label: "With line selection", stock: 56, ours: 40, total: 160 },
      { label: "Fresh frozen set, line selection", stock: 23, ours: 10, total: 56 },
    ],
  },
  {
    id: "live",
    label: "Live websites",
    note: "30 read-only lookups on three public sites. Tasks completed.",
    rows: [
      { label: "Python documentation", stock: 7, ours: 9, total: 10 },
      { label: "IANA", stock: 7, ours: 7, total: 10 },
      { label: "RFC Editor", stock: 10, ours: 9, total: 10 },
    ],
  },
  {
    id: "features",
    label: "Task features",
    note: "Practice replays, 15 tasks × 3 seeds each. Different task groups — not an isolated effect.",
    rows: [
      { label: "Missing page labels", stock: 26, ours: 38, total: 45 },
      { label: "Spoken-style goals", stock: 35, ours: 40, total: 45 },
    ],
  },
  {
    id: "effort-low",
    label: "Reasoning: low",
    note: "192 fixed prompts, low effort. Correct answers out of 48.",
    rows: [
      { label: "IFEval strict", stock: 31, ours: 35, total: 48 },
      { label: "BFCL v4 Python call", stock: 41, ours: 42, total: 48 },
      { label: "GSM8K", stock: 46, ours: 46, total: 48 },
      { label: "MMLU-Pro math", stock: 39, ours: 41, total: 48 },
    ],
  },
  {
    id: "effort-med",
    label: "Reasoning: medium",
    note: "192 fixed prompts, medium effort. Correct answers out of 48.",
    rows: [
      { label: "IFEval strict", stock: 33, ours: 29, total: 48 },
      { label: "BFCL v4 Python call", stock: 41, ours: 40, total: 48 },
      { label: "GSM8K", stock: 47, ours: 46, total: 48 },
      { label: "MMLU-Pro math", stock: 42, ours: 41, total: 48 },
    ],
  },
];

export function CompareExplorer() {
  const [active, setActive] = useState(compareSets[0]?.id ?? "new");
  const set = compareSets.find((s) => s.id === active) ?? compareSets[0];
  if (!set) return null;
  return (
    <figure className="bench-chart" data-reveal aria-labelledby="compare-title">
      <figcaption className="bench-head">
        <div>
          <span id="compare-title" className="bench-title">
            Compare: stock vs step 380
          </span>
          <span className="chart-unit">{set.note}</span>
        </div>
        <div className="bench-filters" role="group" aria-label="Choose comparison">
          {compareSets.map((s) => (
            <button
              key={s.id}
              type="button"
              className="bench-filter"
              aria-pressed={s.id === active}
              onClick={() => setActive(s.id)}
            >
              {s.label}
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
      <ul className="dumbbells" key={set.id}>
        {set.rows.map((r, i) => {
          const a = (r.stock / r.total) * 100;
          const b = (r.ours / r.total) * 100;
          const d = r.ours - r.stock;
          return (
            <li key={r.label} className="dumbbell-row" style={{ animationDelay: `${i * 60}ms` }}>
              <span className="bench-label">{r.label}</span>
              <span className="dumbbell-track">
                <span
                  className="dumbbell-span"
                  style={{ left: `${Math.min(a, b)}%`, width: `${Math.abs(b - a)}%` }}
                />
                <span
                  className="dumbbell-dot dot-stock"
                  style={{ left: `${a}%` }}
                  title={`Stock ${r.stock}/${r.total}`}
                />
                <span
                  className="dumbbell-dot dot-ours"
                  style={{ left: `${b}%` }}
                  title={`Step 380 ${r.ours}/${r.total}`}
                />
              </span>
              <span className="dumbbell-nums">
                <span className="num-stock">
                  {r.stock}/{r.total}
                </span>
                <span className="num-ours">
                  {r.ours}/{r.total}
                </span>
                <span
                  className={`bench-delta ${d > 0 ? "is-better" : d < 0 ? "is-worse" : "is-even"}`}
                >
                  {d > 0 ? "+" : d < 0 ? "−" : "±"}
                  {Math.abs(d)}
                </span>
              </span>
            </li>
          );
        })}
      </ul>
    </figure>
  );
}

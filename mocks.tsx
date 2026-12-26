"use client";
import { ArrowUp, Check, FileText, Plus } from "lucide-react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { MockName } from "@/lib/site";

// Illustrative previews with sample data. They are drawings of the idea, not company screens.
const card = "rounded-md border border-line bg-raise";

function Window({ title, side, children }: { title: string; side?: ReactNode; children: ReactNode }) {
  return (
    <div className="overflow-hidden rounded-xl border border-line bg-panel text-[14px] leading-snug shadow-[0_40px_80px_-40px_#000]">
      <div className="flex min-h-12 items-center justify-between gap-3 border-b border-line px-4 font-medium"><span>{title}</span>{side}</div>
      {children}
    </div>
  );
}

const QA = [
  { agent: "Maintenance", q: "What should I check before restarting a conveyor after a jam?", a: "Isolate the power first, clear the product, then check belt tracking and the sensor before a slow test run. Record the stoppage and its cause when the line is running.", src: ["Conveyor procedure.pdf, page 4", "Breakdown guide.docx"] },
  { agent: "Quality", q: "When does a batch go on hold?", a: "Place the batch on hold when a required check fails or a record is missing. The quality lead reviews it before release.", src: ["Batch release procedure.pdf, page 2"] },
  { agent: "HR", q: "How do I request leave?", a: "Submit the leave form with your dates. It goes to your manager first, then to HR, and you are notified at each step.", src: ["Employee handbook.pdf, page 11"] },
];
function AI() {
  const [i, setI] = useState(0), [n, setN] = useState(QA[0].a.length);
  const still = useReducedMotion(), first = useRef(true), item = QA[i];
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (still) { setN(item.a.length); return; }
    setN(0);
    const id = setInterval(() => setN((v) => { if (v >= item.a.length) clearInterval(id); return v + 3; }), 24);
    return () => clearInterval(id);
  }, [i, item.a.length, still]);
  const done = n >= item.a.length;
  return (
    <Window title="Company assistant" side={<span className="flex items-center gap-2 text-mute"><i className="size-2 rounded-full bg-ok" />Local model</span>}>
      <div className="grid sm:grid-cols-[170px_1fr]">
        <div className="flex gap-1 border-b border-line p-3 sm:block sm:border-b-0 sm:border-r">
          <p className="hidden px-3 pb-2 pt-1 text-mute sm:block">Agents</p>
          {QA.map((x, k) => <button type="button" key={x.agent} aria-pressed={k === i} onClick={() => setI(k)} className={`min-h-11 flex-1 rounded-md px-3 text-left transition sm:w-full ${k === i ? "bg-raise text-fg" : "text-mute hover:text-fg"}`}>{x.agent}</button>)}
        </div>
        <div className="flex min-h-[390px] flex-col gap-5 p-4 sm:p-6">
          <p className="ml-auto max-w-[85%] rounded-lg bg-raise px-4 py-3">{item.q}</p>
          <div className="max-w-[56ch] text-[15px] leading-relaxed">
            <p className="min-h-[96px]">{item.a.slice(0, n)}{!done && <span className="ml-0.5 inline-block h-4 w-2 translate-y-0.5 bg-violet" />}</p>
            <div className={`mt-4 flex flex-wrap gap-2 transition-opacity duration-500 ${done ? "" : "opacity-0"}`}>
              {item.src.map((s) => <span key={s} className={`${card} inline-flex items-center gap-2 px-3 py-2 text-[13px] text-mute`}><FileText size={14} className="shrink-0 text-violet" />{s}</span>)}
            </div>
          </div>
          <div className="mt-auto flex min-h-12 items-center justify-between rounded-lg border border-line pl-4 pr-2 text-mute" aria-hidden>Ask about a procedure<span className="grid size-8 place-items-center rounded-md bg-fg text-night"><ArrowUp size={16} /></span></div>
        </div>
      </div>
    </Window>
  );
}

const JOBS = [["Wrapping machine 2", "Film tension fault", 0], ["Cooling tunnel", "Temperature drift", 1], ["Conveyor 4", "Belt tracking", 1], ["Mixer 1", "Monthly service", 2]] as const;
const COL = ["Reported", "In repair", "Closed"], HUE = ["bg-bad", "bg-warn", "bg-ok"];
function CMMS() {
  const [st, setSt] = useState<number[]>(JOBS.map((j) => j[2]));
  return (
    <Window title="Work orders" side={<span className="num text-mute">{st.filter((s) => s < 2).length} open</span>}>
      <ul className="divide-y divide-line">
        {JOBS.map(([m, f], i) => (
          <li key={m} className="flex items-center justify-between gap-3 px-4 py-3">
            <div><p className="font-medium">{m}</p><p className="text-mute">{f}</p></div>
            <button type="button" aria-label={`${m}: ${COL[st[i]]}. Change status`} onClick={() => setSt(st.map((s, k) => (k === i ? (s + 1) % 3 : s)))} className={`${card} flex min-h-11 w-[118px] shrink-0 items-center gap-2 px-3 transition hover:border-mute`}><i className={`size-2 rounded-full ${HUE[st[i]]}`} />{COL[st[i]]}</button>
          </li>
        ))}
      </ul>
      <p className="border-t border-line px-4 py-3 text-mute">Tap a status to move the job along</p>
    </Window>
  );
}

const HOURS = [78, 86, 90, 42, 71, 92, 95, 88];
function Production() {
  const [line, setLine] = useState(0);
  const vals = HOURS.map((v, i) => Math.min(100, Math.max(24, v + [0, -9, 5][line] * (i % 3 ? 1 : -1))));
  return (
    <Window title="Morning shift" side={<div className="flex gap-1">{["A", "B", "C"].map((l, i) => <button type="button" key={l} aria-label={`Line ${l}`} aria-pressed={i === line} onClick={() => setLine(i)} className={`size-9 rounded-md ${i === line ? "bg-fg text-night" : "text-mute hover:text-fg"}`}>{l}</button>)}</div>}>
      <div className="p-4 sm:p-5">
        <p className="text-mute">Output against hourly plan</p>
        <div className="mt-4 flex h-[150px] items-end gap-2">
          {vals.map((v, i) => <div key={i} className="flex h-full flex-1 flex-col justify-end gap-2"><div className="flex min-h-0 flex-1 items-end"><motion.div animate={{ height: `${v}%` }} initial={false} transition={{ duration: 0.5, ease: "easeOut" }} className={`w-full rounded-sm ${v < 55 ? "bg-warn" : "bg-blue"}`} /></div><span className="num text-center text-[13px] text-mute">{i + 7}</span></div>)}
        </div>
        <div className={`${card} mt-5 flex items-center justify-between px-4 py-3`}><span>Stoppage at 10:00</span><span className="text-warn">Changeover</span></div>
      </div>
    </Window>
  );
}

const LOSS = [["Changeover", 92, 46], ["Minor stops", 64, 32], ["Breakdown", 48, 24], ["Cleaning", 30, 15]] as const;
const TREND = [71, 74, 72, 77, 76, 80, 79, 83];
function BI() {
  const box = useRef<HTMLDivElement>(null), seen = useInView(box, { once: true });
  const [sel, setSel] = useState(7);
  const xy = TREND.map((v, i) => [i * 100 / 7, 100 - (v - 65) * 5] as const);
  return (
    <Window title="Plant performance" side={<span className="text-mute">Week {sel + 1}</span>}>
      <div ref={box} className="grid gap-px bg-line md:grid-cols-[1fr_1.7fr]">
        <div className="bg-panel p-5">
          <p className="text-mute">OEE</p><p className="num mt-1 text-[56px] font-medium leading-none tracking-tighter">{TREND[sel]}%</p>
          <dl className="mt-6 grid gap-4">{[["Availability", 90], ["Performance", 94], ["Quality", 98]].map(([k, v]) => <div key={k}><div className="flex justify-between"><dt className="text-mute">{k}</dt><dd className="num">{v}%</dd></div><div className="mt-2 h-1 bg-line"><motion.div initial={{ width: 0 }} animate={seen ? { width: `${v}%` } : {}} transition={{ duration: 1, ease: "easeOut" }} className="h-full bg-violet" /></div></div>)}</dl>
          <p className="mt-4 text-[13px] text-mute">Factors shown for week 8</p>
        </div>
        <div className="bg-panel p-5">
          <p className="text-mute">Weekly OEE. Select a week.</p>
          <div className="relative mt-4 h-[180px]">
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible" aria-hidden>
              {[20, 50, 80].map((y) => <path key={y} d={`M0 ${y}H100`} stroke="#262a33" vectorEffect="non-scaling-stroke" />)}
              <motion.polyline points={xy.map((p) => p.join()).join(" ")} fill="none" stroke="#5b8cff" strokeWidth="2.5" vectorEffect="non-scaling-stroke" initial={{ pathLength: 0 }} animate={seen ? { pathLength: 1 } : {}} transition={{ duration: 1.2 }} />
            </svg>
            {xy.map(([x, y], i) => <button type="button" key={i} aria-label={`Week ${i + 1}: ${TREND[i]}%`} aria-pressed={sel === i} onClick={() => setSel(i)} onPointerEnter={() => setSel(i)} style={{ left: `${x}%`, top: `${y}%` }} className="absolute grid size-9 -translate-1/2 place-items-center"><i className={`rounded-full border-2 border-blue transition-all ${sel === i ? "size-3.5 bg-fg" : "size-2 bg-panel"}`} /></button>)}
          </div>
        </div>
        <div className="bg-panel p-5 md:col-span-2">
          <p className="text-mute">Downtime by cause, minutes</p>
          <div className="mt-3 grid gap-x-10 gap-y-3 sm:grid-cols-2">{LOSS.map(([k, v]) => <div key={k} className="grid grid-cols-[96px_1fr_32px] items-center gap-3"><span>{k}</span><div className="h-2.5"><motion.div initial={{ width: 0 }} animate={seen ? { width: `${v / 0.92}%` } : {}} transition={{ duration: 0.8 }} className="h-full rounded-xs bg-blue" /></div><span className="num text-right">{v}</span></div>)}</div>
        </div>
      </div>
    </Window>
  );
}

const CHECKS = ["Metal detector test passed", "Product weight in range", "Date code readable", "Seal checked"];
function Quality() {
  const [ok, setOk] = useState([true, true, false, false]);
  const n = ok.filter(Boolean).length;
  return (
    <Window title="Line check" side={<span className="num text-mute">{n} of 4</span>}>
      <div className="h-0.5 bg-line"><div className="h-full bg-ok transition-all duration-500" style={{ width: `${n * 25}%` }} /></div>
      <ul className="p-2">{CHECKS.map((c, i) => <li key={c}><button type="button" role="checkbox" aria-checked={ok[i]} onClick={() => setOk(ok.map((v, k) => (k === i ? !v : v)))} className="flex min-h-12 w-full items-center gap-3 rounded-md px-3 text-left hover:bg-raise"><span className={`grid size-6 place-items-center rounded border transition ${ok[i] ? "border-ok bg-ok text-night" : "border-mute"}`}>{ok[i] && <Check size={15} strokeWidth={3} />}</span>{c}</button></li>)}</ul>
      <div className="m-4 mt-1 rounded-md border border-warn/50 p-4"><p className="font-medium text-warn">Near miss reported</p><p className="mt-1 text-mute">Wet floor beside the washing area. Owner assigned, follow-up due today.</p></div>
    </Window>
  );
}

const STEPS = ["Request submitted", "Line manager", "Department head", "HR notified"];
function Approvals() {
  const [at, setAt] = useState(1);
  return (
    <Window title="Overtime request" side={<span className="text-mute">{at > 2 ? "Approved" : "Waiting"}</span>}>
      <ol className="p-5">{STEPS.map((s, i) => { const done = i < at || at > 2; return (
        <li key={s} className="relative flex gap-4 pb-6 last:pb-0">
          {i < 3 && <span className={`absolute left-[13px] top-7 h-[calc(100%-28px)] w-0.5 transition-colors duration-500 ${done ? "bg-blue" : "bg-line"}`} />}
          <span className={`grid size-7 shrink-0 place-items-center rounded-full border transition duration-500 ${done ? "border-blue bg-blue text-night" : i === at ? "border-blue" : "border-line"}`}>{done ? <Check size={15} strokeWidth={3} /> : i === at && <i className="size-2 rounded-full bg-blue" />}</span>
          <span className={`pt-1 ${done || i === at ? "" : "text-mute"}`}>{s}</span>
        </li>); })}</ol>
      <div className="flex items-center justify-between gap-3 border-t border-line p-4">
        <p className="text-mute">{at > 2 ? "Notice sent in Teams and Outlook" : `Waiting for the ${STEPS[at].toLowerCase()}`}</p>
        <button type="button" onClick={() => setAt(at > 2 ? 1 : at + 1)} className="min-h-11 shrink-0 rounded-md bg-fg px-4 font-medium text-night transition hover:bg-white">{at > 2 ? "Start again" : "Approve"}</button>
      </div>
    </Window>
  );
}

const BINS = [3, 2, 3, 1, 2, 3, 0, 2, 3, 3, 2, 3, 1, 3, 2, 0, 3, 2, 2, 3, 3, 1, 2, 3], LV = ["Empty", "Low", "Half", "Full"];
function Warehouse() {
  const [s, setS] = useState(3);
  const name = `${"ABCD"[Math.floor(s / 6)]}${(s % 6) + 1}`;
  return (
    <Window title="Rack view" side={<span className="text-mute">Bin {name}</span>}>
      <div className="p-4 sm:p-5">
        <div className="grid grid-cols-6 gap-1.5">{BINS.map((v, i) => <button type="button" key={i} aria-label={`Bin ${"ABCD"[Math.floor(i / 6)]}${(i % 6) + 1}: ${LV[v]}`} aria-pressed={s === i} onClick={() => setS(i)} className={`flex h-12 items-end overflow-hidden rounded-sm border transition ${s === i ? "border-fg" : "border-line hover:border-mute"}`}><span className={`block w-full ${v === 1 ? "bg-warn" : "bg-blue/70"}`} style={{ height: `${v * 30}%` }} /></button>)}</div>
        <dl className={`${card} mt-4 grid grid-cols-2 gap-4 p-4`}><div><dt className="text-mute">Level</dt><dd className="mt-1 font-medium">{LV[BINS[s]]}</dd></div><div><dt className="text-mute">Next step</dt><dd className="mt-1 font-medium">{["Assign stock", "Request refill", "None", "None"][BINS[s]]}</dd></div></dl>
      </div>
    </Window>
  );
}

function Google() {
  const [rows, setRows] = useState(2);
  return (
    <Window title="onFormSubmit" side={<button type="button" onClick={() => setRows(rows > 4 ? 2 : rows + 1)} className="flex min-h-9 items-center gap-1.5 rounded-md px-2 text-mute hover:text-fg"><Plus size={15} />Submit a form</button>}>
      <pre className="overflow-x-auto border-b border-line p-5 font-mono text-[13px] leading-relaxed text-mute"><code><b className="font-normal text-violet">function</b> <b className="font-normal text-fg">onFormSubmit</b>(e) {"{\n"}  <b className="font-normal text-violet">const</b> row = clean(e.values);{"\n"}  <b className="font-normal text-violet">if</b> (isValid(row)) save(row);{"\n"}  notify(row.owner);{"\n}"}</code></pre>
      <table className="w-full text-left"><thead><tr className="border-b border-line text-mute"><th className="px-5 py-2.5 font-normal">Request</th><th className="font-normal">Checked</th><th className="font-normal">Notified</th></tr></thead>
        <tbody>{Array.from({ length: rows }, (_, i) => <motion.tr key={i} initial={i > 1 ? { backgroundColor: "#5b8cff55" } : false} animate={{ backgroundColor: "#5b8cff00" }} transition={{ duration: 1.2 }} className="border-b border-line last:border-0"><td className="num px-5 py-2.5">Row {i + 1}</td><td className="text-ok">Yes</td><td className="text-ok">Yes</td></motion.tr>)}</tbody></table>
    </Window>
  );
}

const SEAM = Array.from({ length: 34 }, (_, i) => Math.sin(i * 12.99) * 43758.5 % 1);
function Weld() {
  const [v, setV] = useState(38);
  const off = Math.abs(v - 62) / 62, good = off < 0.12;
  return (
    <Window title="Weld parameters" side={<span className={good ? "text-ok" : "text-warn"}>{good ? "Stable" : "Outside range"}</span>}>
      <div className="p-5">
        <svg viewBox="0 0 340 90" className="w-full" aria-hidden>
          <rect y="38" width="340" height="16" fill="#3a4150" />
          {SEAM.map((n, i) => <ellipse key={i} cx={6 + i * 10} cy={46 + n * 34 * off} rx={7 + n * 5 * off} ry={11 + n * 16 * off} fill={good ? "#9db6ff" : i % 3 ? "#c98a6b" : "#ff7a45"} stroke="#111318" className="transition-all duration-300" />)}
        </svg>
        <label htmlFor="weld-v" className="mt-4 flex justify-between"><span>Welding parameter</span><span className="text-mute">Move to steady the seam</span></label>
        <input id="weld-v" type="range" min="10" max="100" value={v} onChange={(e) => setV(+e.target.value)} className="h-11 w-full accent-blue" />
        <button type="button" onClick={() => setV(62)} className="mt-2 min-h-11 rounded-md bg-fg px-4 font-medium text-night transition hover:bg-white">Suggest a setting</button>
      </div>
    </Window>
  );
}

const TG = [[90, 84], [90, 93], [90, 71]], SH = ["Morning", "Evening", "Night"];
function Targets() {
  const [i, setI] = useState(2);
  const gap = TG[i][1] - TG[i][0];
  return (
    <Window title="Target and actual" side={<span className="text-mute">{SH[i]} shift</span>}>
      <div className="grid gap-1 p-3">{SH.map((s, k) => <button type="button" key={s} aria-pressed={k === i} onClick={() => setI(k)} className={`grid min-h-16 grid-cols-[72px_1fr] items-center gap-3 rounded-md px-3 text-left transition ${k === i ? "bg-raise" : "hover:bg-raise/60"}`}><span>{s}</span><span className="relative block h-5 bg-line"><motion.i initial={{ width: 0 }} whileInView={{ width: `${TG[k][1]}%` }} viewport={{ once: true }} transition={{ duration: 0.8 }} className={`block h-full ${TG[k][1] < TG[k][0] ? "bg-blue" : "bg-ok"}`} /><i className="absolute -inset-y-1 w-0.5 bg-fg" style={{ left: `${TG[k][0]}%` }} /></span></button>)}</div>
      <p className="border-t border-line px-6 py-4"><span className="num text-[26px] font-medium tracking-tight">{gap > 0 ? "+" : "−"}{Math.abs(gap)} units</span><span className="ml-3 text-mute">{gap < 0 ? "below" : "above"} target</span></p>
    </Window>
  );
}

const ABC = [["A", 20, 78, "Few items, most of the value"], ["B", 30, 16, "Regular items to review"], ["C", 50, 6, "Many items, little value"]] as const;
function Stock() {
  const [i, setI] = useState(0);
  return (
    <Window title="ABC analysis" side={<span className="text-mute">Class {ABC[i][0]}</span>}>
      <div className="p-5">
        {([["Share of items", 1], ["Share of value", 2]] as const).map(([n, k]) => <div key={n} className="mb-5"><p className="mb-2 text-mute">{n}</p><div className="flex h-14 gap-1">{ABC.map((a, j) => <button type="button" key={a[0]} aria-label={`Class ${a[0]}, ${n.toLowerCase()} ${a[k]}%`} aria-pressed={i === j} onClick={() => setI(j)} style={{ width: `${a[k]}%` }} className={`min-w-6 rounded-sm font-medium transition ${i === j ? "bg-blue text-night" : "bg-line text-mute hover:text-fg"}`}>{a[0]}</button>)}</div></div>)}
        <p className="text-[16px]">{ABC[i][3]}</p>
      </div>
    </Window>
  );
}

const SAY = [["English", "I have had a cough since Monday"], ["Español", "Tengo tos desde el lunes"], ["Français", "Je tousse depuis lundi"]];
function Medicine() {
  const [i, setI] = useState(0);
  return (
    <Window title="Describe how you feel" side={<span className="text-mute">Demo</span>}>
      <div className="flex gap-1 border-b border-line p-2">{SAY.map((s, k) => <button type="button" key={s[0]} aria-pressed={k === i} onClick={() => setI(k)} className={`min-h-11 flex-1 rounded-md transition ${k === i ? "bg-raise" : "text-mute hover:text-fg"}`}>{s[0]}</button>)}</div>
      <div className="p-5"><p className="rounded-lg bg-raise px-4 py-3 text-[16px]">{SAY[i][1]}</p>
        <dl className="mt-5 grid gap-3">{[["Symptom", "Cough"], ["Started", "Monday"], ["Category", "Respiratory"]].map(([k, v]) => <motion.div key={k + i} initial={{ opacity: 0.3, x: -8 }} animate={{ opacity: 1, x: 0 }} className="flex justify-between border-b border-line pb-3"><dt className="text-mute">{k}</dt><dd>{v}</dd></motion.div>)}</dl>
        <p className="mt-4 text-[13px] text-mute">Shows how text is classified. Not medical advice.</p></div>
    </Window>
  );
}

// 21 hand landmarks. A folded finger pulls its three outer points back to the knuckle.
const HAND = [[100, 200], [76, 184], [56, 162], [42, 140], [30, 120], [78, 122], [72, 88], [69, 66], [67, 46], [98, 116], [97, 78], [97, 52], [97, 31], [116, 121], [120, 87], [122, 65], [124, 46], [133, 132], [142, 107], [147, 90], [151, 74]];
const EDGE = [[0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [5, 6], [6, 7], [7, 8], [9, 10], [10, 11], [11, 12], [13, 14], [14, 15], [15, 16], [0, 17], [17, 18], [18, 19], [19, 20], [5, 9], [9, 13], [13, 17]];
const SIGNS: [string, number[]][] = [["Hello", []], ["Two", [0, 3, 4]], ["I love you", [2, 3]]];
function Sign() {
  const [i, setI] = useState(0);
  const pt = HAND.map(([x, y], k) => { const f = Math.floor((k - 1) / 4), j = (k - 1) % 4; if (k < 1 || !j || !SIGNS[i][1].includes(f)) return [x, y]; const b = HAND[f * 4 + 1]; return f === 0 ? [b[0] + j * 9, b[1] - 12 - j * 5] : [b[0] + j * 2, b[1] + [0, -16, 0, 14][j]]; });
  return (
    <Window title="Gesture to speech" side={<span className="text-ok">{SIGNS[i][0]}</span>}>
      <svg viewBox="0 0 200 215" className="mx-auto block h-[250px]" aria-hidden>
        {EDGE.map(([a, b], k) => <motion.line key={k} initial={false} animate={{ x1: pt[a][0], y1: pt[a][1], x2: pt[b][0], y2: pt[b][1] }} transition={{ duration: 0.4 }} stroke="#5b8cff" strokeWidth="2.5" strokeLinecap="round" />)}
        {pt.map(([x, y], k) => <motion.circle key={k} initial={false} animate={{ cx: x, cy: y }} transition={{ duration: 0.4 }} r="4" fill="#fff" />)}
      </svg>
      <div className="flex gap-1 border-t border-line p-2">{SIGNS.map(([n], k) => <button type="button" key={n} aria-pressed={k === i} onClick={() => setI(k)} className={`min-h-11 flex-1 rounded-md transition ${k === i ? "bg-raise" : "text-mute hover:text-fg"}`}>{n}</button>)}</div>
    </Window>
  );
}

const MOCKS: Record<MockName, () => ReactNode> = { ai: AI, cmms: CMMS, production: Production, bi: BI, quality: Quality, approvals: Approvals, warehouse: Warehouse, google: Google, weld: Weld, targets: Targets, stock: Stock, medicine: Medicine, sign: Sign };
export function Mock({ name }: { name: MockName }) {
  const View = MOCKS[name];
  return <figure className="m-0"><View /><figcaption className="mt-3 text-[13px] text-mute">Illustrative preview with sample data</figcaption></figure>;
}

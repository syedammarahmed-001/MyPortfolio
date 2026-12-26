"use client";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { projects, type Project, type Status } from "@/lib/site";
import { Mock } from "./mocks";
import { Go } from "./nav-context";
import { Reveal, StatusTag } from "./ui";

const h2 = "text-[clamp(27px,3vw,42px)] font-medium leading-[1.08] tracking-[-.035em]";
const gap = "mt-[clamp(64px,8vw,120px)]";

export function CaseStudy({ project: p }: { project: Project }) {
  const next = projects[(projects.indexOf(p) + 1) % projects.length];
  const groups = (["Completed", "Ongoing development", "Planned"] as Status[]).map((s) => ({ s, items: p.scope.filter((x) => x.status === s) })).filter((g) => g.items.length);
  return (
    <main id="top">
      <article className="shell pb-[clamp(72px,9vw,130px)] pt-8">
        <Go to="#work" className="inline-flex min-h-11 items-center gap-2 text-mute transition hover:text-fg"><ArrowLeft size={18} />All work</Go>
        <div className="mt-8 grid items-end gap-8 lg:grid-cols-[1.4fr_1fr]">
          <div className="rise"><div className="flex flex-wrap gap-x-6"><StatusTag status={p.status} /><span className="text-sm text-mute">{p.context}</span></div><h1 className="mt-4 text-[clamp(38px,5.8vw,82px)] font-medium leading-[1.01] tracking-[-.045em]">{p.title}</h1></div>
          <p className="rise text-[19px] text-mute" style={{ "--d": 1 } as React.CSSProperties}>{p.summary}</p>
        </div>
        <div className="rise mt-12 rounded-2xl border border-line p-4 sm:p-10 lg:p-14" style={{ "--d": 2, background: "linear-gradient(150deg,#1a2552,#1c1940 50%,#111318)" } as React.CSSProperties}>
          <div className={p.mock === "ai" || p.mock === "bi" ? "" : "mx-auto max-w-[560px]"}><Mock name={p.mock} /></div>
        </div>

        <div className={`${gap} grid gap-12 lg:grid-cols-2 lg:gap-20`}>
          <Reveal><h2 className={h2}>The problem</h2><p className="mt-5 max-w-[58ch] text-[18px] text-mute">{p.problem}</p></Reveal>
          <Reveal delay={0.08}><h2 className={h2}>The solution</h2><p className="mt-5 max-w-[58ch] text-[18px] text-mute">{p.solution}</p></Reveal>
        </div>

        <Reveal className={gap}>
          <h2 className={h2}>How it fits together</h2>
          <ol className="mt-9 grid gap-0 lg:auto-cols-fr lg:grid-flow-col">
            {p.flow.map((s, i) => (
              <li key={s.name} className="relative pb-9 pl-9 last:pb-0 lg:pb-0 lg:pl-0 lg:pr-6 lg:pt-9">
                {i < p.flow.length - 1 && <><span className="absolute left-[6px] top-4 h-full w-px bg-line lg:left-3 lg:top-[6px] lg:h-px lg:w-full"><i className="pulse-y absolute -left-px h-8 w-[3px] rounded bg-blue lg:hidden" style={{ animationDelay: `${i * 0.5}s` }} /><i className="pulse-x absolute -top-px hidden h-[3px] w-10 rounded bg-blue lg:block" style={{ animationDelay: `${i * 0.5}s` }} /></span></>}
                <i className="absolute left-0 top-2 size-[13px] rounded-full border-2 border-blue bg-night lg:top-0" />
                <p className="text-[20px] font-medium tracking-tight">{s.name}</p><p className="mt-1 text-[16px] text-mute">{s.note}</p>
              </li>
            ))}
          </ol>
        </Reveal>

        <div className={`${gap} grid gap-12 lg:grid-cols-[1fr_1.5fr] lg:gap-20`}>
          <Reveal><h2 className={h2}>My contribution</h2><p className="mt-5 max-w-[50ch] text-[18px] text-mute">{p.contribution}</p>
            <h3 className="mt-10 font-medium">Technology</h3><ul className="mt-4 flex flex-wrap gap-2">{p.stack.map((s) => <li key={s} className="rounded-md border border-line bg-panel px-3.5 py-2 text-[15px]">{s}</li>)}</ul>
          </Reveal>
          <Reveal delay={0.08}><h2 className={h2}>Development approach</h2>
            <dl className="mt-6 border-t border-line">{p.approach.map((a) => <div key={a.step} className="grid gap-x-8 gap-y-1 border-b border-line py-5 sm:grid-cols-[1fr_1.4fr]"><dt className="font-medium">{a.step}</dt><dd className="m-0 text-mute">{a.text}</dd></div>)}</dl>
          </Reveal>
        </div>

        {p.media.length > 0 && <div className={`${gap} grid gap-5 md:grid-cols-2`}>{p.media.map((m) => m.type === "video" ? <video key={m.src} src={m.src} aria-label={m.alt} controls preload="metadata" className="w-full rounded-xl border border-line" /> : <img key={m.src} src={m.src} alt={m.alt} loading="lazy" className="w-full rounded-xl border border-line" />)}</div>}

        <div className={`${gap} grid gap-12 lg:grid-cols-[1.5fr_1fr] lg:gap-20`}>
          <Reveal><h2 className={h2}>What it is designed to improve</h2><ul className="mt-6 border-t border-line">{p.value.map((v) => <li key={v} className="border-b border-line py-5 text-[clamp(20px,2vw,27px)] leading-snug tracking-tight">{v}</li>)}</ul></Reveal>
          <Reveal delay={0.08}><h2 className={h2}>Current status</h2><div className="mt-6 grid gap-7">{groups.map((g) => <div key={g.s}><StatusTag status={g.s} /><ul className="mt-2.5 grid gap-1.5 text-[17px]">{g.items.map((x) => <li key={x.name}>{x.name}</li>)}</ul></div>)}</div></Reveal>
        </div>
      </article>
      <Go to={`work/${next.slug}`} className="group block border-t border-line bg-panel transition-colors hover:bg-raise">
        <span className="shell flex items-center justify-between gap-6 py-12 lg:py-16"><span><span className="text-mute">Next project</span><span className="mt-2 block text-[clamp(27px,4vw,56px)] font-medium leading-tight tracking-[-.04em]">{next.title}</span></span><ArrowRight size={36} className="shrink-0 text-blue transition-transform group-hover:translate-x-3" /></span>
      </Go>
    </main>
  );
}

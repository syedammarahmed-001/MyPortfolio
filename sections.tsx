"use client";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { certifications, disciplines, education, experience, expertise, impact, projects, publication, type Project } from "@/lib/site";
import { Mock } from "./mocks";
import { Go } from "./nav-context";
import { Reveal, Stack, StatusTag, track } from "./ui";

const band = "py-[clamp(72px,10vw,152px)]";

const lead = ["weldsense-ai", "enterprise-ai-platform", "management-dashboards", "production-management", "signspeak"];
const ordered = [...lead.map((x) => projects.find((p) => p.slug === x)!), ...projects.filter((p) => !lead.includes(p.slug))];

export function Work() {
  const [i, setI] = useState(0), p = ordered[i];
  return (
    <section id="work" className={band}>
      <div className="shell">
        <Reveal className="grid items-end gap-6 lg:grid-cols-[1.4fr_1fr]">
          <h2 className="title max-w-[16ch]">Thirteen projects, open to try</h2>
          <p className="max-w-[52ch] text-mute lg:justify-self-end">Choose a project and use its preview. Each one opens into a case study with the problem, the architecture and an honest status.</p>
        </Reveal>
        <div className="mt-[clamp(36px,5vw,72px)] grid gap-12 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
          <ul className="border-t border-line">
            {ordered.map((x, k) => (
              <li key={x.slug} className="border-b border-line">
                <button type="button" aria-expanded={k === i} onClick={() => setI(k)} className={`relative grid min-h-[60px] w-full grid-cols-[1fr_auto] items-center gap-4 py-3 text-left transition-all duration-300 ${k === i ? "lg:pl-5" : "text-mute hover:text-fg"}`}>
                  {k === i && <motion.span layoutId="work" className="absolute -bottom-px left-0 hidden h-px w-full bg-linear-to-r from-blue to-violet lg:block" />}
                  <span className="text-[clamp(20px,1.9vw,27px)] leading-tight tracking-[-.025em]">{x.title}</span>
                  <span className="hidden text-[15px] text-mute sm:block">{x.context}</span>
                </button>
                {k === i && <div className="pb-9 pt-3 lg:hidden"><Detail p={x} /></div>}
              </li>
            ))}
          </ul>
          <div className="hidden lg:block">
            <div className="sticky top-24">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={p.slug} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.22 }}><Detail p={p} /></motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Detail({ p }: { p: Project }) {
  return (
    <div onPointerMove={track} className="glow rounded-2xl border border-line bg-linear-to-b from-raise to-night p-4 sm:p-8">
      <Mock name={p.mock} />
      <div className="mt-6 flex flex-wrap items-center justify-between gap-x-6"><StatusTag status={p.status} /><Stack items={p.stack} /></div>
      <p className="mt-3 text-[18px]">{p.summary}</p>
      <Go to={`work/${p.slug}`} className="group mt-3 inline-flex min-h-11 items-center gap-2 font-medium" aria-label={`Read the ${p.title} case study`}>Read the case study<ArrowRight size={18} className="text-blue transition-transform group-hover:translate-x-1.5" /></Go>
    </div>
  );
}

export function Expertise() {
  const [i, setI] = useState(0);
  const c = expertise[i], used = projects.filter((p) => p.areas.includes(c.id));
  return (
    <section id="expertise" className={`border-y border-line bg-panel ${band}`}>
      <div className="shell">
        <Reveal><h2 className="title max-w-[18ch]">Six disciplines, used together</h2></Reveal>
        <div className="mt-[clamp(36px,5vw,72px)] grid gap-10 lg:grid-cols-[1fr_1.25fr] lg:gap-20">
          <div role="group" aria-label="Expertise categories" className="border-t border-line">
            {expertise.map((e, k) => (
              <button type="button" key={e.id} aria-pressed={k === i} onClick={() => setI(k)} className={`relative flex min-h-16 w-full items-center justify-between gap-4 border-b border-line text-left text-[clamp(20px,2vw,28px)] leading-tight tracking-tight transition-all duration-300 lg:min-h-20 ${k === i ? "text-fg lg:pl-5" : "text-mute hover:text-fg"}`}>
                {k === i && <motion.span layoutId="skill" className="absolute -bottom-px left-0 h-px w-full bg-linear-to-r from-blue to-violet" />}
                {e.name}<ArrowRight size={20} className={`shrink-0 transition ${k === i ? "text-blue" : "opacity-0"}`} />
              </button>
            ))}
          </div>
          <div className="lg:min-h-[480px]" aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={c.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }}>
                <p className="text-[clamp(20px,2vw,26px)] leading-snug tracking-tight">{c.line}</p>
                <ul className="mt-8 flex flex-wrap gap-2.5">
                  {c.skills.map((s, n) => <motion.li key={s} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.03 * n }} className="rounded-md border border-line bg-raise px-4 py-2.5">{s}</motion.li>)}
                </ul>
                <div className="mt-10">
                  <p className="text-mute">Used in {used.length} of {projects.length} projects</p>
                  <div className="mt-3 grid grid-cols-[repeat(13,minmax(0,1fr))] gap-1.5" aria-hidden>{projects.map((p, n) => <motion.i key={p.slug} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: 0.05 * n }} className={`h-1.5 origin-left rounded-xs ${used.includes(p) ? "bg-blue" : "bg-line"}`} />)}</div>
                  <div className="mt-3 flex flex-wrap gap-x-6">{used.map((p) => <Go key={p.slug} to={`work/${p.slug}`} className="inline-flex min-h-11 items-center gap-1 text-[15px] text-mute transition hover:text-fg">{p.short}<ArrowUpRight size={14} /></Go>)}</div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}

export function About() {
  const [on, setOn] = useState(1);
  return (
    <section id="about" className={band}>
      <div className="shell grid gap-12 lg:grid-cols-[1.15fr_1fr] lg:gap-20">
        <div>
          <Reveal><h2 className="title">I work where operations and software meet</h2></Reveal>
          <Reveal delay={0.08} className="mt-8 grid max-w-[60ch] gap-5 text-[18px] text-mute">
            <p className="text-fg">I am a technology professional working across data analytics, enterprise application development, process automation, ERP data integration, operational excellence and AI development.</p>
            <p>I started beside welding robots at MetalMan Auto and now work in food manufacturing at Le Chocolat, where a good idea has to survive a busy shift. I sit with the department, understand the problem, then design and build the solution myself: the data behind it, the application people use and the report management reads.</p>
            <p>That range means fewer handovers between the person who understands the process and the person who builds the system.</p>
          </Reveal>
        </div>
        <Reveal delay={0.12}>
          <svg viewBox="0 0 400 260" className="w-full" aria-hidden>
            {disciplines.map((d, i) => <ellipse key={d.name} cx="200" cy="130" rx="185" ry="58" transform={`rotate(${i * 36} 200 130)`} fill={i === on ? "#5b8cff26" : "none"} stroke={i === on ? "#8fb0ff" : "#3a404d"} strokeWidth={i === on ? 2 : 1.2} className="transition-all duration-500" />)}
            <circle cx="200" cy="130" r="5" fill="#fff" />
          </svg>
          <ul className="mt-6 border-t border-line">
            {disciplines.map((d, i) => <li key={d.name} className="border-b border-line"><button type="button" aria-expanded={i === on} onClick={() => setOn(i)} onPointerEnter={(e) => e.pointerType === "mouse" && setOn(i)} className={`block min-h-13 w-full py-3 text-left transition ${i === on ? "" : "text-mute"}`}><span className="text-[18px] font-medium">{d.name}</span><span className={`grid transition-[grid-template-rows] duration-300 ${i === on ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}><span className="overflow-hidden text-[16px] text-mute">{d.text}</span></span></button></li>)}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}

export function Impact() {
  return (
    <section id="impact" className={`relative overflow-hidden ${band}`} style={{ background: "linear-gradient(160deg,#16204a,#1b1840 45%,#0a0b0e)" }}>
      <div className="shell">
        <Reveal><h2 className="title max-w-[17ch]">What changes when the system works</h2></Reveal>
        <ul className="mt-[clamp(36px,5vw,72px)] border-t border-white/20">
          {impact.map((x, i) => (
            <li key={x.to} className="border-b border-white/20"><Reveal delay={0.03 * (i % 3)} className="grid gap-x-10 gap-y-1 py-5 sm:grid-cols-[1fr_1.5fr] sm:items-baseline lg:py-6">
              <span className="text-[#b9c0dc]">{x.from}</span>
              <span className="text-[clamp(21px,2.5vw,34px)] leading-tight tracking-[-.025em]">{x.to}</span>
            </Reveal></li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Experience() {
  return (
    <section id="experience" className={band}>
      <div className="shell">
        <Reveal><h2 className="title">Experience and education</h2></Reveal>
        <div className="relative mt-[clamp(36px,5vw,72px)] pl-8 lg:pl-0">
          <motion.span initial={{ scaleY: 0 }} whileInView={{ scaleY: 1 }} viewport={{ once: true, amount: 0.1 }} transition={{ duration: 1.4, ease: "easeOut" }} className="absolute bottom-0 left-[5px] top-3 w-px origin-top bg-linear-to-b from-blue via-violet to-line lg:left-[calc(25%+5px)]" />
          {experience.map((x) => (
            <Entry key={x.company} when={x.period} title={x.title} place={x.company}>
              <p className="mt-5 max-w-[62ch] text-[18px] text-mute">{x.summary}</p>
              <div className="mt-9 grid gap-8 sm:grid-cols-3">
                {x.groups.map((g) => <div key={g.name}><h4 className="border-b border-line pb-3 font-medium">{g.name}</h4><ul className="mt-3 grid gap-2.5 text-[16px] leading-snug text-mute">{g.items.map((y) => <li key={y}>{y}</li>)}</ul></div>)}
              </div>
            </Entry>
          ))}
          <Entry when="Education" title={education.degree} place={education.school}><p className="mt-3 text-[18px] text-mute">{education.grade}</p></Entry>
          <Entry when="Publication" title={publication} place="Published"><span /></Entry>
          <Entry when="Certifications" title="Courses and certificates" place="" last><ul className="mt-2 grid gap-x-10 gap-y-2 text-[18px] text-mute sm:grid-cols-2">{certifications.map((c) => <li key={c}>{c}</li>)}</ul></Entry>
        </div>
      </div>
    </section>
  );
}

function Entry({ when, title, place, last, children }: { when: string; title: string; place: string; last?: boolean; children: React.ReactNode }) {
  return (
    <Reveal className={`relative grid gap-3 lg:grid-cols-[25%_1fr] ${last ? "pb-2" : "pb-16 lg:pb-24"}`}>
      <i className="absolute -left-8 top-[7px] size-[11px] rounded-full border-2 border-blue bg-night lg:left-[25%]" />
      <p className="text-mute">{when}</p>
      <div className="lg:pl-14"><h3 className="text-[clamp(25px,2.6vw,38px)] font-medium leading-tight tracking-[-.03em]">{title}</h3>{place && <p className="mt-1 text-[19px]">{place}</p>}{children}</div>
    </Reveal>
  );
}

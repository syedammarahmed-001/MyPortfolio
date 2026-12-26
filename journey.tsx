"use client";
import { ArrowDown, ArrowRight } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { chapters, site } from "@/lib/site";
import { Go, usePreview } from "./nav-context";
import { ResumeButton } from "./resume-button";
import { primary, secondary } from "./ui";

// Scroll position drives the 3D line: hero, six stations, then the whole plant.
export function Journey() {
  const root = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), rail = useRef<HTMLElement>(null);
  const [ready, setReady] = useState(false);
  const base = usePreview() ? "" : "/";

  useEffect(() => {
    const el = root.current!, cv = canvas.current!;
    const steps = [...el.querySelectorAll<HTMLElement>("[data-step]")], ticks = [...rail.current!.querySelectorAll<HTMLElement>("[data-tick]")];
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let before = 0, raf = 0, gone = false, seen = true, p = -1, world: import("./world").World | undefined;
    const target = () => {
      let v = 0;
      steps.forEach((s, i) => { const r = s.getBoundingClientRect(); if (r.top <= 1) v = i + Math.min(0.9999, -r.top / r.height); });
      return Math.max(0, v);
    };
    const paint = (now: number) => {
      if (gone || !world) return;
      const to = target(); p = p < 0 || still || Math.abs(to - p) > 1.6 ? to : p + (to - p) * (1 - Math.exp(-Math.min(0.25, (now - before) / 1000) * 7)); before = now;
      world.render(p, still ? 7.3 : now / 1000, still);
      steps.forEach((s, i) => s.style.setProperty("--s", String(world!.solve[i] ?? 1)));
      ticks.forEach((t, i) => { t.style.setProperty("--s", String(world!.solve[i + 1])); t.toggleAttribute("data-on", Math.floor(p + 0.25) === i + 1); });
      rail.current!.style.opacity = p > 0.6 && p < 6.8 ? "1" : "0"; rail.current!.style.visibility = p > 0.6 && p < 6.8 ? "visible" : "hidden";
      if (!still) { world.pace(now); if (seen) raf = requestAnimationFrame(paint); }
    };
    const kick = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(paint); };
    const size = () => { if (world && cv.clientWidth) { world.resize(cv.clientWidth, cv.clientHeight); kick(); } };
    const ro = new ResizeObserver(size), io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) kick(); });
    const move = (e: PointerEvent) => { if (world && !still && e.pointerType === "mouse") world.pointer = { x: e.clientX / innerWidth * 2 - 1, y: e.clientY / innerHeight * 2 - 1 }; };
    const lost = () => { gone = true; setReady(false); };
    addEventListener("pointermove", move, { passive: true }); if (still) addEventListener("scroll", kick, { passive: true });
    cv.addEventListener("webglcontextlost", lost);
    (async () => {
      try {
        const [{ World }] = await Promise.all([import("./world"), document.fonts?.load('500 48px "Geist Variable"')]);
        if (gone) return;
        world = new World(cv); (cv as unknown as { world: unknown }).world = world;
        ro.observe(cv); io.observe(el); size(); requestAnimationFrame(() => requestAnimationFrame(() => !gone && setReady(true)));
      } catch { /* no WebGL: the still picture stays, and every word is still on the page */ }
    })();
    return () => { gone = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); removeEventListener("pointermove", move); removeEventListener("scroll", kick); cv.removeEventListener("webglcontextlost", lost); world?.dispose(); };
  }, []);

  const words = "sticky top-0 flex h-svh flex-col justify-end pb-9 lg:justify-center lg:pb-0 lg:pt-10";
  return (
    <div ref={root} id="top" className="relative -mt-16">
      <div className="sticky top-0 h-svh overflow-hidden" aria-hidden>
        <picture><source media="(max-aspect-ratio: 1/1)" srcSet={`${base}line-tall.jpg`} /><img src={`${base}line-wide.jpg`} alt="" className="absolute inset-0 size-full object-cover" /></picture>
        <canvas ref={canvas} className={`absolute inset-0 size-full transition-opacity duration-1000 ${ready ? "" : "opacity-0"}`} />
        <div className="absolute inset-0 bg-[linear-gradient(0deg,#07080cf5_18%,#07080cb0_42%,transparent_60%)] lg:bg-[linear-gradient(90deg,#07080ceb,#07080c9c_30%,transparent_54%)]" />
      </div>
      <nav ref={rail} aria-label="Stations" className="pointer-events-none sticky top-0 z-20 -mt-[100svh] h-svh opacity-0 transition-opacity duration-500">
        <ol className="absolute right-3 top-1/3 grid -translate-y-1/2 lg:right-7 lg:top-1/2">
          {chapters.map((c) => (
            <li key={c.id}><Go to={`#${c.id}`} data-tick="" className="tick pointer-events-auto flex min-h-11 items-center justify-end gap-3 text-[14px]"><span className="hidden lg:block">{c.name}</span><i /></Go></li>
          ))}
        </ol>
      </nav>
      <div className="relative z-10 -mt-[100svh]">
        <section data-step="" className="h-[170svh]">
          <div className={`${words} shell`}>
            <h1 className="rise max-w-[11.5ch] text-[clamp(38px,5.3vw,84px)] font-medium leading-[1] tracking-[-.045em]">{site.headline}</h1>
            <p className="rise mt-5 max-w-[47ch] text-[16px] leading-normal text-[#ccd2df] lg:mt-7 lg:text-[18px]" style={{ "--d": 2 } as CSSProperties}>{site.intro}</p>
            <div className="rise mt-6 flex flex-wrap gap-3 lg:mt-9" style={{ "--d": 3 } as CSSProperties}><Go to="#weld" className={primary}>Follow the line<ArrowDown size={18} /></Go><Go to="#work" className={secondary}>Explore My Work</Go></div>
          </div>
        </section>
        {chapters.map((c) => (
          <section key={c.id} id={c.id} data-step="" className="h-[260svh] scroll-mt-0">
            <div className={`${words} shell`}>
              <div className="max-w-[33rem] pr-9 lg:pr-0">
                <p className="text-[15px] text-[#ccd2df]">{c.where}</p>
                <h2 className="mt-3 text-[clamp(29px,3.7vw,56px)] font-medium leading-[1.04] tracking-[-.04em]">{c.title}</h2>
                <p className="mt-4 text-[16px] leading-normal text-[#ccd2df] lg:mt-6 lg:text-[18px]">{c.problem}</p>
                <div className="fix my-5 lg:my-7" aria-hidden><i /></div>
                <p className="solved text-[17px] leading-normal lg:text-[20px]">{c.built}</p>
                <Go to={`work/${c.link}`} className="group mt-3 inline-flex min-h-11 items-center gap-2 font-medium lg:mt-4">See the project<ArrowRight size={18} className="text-blue transition-transform group-hover:translate-x-1.5" /></Go>
              </div>
            </div>
          </section>
        ))}
        <section data-step="" className="h-[190svh]">
          <div className={`${words} shell`}>
            <h2 className="max-w-[13ch] text-[clamp(34px,5vw,78px)] font-medium leading-[1.01] tracking-[-.045em]">Six problems. One connected line.</h2>
            <p className="mt-5 max-w-[44ch] text-[17px] text-[#ccd2df] lg:text-[19px]">I learn how the work is really done, build the system that fixes it, and connect it to the next one.</p>
            <div className="mt-7 flex flex-wrap gap-3"><Go to="#work" className={primary}>Explore My Work<ArrowDown size={18} /></Go><ResumeButton className={secondary} /></div>
          </div>
        </section>
      </div>
    </div>
  );
}

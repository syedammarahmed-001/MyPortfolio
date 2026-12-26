"use client";
import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { site } from "@/lib/site";
import { Go } from "./nav-context";

const links = [["Work", "#work"], ["Expertise", "#expertise"], ["About", "#about"], ["Experience", "#experience"]];

export function Header() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const close = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", close);
    return () => removeEventListener("keydown", close);
  }, [open]);
  return (
    <header className="no-print sticky top-0 z-50 border-b border-white/10 bg-night/55 backdrop-blur-lg">
      <div className="shell flex h-16 items-center gap-8">
        <Go to="#top" className="mr-auto flex min-h-11 items-center font-medium tracking-tight">{site.name}</Go>
        <nav aria-label="Main" className="hidden items-center gap-7 text-[15px] text-mute md:flex">
          {links.map(([name, to]) => <Go key={to} to={to} className="flex min-h-11 items-center transition hover:text-fg">{name}</Go>)}
          <Go to="#contact" className="flex min-h-10 items-center rounded-lg border border-line px-4 text-fg transition hover:border-mute">Contact</Go>
        </nav>
        <button type="button" aria-expanded={open} aria-controls="menu" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)} className="grid size-11 place-items-center md:hidden">
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>
      {open && (
        <nav id="menu" aria-label="Mobile" className="shell grid border-t border-line pb-5 pt-2 md:hidden">
          {[...links, ["Contact", "#contact"], ["Resume", "resume"]].map(([name, to]) => (
            <Go key={to} to={to} onClick={() => setOpen(false)} className="flex min-h-13 items-center border-b border-line/60 text-xl">{name}</Go>
          ))}
        </nav>
      )}
    </header>
  );
}

export function Footer() {
  return (
    <footer className="no-print border-t border-line">
      <div className="shell flex flex-wrap items-center justify-between gap-x-8 gap-y-2 py-7 text-[15px] text-mute">
        <span>{site.name}</span>
        <div className="flex flex-wrap gap-x-7">
          <a className="flex min-h-11 items-center hover:text-fg" href={site.linkedin} target="_blank" rel="noopener">LinkedIn</a>
          <Go to="resume" className="flex min-h-11 items-center hover:text-fg">Resume</Go>
          <Go to="#top" className="flex min-h-11 items-center hover:text-fg">Back to top</Go>
        </div>
      </div>
    </footer>
  );
}

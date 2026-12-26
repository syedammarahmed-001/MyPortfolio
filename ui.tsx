"use client";
import { motion, useReducedMotion } from "motion/react";
import type { PointerEvent, ReactNode } from "react";
import type { Status } from "@/lib/site";

export function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  const still = useReducedMotion();
  return (
    <motion.div className={className} initial={still ? false : { opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -8% 0px" }} transition={{ duration: 0.7, delay, ease: [0.2, 0.7, 0.1, 1] }}>
      {children}
    </motion.div>
  );
}

export const track = (e: PointerEvent<HTMLElement>) => {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--x", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--y", `${e.clientY - r.top}px`);
};

export const primary = "inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-fg px-6 font-medium text-[16px] text-night transition hover:bg-white hover:shadow-[0_8px_40px_-8px_#5b8cff99] active:scale-[.98]";
export const secondary = "inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-line bg-panel/70 px-6 font-medium text-[16px] text-fg transition hover:border-mute active:scale-[.98]";

const tone: Record<Status, string> = { Completed: "bg-ok", "Ongoing development": "bg-blue", Planned: "border border-mute" };
export function StatusTag({ status }: { status: Status }) {
  return <span className="inline-flex items-center gap-2 text-sm text-mute"><i className={`size-2 rounded-full ${tone[status]}`} />{status}</span>;
}

export function Stack({ items }: { items: string[] }) {
  return <p className="text-sm text-mute">{items.join(", ")}</p>;
}

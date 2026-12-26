"use client";
import { ArrowUpRight } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { site } from "@/lib/site";
import { ResumeButton } from "./resume-button";
import { usePreview } from "./nav-context";
import { primary, Reveal, secondary } from "./ui";

type Fields = { name: string; email: string; message: string };
const empty: Fields = { name: "", email: "", message: "" };
const KEY = "contact-draft";

export function Contact() {
  const preview = usePreview();
  const [f, setF] = useState<Fields>(empty);
  const [err, setErr] = useState<Partial<Fields>>({});
  const [state, setState] = useState<"idle" | "sending" | "sent" | "off" | "copied">("idle");
  useEffect(() => { try { const d = JSON.parse(sessionStorage.getItem(KEY) || "null"); if (d) setF({ ...empty, ...d }); } catch {} }, []);
  const set = (k: keyof Fields, v: string) => {
    const next = { ...f, [k]: v };
    setF(next); setErr({ ...err, [k]: undefined }); setState("idle");
    try { sessionStorage.setItem(KEY, JSON.stringify(next)); } catch {}
  };
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const bad: Partial<Fields> = {};
    if (!f.name.trim()) bad.name = "Enter your name";
    if (!/^\S+@\S+\.\S+$/.test(f.email)) bad.email = "Enter an email address, such as name@company.com";
    if (f.message.trim().length < 10) bad.message = "Write a short message";
    setErr(bad);
    const first = Object.keys(bad)[0];
    if (first) { document.getElementById(`c-${first}`)?.focus(); return; }
    if (preview) return setState("off");
    setState("sending");
    try {
      const r = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(f) });
      if (!r.ok) throw new Error();
      setState("sent"); setF(empty);
      try { sessionStorage.removeItem(KEY); } catch {}
    } catch { setState("off"); }
  };
  const copy = async () => { try { await navigator.clipboard.writeText(f.message); setState("copied"); } catch {} };
  const input = "mt-2 block w-full rounded-lg border border-line bg-night px-4 py-3 text-[16px] text-fg transition focus:border-blue";
  const field = (k: keyof Fields, label: string, area = false) => {
    const p = { id: `c-${k}`, name: k, value: f[k], "aria-invalid": !!err[k], "aria-describedby": err[k] ? `e-${k}` : undefined, className: `${input} ${err[k] ? "border-bad" : ""}` };
    return <div><label htmlFor={p.id} className="text-[15px]">{label}</label>
      {area ? <textarea {...p} rows={5} onChange={(e) => set(k, e.target.value)} /> : <input {...p} type={k === "email" ? "email" : "text"} autoComplete={k} onChange={(e) => set(k, e.target.value)} />}
      {err[k] && <p id={`e-${k}`} className="mt-1.5 text-sm text-bad">{err[k]}</p>}</div>;
  };
  const row = "flex min-h-14 items-center justify-between gap-4 border-b border-line";
  const link = (name: string, value: string, href: string) => href
    ? <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noopener" className={`${row} group`}><span className="text-mute">{name}</span><span className="flex min-w-0 items-center gap-2 break-all">{value}<ArrowUpRight size={16} className="text-blue transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" /></span></a>
    : <p className={row}><span className="text-mute">{name}</span><span className="text-mute">To be added</span></p>;
  return (
    <section id="contact" className="border-t border-line bg-panel py-[clamp(72px,10vw,152px)]">
      <div className="shell grid gap-14 lg:grid-cols-[1.15fr_1fr] lg:gap-20">
        <Reveal className="flex flex-col">
          <h2 className="title text-[clamp(36px,5.2vw,74px)]">Let’s Build Something That Moves Business Forward.</h2>
          <div className="mt-14 border-t border-line lg:mt-24">
            {link("LinkedIn", "Syed Ammar Ahmed", site.linkedin)}
            {link("Email", site.email, site.email && `mailto:${site.email}`)}
            {link("GitHub", "Profile", site.github)}
          </div>
          <div className="mt-7"><ResumeButton className={secondary} /></div>
        </Reveal>
        <Reveal delay={0.1}>
          <form onSubmit={submit} noValidate className="grid gap-5 rounded-2xl border border-line bg-raise/60 p-5 sm:p-8">
            {field("name", "Name")}{field("email", "Email")}{field("message", "What would you like to improve?", true)}
            <button type="submit" disabled={state === "sending"} className={`${primary} disabled:opacity-60`}>{state === "sending" ? "Sending" : "Send message"}</button>
            <div role="status" className="text-[15px]">
              {state === "sent" && <p className="text-ok">Your message was sent. Thank you.</p>}
              {(state === "off" || state === "copied") && <><p>Your message was not sent, because this form is not connected yet. You can email it to me instead.</p><button type="button" onClick={copy} className="mt-1 min-h-11 font-medium text-blue">{state === "copied" ? "Message copied" : "Copy my message"}</button></>}
            </div>
          </form>
        </Reveal>
      </div>
    </section>
  );
}

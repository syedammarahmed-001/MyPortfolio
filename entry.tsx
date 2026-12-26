import { useEffect, useState } from "react";
import { hydrateRoot } from "react-dom/client";
import { CaseStudy } from "@/components/case-study";
import { Footer, Header } from "@/components/header";
import { Home } from "@/components/home";
import { NavProvider, PreviewContext } from "@/components/nav-context";
import { Resume } from "@/components/resume";
import { projects } from "@/lib/site";

const resolve = (to: string) => (to.startsWith("#") ? to : `#${to.replace("/", "-")}`);
export function App() {
  const [hash, setHash] = useState("");
  useEffect(() => { const f = () => setHash(location.hash.slice(1)); f(); addEventListener("hashchange", f); return () => removeEventListener("hashchange", f); }, []);
  const p = projects.find((x) => `work-${x.slug}` === hash);
  const page = p ? p.slug : hash === "resume" ? "resume" : "home";
  useEffect(() => {
    const el = page === "home" && hash && hash !== "top" ? document.getElementById(hash) : null;
    if (el) el.scrollIntoView(); else scrollTo({ top: 0, behavior: page === "home" && hash === "top" ? "smooth" : "instant" });
  }, [page, hash]);
  return <PreviewContext.Provider value={true}><NavProvider value={resolve}><Header /><div key={page}>{p ? <CaseStudy project={p} /> : page === "resume" ? <Resume /> : <Home />}</div><Footer /></NavProvider></PreviewContext.Provider>;
}
if (typeof document !== "undefined") hydrateRoot(document.getElementById("root")!, <App />);

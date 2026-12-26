import { projects } from "@/lib/site";

export default function sitemap() {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  return ["", "/resume", ...projects.map((p) => `/work/${p.slug}`)].map((path) => ({ url: base + path }));
}

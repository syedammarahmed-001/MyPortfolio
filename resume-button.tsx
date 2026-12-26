"use client";
import { Download } from "lucide-react";
import { site } from "@/lib/site";
import { Go, usePreview } from "./nav-context";

export function ResumeButton({ className }: { className: string }) {
  const text = <><Download size={18} />Download My Resume</>;
  return usePreview() ? <Go to="resume" className={className}>{text}</Go> : <a href={site.resumePdf} download className={className}>{text}</a>;
}

"use client";
import { ArrowLeft, Download } from "lucide-react";
import { certifications, education, experience, expertise, projects, publication, site } from "@/lib/site";
import { Go, usePreview } from "./nav-context";
import { primary } from "./ui";

const bullets = [
  [
    "Develop and maintain Power BI dashboards and reporting across manufacturing, maintenance, quality and business processes.",
    "Build Power Apps canvas applications on SharePoint Lists to digitise processes and standardise data capture.",
    "Create Power Automate workflows for approvals, notifications, reminders and recurring reports.",
    "Work on business applications for maintenance (CMMS), HR (HRMS), audit and document management, and innovation management.",
    "Analyse Dynamics AX 2012 data using SQL, and structure SharePoint data for traceability.",
    "Introduced tablets in the plant and trained operators to use digital systems.",
    "Developing an internal AI platform with RAG and locally hosted language models.",
  ],
  [
    "Designed Excel and Power BI dashboards for shift output, rejection percentage and production efficiency.",
    "Collected, cleaned and analysed welding data from Panasonic TM-1400, Yaskawa and FANUC robots.",
    "Identified patterns in machine downtime and weld defects through root-cause analysis.",
    "Developed WeldSense AI, a machine-learning model for welding parameter optimisation.",
  ],
];

export function Resume() {
  const preview = usePreview();
  const h = "border-b border-[#14161c] pb-1 text-[17px] font-semibold";
  return (
    <main id="top" className="pb-20 print:pb-0">
      <div className="no-print shell flex max-w-[880px]! flex-wrap items-center justify-between gap-3 py-6">
        <Go to="#top" className="inline-flex min-h-11 items-center gap-2 text-mute hover:text-fg"><ArrowLeft size={18} />Back to site</Go>
        {preview ? <p className="text-[15px] text-mute">PDF download works on the live site</p> : <a href={site.resumePdf} download className={primary}><Download size={18} />Download PDF</a>}
      </div>
      <div className="mx-auto max-w-[840px] bg-white p-6 text-[15px] leading-[1.45] text-[#14161c] sm:p-14 print:max-w-none print:p-0 print:text-[10.5pt]">
        <h1 className="text-[34px] font-semibold leading-tight tracking-tight">{site.name}</h1>
        <p className="mt-1 text-[#3b4150]">Digital Transformation, Business Intelligence, Automation and AI Solutions</p>
        <p className="mt-1 break-words"><a className="underline" href={site.linkedin}>{site.linkedin.replace("https://www.", "")}</a><br /><span id="resume-contact">{site.email}</span></p>
        <p className="mt-5">Technology professional working across data analytics, enterprise application development, business process automation, ERP data integration and AI development in manufacturing and F&amp;B operations. Builds digital solutions that automate manual processes, improve operational visibility and support data-driven decisions.</p>
        <h2 className={`${h} mt-6`}>Experience</h2>
        {experience.map((x, i) => (
          <div key={x.company} className="mt-3">
            <div className="flex flex-wrap justify-between gap-x-6 font-semibold"><span>{x.title}, {x.company}</span><span>{x.period}</span></div>
            <ul className="mt-1.5 list-disc space-y-1 pl-5">{bullets[i].map((b) => <li key={b}>{b}</li>)}</ul>
          </div>
        ))}
        <h2 className={`${h} mt-6`}>Selected projects</h2>
        <ul className="mt-3 space-y-1.5">{projects.map((p) => <li key={p.slug}><b className="font-semibold">{p.title}{p.status === "Completed" ? "" : " (ongoing)"}.</b> {p.summary}</li>)}</ul>
        <h2 className={`${h} mt-6`}>Skills</h2>
        <ul className="mt-3 space-y-1.5">{expertise.map((e) => <li key={e.id}><b className="font-semibold">{e.name}:</b> {e.skills.join(", ")}</li>)}</ul>
        <h2 className={`${h} mt-6`}>Education</h2>
        <p className="mt-3"><b className="font-semibold">{education.degree}</b>, {education.school}. {education.grade}</p>
        <h2 className={`${h} mt-6`}>Publication and certifications</h2>
        <p className="mt-3">{publication}. {certifications.join("; ")}.</p>
      </div>
    </main>
  );
}

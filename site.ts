// All site content lives here. Edit this file to change the words, links or project status.

export const site = {
  name: "Syed Ammar Ahmed",
  tagline: "Digital Transformation, Business Intelligence, Power Platform, AI Solutions and Business Automation",
  headline: "I Build Intelligent Digital Systems That Transform Businesses.",
  intro:
    "From enterprise analytics and business automation to AI-powered applications, I design and develop technology solutions that simplify operations, improve decision-making and accelerate digital transformation.",
  linkedin: "https://www.linkedin.com/in/syed-ammar-ahmed-25a0a11b6",
  // Leave empty until you have the real value. The site shows a neutral placeholder.
  email: "sd.ammar.abad@gmail.com",
  github: "",
  resumePdf: "/Syed-Ammar-Ahmed-Resume.pdf",
};

// The scroll story. Each chapter is one station on the 3D production line.
export const chapters = [
  { id: "weld", name: "Weld quality", where: "MetalMan Auto", title: "A weld drifts, and nobody sees it until inspection", problem: "Unstable welding parameters turn into defects, rejection and rework.", built: "WeldSense AI, a machine-learning model for welding parameter optimisation, backed by analysis of data from Panasonic, Yaskawa and FANUC robots.", link: "weldsense-ai" },
  { id: "floor", name: "Plant floor", where: "Le Chocolat", title: "The shift ends, and the paper starts", problem: "Handwritten reports get typed up later, so numbers arrive late and mistakes stay hidden.", built: "Power Apps on tablets at the line, with operators trained to record each shift digitally.", link: "production-management" },
  { id: "data", name: "Plant data", where: "Le Chocolat and MetalMan Auto", title: "Thousands of records, and no clear answer", problem: "Output, rejection and downtime sit in separate files that never quite agree.", built: "Power BI dashboards on clean data models, showing performance by plant, line and shift.", link: "management-dashboards" },
  { id: "approvals", name: "Approvals", where: "Le Chocolat", title: "A request waits, and nobody knows where", problem: "Approvals by email and paper stall without anyone noticing.", built: "Power Automate workflows that pass each request to the next person and notify them in Teams and Outlook.", link: "approval-automation" },
  { id: "ai", name: "Company AI", where: "Le Chocolat, in development", title: "The answer exists, in a file no one can find", problem: "Company knowledge is spread across PDFs, scans and folders.", built: "An AI assistant, now in development, that answers from company documents using models hosted locally.", link: "enterprise-ai-platform" },
  { id: "sign", name: "Sign to speech", where: "SignSpeak, personal project", title: "Someone is speaking, and the room can’t hear it", problem: "Sign language reaches only the people who have learned it.", built: "SignSpeak, a deep-learning model that turns real-time hand gestures into text and speech.", link: "signspeak" },
];

export const disciplines = [
  { name: "Business operations", text: "How production, maintenance, quality, warehouse and HR actually run, shift by shift." },
  { name: "Data analytics", text: "Turning ERP and shop-floor records into measures that managers can act on." },
  { name: "Software development", text: "Internal applications with proper roles, validation and structure behind them." },
  { name: "Enterprise automation", text: "Approvals, notifications and data movement that run without anyone chasing them." },
  { name: "Artificial intelligence", text: "Assistants and agents that answer from the company’s own documents." },
];

export type Status = "Completed" | "Ongoing development" | "Planned";
export type MockName = "ai" | "cmms" | "production" | "bi" | "quality" | "approvals" | "warehouse" | "google" | "weld" | "targets" | "stock" | "medicine" | "sign";

export type Project = {
  slug: string;
  context: string; // where the work was done
  title: string;
  short: string;
  summary: string;
  problem: string;
  solution: string;
  contribution: string;
  value: string[];
  stack: string[];
  areas: string[]; // expertise categories this project draws on
  flow: { name: string; note: string }[];
  approach: { step: string; text: string }[];
  scope: { name: string; status: Status }[];
  status: Status;
  mock: MockName;
  // Add real screenshots or videos: put files in /public/media and list them here.
  media: { type: "image" | "video"; src: string; alt: string }[];
};

const ongoing = (...names: string[]) => names.map((name) => ({ name, status: "Ongoing development" as Status }));
const done = (...names: string[]) => names.map((name) => ({ name, status: "Completed" as Status }));
const planned = (...names: string[]) => names.map((name) => ({ name, status: "Planned" as Status }));

// Status: every project is marked "Ongoing development" until you confirm it is live.
// Change it to "Completed" only for work that people already use.
export const projects: Project[] = [
  {
    slug: "enterprise-ai-platform",
    context: "Le Chocolat",
    title: "Enterprise AI platform",
    short: "AI platform",
    summary: "An internal assistant for a manufacturing organisation that answers from company documents, using language models hosted on its own hardware.",
    problem: "Company knowledge sits in procedures, PDFs, scans and SharePoint folders. Finding one answer means knowing which file to open and who to ask, and public AI tools are not a suitable place for internal documents.",
    solution: "A private assistant in the style of ChatGPT. It retrieves the relevant passages from company documents first, then lets a locally hosted model write the answer from them, with agents set up for individual departments.",
    contribution: "I am developing the platform independently: retrieval design, model evaluation, document processing, departmental agents and the interface.",
    value: ["Staff can ask a question instead of searching folders", "Internal documents stay inside the company", "One foundation that each department can build on"],
    stack: ["Python", "RAG", "Ollama", "GPT-OSS", "OCR", "SharePoint"],
    areas: ["ai", "systems"],
    flow: [
      { name: "Documents", note: "PDFs, scans, SharePoint" },
      { name: "Processing", note: "OCR and text extraction" },
      { name: "Retrieval", note: "Finds relevant passages" },
      { name: "Local model", note: "Runs through Ollama" },
      { name: "Assistant", note: "Answers with its sources" },
    ],
    approach: [
      { step: "Start with the documents", text: "Scans and PDFs have to become clean, searchable text before a model can be useful." },
      { step: "Test models locally", text: "Compare open models, including GPT-OSS, on hardware the company controls." },
      { step: "Specialise by department", text: "Give each agent the documents and instructions for its own area." },
      { step: "Connect live data last", text: "ERP and SQL access follow once permissions and accuracy are dependable." },
    ],
    scope: [...ongoing("Internal AI assistant", "Retrieval-augmented generation", "Locally hosted models", "Departmental agents", "PDF processing and OCR", "SharePoint documents"), ...planned("ERP and SQL data", "Secure access by role", "Voice interaction")],
    status: "Ongoing development",
    mock: "ai",
    media: [],
  },
  {
    slug: "maintenance-management",
    context: "Le Chocolat",
    title: "Maintenance management system",
    short: "Maintenance (CMMS)",
    summary: "A digital CMMS for reporting breakdowns, assigning tasks and keeping a record against each machine.",
    problem: "When breakdowns are reported by phone or on paper, it is hard to see what is open, who has it and how often the same machine fails.",
    solution: "One application where a breakdown is reported once, assigned to a technician and tracked to closure, building a history for each piece of equipment.",
    contribution: "I design and develop the application, its data structure and its maintenance dashboards, working with the maintenance team on the process.",
    value: ["Open work and ownership visible to everyone", "Equipment history kept in one place", "Downtime data ready for analysis"],
    stack: ["Power Apps", "SharePoint", "Power Automate", "Power BI"],
    areas: ["apps", "automation", "bi"],
    flow: [
      { name: "Report", note: "Operator logs a breakdown" },
      { name: "Assign", note: "Task goes to a technician" },
      { name: "Repair", note: "Status updated on the job" },
      { name: "Close", note: "Cause and time recorded" },
      { name: "Analyse", note: "Maintenance dashboard" },
    ],
    approach: [
      { step: "Map the breakdown process", text: "Follow a fault from the operator who sees it to the technician who closes it." },
      { step: "Model the equipment", text: "Tie every task and breakdown to a machine record." },
      { step: "Design for the shop floor", text: "Few fields, large controls and clear statuses for tablet use." },
      { step: "Report from the same data", text: "Dashboards read the records directly, with no retyping." },
    ],
    scope: ongoing("Maintenance task management", "Breakdown tracking", "Equipment records", "Task assignment", "Status tracking", "Maintenance dashboards"),
    status: "Ongoing development",
    mock: "cmms",
    media: [],
  },
  {
    slug: "production-management",
    context: "Le Chocolat",
    title: "Production management application",
    short: "Production",
    summary: "Shift reports, job orders and quantities captured digitally at the line.",
    problem: "Paper shift reports are typed up later, so figures arrive late and mistakes are found after the shift that could explain them has gone home.",
    solution: "Operators record quantities, job orders and stoppages at the line, by line and shift, in a structured form that feeds performance reporting.",
    contribution: "I develop the application and its data model, and I introduced tablets on the plant floor and trained operators to work digitally.",
    value: ["Production data captured where it happens", "Consistent records across lines and shifts", "Less retyping between floor and office"],
    stack: ["Power Apps", "SharePoint", "Power Automate", "Power BI"],
    areas: ["apps", "automation", "bi", "systems"],
    flow: [
      { name: "Job order", note: "What the line should make" },
      { name: "Tablet entry", note: "Quantities and stoppages" },
      { name: "Validation", note: "Checks before submission" },
      { name: "Shared record", note: "Stored by line and shift" },
      { name: "Performance", note: "Production reporting" },
    ],
    approach: [
      { step: "Watch the shift", text: "See what operators record, when, and why numbers go missing." },
      { step: "Cut the form down", text: "Ask only for what will be used, and check it on entry." },
      { step: "Put it on tablets", text: "Replace manual recording at the line." },
      { step: "Train the operators", text: "A system counts only when the shift chooses to use it." },
    ],
    scope: [{ name: "Tablets introduced in the plant", status: "Completed" }, { name: "Operator training", status: "Completed" }, ...ongoing("Shift reporting", "Job order tracking", "Line and shift quantities", "Performance monitoring")],
    status: "Ongoing development",
    mock: "production",
    media: [],
  },
  {
    slug: "management-dashboards",
    context: "Le Chocolat",
    title: "Power BI management dashboards",
    short: "Power BI",
    summary: "Management reporting across OEE, downtime, quality, inventory, waste and S&OP, built on ERP and operational data.",
    problem: "When each department keeps its own spreadsheet, a management meeting starts by arguing about whose number is right.",
    solution: "Shared data models that bring Dynamics AX and operational records together, with dashboards that go from a plant KPI down to a machine, line or shift.",
    contribution: "I build the SQL extraction, data models, measures, report design and refreshes.",
    value: ["One agreed set of figures for management", "Losses traced to a machine, line or shift", "Monthly and year-to-date views from one model"],
    stack: ["Power BI", "DAX", "Power Query", "SQL", "Dynamics AX 2012"],
    areas: ["bi", "systems"],
    flow: [
      { name: "Dynamics AX", note: "Production, stock, sales" },
      { name: "SQL", note: "Extract and transform" },
      { name: "Data model", note: "Shared definitions" },
      { name: "Measures", note: "OEE, SQDCM, waste" },
      { name: "Dashboards", note: "Plant to machine" },
    ],
    approach: [
      { step: "Agree the definitions", text: "Settle what counts as downtime or good output before drawing a chart." },
      { step: "Validate the source", text: "Find duplicates, gaps and wrong entries in the operational data." },
      { step: "Model once", text: "Keep the logic in one place so every report agrees." },
      { step: "Design for decisions", text: "Open with the KPI, then let people drill into the cause." },
    ],
    scope: ongoing("OEE and downtime", "SQDCM KPIs", "Production performance", "Quality metrics", "Inventory", "Waste analysis", "S&OP", "Line utilisation", "Monthly and YTD reports"),
    status: "Ongoing development",
    mock: "bi",
    media: [],
  },
  {
    slug: "quality-and-safety",
    context: "Le Chocolat",
    title: "Digital quality and safety system",
    short: "Quality and safety",
    summary: "QC checklists, near-miss reports and compliance records moved from paper to structured digital forms.",
    problem: "Paper checklists prove that a check took place, but they are slow to search in an audit and hide patterns that matter.",
    solution: "Digital checklists and near-miss reports with required fields, ownership and follow-up, stored as searchable records.",
    contribution: "I design the forms, workflows and record structure with the quality and safety teams.",
    value: ["Audit records that can be found quickly", "Near misses followed up, not filed", "Checks completed the same way each time"],
    stack: ["Power Apps", "SharePoint", "Power Automate"],
    areas: ["apps", "automation"],
    flow: [
      { name: "Check", note: "QC checklist on screen" },
      { name: "Flag", note: "Failure or near miss" },
      { name: "Assign", note: "Owner and action" },
      { name: "Verify", note: "Action confirmed" },
      { name: "Record", note: "Ready for audit" },
    ],
    approach: [
      { step: "Collect the paper", text: "List every form in use and what each one is really for." },
      { step: "Standardise", text: "Merge duplicates and define pass, fail and required evidence." },
      { step: "Build the follow-up", text: "Make every failed check or near miss lead to an owner." },
      { step: "Keep it audit-ready", text: "Store who, what and when with each record." },
    ],
    scope: ongoing("Quality checklists", "QC records", "Near-miss reporting", "Safety tracking", "Compliance records", "Digital forms and workflows"),
    status: "Ongoing development",
    mock: "quality",
    media: [],
  },
  {
    slug: "approval-automation",
    context: "Le Chocolat",
    title: "Enterprise approval automation",
    short: "Approvals",
    summary: "Overtime, employee, R&D and customer requests routed to the right approver, with updates in Teams and Outlook.",
    problem: "Approvals by email and paper stall without anyone noticing, and nobody can say where a request is.",
    solution: "Requests enter through one form, follow the right approval levels automatically, and notify each person when it is their turn.",
    contribution: "I build the request apps and the Power Automate flows, including multi-level routing and notifications.",
    value: ["Every request has a visible status", "Approvers act from tools they already use", "A clear record of who approved what"],
    stack: ["Power Automate", "Power Apps", "SharePoint", "Teams", "Outlook"],
    areas: ["automation", "apps"],
    flow: [
      { name: "Request", note: "One form per type" },
      { name: "Route", note: "Rules choose the path" },
      { name: "Approve", note: "One or more levels" },
      { name: "Notify", note: "Teams and Outlook" },
      { name: "Record", note: "Decision and history" },
    ],
    approach: [
      { step: "Write down the rules", text: "Turn unwritten approval habits into clear conditions." },
      { step: "Build one pattern", text: "Reuse the same routing design for each request type." },
      { step: "Meet people where they are", text: "Send approvals to Teams and Outlook." },
      { step: "Handle the exceptions", text: "Plan for rejections, changes and absent approvers." },
    ],
    scope: ongoing("Overtime requests", "Employee and leave requests", "R&D multi-level approvals", "Customer unblock approvals", "Management notifications", "Teams and Outlook integration"),
    status: "Ongoing development",
    mock: "approvals",
    media: [],
  },
  {
    slug: "inventory-and-warehouse",
    context: "Le Chocolat",
    title: "Inventory and warehouse management",
    short: "Warehouse",
    summary: "Digital stock processes that make quantities and locations easier to see and check.",
    problem: "When stock is tracked in separate sheets, the warehouse, production and the ERP can each hold a different number.",
    solution: "A structured application for stock records and movements, with reporting that sets warehouse data beside ERP data.",
    contribution: "I develop the application and connect its records to inventory reporting.",
    value: ["Stock visible to the teams that depend on it", "Differences found earlier", "Movements recorded consistently"],
    stack: ["Power Apps", "SharePoint", "Dynamics AX 2012", "SQL", "Power BI"],
    areas: ["apps", "systems", "bi"],
    flow: [
      { name: "Receive", note: "Stock recorded" },
      { name: "Locate", note: "Position assigned" },
      { name: "Move", note: "Issue or transfer" },
      { name: "Compare", note: "Against ERP records" },
      { name: "Report", note: "Inventory view" },
    ],
    approach: [
      { step: "Trace a movement", text: "Follow stock from receipt to the production line." },
      { step: "Clean the master data", text: "Fix duplicate and inconsistent items first." },
      { step: "Record at the source", text: "Capture the movement when it happens." },
      { step: "Compare with ERP", text: "Use differences to improve both sets of records." },
    ],
    scope: ongoing("Stock records", "Inventory movements", "Warehouse reporting"),
    status: "Ongoing development",
    mock: "warehouse",
    media: [],
  },
  {
    slug: "google-workspace-automation",
    context: "Le Chocolat",
    title: "Google Workspace automation",
    short: "Google Workspace",
    summary: "Custom Apps Script that turns Google Forms and Sheets into dependable business processes.",
    problem: "Forms and Sheets are quick to start with, but someone ends up copying rows, fixing formats and sending the same email each day.",
    solution: "Apps Script code that checks each submission, organises the data and starts the next step automatically.",
    contribution: "I write the scripts and connect the forms, sheets and notifications.",
    value: ["Repetitive copying removed", "Cleaner data from the first entry", "More from tools teams already know"],
    stack: ["Google Apps Script", "Google Sheets", "Google Forms"],
    areas: ["automation"],
    flow: [
      { name: "Form", note: "Someone submits" },
      { name: "Trigger", note: "Script starts" },
      { name: "Process", note: "Validate and format" },
      { name: "Sheet", note: "Organised record" },
      { name: "Next step", note: "Notify or report" },
    ],
    approach: [
      { step: "Find the repeated step", text: "Look for the task someone does by hand every day." },
      { step: "Script the rules", text: "Put checks and formatting in code." },
      { step: "Trigger it automatically", text: "Run on submission or on a schedule." },
      { step: "Know when to move on", text: "Move a process to an application when it outgrows a sheet." },
    ],
    scope: ongoing("Google Apps Script", "Google Sheets automation", "Google Forms integration", "Automated data processing"),
    status: "Ongoing development",
    mock: "google",
    media: [],
  },
  {
    slug: "weldsense-ai",
    context: "MetalMan Auto",
    title: "WeldSense AI",
    short: "WeldSense AI",
    summary: "A machine-learning model for welding parameter optimisation, developed during a robotics internship on a live shop floor.",
    problem: "Robotic welding depends on settings staying right. When they drift, defects show up later as rejection and rework, far from the moment that caused them.",
    solution: "Welding performance data from Panasonic TM-1400, Yaskawa and FANUC robots was collected and cleaned, then used to study defect patterns and develop a model for choosing better parameters.",
    contribution: "I developed the model, prepared the welding data and carried out root-cause analysis on downtime and weld defects with the production and robotics teams.",
    value: ["Parameter choices supported by data", "Defect patterns traced to likely causes", "Supports less rework on the line"],
    stack: ["Python", "Machine learning", "Power BI", "Excel"],
    areas: ["robotics", "ai", "bi"],
    flow: [
      { name: "Robots", note: "Panasonic, Yaskawa, FANUC" },
      { name: "Weld data", note: "Collected and cleaned" },
      { name: "Root cause", note: "Downtime and defects" },
      { name: "Model", note: "Parameter optimisation" },
      { name: "Team", note: "Clear, usable insights" },
    ],
    approach: [
      { step: "Learn the process", text: "Understand how the robots weld before touching the data." },
      { step: "Clean the records", text: "Prepare production and welding data from several robot makes." },
      { step: "Find the patterns", text: "Link recurring defects and stoppages to their causes." },
      { step: "Model the parameters", text: "Apply machine learning to parameter optimisation." },
    ],
    scope: done("Welding data analysis", "Root-cause analysis", "Machine-learning model"),
    status: "Completed",
    mock: "weld",
    media: [],
  },
  {
    slug: "signspeak",
    context: "Personal project",
    title: "SignSpeak",
    short: "SignSpeak",
    summary: "A deep-learning application that translates real-time hand gestures into text and speech.",
    problem: "People who use sign language are often understood only by others who have learned it.",
    solution: "A computer vision model recognises hand gestures as they happen, then presents them as text and spoken words in a simple graphical interface.",
    contribution: "I built the gesture model and the interface around it.",
    value: ["Gestures turned into words in real time", "Speech output as well as text", "An interface made for practical use"],
    stack: ["Python", "Computer vision", "Deep learning"],
    areas: ["ai"],
    flow: [
      { name: "Camera", note: "Live hand movement" },
      { name: "Vision", note: "Gesture captured" },
      { name: "Model", note: "Gesture recognised" },
      { name: "Text", note: "Word on screen" },
      { name: "Speech", note: "Word spoken aloud" },
    ],
    approach: [
      { step: "Capture", text: "Read hand gestures in real time." },
      { step: "Recognise", text: "Use deep learning to identify each gesture." },
      { step: "Speak", text: "Turn the result into text and speech." },
      { step: "Make it usable", text: "Wrap the model in a graphical interface." },
    ],
    scope: done("Gesture recognition model", "Text and speech output", "Graphical interface"),
    status: "Completed",
    mock: "sign",
    media: [],
  },
  {
    slug: "manufacturing-dashboard",
    context: "Freelance, since 2021",
    title: "Manufacturing production dashboard",
    short: "Production dashboard",
    summary: "Target against actual output, rejection and downtime by shift, built for manufacturing clients in Excel and Power BI.",
    problem: "Preparing the same production report by hand each time takes hours and leaves little time to act on it.",
    solution: "Dashboards that compare targets with actual output by shift, fed by automated data preparation in Power Query and DAX.",
    contribution: "I designed and built the dashboards and automated the recurring reports as a freelancer.",
    value: ["Gaps against target visible by shift", "Less manual data preparation", "Shorter reporting cycles"],
    stack: ["Power BI", "Excel", "Power Query", "DAX"],
    areas: ["bi"],
    flow: [
      { name: "Shift data", note: "Output and rejects" },
      { name: "Power Query", note: "Automated clean-up" },
      { name: "DAX", note: "Target against actual" },
      { name: "Dashboard", note: "Shift by shift" },
    ],
    approach: [
      { step: "Define the target", text: "Agree what good output looks like for each shift." },
      { step: "Automate the clean-up", text: "Replace manual preparation with Power Query." },
      { step: "Compare", text: "Show the gap between target and actual first." },
    ],
    scope: done("Target and actual tracking", "Shift-wise performance", "Rejection and downtime views", "Automated reports"),
    status: "Completed",
    mock: "targets",
    media: [],
  },
  {
    slug: "supply-chain-analytics",
    context: "Analytics project",
    title: "Supply chain and inventory analytics",
    short: "Supply chain",
    summary: "ABC analysis, stock ageing and demand forecasting to show which inventory matters and which is standing still.",
    problem: "Slow-moving stock ties up space and money, while the items that matter most can run short.",
    solution: "ABC, stock coverage and ageing analysis to rank inventory, with demand forecasts from moving average and exponential smoothing models.",
    contribution: "I carried out the analysis and forecasting, and built the Power BI dashboard for order fulfilment.",
    value: ["High-value stock clearly identified", "Slow-moving items brought to light", "Forecasts to support planning"],
    stack: ["Power BI", "Excel", "Forecasting"],
    areas: ["bi"],
    flow: [
      { name: "Stock data", note: "Items and movements" },
      { name: "ABC", note: "Ranked by value" },
      { name: "Ageing", note: "Slow movers found" },
      { name: "Forecast", note: "Expected demand" },
      { name: "Dashboard", note: "Order fulfilment" },
    ],
    approach: [
      { step: "Rank", text: "Use ABC analysis to separate the vital few from the many." },
      { step: "Age", text: "Check how long stock has been standing." },
      { step: "Forecast", text: "Compare moving average with exponential smoothing." },
    ],
    scope: done("ABC analysis", "Inventory ageing and coverage", "Demand forecasting", "Fulfilment dashboard"),
    status: "Completed",
    mock: "stock",
    media: [],
  },
  {
    slug: "caregenic",
    context: "AI project",
    title: "CareGenic",
    short: "CareGenic",
    summary: "An interactive medicine prescription system that combines NLP with classification algorithms.",
    problem: "People describe how they feel in everyday words and in different languages, which structured systems struggle to read.",
    solution: "A system that uses natural language processing to read the description and classification algorithms to sort it, with multi-language support.",
    contribution: "I developed the AI components and the backend logic.",
    value: ["Accepts everyday language", "Supports several languages", "Joins NLP and classification in one flow"],
    stack: ["Python", "NLP", "Classification"],
    areas: ["ai"],
    flow: [
      { name: "Description", note: "Everyday words" },
      { name: "Language", note: "Several supported" },
      { name: "NLP", note: "Meaning extracted" },
      { name: "Classifier", note: "Input categorised" },
      { name: "Response", note: "Interactive result" },
    ],
    approach: [
      { step: "Understand the text", text: "Use NLP to work with natural descriptions." },
      { step: "Classify", text: "Sort the input with classification algorithms." },
      { step: "Connect", text: "Join the parts with backend logic and language support." },
    ],
    scope: done("NLP and classification", "Backend logic", "Multi-language support"),
    status: "Completed",
    mock: "medicine",
    media: [],
  },
];

export const expertise = [
  { id: "bi", name: "Business intelligence and data", line: "Reporting that begins with an agreed definition and ends in a decision.", skills: ["Microsoft Power BI", "DAX", "Power Query", "Advanced Excel", "SQL", "Pandas and NumPy", "Data modelling", "KPI development", "OEE analysis", "Operational reporting", "S&OP analytics", "ABC and ageing analysis", "Demand forecasting", "Root-cause analysis"] },
  { id: "apps", name: "Application development", line: "Internal applications people can use on a tablet, mid-shift.", skills: ["Microsoft Power Apps", "SharePoint", "Power Platform", "Application architecture", "Role-based access", "Business application development", "Responsive application design"] },
  { id: "automation", name: "Automation", line: "Work that moves to the next person without a reminder.", skills: ["Power Automate", "Microsoft Teams integration", "Outlook automation", "Approval workflows", "Google Apps Script", "Google Sheets automation", "Process automation"] },
  { id: "systems", name: "Enterprise systems", line: "Getting dependable data out of the systems a business already runs on.", skills: ["Microsoft Dynamics AX 2012", "ERP data analysis", "SQL data extraction", "Database integration", "Inventory and production data", "Data governance"] },
  { id: "ai", name: "Artificial intelligence", line: "From trained models to assistants grounded in company knowledge.", skills: ["Python", "Machine learning", "NLP", "Computer vision", "RAG architecture", "LLM integration", "Ollama", "GPT-OSS models", "AI agents", "Document intelligence", "OCR", "Enterprise knowledge systems"] },
  { id: "robotics", name: "Robotics and electronics", line: "Hands-on time with the machines that the data comes from.", skills: ["Panasonic TM-1400", "Yaskawa robots", "FANUC robots", "Welding data analysis", "Gesture recognition", "Raspberry Pi", "Arduino IDE", "Proteus", "MATLAB"] },
];

export const impact = [
  { from: "Manual recording and retyping", to: "Data captured once, at the source" },
  { from: "Errors found at month end", to: "Records checked on entry" },
  { from: "Reports built on request", to: "Dashboards open to those who need them" },
  { from: "Decisions made from opinion", to: "Decisions made from agreed figures" },
  { from: "Paper forms in each department", to: "Digital workflows with clear steps" },
  { from: "Information spread across files", to: "Business information in shared systems" },
  { from: "Requests nobody owns", to: "A named owner and a visible status" },
  { from: "One-off spreadsheets", to: "Internal solutions that can grow" },
  { from: "AI as an experiment", to: "AI grounded in company knowledge" },
];

export const experience = [
  {
    company: "Le Chocolat LLC",
    title: "Data Management Specialist",
    period: "April 2026 to present",
    summary: "The role centres on operational data. In practice it extends to the applications, automations and reports that data depends on, across manufacturing, maintenance, quality and business processes.",
    groups: [
      { name: "Data and reporting", items: ["Power BI dashboards and operational reporting", "KPI reporting across departments", "Dynamics AX and SQL data analysis", "SharePoint data structure and traceability"] },
      { name: "Applications and automation", items: ["Power Apps canvas applications", "Power Automate approvals and reminders", "CMMS, HRMS and document workflows", "Innovation management workflows"] },
      { name: "AI and improvement", items: ["Enterprise AI development", "Operational requirements turned into screens and rules", "Tablet rollout in the plant", "Operator training"] },
    ],
  },
  {
    company: "MetalMan Auto Ltd",
    title: "Robotic Engineer Intern, Data Analytics and Automation",
    period: "September 2024 to October 2025",
    summary: "Shop-floor experience with welding robots, and the data they produce.",
    groups: [
      { name: "Reporting", items: ["Excel and Power BI dashboards", "Shift output, rejection and efficiency"] },
      { name: "Robot data", items: ["Panasonic TM-1400, Yaskawa and FANUC", "Weld defect and downtime analysis"] },
      { name: "Machine learning", items: ["WeldSense AI for welding parameters", "Insights shared with production teams"] },
    ],
  },
];

export const education = { degree: "B.Tech, Electronics System Engineering", school: "NIELIT Aurangabad, 2021 to 2025", grade: "CGPA 7.9" };
export const publication = "IEEE conference paper, ODICON 2024 (Paper ID 227)";
export const certifications = ["Python, HENNGE", "Microsoft Excel", "Diploma in Advanced Excel, Tally and HTML", "Microsoft 365"];

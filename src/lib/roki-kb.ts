import {
  ACTIVITIES,
  CERTIFICATES,
  EDUCATION,
  EXPERIENCE,
  PERSONAL_INFO,
  PROJECTS,
  RESEARCH_INTERESTS,
  SITE_CONFIG,
  SKILL_CATEGORIES,
} from "@/data/portfolio";

export interface RokiAction {
  label: string;
  href: string;
  type: "section" | "external" | "modal";
}

export interface RokiResponse {
  text: string;
  actions?: RokiAction[];
}

export const ROKI_SUGGESTED_QUESTIONS = [
  "Where does Rokon work?",
  "What are his technical skills?",
  "Show me his projects.",
  "Tell me about his education.",
  "Download his resume.",
  "How can I contact Rokon?",
];

export function queryRokiAssistant(rawQuery: string): RokiResponse {
  const q = rawQuery.trim().toLowerCase();

  if (!q) {
    return {
      text: "Meow! I'm ROKI, a local portfolio assistant powered by verified public data on this site (not a generative AI). Ask me about Rokon's education, work experience, skills, projects, or contact details.",
      actions: [{ label: "Explore About", href: "#about", type: "section" }],
    };
  }

  // Guard against unavailable / private / unverified info
  if (
    /\b(cgpa|gpa at university|semester|graduation|student id|nid|national id|address|home address|phone|mobile number|salary|age|birth|religion)\b/.test(
      q
    )
  ) {
    return {
      text: "That information is not available in the public portfolio. For privacy and accuracy, only verified public academic and professional details are shared here.",
      actions: [
        { label: "View Education", href: "#education", type: "section" },
        { label: "Contact Rokon", href: "#contact", type: "section" },
      ],
    };
  }

  // Greetings
  if (/^(hi|hello|hey|meow|yo|salam|assalamu)\b/.test(q)) {
    return {
      text: `Hello! I'm ROKI, ${PERSONAL_INFO.fullName}'s local portfolio assistant. He is a ${PERSONAL_INFO.title} based in ${PERSONAL_INFO.location}. How can I help you explore his portfolio?`,
      actions: [
        { label: "About Rokon", href: "#about", type: "section" },
        { label: "View Projects", href: "#projects", type: "section" },
      ],
    };
  }

  // Specific company queries
  if (q.includes("genmorphics")) {
    const exp = EXPERIENCE[0];
    return {
      text: `At ${exp.company}, Rokon works as a ${exp.role} (${exp.type}, ${exp.duration}). ${exp.focus}`,
      actions: [
        { label: "View Experience", href: "#experience", type: "section" },
        { label: "Company Website", href: exp.website, type: "external" },
      ],
    };
  }

  if (q.includes("sme")) {
    const exp = EXPERIENCE[1];
    return {
      text: `At ${exp.company}, Rokon works as a ${exp.role} (${exp.type}, ${exp.duration}). ${exp.focus}`,
      actions: [
        { label: "View Experience", href: "#experience", type: "section" },
        { label: "Company Website", href: exp.website, type: "external" },
      ],
    };
  }

  if (q.includes("arc")) {
    const exp = EXPERIENCE[2];
    return {
      text: `At ${exp.company}, Rokon works as an ${exp.role} (${exp.type}, ${exp.duration}). ${exp.focus}`,
      actions: [
        { label: "View Experience", href: "#experience", type: "section" },
        { label: "Company Website", href: exp.website, type: "external" },
      ],
    };
  }

  // Work / Experience
  if (/(work|job|experience|company|companies|career|intern|annotat|label)/.test(q)) {
    const summary = EXPERIENCE.map(
      (e) => `• ${e.company} — ${e.role} (${e.type}, ${e.duration})`
    ).join("\n");
    return {
      text: `Rokon currently holds three part-time roles in AI data annotation and image labeling:\n${summary}`,
      actions: [{ label: "Go to Experience", href: "#experience", type: "section" }],
    };
  }

  // Education / University
  if (/(education|university|college|school|study|studying|degree|hsc|ssc|diu|daffodil)/.test(q)) {
    const summary = EDUCATION.map(
      (ed) =>
        `• ${ed.institution}: ${ed.degree} (${ed.field}, ${ed.statusOrYear}${ed.gpa ? `, ${ed.gpa}` : ""})`
    ).join("\n");
    return {
      text: `Here is Rokon's academic journey:\n${summary}`,
      actions: [{ label: "Go to Education", href: "#education", type: "section" }],
    };
  }

  // Skills
  if (/(skill|tech|stack|language|program|python|java|c\+\+|cisco|packet|premiere|prompt)/.test(q)) {
    const summary = SKILL_CATEGORIES.map(
      (cat) => `• ${cat.title}: ${cat.skills.join(", ")}`
    ).join("\n");
    return {
      text: `Rokon's verified technical and professional skills:\n${summary}`,
      actions: [{ label: "Explore Skill Galaxy", href: "#skills", type: "section" }],
    };
  }

  // Projects
  if (/(project|renstone|lost|found|hospital|network|simulation|numerical|regex|regexforge|portfolio|work)/.test(q)) {
    const summary = PROJECTS.map((p) => `• ${p.title} (${p.category}): ${p.overview}`).join("\n");
    return {
      text: `Featured projects by Rokon:\n${summary}`,
      actions: [
        { label: "View Projects", href: "#projects", type: "section" },
        { label: "Try AI Lab", href: "#ai-lab", type: "section" },
      ],
    };
  }

  // Achievements / Certificates
  if (/(achieve|certificate|award|contest|bootcamp|lab|typetrek|prompt battle)/.test(q)) {
    const actList = ACTIVITIES.map((a) => `• ${a.title} (${a.organizer}, ${a.year})`).join("\n");
    return {
      text: `Confirmed activities & ${CERTIFICATES.length} verified participation certificates:\n${actList}`,
      actions: [{ label: "View Certificates", href: "#achievements", type: "section" }],
    };
  }

  // Research interests
  if (/(research|interest|future|goal|vision|esports|vision|human-ai)/.test(q)) {
    const topics = RESEARCH_INTERESTS.map((r) => r.title).join(", ");
    return {
      text: `Rokon's future learning and research interests include: ${topics}. These are areas of ongoing study and future ambition.`,
      actions: [{ label: "View Research Vision", href: "#research", type: "section" }],
    };
  }

  // Resume
  if (/(resume|cv|download|pdf)/.test(q)) {
    return {
      text: "You can view the print-friendly public resume or download the ATS-friendly PDF directly from the Resume & Contact section.",
      actions: [
        { label: "Download Resume PDF", href: "/resume/MD-Rokonuzzaman-Rokon-Resume.pdf", type: "external" },
        { label: "Print-Friendly Resume", href: "/resume", type: "external" },
      ],
    };
  }

  // GitHub / LinkedIn / Contact
  if (/(contact|email|mail|github|linkedin|reach|hire|connect|social|share|qr)/.test(q)) {
    return {
      text: `You can reach ${PERSONAL_INFO.fullName} at ${PERSONAL_INFO.email}, or connect via GitHub (${SITE_CONFIG.githubUsername}) and LinkedIn.`,
      actions: [
        { label: "Contact Section", href: "#contact", type: "section" },
        { label: "GitHub Profile", href: PERSONAL_INFO.github, type: "external" },
        { label: "LinkedIn", href: PERSONAL_INFO.linkedin, type: "external" },
      ],
    };
  }

  // Who is Rokon / Intro
  if (/(who|about|rokon|rokonuzzaman|intro|bio)/.test(q)) {
    return {
      text: `${PERSONAL_INFO.fullName} — ${PERSONAL_INFO.title}. ${PERSONAL_INFO.intro}`,
      actions: [{ label: "Read About Me", href: "#about", type: "section" }],
    };
  }

  // Fallback
  return {
    text: "I don't have specific details on that topic in my local knowledge base. Try asking about Rokon's work experience, skills, projects, education, certificates, or contact info!",
    actions: [
      { label: "Experience", href: "#experience", type: "section" },
      { label: "Projects", href: "#projects", type: "section" },
    ],
  };
}

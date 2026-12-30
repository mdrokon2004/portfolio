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
  type ProjectItem,
} from "@/data/portfolio";

/*
 * Roki answers only from the portfolio data on this site. There is no AI service behind it,
 * so nothing is sent anywhere, there is no key to protect, and it cannot make things up.
 */

export interface RokiAction {
  label: string;
  href: string;
  type: "section" | "external";
}

export interface RokiResponse {
  text: string;
  actions?: RokiAction[];
  /** false when the portfolio has no answer */
  known?: boolean;
}

export const ROKI_GREETING = "Hey! I'm Roki, your little portfolio buddy! Want to learn about my human?";

const section = (label: string, id: string): RokiAction => ({ label, href: `#${id}`, type: "section" });
const external = (label: string, href: string): RokiAction => ({ label, href, type: "external" });

const shortTitle = (p: ProjectItem) => p.title.split(" — ")[0];

/** Words that point to one particular project. */
const PROJECT_WORDS: Record<string, RegExp> = {
  "regexforge-engine": /regex|compiler|automata|\bnfa\b|\bdfa\b/,
  "renstone-ecommerce": /renstone|e-?commerce|shop|store|jewel|watches/,
  "diu-lost-found": /lost|found\b/,
  "hospital-management": /hospital|patient|doctor/,
  "computer-network-sim": /network|packet tracer|routing|\brip\b/,
  "numerical-methods-project": /numerical|linear|solver|jacobi|seidel|equation/,
};

/** Common technologies people ask about; anything not in the portfolio gets an honest "not listed". */
const OTHER_TECH =
  /\b(rust|golang|kotlin|swift|flutter|dart|angular|vue|svelte|django|flask|fastapi|laravel|spring|node(?:\.?js)?|express|mongodb|postgres(?:ql)?|firebase|docker|kubernetes|aws|azure|gcp|linux|tensorflow|pytorch|keras|opencv|pandas|numpy|figma|photoshop|unity|unreal|c#|\.net|ruby|scala|matlab|excel|power ?bi|tableau)(?![\w+#])/;

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const hasWord = (q: string, word: string) =>
  new RegExp(`(^|[^\\w+#])${escape(word.toLowerCase())}($|[^\\w+#])`).test(q);

function projectAnswer(p: ProjectItem): RokiResponse {
  const actions: RokiAction[] = [];
  if (p.liveUrl) actions.push(external("Open it live", p.liveUrl));
  if (p.repoUrl) actions.push(external("See the code", p.repoUrl));
  actions.push(section("All projects", "projects"));
  return {
    text: `${p.title}\n${p.overview}\n\nRokon's part: ${p.contribution}\nBuilt with: ${p.technologies.join(", ")}.`,
    actions,
  };
}

function skillAnswer(q: string): RokiResponse | null {
  const all = SKILL_CATEGORIES.flatMap((c) => c.skills.map((skill) => ({ skill, group: c.title })));
  // "C" alone is too easy to hit by accident, so it needs a hint that a language is meant.
  const hit = all.find(({ skill }) =>
    skill === "C" ? /\bc (language|programming|code|project)|(know|use|in) c\b/.test(q) : hasWord(q, skill)
  );
  if (hit) {
    const used = PROJECTS.filter((p) => p.technologies.some((t) => t.toLowerCase() === hit.skill.toLowerCase()));
    return {
      text:
        `Yes! ${hit.skill} is on Rokon's skills list, under ${hit.group}.` +
        (used.length ? ` It was used in ${used.map(shortTitle).join(" and ")}.` : ""),
      actions: [
        ...used.flatMap((p) => (p.liveUrl ? [external(shortTitle(p), p.liveUrl)] : p.repoUrl ? [external(shortTitle(p), p.repoUrl)] : [])),
        section("All skills", "skills"),
      ],
    };
  }
  const other = q.match(OTHER_TECH);
  if (other) {
    return {
      text: `I can't find "${other[1]}" in Rokon's portfolio, so I won't guess. You can see everything that is listed, or ask Rokon directly.`,
      actions: [section("All skills", "skills"), section("Contact", "contact")],
      known: false,
    };
  }
  return null;
}

export function queryRokiAssistant(rawQuery: string): RokiResponse {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return { text: ROKI_GREETING, actions: [section("About Rokon", "about")] };

  // Private or unpublished details
  if (
    /\b(cgpa|student id|nid|national id|home address|phone|mobile|whatsapp|salary|age|how old|birth(?:day)?|religion|married|girlfriend|boyfriend|semester|graduat\w*)\b/.test(q) ||
    (/\baddress\b/.test(q) && !/e-?mail/.test(q))
  ) {
    return {
      text: "That isn't in the public portfolio, so I can't tell you. I only share what Rokon has published here.",
      actions: [section("Education", "education"), section("Contact Rokon", "contact")],
      known: false,
    };
  }

  if (/^(hi+|hello|hey+|yo|salam|assalamu.*)\b[\s!.,]*(roki|there)?[\s!.]*$/.test(q)) {
    return {
      text: `Hi there! My human is ${PERSONAL_INFO.fullName}, from ${PERSONAL_INFO.location}. Ask me about projects, skills, work or studies!`,
      actions: [section("About Rokon", "about"), section("Projects", "projects")],
    };
  }
  if (/\b(who|what) are you\b|\byour name\b|are you (an? )?(ai|bot|human|real)|\bkibo\b/.test(q)) {
    return {
      text: "I'm Roki! I live on this page and answer from the information published here. I'm not a generative AI, so if something isn't in the portfolio, I'll tell you. My artwork is Kibo from Pippo Mascot (MIT licence).",
      actions: [external("Pippo Mascot", "https://github.com/codewithevilxd/pippo")],
    };
  }
  if (/\b(thanks|thank you|thx|dhonnobad)\b/.test(q)) return { text: "Happy to help! A cookie would be nice, too." };

  // One employer
  const job = [/genmorphics/, /\bsme\b/, /\barc\b/].findIndex((r) => r.test(q));
  if (job >= 0 && EXPERIENCE[job]) {
    const e = EXPERIENCE[job];
    return {
      text: `${e.company}: ${e.role} (${e.type}, ${e.duration}). ${e.focus}`,
      actions: [section("Experience", "experience"), external("Company website", e.website)],
    };
  }

  if (/\b(resume|résumé|cv)\b/.test(q)) {
    return {
      text: "Here is Rokon's resume, as a PDF or as a page you can print.",
      actions: [
        external("Resume PDF", "/resume/MD-Rokonuzzaman-Rokon-Resume.pdf"),
        external("Printable resume", "/resume"),
      ],
    };
  }

  if (/\b(contact|e-?mail|github|linkedin|reach|hire|hiring|connect|social|message)\b/.test(q)) {
    return {
      text: `You can email Rokon at ${PERSONAL_INFO.email}, or find him on GitHub (${SITE_CONFIG.githubUsername}) and LinkedIn.`,
      actions: [
        external("Email", `mailto:${PERSONAL_INFO.email}`),
        external("GitHub", PERSONAL_INFO.github),
        external("LinkedIn", PERSONAL_INFO.linkedin),
        section("Contact section", "contact"),
      ],
    };
  }

  if (/research|interests?\b|future|goals?\b|vision|esports/.test(q)) {
    return {
      text: `Rokon wants to learn more about: ${RESEARCH_INTERESTS.map((r) => r.title).join(", ")}. These are interests, not finished research.`,
      actions: [section("Research interests", "research")],
    };
  }

  if (/certificate|award|contest|competition|bootcamp|achieve|activit|typetrek|prompt battle/.test(q)) {
    return {
      text: `Rokon has ${CERTIFICATES.length} participation certificates and took part in:\n${ACTIVITIES.map(
        (a) => `• ${a.title} (${a.organizer}, ${a.year})`
      ).join("\n")}`,
      actions: [section("Certificates", "achievements")],
    };
  }

  const named = PROJECTS.find((p) => q.includes(p.title.toLowerCase()) || q.includes(shortTitle(p).toLowerCase()));
  if (named) return projectAnswer(named);

  const skill = skillAnswer(q);
  if (skill && !/project/.test(q)) return skill;

  const project = PROJECTS.find((p) => PROJECT_WORDS[p.id]?.test(q));
  if (project) return projectAnswer(project);

  if (/project|portfolio|built|build|made|demo|\bapps?\b|websites?\b/.test(q)) {
    return {
      text: `Rokon's projects:\n${PROJECTS.map((p) => `• ${shortTitle(p)}`).join("\n")}\n\nThe buttons open the ones you can try. Ask me about any of them by name!`,
      actions: [
        ...PROJECTS.flatMap((p) => (p.liveUrl ? [external(shortTitle(p), p.liveUrl)] : [])),
        section("All projects", "projects"),
      ],
    };
  }

  if (/education|universit|college|school|study|studies|studying|degree|\bhsc\b|\bssc\b|\bdiu\b|daffodil|\bgpa\b/.test(q)) {
    return {
      text: `Rokon's education:\n${EDUCATION.map(
        (ed) => `• ${ed.institution}: ${ed.degree} (${ed.statusOrYear}${ed.gpa ? `, ${ed.gpa}` : ""})`
      ).join("\n")}`,
      actions: [section("Education", "education")],
    };
  }

  if (/\b(work|works|working|jobs?|experience|compan\w+|careers?|intern\w*|annotat\w*|label\w*|employ\w*)\b/.test(q)) {
    return {
      text: `Rokon works part-time with three teams:\n${EXPERIENCE.map(
        (e) => `• ${e.company}: ${e.role} (${e.duration})`
      ).join("\n")}`,
      actions: [section("Experience", "experience")],
    };
  }

  if (/skill|tech|stack|language|program|coding|tools?\b|good at/.test(q)) {
    return {
      text: `Rokon's skills:\n${SKILL_CATEGORIES.map((c) => `• ${c.title}: ${c.skills.join(", ")}`).join("\n")}`,
      actions: [section("Skills", "skills")],
    };
  }

  if (/\b(where|location|live|based|country|city)\b/.test(q)) {
    return { text: `Rokon is based in ${PERSONAL_INFO.location}.`, actions: [section("Contact", "contact")] };
  }

  if (/\b(who|about|rokon|rokonuzzaman|intro\w*|bio|human|him)\b/.test(q)) {
    return {
      text: `${PERSONAL_INFO.fullName}\n${PERSONAL_INFO.title}\n\n${PERSONAL_INFO.intro}`,
      actions: [section("More about Rokon", "about"), section("Projects", "projects")],
    };
  }

  return {
    text: "Hmm, I can't find that in the portfolio, so I won't guess. Try asking about projects, skills, work, studies, certificates or contact details.",
    actions: [section("Projects", "projects"), section("Contact Rokon", "contact")],
    known: false,
  };
}

export interface ExperienceItem {
  id: string;
  company: string;
  role: string;
  type: string;
  duration: string;
  website: string;
  logo: string;
  logoLightBg?: boolean;
  focus: string;
}

export interface SkillCategory {
  id: string;
  title: string;
  description: string;
  skills: string[];
}

export interface ProjectItem {
  id: string;
  title: string;
  category: string;
  status: string;
  overview: string;
  objective: string;
  technologies: string[];
  contribution: string;
  liveUrl?: string;
  repoUrl?: string;
  disclaimer?: string;
  image?: { src: string; alt: string };
  previewType: "ecommerce" | "lost-found" | "c-system" | "network" | "numerical" | "regex";
}

export interface EducationItem {
  id: string;
  institution: string;
  degree: string;
  field: string;
  statusOrYear: string;
  gpa?: string;
}

export interface ActivityItem {
  id: string;
  title: string;
  organizer: string;
  year: string;
  category: "Training" | "Lab" | "Contest Participation";
  description: string;
}

export interface CertificateItem {
  id: string;
  title: string;
  subtitle: string;
  event: string;
  year: string;
  image: string;
  issuer: string;
  note: string;
}

export interface ResearchInterest {
  id: string;
  title: string;
  summary: string;
  focusAreas: string[];
}

const rawSiteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://rokonuzzaman-theta.vercel.app"
)
  .trim()
  .replace(/\/+$/, "");

export const SITE_CONFIG = {
  brand: "ROKON.DEV",
  concept: "Into the Digital Dimension",
  tagline: "Turning Data Into Intelligence.",
  lastUpdated: "December 30, 2026",
  pageTitle: "MD. Rokonuzzaman Rokon | CSE Student & AI Data Annotator",
  metaDescription:
    "Personal portfolio of MD. Rokonuzzaman Rokon — Computer Science & Engineering student at Daffodil International University who builds web apps and Python tools, and works in AI data annotation and image labeling.",
  productionUrl: rawSiteUrl,
  proposedUrl: "https://rokonuzzaman-theta.vercel.app",
  isProductionConfigured: rawSiteUrl.length > 0 && !rawSiteUrl.includes("localhost"),
  githubUsername: "mdrokon2004",
  repoName: "portfolio",
};

export const PERSONAL_INFO = {
  fullName: "MD. Rokonuzzaman Rokon",
  shortName: "Rokonuzzaman",
  title: "Computer Science & Engineering Student | AI Data Annotator | Image Labeler",
  university: "Daffodil International University",
  department: "Computer Science & Engineering",
  location: "Dhaka, Bangladesh",
  email: "mdrokonuzzaman021@gmail.com",
  github: "https://github.com/mdrokon2004",
  linkedin: "https://www.linkedin.com/in/md-rokonuzzaman-rokon-1919a8329/",
  photo: "/images/rokon-portrait.webp",
  intro:
    "I'm a Computer Science & Engineering student who builds web apps and Python tools, and I work part-time in AI data annotation and image labeling. I am passionate about artificial intelligence, software development, and building meaningful digital solutions.",
  aboutParagraphs: [
    "I am an undergraduate student pursuing a B.Sc. in Computer Science & Engineering at Daffodil International University in Dhaka, Bangladesh. My academic foundation spans structured programming, data structures, software system design, and computer networking.",
    "Alongside my studies, I work part-time in the AI data industry as a Data & Image Annotator and Image Labeler across multiple teams. Working directly with visual datasets has sharpened my attention to detail, consistency, and understanding of how high-quality labeled data powers modern computer vision systems.",
    "I enjoy bridging analytical problem-solving with creative software development—continuously learning new tools, exploring human-AI interaction, and crafting clean, accessible digital experiences.",
  ],
};

export const EXPERIENCE: ExperienceItem[] = [
  {
    id: "genmorphics-ai",
    company: "Genmorphics AI Solution",
    role: "Data & Image Annotator",
    type: "Part-time",
    duration: "September 2026 – Present",
    website: "https://www.genmorphicsai.com/",
    logo: "/logos/genmorphics.svg",
    focus: "Structured data annotation and image labeling workflows for AI dataset preparation.",
  },
  {
    id: "sme-careers",
    company: "SME Careers",
    role: "Data & Image Annotator",
    type: "Part-time",
    duration: "September 2026 – Present",
    website: "https://sme.careers/",
    logo: "/logos/sme-careers.svg",
    logoLightBg: true,
    focus: "Part-time data and image annotation supporting structured AI training pipelines.",
  },
  {
    id: "arc-annotation",
    company: "ARC Annotation",
    role: "Image Labeler",
    type: "Part-time",
    duration: "October 2026 – Present",
    website: "https://arcannotation.com/",
    logo: "/logos/arc-annotation.png",
    focus: "Precision image labeling and visual dataset quality verification.",
  },
];

export const SKILL_CATEGORIES: SkillCategory[] = [
  {
    id: "programming",
    title: "Programming",
    description: "Core languages used in academic coursework and problem-solving.",
    skills: ["C", "C++", "Python", "Java"],
  },
  {
    id: "web",
    title: "Web Development",
    description: "Languages, frameworks, and databases used in the projects on this site.",
    skills: [
      "React",
      "Next.js",
      "TypeScript",
      "JavaScript",
      "Tailwind CSS",
      "Three.js",
      "PHP",
      "MySQL",
    ],
  },
  {
    id: "ai-data",
    title: "AI & Data",
    description: "Practical industry experience in dataset preparation and prompt craft.",
    skills: ["Data Annotation", "Image Annotation", "Image Labeling", "Prompt Engineering"],
  },
  {
    id: "dev-tools",
    title: "Development Tools",
    description: "Version control, deployment, and AI-assisted development environments.",
    skills: ["GitHub", "Vercel", "Google Antigravity"],
  },
  {
    id: "networking",
    title: "Networking",
    description: "Simulated network topology design and routing configuration.",
    skills: ["Cisco Packet Tracer", "Network Simulation", "Static Routing", "RIP Routing"],
  },
  {
    id: "software-creative",
    title: "Software & Creative Tools",
    description: "Writing refinement and digital media editing tools.",
    skills: ["Ginger Software", "Adobe Premiere Pro", "Video Editing"],
  },
  {
    id: "professional",
    title: "Professional Skills",
    description: "Core analytical habits applied across engineering and annotation.",
    skills: ["Problem Solving", "Critical Thinking", "Analytical Thinking"],
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: "regexforge-engine",
    title: "RegexForge — Interactive Regex Engine",
    category: "Compiler Design Lab",
    status: "Live",
    overview:
      "Interactive regular expression engine and compiler visualization platform for lexical analysis, AST construction, Thompson's NFA/DFA generation, and step-by-step string matching.",
    objective:
      "Build a custom regular expression compilation and execution pipeline from scratch without standard library regex modules.",
    technologies: ["Python", "Lexer & Parser", "AST", "NFA / DFA", "Compiler Design"],
    contribution:
      "Lead contributor on the custom regex compilation pipeline, automata generation, and interactive string-matching interface.",
    repoUrl: "https://github.com/mdrokon2004/RegexForge-Interactive-Regex-Engine",
    liveUrl: "https://regexforge.onrender.com",
    previewType: "regex",
    image: {
      src: "/images/projects/regexforge.webp",
      alt: "RegexForge workspace showing a regular expression and its token, NFA and DFA counts",
    },
  },
  {
    id: "renstone-ecommerce",
    title: "RENSTONE E-commerce",
    category: "Web Application",
    status: "Live",
    overview:
      "Custom-coded luxury e-commerce website for watches, pendants, rings, and accessories.",
    objective:
      "Deliver a refined storefront experience with structured product presentation, product management, and messaging-based order workflows.",
    technologies: ["React", "TypeScript", "Vite", "Tailwind CSS"],
    contribution:
      "Designed and custom-coded the storefront presentation, catalog organization, and messaging-driven order workflow.",
    liveUrl: "https://renstone.vercel.app",
    repoUrl: "https://github.com/mdrokon2004/RENSTONE",
    previewType: "ecommerce",
    image: {
      src: "/images/projects/renstone.webp",
      alt: "RENSTONE storefront home page",
    },
  },
  {
    id: "diu-lost-found",
    title: "DIU Lost & Found",
    category: "Database Systems Project",
    status: "GitHub Repository",
    overview:
      "Campus lost and found system where students report items, search listings, and claim what belongs to them. Built by a team of five.",
    objective:
      "Give students one place to report and claim lost items, with admins reviewing reports and claims.",
    technologies: ["PHP", "MySQL", "Bootstrap", "JavaScript"],
    contribution:
      "Set up the initial project and later updated application pages and login behaviour, working with four teammates.",
    repoUrl: "https://github.com/mdrokon2004/lost-and-found-management-system-diu",
    previewType: "lost-found",
  },
  {
    id: "hospital-management",
    title: "Hospital Management System",
    category: "Academic C Project",
    status: "Academic Project",
    overview:
      "Academic C programming project using data structures to manage doctor and patient information. Built by a team of four.",
    objective:
      "Apply core C data structures to organize, search, and maintain structured records for doctors and patients in a console-based system.",
    technologies: ["C", "Data Structures", "File Handling"],
    contribution:
      "Implemented record management logic and structured data handling as part of CSE coursework.",
    previewType: "c-system",
  },
  {
    id: "computer-network-sim",
    title: "Computer Network Simulation",
    category: "Academic Networking",
    status: "Academic Lab",
    overview:
      "Academic networking exercises using Cisco Packet Tracer, including static routing and RIP configuration.",
    objective:
      "Design multi-router topologies, assign IP addressing schemes, and verify end-to-end packet reachability under static and dynamic RIP routing.",
    technologies: ["Cisco Packet Tracer", "Static Routing", "RIP Routing", "Network Simulation"],
    contribution:
      "Configured router interfaces, routing tables, and connectivity verification across simulated subnets.",
    previewType: "network",
  },
  {
    id: "numerical-methods-project",
    title: "Numerical Methods — Linear System Solver",
    category: "Academic Python & Streamlit",
    status: "Live",
    overview:
      "Streamlit web application solving n × n systems of linear equations (Ax = b) using Gauss-Jacobi and Gauss-Seidel iterative methods.",
    objective:
      "Implement both classical stationary iterative solvers from first principles with input validation, iteration-by-iteration error tracking, logarithmic convergence plots, and CSV export.",
    technologies: ["Python", "Streamlit", "Gauss-Jacobi", "Gauss-Seidel", "Numerical Methods"],
    contribution:
      "Developed the interactive Streamlit application, iterative solvers, matrix validation, and convergence visualization.",
    repoUrl: "https://github.com/mdrokon2004/Numerical-Methods-Project",
    liveUrl: "https://numerical-methods-project-kvm9jwhggnbzbwcypyfmdt.streamlit.app/",
    previewType: "numerical",
    image: {
      src: "/images/projects/numerical-methods.webp",
      alt: "Linear system solver showing its settings and a convergence chart",
    },
  },
];

export const EDUCATION: EducationItem[] = [
  {
    id: "diu",
    institution: "Daffodil International University",
    degree: "B.Sc. in Computer Science & Engineering",
    field: "Computer Science & Engineering",
    statusOrYear: "Currently studying",
  },
  {
    id: "kgcc",
    institution: "Kushtia Govt. Central College",
    degree: "Higher Secondary Certificate (HSC)",
    field: "Science",
    statusOrYear: "2022",
    gpa: "GPA: 5.00/5.00",
  },
  {
    id: "plsc",
    institution: "Police Lines School and College",
    degree: "Secondary School Certificate (SSC)",
    field: "Science",
    statusOrYear: "2020",
    gpa: "GPA: 5.00/5.00",
  },
];

export const ACTIVITIES: ActivityItem[] = [
  {
    id: "ai-ml-bootcamp",
    title: "AI & ML Bootcamp",
    organizer: "DIU NLP & ML Research Lab",
    year: "2024",
    category: "Training",
    description: "Participated in foundational AI and machine learning bootcamp sessions.",
  },
  {
    id: "data-science-lab",
    title: "Data Science Lab",
    organizer: "Daffodil International University",
    year: "2024",
    category: "Lab",
    description: "Hands-on academic lab engagement in data science concepts and workflows.",
  },
  {
    id: "cpc-lab",
    title: "CPC Lab",
    organizer: "Daffodil International University",
    year: "2024",
    category: "Lab",
    description: "Computer & Programming Club lab participation focused on problem-solving.",
  },
  {
    id: "prompt-battle",
    title: "Prompt Battle — Prompt Engineering Contest",
    organizer: "DIU Computer & Programming Club",
    year: "Fall 2024",
    category: "Contest Participation",
    description: "Participated in the Prompt Battle prompt engineering contest at DIU.",
  },
  {
    id: "typetrek-faceoff",
    title: "TypeTrek Face-Off",
    organizer: "DIU Computer & Programming Club",
    year: "Fall 2024",
    category: "Contest Participation",
    description: "Participated in the TypeTrek Face-Off speed typing contest at DIU.",
  },
];

export const CERTIFICATES: CertificateItem[] = [
  {
    id: "cert-prompt-battle",
    title: "Prompt Battle – Prompt Engineering Contest Fall 2024",
    subtitle: "Certificate of Appreciation · Participation Award",
    event: "Prompt Battle – Prompt Engineering Contest",
    year: "Fall 2024",
    image: "/certificates/prompt-battle-2024.png",
    issuer: "Dept. of CSE & DIU Computer & Programming Club, Daffodil International University",
    note: "Student ID permanently redacted for public privacy.",
  },
  {
    id: "cert-typetrek",
    title: "TypeTrek Face-Off Fall 2024",
    subtitle: "Certificate of Appreciation · Participation Award",
    event: "TypeTrek Face-Off Speed Typing Contest",
    year: "Fall 2024",
    image: "/certificates/typetrek-faceoff-2024.png",
    issuer: "Dept. of CSE & DIU Computer & Programming Club, Daffodil International University",
    note: "Student ID permanently redacted for public privacy.",
  },
];

export const RESEARCH_INTERESTS: ResearchInterest[] = [
  {
    id: "ai-ml",
    title: "Artificial Intelligence & Machine Learning",
    summary:
      "Exploring foundational ML architectures, representation learning, and how data quality shapes model behavior.",
    focusAreas: ["Supervised Learning", "Data-Centric AI", "Model Evaluation"],
  },
  {
    id: "computer-vision",
    title: "Computer Vision",
    summary:
      "Building on practical image labeling experience to study object detection, segmentation, and visual understanding.",
    focusAreas: ["Object Detection", "Visual Datasets", "Annotation Quality"],
  },
  {
    id: "software-eng",
    title: "Software Engineering",
    summary:
      "Designing maintainable, accessible, and well-structured applications from system modeling to production.",
    focusAreas: ["System Architecture", "Web Engineering", "Clean Code"],
  },
  {
    id: "human-ai",
    title: "Human-AI Interaction",
    summary:
      "Studying intuitive interfaces, companion experiences, and transparent human-in-the-loop AI workflows.",
    focusAreas: ["Human-in-the-Loop", "Interactive UI", "Usability"],
  },
  {
    id: "esports-research",
    title: "Esports Research",
    summary:
      "Long-term interest in competitive gaming analytics, player performance metrics, and interactive digital ecosystems.",
    focusAreas: ["Performance Analytics", "Team Dynamics", "Cognitive Ergonomics"],
  },
];

export interface CurrentFocusItem {
  id: string;
  title: string;
  detail: string;
}

export const CURRENTLY_WORKING_ON: CurrentFocusItem[] = [
  {
    id: "focus-cse",
    title: "B.Sc. in Computer Science & Engineering",
    detail: "Undergraduate coursework and foundational software engineering studies at Daffodil International University.",
  },
  {
    id: "focus-annotation",
    title: "Part-Time AI Data Annotation & Image Labeling",
    detail: "Contributing to structured visual datasets and quality annotation workflows across part-time roles.",
  },
  {
    id: "focus-portfolio",
    title: "Developing & Refining ROKON.DEV",
    detail: "Iterating on interactive 3D web experiences, accessibility, and clean portfolio engineering.",
  },
];

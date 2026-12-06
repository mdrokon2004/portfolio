import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import QRCode from "qrcode";

const root = process.cwd();
const publicDir = path.join(root, "public");

for (const sub of ["images", "logos", "certificates", "resume"]) {
  fs.mkdirSync(path.join(publicDir, sub), { recursive: true });
}

// 1. Optimize & copy professional portrait
const portraitSrc = path.join(root, "assets", "professinal photo Rokon.png");
const portraitDest = path.join(publicDir, "images", "rokon-portrait.png");
await sharp(portraitSrc)
  .resize({ width: 960, height: 960, fit: "inside", withoutEnlargement: true })
  .png({ quality: 90, compressionLevel: 9 })
  .toFile(portraitDest);
console.log("Prepared portrait:", portraitDest);

// 2. Copy company logos
fs.copyFileSync(
  path.join(root, "assets", "GenmorphicsAI_logo.svg"),
  path.join(publicDir, "logos", "genmorphics.svg")
);
fs.copyFileSync(
  path.join(root, "assets", "sme-logo.svg"),
  path.join(publicDir, "logos", "sme-careers.svg")
);
fs.copyFileSync(
  path.join(root, "assets", "arc annotation logo.png"),
  path.join(publicDir, "logos", "arc-annotation.png")
);
console.log("Prepared company logos.");

// 3. Permanently redact Student ID ("ID: 242-15-550") from public certificate copies
async function redactCertificate(srcName, rect) {
  const srcPath = path.join(root, "certificates", srcName);
  const destPath = path.join(publicDir, "certificates", srcName);
  const meta = await sharp(srcPath).metadata();
  const w = meta.width || 850;
  const h = meta.height || 600;

  const rx = Math.round(w * rect.x);
  const ry = Math.round(h * rect.y);
  const rw = Math.round(w * rect.w);
  const rh = Math.round(h * rect.h);

  const overlaySvg = Buffer.from(
    `<svg width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">
      <rect x="${rx}" y="${ry}" width="${rw}" height="${rh}" fill="#FFFFFF"/>
      <rect x="${rx + 20}" y="${ry + 6}" width="${rw - 40}" height="${rh - 12}" rx="4" fill="#F1F5F9" stroke="#CBD5E1" stroke-width="1"/>
      <text x="${rx + rw / 2}" y="${ry + rh / 2 + 4}" font-family="sans-serif" font-size="11" font-weight="600" fill="#64748B" text-anchor="middle">ID REDACTED FOR PUBLIC PRIVACY</text>
    </svg>`
  );

  await sharp(srcPath)
    .composite([{ input: overlaySvg, top: 0, left: 0 }])
    .png({ compressionLevel: 9 })
    .toFile(destPath);
  console.log(`Redacted certificate (${w}x${h}):`, destPath);
}

// Prompt Battle 2024: ID: 242-15-550 is centered around x: 38%-67%, y: 43%-50%
await redactCertificate("prompt-battle-2024.png", {
  x: 0.36,
  y: 0.435,
  w: 0.32,
  h: 0.058,
});

// TypeTrek Face-Off 2024: ID: 242-15-550 is centered around x: 38%-64%, y: 47%-53%
await redactCertificate("typetrek-faceoff-2024.png", {
  x: 0.36,
  y: 0.47,
  w: 0.30,
  h: 0.055,
});

// 4. Generate real ATS-friendly selectable-text Resume PDF
async function generateResumePdf() {
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([612, 792]); // US Letter
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const fontReg = await pdfDoc.embedFont(StandardFonts.Helvetica);

  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "").trim().replace(/\/+$/, "");
  const portfolioUrl = siteUrl || "https://rokonuzzaman.vercel.app";

  const dark = rgb(0.06, 0.09, 0.16);
  const muted = rgb(0.35, 0.42, 0.52);
  const accent = rgb(0.0, 0.48, 0.65);

  let y = 742;
  const left = 48;
  const right = 564;

  const drawText = (text, x, yPos, size = 10, font = fontReg, color = dark) => {
    page.drawText(text, { x, y: yPos, size, font, color });
  };

  const drawLine = (yPos) => {
    page.drawLine({
      start: { x: left, y: yPos },
      end: { x: right, y: yPos },
      thickness: 0.8,
      color: rgb(0.82, 0.86, 0.91),
    });
  };

  // Header with embedded professional photograph on left, info in middle, QR on right
  const photoBytes = fs.readFileSync(portraitDest);
  const photoImage = await pdfDoc.embedPng(photoBytes);
  page.drawImage(photoImage, { x: left, y: 696, width: 64, height: 64 });

  const headerX = left + 76;
  drawText("MD. ROKONUZZAMAN ROKON", headerX, 744, 18, fontBold, dark);
  drawText("CSE Student | AI Data Annotator | Image Labeler", headerX, 728, 10, fontBold, accent);
  drawText(
    "Dhaka, Bangladesh  |  mdrokonuzzaman021@gmail.com  |  github.com/mdrokon2004",
    headerX,
    714,
    8.5,
    fontReg,
    muted
  );
  drawText(
    `linkedin.com/in/md-rokonuzzaman-rokon-1919a8329  |  ${portfolioUrl}${siteUrl ? "" : " (Proposed)"}`,
    headerX,
    701,
    8.2,
    fontReg,
    muted
  );

  // Embed QR code in top-right
  const qrBuffer = await QRCode.toBuffer(portfolioUrl, {
    width: 140,
    margin: 2,
    color: { dark: "#0F172A", light: "#FFFFFF" },
  });
  const qrImage = await pdfDoc.embedPng(qrBuffer);
  page.drawImage(qrImage, { x: 506, y: 698, width: 58, height: 58 });

  y = 682;
  drawLine(y);
  y -= 18;

  // Summary
  drawText("PROFESSIONAL SUMMARY", left, y, 10.5, fontBold, accent);
  y -= 14;
  const summaryLines = [
    "Computer Science & Engineering undergraduate at Daffodil International University with practical part-time",
    "experience in AI data annotation and image labeling. Passionate about artificial intelligence, computer",
    "vision, software development, and building clean, accessible digital solutions.",
  ];
  for (const line of summaryLines) {
    drawText(line, left, y, 9.5, fontReg, dark);
    y -= 13;
  }

  y -= 6;
  drawLine(y);
  y -= 18;

  // Experience
  drawText("PROFESSIONAL EXPERIENCE", left, y, 10.5, fontBold, accent);
  y -= 15;
  const expRows = [
    ["Genmorphics AI Solution", "Data & Image Annotator (Part-time)", "September 2026 - Present"],
    ["SME Careers", "Data & Image Annotator (Part-time)", "September 2026 - Present"],
    ["ARC Annotation", "Image Labeler (Part-time)", "October 2026 - Present"],
  ];
  for (const [comp, role, dur] of expRows) {
    drawText(comp, left, y, 10, fontBold, dark);
    drawText(dur, right - fontReg.widthOfTextAtSize(dur, 9), y, 9, fontReg, muted);
    y -= 13;
    drawText(role, left, y, 9.5, fontReg, muted);
    y -= 16;
  }

  drawLine(y);
  y -= 18;

  // Education
  drawText("EDUCATION", left, y, 10.5, fontBold, accent);
  y -= 15;
  const eduRows = [
    ["Daffodil International University", "B.Sc. in Computer Science & Engineering", "Currently studying"],
    ["Kushtia Govt. Central College", "Higher Secondary Certificate (Science) - GPA: 5.00/5.00", "2022"],
    ["Police Lines School and College", "Secondary School Certificate (Science) - GPA: 5.00/5.00", "2020"],
  ];
  for (const [inst, deg, yr] of eduRows) {
    drawText(inst, left, y, 10, fontBold, dark);
    drawText(yr, right - fontReg.widthOfTextAtSize(yr, 9), y, 9, fontReg, muted);
    y -= 13;
    drawText(deg, left, y, 9.5, fontReg, muted);
    y -= 15;
  }

  drawLine(y);
  y -= 18;

  // Technical Skills
  drawText("TECHNICAL & PROFESSIONAL SKILLS", left, y, 10.5, fontBold, accent);
  y -= 15;
  const skillRows = [
    ["Programming:", "C, C++, Python, Java"],
    ["AI & Data:", "Data Annotation, Image Annotation, Image Labeling, Prompt Engineering"],
    ["Development Tools:", "GitHub, Vercel, Google Antigravity"],
    ["Networking:", "Cisco Packet Tracer, Network Simulation, Static Routing, RIP Routing"],
    ["Software & Creative:", "Ginger Software, Adobe Premiere Pro, Video Editing"],
    ["Professional:", "Problem Solving, Critical Thinking, Analytical Thinking"],
  ];
  for (const [cat, vals] of skillRows) {
    drawText(`${cat} `, left, y, 9.5, fontBold, dark);
    drawText(vals, left + 115, y, 9.5, fontReg, dark);
    y -= 14;
  }

  y -= 4;
  drawLine(y);
  y -= 18;

  // Projects (5 verified projects)
  drawText("PROJECTS", left, y, 10.5, fontBold, accent);
  y -= 15;
  const projRows = [
    ["RENSTONE E-commerce", "Custom-coded luxury e-commerce website (watches, pendants, rings, accessories) | renstone.vercel.app"],
    ["Hospital Management System", "Academic C programming project using data structures for doctor and patient records."],
    ["Computer Network Simulation", "Academic Cisco Packet Tracer exercises covering static routing and RIP configuration."],
    ["Numerical Methods — Linear System Solver", "Python & Streamlit app solving Ax = b via Gauss-Jacobi and Gauss-Seidel | github.com/mdrokon2004/Numerical-Methods-Project"],
    ["RegexForge — Interactive Regex Engine", "Custom Python regex compiler (Lexer, AST, NFA/DFA) | github.com/mdrokon2004/RegexForge-Interactive-Regex-Engine"],
  ];
  for (const [title, desc] of projRows) {
    drawText(title, left, y, 9.5, fontBold, dark);
    y -= 11.5;
    drawText(desc, left, y, 8.3, fontReg, muted);
    y -= 13.5;
  }

  drawLine(y);
  y -= 18;

  // Activities
  drawText("ACTIVITIES & TRAINING (2024)", left, y, 10.5, fontBold, accent);
  y -= 13;
  drawText(
    "AI & ML Bootcamp (DIU NLP & ML Research Lab)  |  Data Science Lab (DIU)  |  CPC Lab (DIU)",
    left,
    y,
    8.5,
    fontReg,
    dark
  );
  y -= 12;
  drawText(
    "Prompt Battle — Prompt Engineering Contest (Fall 2024)  |  TypeTrek Face-Off (Fall 2024)",
    left,
    y,
    8.5,
    fontReg,
    dark
  );

  const pdfBytes = await pdfDoc.save();
  const pdfDest = path.join(publicDir, "resume", "MD-Rokonuzzaman-Rokon-Resume.pdf");
  fs.writeFileSync(pdfDest, pdfBytes);
  console.log("Generated ATS Resume PDF:", pdfDest);
}

await generateResumePdf();

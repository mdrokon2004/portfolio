import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import QRCode from "qrcode";

const root = process.cwd();

test("Required public assets exist", () => {
  const requiredFiles = [
    "public/images/rokon-portrait.png",
    "public/logos/genmorphics.svg",
    "public/logos/sme-careers.svg",
    "public/logos/arc-annotation.png",
    "public/certificates/prompt-battle-2024.png",
    "public/certificates/typetrek-faceoff-2024.png",
    "public/resume/MD-Rokonuzzaman-Rokon-Resume.pdf",
    "public/icon-192.png",
  ];

  for (const rel of requiredFiles) {
    const full = path.join(root, rel);
    assert.equal(fs.existsSync(full), true, `Missing required public asset: ${rel}`);
    assert.ok(fs.statSync(full).size > 0, `Empty public asset: ${rel}`);
  }
});

test("Generated ATS resume PDF has valid PDF header", () => {
  const pdfPath = path.join(root, "public/resume/MD-Rokonuzzaman-Rokon-Resume.pdf");
  const buf = fs.readFileSync(pdfPath);
  assert.equal(buf.subarray(0, 5).toString("ascii"), "%PDF-");
});

test("Original unredacted certificates are excluded in .gitignore", () => {
  const gitignore = fs.readFileSync(path.join(root, ".gitignore"), "utf8");
  assert.match(gitignore, /\/certificates\//);
});

test("No student ID leaks in src/ or scripts/", () => {
  const forbidden = /\b\d{3}-15-\d{3,4}\b/;
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else if (/\.(ts|tsx|js|mjs)$/.test(entry.name)) {
        const content = fs.readFileSync(full, "utf8");
        assert.equal(
          forbidden.test(content),
          false,
          `Forbidden student ID found in ${full}`
        );
      }
    }
  };
  walk(path.join(root, "src"));
  walk(path.join(root, "scripts"));
});

test("QR code generation produces valid PNG data URL and SVG", async () => {
  const testUrl = "https://rokonuzzaman.vercel.app";
  const png = await QRCode.toDataURL(testUrl, { width: 256, margin: 4 });
  assert.ok(png.startsWith("data:image/png;base64,"));

  const svg = await QRCode.toString(testUrl, { type: "svg", margin: 4 });
  assert.ok(svg.includes("<svg"));
});

test("vCard builder outputs valid public vCard 3.0 without private phone", () => {
  const vcardSrc = fs.readFileSync(path.join(root, "src/lib/vcard.ts"), "utf8");
  assert.match(vcardSrc, /BEGIN:VCARD/);
  assert.match(vcardSrc, /VERSION:3\.0/);
  assert.match(vcardSrc, /END:VCARD/);
  assert.equal(vcardSrc.includes("TEL;"), false);
});

test("Recruiter Mode has been cleanly removed from src/", () => {
  const appSrc = fs.readFileSync(path.join(root, "src/components/PortfolioApp.tsx"), "utf8");
  const navSrc = fs.readFileSync(path.join(root, "src/components/Navbar.tsx"), "utf8");
  assert.equal(appSrc.includes("recruiterMode"), false);
  assert.equal(navSrc.includes("recruiterMode"), false);
});

test("V3 CinematicLoader contains exact greeting and safe timeout", () => {
  const loaderSrc = fs.readFileSync(path.join(root, "src/components/CinematicLoader.tsx"), "utf8");
  assert.match(loaderSrc, /Welcome to Rokon/);
  assert.match(loaderSrc, /hardTimeout/);
});

test("Project list includes Lost & Found, Numerical and Regex and excludes Voting System", () => {
  const dataSrc = fs.readFileSync(path.join(root, "src/data/portfolio.ts"), "utf8");
  assert.equal(dataSrc.includes("Bangladesh Online Voting System"), false);
  assert.equal(dataSrc.includes("bd-online-voting"), false);
  assert.match(dataSrc, /https:\/\/github\.com\/mdrokon2004\/Numerical-Methods-Project/);
  assert.match(dataSrc, /https:\/\/github\.com\/mdrokon2004\/RegexForge-Interactive-Regex-Engine/);
  assert.match(dataSrc, /lost-and-found-management-system-diu/);
  assert.match(dataSrc, /https:\/\/renstone\.vercel\.app/);
});

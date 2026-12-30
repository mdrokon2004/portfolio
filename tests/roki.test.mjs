import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { registerHooks } from "node:module";
import { pathToFileURL } from "node:url";

registerHooks({
  resolve: (id, context, next) =>
    id.startsWith("@/") ? next(pathToFileURL(path.join(process.cwd(), "src", `${id.slice(2)}.ts`)).href, context) : next(id, context),
});
const { queryRokiAssistant: ask } = await import("../src/lib/roki-kb.ts");
const data = await import("../src/data/portfolio.ts");

test("Roki answers from the portfolio data", () => {
  const cases = [
    ["Who is Rokon?", data.PERSONAL_INFO.fullName],
    ["Show me his projects", "RegexForge"],
    ["Tell me about RegexForge", "Thompson"],
    ["What are his skills?", "Prompt Engineering"],
    ["Does he know Python?", "Python is on"],
    ["Where does he work?", "SME Careers"],
    ["What does he do at ARC?", "ARC Annotation"],
    ["What are his research interests?", "Computer Vision"],
    ["What does he study?", "Daffodil International University"],
    ["What is his email address?", data.PERSONAL_INFO.email],
    ["Download his resume", "resume"],
    ["Any certificates?", "Prompt Battle"],
  ];
  for (const [question, expected] of cases) {
    const a = ask(question);
    assert.ok(a.text.includes(expected), `${question} -> ${a.text}`);
    assert.notEqual(a.known, false, question);
  }
});

test("Roki says so when the portfolio has no answer", () => {
  for (const q of ["What is his CGPA?", "What's his phone number?", "Does he know Kubernetes?", "What is the capital of France?", "How old is he?"])
    assert.equal(ask(q).known, false, q);
});

test("Every project can be found by name, with its real links", () => {
  for (const p of data.PROJECTS) {
    const a = ask(`Tell me about ${p.title}`);
    assert.ok(a.text.includes(p.overview), p.title);
    for (const url of [p.liveUrl, p.repoUrl].filter(Boolean)) assert.ok(a.actions.some((x) => x.href === url), url);
  }
});

test("Every section Roki links to exists on the page", () => {
  const dir = path.join(process.cwd(), "src/components");
  const page = fs.readdirSync(dir).filter((f) => f.endsWith(".tsx")).map((f) => fs.readFileSync(path.join(dir, f), "utf8")).join("\n");
  const kb = fs.readFileSync(path.join(process.cwd(), "src/lib/roki-kb.ts"), "utf8");
  for (const [, id] of kb.matchAll(/section\("[^"]+", "([^"]+)"\)/g)) assert.ok(page.includes(`id="${id}"`), `#${id}`);
});

test("Roki's artwork ships with its licence", () => {
  const dir = path.join(process.cwd(), "public/sprites/roki");
  for (const f of ["directions.webp", "reactions.webp", "head.webp"]) assert.ok(fs.statSync(path.join(dir, f)).size > 0, f);
  assert.match(fs.readFileSync(path.join(dir, "LICENSE.txt"), "utf8"), /MIT License[\s\S]*codewithevilxd/);
});

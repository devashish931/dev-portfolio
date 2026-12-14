import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { GoogleGenAI } from "@google/genai";
import { z } from "zod";
import { portfolioContext } from "../src/lib/ai/context";
import "dotenv/config";

const ai = new GoogleGenAI({});

const summarySchema = z.object({
  about: z.string(),
  skills: z.string(),
  experience: z.array(
    z.object({
      meta: z.string(),
      period: z.string(),
      bullets: z.array(z.string()),
    }),
  ),
  projects: z.array(
    z.object({
      meta: z.string(),
      bullets: z.array(z.string()),
      tech: z.array(z.string()),
    }),
  ),
});

async function generateSummary() {
  const rawInput = JSON.stringify(portfolioContext);

  const interaction = await ai.interactions.create({
    model: "gemini-3.5-flash-lite",
    input: rawInput,
    response_format: {
      type: "text",
      mime_type: "application/json",
      schema: z.toJSONSchema(summarySchema),
    },
    system_instruction: `
Compress this developer portfolio into ultra-dense, factual resume notes (target 55-65% character reduction).

Rules:
- Use terse fragments, not full sentences (max 12 words per bullet, max 3 bullets per entry).
- Strip filler words ("responsible for", "worked on", "successfully", articles).
- Preserve all company/project names, roles, dates, URLs, metrics, and core technologies.
- Deduplicate and group skills into one compact line (e.g., "Frontend: React, Next.js | Backend: Node, Express").
- Never invent or alter facts.
- Return valid JSON matching the schema only.
`.trim(),
  });

  const output = interaction.output_text;
  if (!output) throw new Error("Gemini returned an empty response");

  const parsed = summarySchema.parse(JSON.parse(output));

  if (
    parsed.projects.length !== portfolioContext.projects.length ||
    parsed.experience.length !== portfolioContext.experience.length
  ) {
    throw new Error("Summary is missing portfolio entries");
  }

  const personalLine = Object.entries(portfolioContext.personal)
    .filter(([, v]) => Boolean(v))
    .map(
      ([k, v]) =>
        `${k}: ${Array.isArray(v) ? v.join(", ") : JSON.stringify(v)}`,
    )
    .join(" | ");

  const compactText = [
    `PERSONAL: ${personalLine}`,
    `ABOUT: ${parsed.about}`,
    `SKILLS: ${parsed.skills}`,
    `EXPERIENCE:\n${parsed.experience
      .map((e) => `- ${e.meta} (${e.period}): ${e.bullets.join("; ")}`)
      .join("\n")}`,
    `PROJECTS:\n${parsed.projects
      .map((p) => `- ${p.meta} [${p.tech.join(", ")}]: ${p.bullets.join("; ")}`)
      .join("\n")}`,
  ].join("\n");

  const outputPath = resolve(
    process.cwd(),
    "src/generated/portfolio-context.ts",
  );

  await mkdir(dirname(outputPath), { recursive: true });
  await writeFile(
    outputPath,
    `// Auto-generated at build time. Do not edit manually.\nexport const PORTFOLIO_CONTEXT = ${JSON.stringify(compactText)};\n`,
    "utf-8",
  );

  console.log("Portfolio context generated:", {
    rawChars: rawInput.length,
    finalChars: compactText.length,
    reduction: `${Math.round((1 - compactText.length / rawInput.length) * 100)}%`,
    usage: interaction.usage,
  });
}

generateSummary().catch((error) => {
  console.error("Context generation failed:", error);
  process.exit(1);
});

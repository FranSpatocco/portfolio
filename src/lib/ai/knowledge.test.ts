import { describe, expect, it } from "vitest";
import { projects } from "@/data/projects";
import { buildKnowledge } from "./knowledge";
import { SOURCE_IDS } from "./schema";

describe("buildKnowledge", () => {
  for (const lang of ["es", "en"] as const) {
    it(`incluye una fuente por cada id citable (${lang})`, () => {
      const text = buildKnowledge(lang);
      for (const id of SOURCE_IDS) expect(text).toContain(`<source id="${id}"`);
    });
  }

  it("es determinista: el prompt caching depende de eso", () => {
    expect(buildKnowledge("es")).toBe(buildKnowledge("es"));
  });

  it("no filtra proyectos sin publicar ni el teléfono", () => {
    const text = buildKnowledge("es");
    expect(text).not.toContain("gsap-landing");
    expect(text).not.toContain("223 687");
  });

  it.each(["es", "en"] as const)("no incluye el email ni un mailto (%s)", (lang) => {
    const text = buildKnowledge(lang);
    expect(text).not.toMatch(/@|mailto:/);
    expect(text).toMatch(/linkedin\.com/);
  });

  it("Grano figura en uso real y la demo con datos de ejemplo (ES y EN)", () => {
    expect(buildKnowledge("es")).toContain("En uso en una cafetería de Mar del Plata (nombre cambiado a pedido del cliente). La demo pública usa datos de ejemplo.");
    expect(buildKnowledge("en")).toContain("In use at a coffee shop in Mar del Plata (name changed at the client's request). The public demo uses sample data.");
  });

  it.each(["es", "en"] as const)("nada llama ficticio o simulado a Grano (%s)", (lang) => {
    expect(buildKnowledge(lang)).not.toMatch(/fictici|ficticio|fictional|simulad|simulated/i);
  });

  it("trae el stack de cada proyecto publicado", () => {
    const text = buildKnowledge("en");
    for (const p of projects) expect(text).toContain(p.stack[0]);
  });
});

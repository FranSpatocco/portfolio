import { describe, expect, it } from "vitest";
import { faq } from "./faq.data";
import { answerFromFaq, findFaq, normalize, unknownWords } from "./faq";
import en from "../../../messages/en.json";
import es from "../../../messages/es.json";
import { SOURCE_IDS } from "./schema";

const LANGS = ["es", "en"] as const;

describe("banco de preguntas frecuentes", () => {
  it("tiene 80 preguntas con id único", () => {
    expect(faq).toHaveLength(80);
    expect(new Set(faq.map((e) => e.id)).size).toBe(80);
  });

  it.each(LANGS)("cada pregunta (%s) se reconoce a sí misma y a ninguna otra", (lang) => {
    const problems: string[] = [];
    for (const entry of faq) {
      const found = findFaq(entry[lang].q, lang).map((e) => e.id);
      if (found.join() !== entry.id) problems.push(`${entry[lang].q} → [${found.join(", ")}]`);
    }
    expect(problems).toEqual([]);
  });

  it("las respuestas son cortas, distintas y citan fuentes válidas", () => {
    for (const entry of faq) {
      expect(entry.sources.length).toBeGreaterThan(0);
      for (const source of entry.sources) expect(SOURCE_IDS).toContain(source);
      for (const lang of LANGS) {
        const { a, k } = entry[lang];
        expect(a.length, entry.id).toBeGreaterThan(40);
        expect(a.length, entry.id).toBeLessThanOrEqual(420);
        expect(k.length, entry.id).toBeGreaterThan(0);
      }
      expect(entry.es.a).not.toBe(entry.en.a);
    }
  });

  it("ninguna respuesta escribe un email: derivan al formulario o a LinkedIn", () => {
    for (const entry of faq) {
      for (const lang of LANGS) expect(entry[lang].a, entry.id).not.toMatch(/@|mailto:/);
    }
    for (const lang of LANGS) {
      expect(answerFromFaq(faq.find((e) => e.id === "contact")![lang].q, lang)?.answer).toMatch(/LinkedIn/);
    }
  });

  it("ninguna respuesta llama ficticio o simulado a Grano; la de riesgos y la de Grano hablan de uso real", () => {
    const text = faq.map((e) => `${e.es.a} ${e.en.a}`).join(" ");
    expect(text).not.toMatch(/fictici|ficticio|fictional|simulad|simulated/i);
    const byId = (id: string) => faq.find((e) => e.id === id)!;
    expect(byId("risks").es.a).toMatch(/cliente real usando Grano\.$/);
    expect(byId("risks").en.a).toMatch(/real client using Grano\.$/);
    expect(byId("grano").es.a).toMatch(/En uso en una cafetería de Mar del Plata/);
    expect(byId("grano").en.a).toMatch(/In use at a coffee shop in Mar del Plata/);
  });

  it("no promete cifras que el sitio no publica", () => {
    // Las únicas cifras del banco son las que ya muestra el sitio
    const text = faq
      .filter((e) => e.id !== "businessassistant")
      .map((e) => `${e.es.a} ${e.en.a}`)
      .join(" ");
    expect(text).not.toMatch(/\bUSD\b|\bU\$S\b|\bcentavos?\b|\bcents?\b/i);
  });
});

describe("answerFromFaq", () => {
  it("responde en el idioma pedido y marca el origen", () => {
    const es = answerFromFaq("¿Cuánto cuesta cada pregunta al asistente?", "es");
    const en = answerFromFaq("How much does each question to the assistant cost?", "en");
    expect(es?.origin).toBe("faq");
    expect(es?.answer).toMatch(/costo cero/);
    expect(en?.answer).toMatch(/zero cost/);
  });

  it("ignora mayúsculas, tildes y signos", () => {
    expect(answerFromFaq("QUE ESTUDIO??", "es")?.answer).toMatch(/Analista de Sistemas/);
  });

  it("devuelve null si no reconoce la pregunta", () => {
    expect(answerFromFaq("¿Cuál es su color favorito?", "es")).toBeNull();
    expect(answerFromFaq("What is his favourite color?", "en")).toBeNull();
  });

  it("devuelve null si la pregunta encaja con más de una entrada", () => {
    expect(answerFromFaq("¿Sabe React y Flutter?", "es")).toBeNull();
  });

  it("devuelve null si la pregunta es larga: va a Claude", () => {
    const long = "¿Podrías contarme con detalle y en varias partes cómo trabaja con React en proyectos grandes?";
    expect(answerFromFaq(long, "es")).toBeNull();
    expect(answerFromFaq(`${"react ".repeat(30)}`, "es")).toBeNull();
  });

  it("no usa las claves del otro idioma", () => {
    expect(answerFromFaq("Does he know salary", "es")).toBeNull();
  });
});

describe("normalize", () => {
  it("saca tildes, eñes y signos", () => {
    expect(normalize("¿Cuántos años de experiencia?")).toBe("cuantos anos de experiencia");
  });
});

describe("saludos, asistente, foco y riesgos", () => {
  const ans = (q: string, lang: "es" | "en") => answerFromFaq(q, lang)?.answer ?? null;

  it.each([
    ["hola", "es"],
    ["¡Buenas!", "es"],
    ["Buenos días", "es"],
    ["hi", "en"],
    ["Hello!", "en"],
    ["hey", "en"],
  ] as const)("saluda: %s", (q, lang) => {
    expect(ans(q, lang)).toMatch(/asistente|assistant/);
  });

  it("un saludo no se confunde con otras palabras ni tapa la pregunta de verdad", () => {
    expect(ans("What is his stack", "en")).not.toMatch(/Hi!/);
    expect(ans("¿Está disponible para trabajar? Hola", "es")).toMatch(/disponible para empezar/);
    expect(ans("Hello, is he available to work?", "en")).toMatch(/available to start/);
  });

  it.each([
    ["¿Quién eres?", "es"],
    ["¿Qué sos?", "es"],
    ["¿Qué eres?", "es"],
    ["¿De qué podés hablar?", "es"],
    ["¿Qué puedo preguntarte?", "es"],
    ["Who are you?", "en"],
    ["What can I ask?", "en"],
  ] as const)("explica qué es el asistente: %s", (q, lang) => {
    expect(ans(q, lang)).toMatch(/Soy el asistente|I'm the assistant/);
  });

  it("'¿Quién es Franco?' sigue yendo a la ficha de Franco", () => {
    expect(ans("¿Quién es Franco?", "es")).toMatch(/Analista de Sistemas/);
  });

  it.each([
    ["¿Por qué contratarlo si estudia otra cosa?", "es"],
    ["¿Está enfocado en desarrollo?", "es"],
    ["¿Estudia Mantenimiento Industrial?", "es"],
    ["Why hire him if he studies something else?", "en"],
    ["Is he focused on development?", "en"],
  ] as const)("foco profesional: %s", (q, lang) => {
    expect(ans(q, lang)).toMatch(/tecnicatura en paralelo|technical degree alongside/);
  });

  it.each([
    ["¿Qué riesgos tiene contratarlo?", "es"],
    ["¿Cuáles son sus puntos débiles?", "es"],
    ["¿Por qué contratarlo?", "es"],
    ["What are the risks of hiring him?", "en"],
    ["What are his weak points?", "en"],
    ["Why hire him?", "en"],
  ] as const)("riesgos: %s", (q, lang) => {
    expect(ans(q, lang)).toMatch(/menos de un año|less than a year/);
  });

  it.each([
    ["¿qué riesgos correría una empresa al contratarlo?", /menos de un año/],
    ["¿qué riesgos reales correría una empresa al contratarlo como Frontend Developer + IA semi-senior?", /menos de un año/],
    ["¿Por qué debería contratar a alguien que está cursando Mantenimiento Industrial?", /tecnicatura en paralelo/],
    ["¿por qué contratarlo si estudia Mantenimiento Industrial?", /tecnicatura en paralelo/],
    ["¿por qué debería contratarlo?", /menos de un año/],
  ] as const)("el banco responde (ES): %s", (q, re) => {
    expect(ans(q, "es")).toMatch(re);
  });

  it.each([
    ["What risks would a company take by hiring him?", /less than a year/],
    ["What real risks would a company take hiring him as a mid-level developer?", /less than a year/],
    ["Why should we hire someone who is studying Industrial Maintenance?", /technical degree alongside/],
    ["Why hire him if he studies Industrial Maintenance?", /technical degree alongside/],
  ] as const)("el banco responde (EN): %s", (q, re) => {
    expect(ans(q, "en")).toMatch(re);
  });

  it("la pregunta de qué estudia sigue yendo a su ficha", () => {
    expect(ans("¿Qué está estudiando ahora?", "es")).toMatch(/Cursa la Tecnicatura/);
  });
});

describe("matcher: palabras que la entrada no conoce", () => {
  const ans = (q: string, lang: "es" | "en") => answerFromFaq(q, lang)?.answer ?? null;

  it("la opinión sobre un tema no se responde con la ficha del tema", () => {
    expect(ans("firebase es de petes", "es")).toBeNull();
    expect(ans("Firebase is for noobs", "en")).toBeNull();
    expect(unknownWords("firebase es de petes", faq.find((e) => e.id === "firebase")!, "es")).toEqual(["petes"]);
  });

  it("una pregunta de riesgos con 'semi-senior' va a la respuesta de riesgos, no a la de nivel", () => {
    const q = "¿qué riesgos correría una empresa al contratarlo como semi-senior?";
    expect(ans(q, "es")).toMatch(/menos de un año/);
    expect(ans(q, "es")).not.toMatch(/no le asigna un nivel/);
  });


  it("las preguntas sugeridas del inicio se siguen reconociendo en el banco", () => {
    for (const [lang, m] of [["es", es], ["en", en]] as const) {
      for (const [key, chip] of Object.entries(m.ask.chips)) {
        expect(answerFromFaq(chip.q, lang), `${lang} ${key}`).not.toBeNull();
      }
    }
  });

  it.each([
    ["¿Sabe React?", "es", /React/],
    ["¿Tiene experiencia con TypeScript?", "es", /TypeScript/],
    ["¿Cuánto cobra?", "es", /./],
    ["¿Puede trabajar remoto?", "es", /remoto/],
    ["¿Hizo apps con Flutter?", "es", /Flutter/],
    ["Does he know TypeScript?", "en", /TypeScript/],
    ["Can he work remotely?", "en", /remote/i],
    ["firebase", "es", /Firestore|Dashboard/],
  ] as const)("las preguntas normales siguen respondiéndose: %s", (q, lang, re) => {
    expect(ans(q, lang)).toMatch(re);
  });
});

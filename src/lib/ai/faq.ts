import "server-only";
import type { AskAnswer } from "./contract";
import { faq, type FaqEntry } from "./faq.data";
import type { AskRequest } from "./schema";

// Reconoce las preguntas más comunes de un recruiter y las responde con un
// texto fijo, sin llamar a la API. Es conservador a propósito: sólo responde
// si la pregunta es corta, encaja con UNA sola entrada del banco y no trae
// palabras que la entrada no conozca; si encaja con varias, con ninguna o
// agrega algo propio ("firebase es de petes"), la responde Claude.

const MAX_CHARS = 110;
const MAX_WORDS = 14;

/** Minúsculas, sin tildes ni signos, con espacios simples. */
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

// Palabras de relleno de una pregunta: no cambian de qué trata. Todo lo demás
// que no esté en la entrada (en su pregunta o en sus formas) cuenta como "algo
// que la entrada no sabe contestar".
const FILLER = new Set(
  (
    // español
    "a al algo algun alguna alguno ante aqui asi aun bien bueno buena cada como con contra cual cuales cuando cuanto " +
    "cuanta cuantos cuantas de del desde donde el ella ellas ellos en entre eres es esa ese eso esta estas este esto " +
    "estos estan estoy fue ha han hay he la las le les lo los me mi mis mas mucho muy ni no nos o para pero por porque " +
    "que quien quienes se ser si sin sobre son soy su sus te tiene tienen tengo ti tu tus un una uno unas unos usted " +
    "va van vos y ya yo sabe saben sabes usa usan usas hace hacen hizo conoce conocen maneja manejan trabaja trabajan " +
    "puede pueden puedo podes puedes hola holas buenas buenos dias tardes noches saludos app apps aplicacion aplicaciones experiencia tambien franco spatocco el " +
    // inglés
    "an and are as at be been but by can could did do does for from has have had he her him his how i if in is it its " +
    "me my of on or our she so than that the their them they this to us was we were what when where which who whom " +
    "why will with would you your hi hello hey greetings morning afternoon evening app apps application applications built build made make good well great very much really experience know uses use knows franco spatocco"
  ).split(" "),
);

/** Las palabras que una entrada reconoce: las de su pregunta y las de sus formas. */
function vocabulary(entry: FaqEntry, lang: AskRequest["lang"]): string[] {
  const { q, k, v = [] } = entry[lang];
  return [...normalize(q).split(" "), ...k.flatMap((form) => form.replace("!", "").split("+")), ...v];
}

/** Palabras de la pregunta que ni son relleno ni las conoce la entrada (una forma reconoce también sus derivadas: "disponib" → "disponible"). */
export function unknownWords(question: string, entry: FaqEntry, lang: AskRequest["lang"]): string[] {
  const vocab = vocabulary(entry, lang);
  return normalize(question)
    .split(" ")
    .filter((w) => w && !FILLER.has(w) && !vocab.some((v) => w === v || (v.length >= 4 && w.startsWith(v))));
}

/**
 * Una forma es una frase: sus palabras (unidas con "+") tienen que aparecer
 * seguidas y en orden; la última puede ser sólo el comienzo de una palabra
 * ("empez" reconoce "empezar").
 */
function hasPhrase(haystack: string, form: string): boolean {
  // "!" al final: la última palabra tiene que estar entera ("hi" no es "history")
  if (form.endsWith("!")) return `${haystack} `.includes(` ${form.slice(0, -1).replaceAll("+", " ")} `);
  return haystack.includes(` ${form.replaceAll("+", " ")}`);
}

function matches(haystack: string, keys: readonly string[]): boolean {
  return keys.some((form) => hasPhrase(haystack, form));
}

/** Entradas del banco que reconocen la pregunta (normalmente 0 o 1). */
export function findFaq(question: string, lang: AskRequest["lang"]): FaqEntry[] {
  const text = normalize(question);
  if (question.length > MAX_CHARS || text.split(" ").length > MAX_WORDS) return [];
  const haystack = ` ${text}`;
  const found = faq.filter((entry) => matches(haystack, entry[lang].k));
  // Una entrada que reconoce la pregunta pero ve palabras que no conoce no la responde
  return resolve(found.filter((entry) => unknownWords(question, entry, lang).length === 0));
}

/** Si encajan varias, deja las que no pierden ante otra (over) y descarta los saludos (weak). */
function resolve(found: FaqEntry[]): FaqEntry[] {
  if (found.length < 2) return found;
  const beaten = new Set(found.flatMap((e) => e.over ?? []));
  const kept = found.filter((e) => !beaten.has(e.id));
  const strong = kept.filter((e) => !e.weak);
  return strong.length > 0 ? strong : kept;
}

/** La respuesta del banco, o null si la pregunta tiene que ir a Claude. */
export function answerFromFaq(question: string, lang: AskRequest["lang"]): AskAnswer | null {
  const found = findFaq(question, lang);
  if (found.length !== 1) return null;
  const entry = found[0];
  return { answer: entry[lang].a, sources: [...entry.sources], origin: "faq", costUsd: 0 };
}

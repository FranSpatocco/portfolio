import "server-only";
import { Redis } from "@upstash/redis";
import { normalize } from "./faq";

// Registro anónimo de las preguntas libres, para ver cuáles se repiten y
// pasarlas al banco fijo (faq.data.ts). Por pregunta se guarda sólo: texto
// (con emails y teléfonos ocultos), fecha, origen (banco o Claude) y costo.
// Nunca se guarda IP, user agent, cookies ni identificadores. Si el guardado
// falla, el asistente responde igual: logQuestion no lanza errores.

const LOG_KEY = "ask:log";
const TOP_KEY = "ask:top";
const costKey = (month: string) => `ask:cost:${month}`;
/** Últimas N preguntas que se conservan (mantiene el uso de Redis acotado). */
const LOG_MAX = 5000;
const HIDDEN = "[oculto]";

export type LogEntry = {
  /** Pregunta con los datos personales ya ocultos. */
  q: string;
  /** Fecha ISO. */
  ts: string;
  origin: "faq" | "ai";
  /** Costo estimado en USD (ausente si no hay precio verificado). */
  costUsd?: number;
};

const EMAIL = /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g;
// Secuencias de 8 o más dígitos con espacios, guiones, puntos o paréntesis
const PHONE = /(?<![\w])\+?\(?\d[\d\s().-]{6,}\d(?![\w])/g;
const DATE_LIKE = /^\d{1,4}[-/.]\d{1,2}[-/.]\d{1,4}$/;

/** Reemplaza emails y teléfonos por [oculto]. */
export function redactPii(text: string): string {
  return text
    .replace(EMAIL, HIDDEN)
    .replace(PHONE, (match) => {
      const digits = match.replace(/\D/g, "").length;
      return digits >= 8 && !DATE_LIKE.test(match.trim()) ? HIDDEN : match;
    });
}

export function buildEntry(
  question: string,
  origin: LogEntry["origin"],
  costUsd?: number,
  now = new Date(),
): LogEntry {
  const entry: LogEntry = { q: redactPii(question).trim(), ts: now.toISOString(), origin };
  if (typeof costUsd === "number" && costUsd >= 0) entry.costUsd = costUsd;
  return entry;
}

type LogRedis = Pick<Redis, "pipeline">;

let cached: LogRedis | null | undefined;
function redisFromEnv(): LogRedis | null {
  if (cached === undefined) {
    const url = process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL;
    const token = process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN;
    cached = url && token ? new Redis({ url, token }) : null;
  }
  return cached;
}

/** Guarda la pregunta. Nunca lanza: un fallo sólo se escribe en el log del servidor. */
export async function logQuestion(entry: LogEntry, redis: LogRedis | null = redisFromEnv()): Promise<void> {
  if (!redis || !entry.q) return;
  try {
    const p = redis.pipeline();
    p.lpush(LOG_KEY, JSON.stringify(entry));
    p.ltrim(LOG_KEY, 0, LOG_MAX - 1);
    if (entry.origin === "ai") {
      // Sólo las que fueron a Claude: son las candidatas a pasar al banco fijo
      p.zincrby(TOP_KEY, 1, normalize(entry.q));
      if (entry.costUsd) p.incrbyfloat(costKey(entry.ts.slice(0, 7)), entry.costUsd);
    }
    await p.exec();
  } catch (e) {
    console.error("No se pudo guardar la pregunta:", e instanceof Error ? e.message : e);
  }
}

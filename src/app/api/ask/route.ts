import Anthropic from "@anthropic-ai/sdk";
import { after, type NextRequest } from "next/server";
import { z } from "zod";
import { AiIncompleteError, AiRefusalError, aiEnabled, askClaude } from "@/lib/ai/ask";
import type { AskAnswer, AskError } from "@/lib/ai/contract";
import { answerFromFaq } from "@/lib/ai/faq";
import { buildEntry, logQuestion } from "@/lib/ai/log";
import { consumeAsk, getLimiter, secondsUntilNextDay } from "@/lib/ai/limits";
import { isProviderLimitError } from "@/lib/ai/provider-limit";
import { askRequestSchema } from "@/lib/ai/schema";

// Preguntas libres al portfolio, respondidas por Claude con lo que publica
// el sitio. Es la única ruta dinámica: el resto sigue siendo estático.
// Topes: por visitante y global, por día (ver lib/ai/limits.ts).

// Si Claude tarda, mejor cortar: el cliente ya espera como máximo 30 s
export const maxDuration = 30;

// Una pregunta válida pesa ~350 bytes (280 caracteres + el JSON)
const MAX_BODY_BYTES = 2048;

const noStore = { "Cache-Control": "no-store" };

function fail(status: number, body: AskError, headers: Record<string, string> = {}) {
  return Response.json(body, { status, headers: { ...noStore, ...headers } });
}

/** IP del cliente según Vercel (x-real-ip lo fija la plataforma; x-forwarded-for puede venir falsificado por el cliente). */
function clientIp(req: NextRequest): string {
  return (
    req.headers.get("x-real-ip")?.trim() ||
    req.headers.get("x-forwarded-for")?.split(",").pop()?.trim() ||
    "local"
  );
}

/** Los navegadores mandan Origin en los POST: si es de otro sitio, se rechaza. */
function sameOrigin(req: NextRequest): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true;
  try {
    return new URL(origin).host === req.nextUrl.host;
  } catch {
    return false;
  }
}

/** Lee el cuerpo como JSON sin pasar del tamaño máximo. */
async function readBody(req: NextRequest): Promise<unknown | "too_large"> {
  if (Number(req.headers.get("content-length") ?? 0) > MAX_BODY_BYTES) return "too_large";
  const text = await req.text().catch(() => "");
  if (text.length > MAX_BODY_BYTES) return "too_large";
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

/** Corre el registro después de responder; nunca puede romper la respuesta. */
function background(task: () => Promise<void>) {
  try {
    after(task);
  } catch {
    void task().catch(() => {});
  }
}

export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) return fail(403, { error: "invalid" });

  const body = await readBody(req);
  if (body === "too_large") return fail(413, { error: "invalid" });
  const parsed = askRequestSchema.safeParse(body);
  if (!parsed.success) return fail(400, { error: "invalid" });

  // Las preguntas más comunes tienen respuesta fija: no cuestan nada, no gastan
  // los topes y siguen funcionando aunque falte la clave o Redis
  const fixed = answerFromFaq(parsed.data.q, parsed.data.lang);
  if (fixed) {
    background(() => logQuestion(buildEntry(parsed.data.q, "faq", 0)));
    return Response.json(fixed, { headers: noStore });
  }

  // Sin clave o sin dónde contar, el asistente se apaga: no se llama a Claude a ciegas
  const limiter = getLimiter();
  if (!aiEnabled || !limiter) return fail(503, { error: "unavailable" });

  try {
    const limit = await consumeAsk(limiter, clientIp(req));
    if (limit !== "ok") {
      // Dos mensajes distintos: el del visitante (8 por día) y el del asistente entero (tope global)
      const error = limit === "global_limit" ? "global_limit" : "rate_limited";
      return fail(429, { error }, { "Retry-After": String(secondsUntilNextDay()) });
    }
  } catch (e) {
    console.error("Error en los topes de uso:", e instanceof Error ? e.message : e);
    return fail(503, { error: "unavailable" });
  }

  try {
    const result: AskAnswer = await askClaude(parsed.data);
    // Registro anónimo en segundo plano: si falla, la respuesta sale igual
    background(() => logQuestion(buildEntry(parsed.data.q, "ai", result.costUsd)));
    return Response.json(result, { headers: noStore });
  } catch (e) {
    // Límite de gasto, facturación o rate limit de Anthropic: mismo mensaje que el tope
    // global. Sin reintentos acá (el SDK ya reintenta una sola vez) ni Retry-After: no sabemos cuándo vuelve.
    if (isProviderLimitError(e)) {
      console.error("Anthropic rechazó la llamada por límite de gasto o rate limit:", (e as Error).message);
      return fail(429, { error: "global_limit" });
    }
    const expected =
      e instanceof AiRefusalError ||
      e instanceof AiIncompleteError ||
      e instanceof Anthropic.APIError ||
      e instanceof z.ZodError;
    if (!expected) throw e;
    console.error("Error al responder con Claude:", e.message);
    return fail(502, { error: "unavailable" });
  }
}

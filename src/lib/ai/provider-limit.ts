import Anthropic from "@anthropic-ai/sdk";

/**
 * ¿La API de Anthropic rechazó la llamada por gasto, facturación o rate limit?
 * Se trata como el tope global: el visitante no puede hacer nada y volver a
 * llamar no sirve. 402 y 429 lo son siempre; los 400/403 sólo si el mensaje
 * habla de créditos, facturación, gasto o cuota (ej. "credit balance is too low").
 */
const BILLING_RE = /credit|billing|spend|usage limit|quota|rate limit/i;

export function isProviderLimitError(e: unknown): boolean {
  if (!(e instanceof Anthropic.APIError)) return false;
  if (e.status === 402 || e.status === 429) return true;
  if (e.status === 400 || e.status === 403) return BILLING_RE.test(e.message);
  return false;
}

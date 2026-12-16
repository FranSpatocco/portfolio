// Estadísticas del asistente: las 10 preguntas libres (las que fueron a
// Claude) más repetidas y el costo total del mes. Lee de Upstash Redis con las
// variables de .env.local. Uso: npm run stats [YYYY-MM]
import { Redis } from "@upstash/redis";

const url = process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL;
const token = process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN;
if (!url || !token) {
  console.error("Faltan UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN (en .env.local).");
  process.exit(1);
}

const redis = new Redis({ url, token });
const month = process.argv[2] ?? new Date().toISOString().slice(0, 7);

const [top, cost, recent] = await Promise.all([
  redis.zrange("ask:top", 0, 9, { rev: true, withScores: true }),
  redis.get(`ask:cost:${month}`),
  redis.lrange("ask:log", 0, 4999),
]);

console.log("Top 10 preguntas libres (respondidas por Claude), normalizadas:");
if (top.length === 0) console.log("  (todavía no hay datos)");
for (let i = 0; i < top.length; i += 2) {
  console.log(`  ${String(top[i + 1]).padStart(4)} ×  ${top[i]}`);
}

const entries = recent.map((r) => (typeof r === "string" ? JSON.parse(r) : r));
const inMonth = entries.filter((e) => e.ts?.startsWith(month));
const ai = inMonth.filter((e) => e.origin === "ai").length;
console.log(`\nMes ${month}: ${inMonth.length} preguntas libres (${ai} a Claude, ${inMonth.length - ai} del banco fijo)`);
console.log(`Costo total estimado del mes: US$ ${Number(cost ?? 0).toFixed(4)}`);

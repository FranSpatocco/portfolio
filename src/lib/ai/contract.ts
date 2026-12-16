import type { Project } from "@/data/projects";

// Contrato de /api/ask que también usa el navegador. Sin dependencias de
// runtime (ni Zod): el componente del hero no tiene que descargarlas.

export const ASK_MAX_LENGTH = 280;
export const ASK_LANGS = ["es", "en"] as const;

// Secciones del sitio que puede citar una respuesta, además de los proyectos
export const SECTION_SOURCES = ["about", "work", "stack", "availability"] as const;

export type SourceId = Project["slug"] | (typeof SECTION_SOURCES)[number];

// origin "faq": respuesta fija del banco de preguntas frecuentes (sin API)
// costUsd: costo de la respuesta en dólares (0 si es del banco; ausente si no hay precio verificado)
export type AskAnswer = { answer: string; sources: SourceId[]; origin?: "faq"; costUsd?: number };
export type AskErrorCode = "invalid" | "rate_limited" | "global_limit" | "unavailable";
export type AskError = { error: AskErrorCode };

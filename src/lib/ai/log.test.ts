import { describe, expect, it, vi } from "vitest";
import { buildEntry, logQuestion, redactPii } from "./log";

describe("redactPii", () => {
  it("oculta emails", () => {
    expect(redactPii("escribime a juan.perez+x@mail.com ya")).toBe("escribime a [oculto] ya");
  });

  it("oculta teléfonos con distintos formatos", () => {
    for (const phone of ["+54 9 223 555-1234", "(223) 555 1234", "2235551234", "223.555.1234"]) {
      expect(redactPii(`llamame al ${phone} hoy`)).toBe("llamame al [oculto] hoy");
    }
  });

  it("no toca números cortos, años ni fechas", () => {
    expect(redactPii("¿Cuántos años de experiencia? desde 2026")).toBe("¿Cuántos años de experiencia? desde 2026");
    expect(redactPii("el 15-12-2026 y el 2026/12/15")).toBe("el 15-12-2026 y el 2026/12/15");
  });
});

describe("buildEntry", () => {
  it("guarda sólo texto, fecha, origen y costo", () => {
    const e = buildEntry("hola a@b.co", "ai", 0.0012, new Date("2026-12-15T10:00:00Z"));
    expect(e).toEqual({ q: "hola [oculto]", ts: "2026-12-15T10:00:00.000Z", origin: "ai", costUsd: 0.0012 });
  });

  it("omite el costo si no hay precio", () => {
    expect(buildEntry("hola", "ai")).not.toHaveProperty("costUsd");
  });
});

describe("logQuestion", () => {
  const entry = buildEntry("¿qué hace con Next?", "ai", 0.001, new Date("2026-12-15T10:00:00Z"));

  it("escribe el registro y los contadores de las preguntas a Claude", async () => {
    const p = {
      lpush: vi.fn(),
      ltrim: vi.fn(),
      zincrby: vi.fn(),
      incrbyfloat: vi.fn(),
      exec: vi.fn().mockResolvedValue([]),
    };
    await logQuestion(entry, { pipeline: () => p } as never);
    expect(p.lpush).toHaveBeenCalledWith("ask:log", JSON.stringify(entry));
    expect(p.zincrby).toHaveBeenCalledWith("ask:top", 1, "que hace con next");
    expect(p.incrbyfloat).toHaveBeenCalledWith("ask:cost:2026-12", 0.001);
  });

  it("no cuenta en el ranking las respuestas del banco fijo", async () => {
    const p = { lpush: vi.fn(), ltrim: vi.fn(), zincrby: vi.fn(), incrbyfloat: vi.fn(), exec: vi.fn() };
    await logQuestion(buildEntry("hola", "faq", 0), { pipeline: () => p } as never);
    expect(p.lpush).toHaveBeenCalled();
    expect(p.zincrby).not.toHaveBeenCalled();
  });

  it("no lanza si Redis falla", async () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    const p = { lpush: vi.fn(), ltrim: vi.fn(), zincrby: vi.fn(), incrbyfloat: vi.fn(), exec: vi.fn().mockRejectedValue(new Error("caído")) };
    await expect(logQuestion(entry, { pipeline: () => p } as never)).resolves.toBeUndefined();
    spy.mockRestore();
  });

  it("no hace nada sin Redis", async () => {
    await expect(logQuestion(entry, null)).resolves.toBeUndefined();
  });
});

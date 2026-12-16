import { describe, expect, it } from "vitest";
import en from "../../../messages/en.json";
import es from "../../../messages/es.json";
import { IP_DAILY_LIMIT } from "./limits";

// El visitante tiene que poder distinguir "llegaste a TU límite" de "el
// asistente llegó al suyo": son situaciones distintas y se resuelven distinto.
describe("mensajes de los topes del asistente", () => {
  it("el tope por visitante dice su número y que es suyo (ES y EN)", () => {
    expect(es.ask.errors.rate_limited).toBe(
      "Llegaste a tu límite de 8 preguntas libres por hoy. Las preguntas sugeridas siguen funcionando, o escribime por el formulario de contacto.",
    );
    expect(en.ask.errors.rate_limited).toBe(
      "You've reached your limit of 8 free questions for today. The suggested questions still work, or reach me through the contact form.",
    );
  });

  it("el número del mensaje coincide con el tope real por visitante", () => {
    expect(es.ask.errors.rate_limited).toContain(`${IP_DAILY_LIMIT} preguntas`);
    expect(en.ask.errors.rate_limited).toContain(`${IP_DAILY_LIMIT} free questions`);
  });

  it("el tope global conserva su mensaje y es distinto del del visitante", () => {
    expect(es.ask.errors.global_limit).toBe(
      "El asistente llegó a su límite de hoy. Podés usar las preguntas sugeridas o escribirme por el formulario de contacto.",
    );
    expect(en.ask.errors.global_limit).toBe(
      "The assistant has reached its limit for today. You can use the suggested questions or write to me through the contact form.",
    );
    expect(es.ask.errors.global_limit).not.toBe(es.ask.errors.rate_limited);
    expect(en.ask.errors.global_limit).not.toBe(en.ask.errors.rate_limited);
  });
});

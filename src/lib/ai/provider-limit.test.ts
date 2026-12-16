import Anthropic from "@anthropic-ai/sdk";
import { describe, expect, it } from "vitest";
import { isProviderLimitError } from "./provider-limit";

const apiError = (status: number, message: string) =>
  Anthropic.APIError.generate(status, { type: "error", error: { type: "x", message } }, message, new Headers());

describe("isProviderLimitError", () => {
  it("reconoce 429 y 402", () => {
    expect(isProviderLimitError(apiError(429, "Number of request tokens has exceeded your rate limit"))).toBe(true);
    expect(isProviderLimitError(apiError(402, "Payment required"))).toBe(true);
  });

  it("reconoce errores de créditos o facturación en 400 y 403", () => {
    expect(isProviderLimitError(apiError(400, "Your credit balance is too low to access the Anthropic API"))).toBe(true);
    expect(isProviderLimitError(apiError(400, "Billing error: update your payment method"))).toBe(true);
    expect(isProviderLimitError(apiError(403, "Workspace spend limit reached"))).toBe(true);
  });

  it("no confunde otros errores", () => {
    expect(isProviderLimitError(apiError(400, "messages: field required"))).toBe(false);
    expect(isProviderLimitError(apiError(401, "invalid x-api-key"))).toBe(false);
    expect(isProviderLimitError(apiError(500, "internal error"))).toBe(false);
    expect(isProviderLimitError(new Error("credit"))).toBe(false);
  });
});

import { describe, expect, it, vi } from "vitest";

const streamResponse = vi.hoisted(() => vi.fn());
vi.mock("@lovable.dev/ai-gateway", () => ({ streamResponse, GatewayError: class extends Error {} }));
vi.mock("@tanstack/react-start", () => ({
  createServerFn: () => ({ inputValidator: () => ({ handler: (handler: unknown) => handler }) }),
}));
import { draftLetter } from "@/lib/draft-letter.functions";

describe("AI letter completion", () => {
  it("returns only a completed draft", async () => {
    streamResponse.mockResolvedValue((async function* () {
      yield { type: "response.output_text.delta", delta: "तिम्रो मुस्कान मन पर्छ।" };
      yield { type: "response.completed", response: { status: "completed" } };
    })());
    const result = await draftLetter({ data: { recipient: "Samaira", sender: "Vansh", details: "", currentLetter: "" } });
    expect(result.letter).toBe("तिम्रो मुस्कान मन पर्छ।");
  });
  it("discards partial output rather than replacing the existing letter", async () => {
    streamResponse.mockResolvedValue((async function* () {
      yield { type: "response.output_text.delta", delta: "partial" };
    })());
    const result = await draftLetter({ data: { recipient: "Samaira", sender: "Vansh", details: "", currentLetter: "existing" } });
    expect(result.letter).toBe("");
    expect(result.error).not.toBe("");
  });
});
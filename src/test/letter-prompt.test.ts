import { describe, expect, it } from "vitest";
import { letterDetailsSchema, letterPrompt } from "@/lib/letter-prompt";

describe("Personalized proposal letter", () => {
  it("uses the editable names, personal context and current letter", () => {
    const details = letterDetailsSchema.parse({ recipient: " Samaira ", sender: " Vansh ", details: "Her kind smile", currentLetter: "I want to know you better" });
    expect(JSON.parse(letterPrompt(details).input)).toEqual({ recipient: "Samaira", sender: "Vansh", details: "Her kind smile", currentLetter: "I want to know you better" });
  });
  it("requires both names and bounds context before calling AI", () => {
    expect(letterDetailsSchema.safeParse({ recipient: " ", sender: "Vansh", details: "", currentLetter: "" }).success).toBe(false);
    expect(letterDetailsSchema.safeParse({ recipient: "Samaira", sender: "Vansh", details: "x".repeat(1501), currentLetter: "" }).success).toBe(false);
  });
  it("requests a respectful proposal without invented memories", () => {
    const prompt = letterPrompt({ recipient: "Samaira", sender: "Vansh", details: "", currentLetter: "" });
    expect(prompt.instructions).toContain("freedom to decline or take time");
    expect(prompt.instructions).toContain("never invent shared memories");
    expect(prompt.instructions).toContain("natural Nepali");
  });
});
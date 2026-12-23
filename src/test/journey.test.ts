import { describe, expect, it } from "vitest";
import { answerMessage, nextStep, outcomeMessage } from "@/lib/journey";
describe("Respectful love journey", () => {
  it("accepts an uncertain answer with no pressure", () => {
    expect(answerMessage("maybe")).toBe(
      "That’s absolutely okay. The best things can unfold in their own time.",
    );
  });
  it("celebrates a yes", () => {
    expect(outcomeMessage("yes")).toBe("Let's start our beautiful journey, one smile at a time.");
  });
  it("respects a request for more time", () => {
    expect(outcomeMessage("more")).toBe(
      "That's absolutely okay. I respect your feelings. Let's take our time and enjoy getting to know each other. 😊",
    );
  });
  it("keeps navigation inside the six chapters", () => {
    expect(nextStep(0)).toBe(1);
    expect(nextStep(5)).toBe(5);
  });
});

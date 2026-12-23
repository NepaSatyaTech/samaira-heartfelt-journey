import { describe, expect, it } from "vitest";
import { answerMessage, nextStep, outcomeMessage } from "@/lib/journey";
describe("Respectful love journey", () => {
  it("accepts an uncertain answer with no pressure", () => {
    expect(answerMessage("maybe")).toBe("त्यो पनि पूर्ण रूपमा ठीक छ। सबै सुन्दर कुरा आफ्नै समयमा फुल्छन्।");
  });
  it("celebrates a yes", () => {
    expect(outcomeMessage("yes")).toBe(
      "यदि तिमी पनि चाहन्छौ भने, हामी एक मुस्कानबाट हाम्रो सुन्दर यात्रा सुरु गरौँ।",
    );
  });
  it("respects a request for more time", () => {
    expect(outcomeMessage("more")).toBe(
      "त्यो बिल्कुल ठीक छ। तिम्रो भावनाको म सम्मान गर्छु। कुनै हतार छैन—आफ्नो समयमा एकअर्कालाई चिनौँ। 😊",
    );
  });
  it("keeps navigation inside the six chapters", () => {
    expect(nextStep(0)).toBe(1);
    expect(nextStep(5)).toBe(5);
  });
});

import { createServerFn } from "@tanstack/react-start";
import { GatewayError, streamResponse } from "@lovable.dev/ai-gateway";
import { letterDetailsSchema, letterPrompt } from "./letter-prompt";

export const draftLetter = createServerFn({ method: "POST" })
  .inputValidator(letterDetailsSchema)
  .handler(async ({ data }) => {
    try {
      const stream = await streamResponse({ model: "openai/gpt-6.1-sol", ...letterPrompt(data) });
      let text = "";
      let completed = false;
      let refused = false;
      for await (const event of stream) {
        if (event.type === "response.output_text.delta") text += event.delta;
        if (event.type === "response.refusal.delta" || event.type === "response.refusal.done") refused = true;
        if (event.type === "response.completed") completed = event.response.status === "completed";
      }
      if (refused || !completed || !text.trim() || text.length > 3500) {
        return { letter: "", error: "पत्रको पूर्ण मस्यौदा तयार भएन। तिम्रो पुरानो चिठी सुरक्षित छ।" };
      }
      return { letter: text.trim(), error: "" };
    } catch (error) {
      if (error instanceof GatewayError) {
        console.error("Letter drafting failed", { code: error.code, ids: error.ids });
        return { letter: "", error: error.code === "payment_required" ? "AI को क्रेडिट उपलब्ध छैन। अहिले आफ्नै शब्दमा चिठी लेख्न सक्छौ।" : "AI ले चिठी तयार गर्न सकेन। तिम्रो पुरानो चिठी सुरक्षित छ; पछि फेरि प्रयास गर।" };
      }
      return { letter: "", error: "चिठी तयार भएन। तिम्रो शब्दहरू सुरक्षित छन्।" };
    }
  });
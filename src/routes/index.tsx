import { createFileRoute } from "@tanstack/react-router";
import { LoveJourney } from "@/components/love/love-journey";
import envelope from "@/assets/love-envelope.asset.json";
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "मनको कुरा — तिम्रो लागि एउटा सानो प्रेमकथा" },
      {
        name: "description",
        content: "छ वटा साना अध्याय, मनैदेखिको एउटा भावना—तिम्रो लागि तयार गरिएको प्रेमयात्रा।",
      },
      { property: "og:title", content: "मनको कुरा — तिम्रो लागि एउटा सानो प्रेमकथा" },
      {
        property: "og:description",
        content: "मनको सानो साहस र तिम्रो लागि पर्खिरहेको सुन्दर कुरा।",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:image", content: envelope.url },
      { name: "twitter:image", content: envelope.url },
    ],
  }),
  component: LoveJourney,
});

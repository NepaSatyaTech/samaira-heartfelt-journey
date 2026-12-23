import { createFileRoute } from "@tanstack/react-router";
import { LoveJourney } from "@/components/love/love-journey";
import envelope from "@/assets/love-envelope.asset.json";
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "From the Heart — A Little Journey, Just for You" },
      {
        name: "description",
        content:
          "Six little chapters, one genuine feeling. A personal journey of smiles, sweet memories and a question from the heart.",
      },
      { property: "og:title", content: "From the Heart — A Little Journey, Just for You" },
      {
        property: "og:description",
        content: "A special invitation, a little courage, and something beautiful waiting for you.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:image", content: envelope.url },
      { name: "twitter:image", content: envelope.url },
    ],
  }),
  component: LoveJourney,
});

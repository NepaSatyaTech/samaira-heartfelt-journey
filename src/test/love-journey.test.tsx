import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import { LoveJourney } from "@/components/love/love-journey";

describe("Nepali love journey", () => {
  it("asks for both names and uses the trimmed names to begin", async () => {
    const { container } = render(<QueryClientProvider client={new QueryClient()}><LoveJourney /></QueryClientProvider>);
    const form = container.querySelector("form");

    expect(screen.getByLabelText("तिम्रो नाम")).toBeInTheDocument();
    expect(screen.getByLabelText("तिम्रो प्रेमीको नाम")).toBeInTheDocument();

    fireEvent.submit(form!);
    expect(await screen.findByRole("alert")).toHaveTextContent("कृपया दुवै नाम लेख।");

    fireEvent.change(screen.getByLabelText("तिम्रो नाम"), { target: { value: "  माया  " } });
    fireEvent.change(screen.getByLabelText("तिम्रो प्रेमीको नाम"), {
      target: { value: " रमेश " },
    });
    fireEvent.submit(form!);

    expect(await screen.findByRole("button", { name: "अध्याय 2: जिज्ञासा" })).toHaveAttribute(
      "aria-current",
      "step",
    );

    await screen.findByRole("button", { name: "अर्को अध्याय" });
    fireEvent.click(screen.getByRole("button", { name: "अर्को अध्याय" }));
    expect(await screen.findByText("माया मेरो मनको प्यारो विचार हौ।")).toBeInTheDocument();
  });
});

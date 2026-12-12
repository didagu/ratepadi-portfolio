import { QuoteComparison } from "@/components/quote-comparison";
import { collectQuotes } from "@/lib/quotes";
import { DEFAULT_REQUEST } from "@/lib/quote-request";
import { demoProviders } from "@/lib/providers/demo";

export default async function Home() {
  const initialResult = await collectQuotes(demoProviders, DEFAULT_REQUEST);

  return (
    <>
      <header className="mx-auto flex w-full max-w-xl items-center gap-2 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 text-lg font-semibold tracking-tight">
        <span aria-hidden className="flex size-8 items-center justify-center rounded-xl bg-hero text-base font-bold text-gold">
          ₦
        </span>
        RatePadi
      </header>
      <QuoteComparison initialResult={initialResult} />
    </>
  );
}

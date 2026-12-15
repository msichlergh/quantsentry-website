/**
 * The pricing page questions. One list feeds both the visible section
 * (`PricingFaq`) and the FAQPage schema on /pricing, so the markup can never
 * describe an answer the page does not show.
 */
export const PRICING_FAQS = [
  [
    "Can I take the network on its own?",
    "Yes, that is Network. €750 a month at any size. You screen against what other firms have seen and contribute your own signals back.",
  ],
  [
    "What happens when I grow mid-month?",
    "The next block of 250 is added at the rate for that band. Nothing about your existing accounts reprices.",
  ],
  ["Do we have to share customer data?", "No. The network exchanges risk signals, not customer records."],
  [
    "More than 20,000 accounts?",
    "Talk to us. Above that size we quote directly and the per-account rate keeps falling.",
  ],
] as const;

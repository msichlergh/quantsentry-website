import { INCLUDED, NETWORK_PRICE, PLATFORM_BASE, euros } from "@/lib/pricing";

/**
 * Plain answers to the questions buyers and AI assistants ask first. One list
 * feeds both the visible home page section (`HomeFaq`) and the FAQPage schema
 * on `/`, so the markup never says something the page does not show.
 *
 * Keep the claims inside what the product does today: QuantSentry detects and
 * reports, it never blocks a trade or decides a payout.
 */
export const HOME_FAQS = [
  [
    "What is QuantSentry?",
    "QuantSentry is risk and business intelligence software for prop trading firms, from Quant Technology Group. It connects your trading platform, CRM and payment data in read-only mode and shows the risks and the numbers across all of it in one place.",
  ],
  [
    "What does QuantSentry detect?",
    "Coordinated trading abuse that single-account checks miss, such as copy trading rings, martingale, and accounts linked by a shared IP or device. Each finding comes with the trades and evidence behind it, before the payout is released.",
  ],
  [
    "Does QuantSentry block trades or deny payouts?",
    "No. QuantSentry detects and reports. Your team reviews the evidence and makes every final decision on accounts and payouts.",
  ],
  [
    "How is QuantSentry priced?",
    `Three plans: Network at ${euros.format(NETWORK_PRICE)} a month, Platform from ${euros.format(PLATFORM_BASE)} a month with the first ${INCLUDED} active accounts included, and Risk Desk, which adds a named risk analyst. Annual billing saves 20%.`,
  ],
] as const;

import { insightArticles } from "@/lib/insights";
import { pages, type PageSlug } from "@/lib/pages";
import { INCLUDED, NETWORK_PRICE, PLATFORM_BASE } from "@/lib/pricing";

import { absoluteUrl, canonicalPath } from "../_seo/site";

/**
 * /llms.txt: a plain-text map of the site for AI assistants (llmstxt.org).
 *
 * Built from the same data as the pages, sitemap and schema, so it cannot
 * quote a price or page title the site does not show. Pages for products that
 * are not live yet are left out on purpose.
 */
export const dynamic = "force-static";

const PRODUCT: readonly PageSlug[] = [
  "platform",
  "argus",
  "network",
  "managed-desk",
  "custom-bi",
  "industry-intelligence",
  "integrations",
  "pricing",
];
const PROP_FIRMS: readonly PageSlug[] = ["industries-prop-trading", "proof", "compare", "diagnostic"];
const COMPANY: readonly PageSlug[] = ["company", "roadmap", "demo"];

function link(slug: PageSlug): string {
  const page = pages[slug];
  const title = page.title.replace(/\s*\|\s*QuantSentry$/, "");
  return `- [${title}](${absoluteUrl(`/${slug}`)}): ${page.description}`;
}

function body(): string {
  const articles = insightArticles
    .filter((article) => !("canonicalUrl" in article && article.canonicalUrl))
    .toSorted((left, right) => right.publishedAt.localeCompare(left.publishedAt))
    .map(
      (article) =>
        `- [${article.title}](${absoluteUrl(canonicalPath(`/insights/${article.slug}`))}): ${article.summary}`,
    );

  return [
    "# QuantSentry",
    "",
    "> QuantSentry is risk and business intelligence software for prop trading firms, from Quant Technology Group. It connects a firm's trading platform, CRM and payment data in read-only mode, detects coordinated trading abuse (such as copy trading rings, martingale and accounts linked by a shared IP or device) before payouts are released, and packages the evidence for review. QuantSentry detects and reports; the firm's own team makes every final decision on accounts and payouts.",
    "",
    "Key facts:",
    `- Plans: Network (EUR ${NETWORK_PRICE} per month at any size), Platform (from EUR ${PLATFORM_BASE} per month with the first ${INCLUDED} active accounts included, priced on monthly active trading accounts), and Risk Desk (QuantSentry with a named risk analyst). Annual billing saves 20%.`,
    "- QuantSentry Risk Network: opt-in sharing of risk signals between member firms, without sharing names, trades or customer records.",
    "- Argus AI: an AI analyst that answers questions on the firm's connected data and cited public sources.",
    "- Live today for prop trading firms. Coverage for brokerages, funds and payments businesses is not live yet.",
    "",
    "## Product",
    ...PRODUCT.map(link),
    "",
    "## For prop firms",
    ...PROP_FIRMS.map(link),
    "",
    "## Insights",
    ...articles,
    "",
    "## Company",
    ...COMPANY.map(link),
    `- [Help center](https://help.quantcx.com/quantsentry/docs): product documentation and how-to articles.`,
    `- [Changelog](https://help.quantcx.com/quantsentry/changelog): product updates.`,
    "",
  ].join("\n");
}

export function GET() {
  return new Response(body(), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}

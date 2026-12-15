import type { Metadata } from "next";

import { SitePage } from "@/components/SitePage";
import { HOME_FAQS } from "@/lib/home-faq";
import { pages } from "@/lib/pages";

import { JsonLd, breadcrumbNode, faqPageNode, softwareApplicationNode } from "./_seo/jsonld";
import { buildMetadata } from "./_seo/metadata";

export const metadata: Metadata = buildMetadata({
  title: pages.index.title,
  description: pages.index.description,
  path: "/",
});

export default function HomePage() {
  return (
    <>
      <JsonLd
        nodes={[
          breadcrumbNode([{ name: "Home", path: "/" }]),
          softwareApplicationNode(),
          faqPageNode("/", HOME_FAQS),
        ]}
      />
      <SitePage slug="index" />
    </>
  );
}

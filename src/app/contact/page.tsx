import type { Metadata } from "next";
import ContactSection from "@/components/section/contact-section";
import SubpageShell from "@/components/layout/subpage-shell";
import { siteConfig } from "@/data/site";

export const metadata: Metadata = {
  title: "联系",
  description: siteConfig.contact.lead,
};

export default function ContactPage() {
  return (
    <SubpageShell>
      <ContactSection headingLevel="h1" />
    </SubpageShell>
  );
}

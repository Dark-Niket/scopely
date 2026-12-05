import type { Metadata } from "next";
import { LandingPage } from "@/features/landing/landing-page";

export const metadata: Metadata = {
  title: "Scopely — Stop guessing. Start scoping.",
  description:
    "Turn vague project requests into clear, actionable project briefs. Separate confirmed facts from assumptions, flag missing details, and draft client-ready questions.",
};

export default function HomePage() {
  return <LandingPage />;
}

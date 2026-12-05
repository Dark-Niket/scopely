import type { Metadata } from "next";
import { ResultsScreen } from "@/features/results/results-screen";

export const metadata: Metadata = {
  title: "Analysis Results",
};

export default function AnalysisResultsPage() {
  return <ResultsScreen />;
}

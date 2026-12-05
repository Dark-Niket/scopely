import type { Metadata } from "next";
import { LoadingScreen } from "@/features/loading/loading-screen";

export const metadata: Metadata = {
  title: "Analysing Request",
};

export default function AnalysisLoadingPage() {
  return <LoadingScreen />;
}

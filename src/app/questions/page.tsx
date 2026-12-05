import type { Metadata } from "next";
import { QuestionsScreen } from "@/features/questions/questions-screen";

export const metadata: Metadata = {
  title: "Clarification Questions",
};

export default function QuestionsPage() {
  return <QuestionsScreen />;
}

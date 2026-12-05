import type { Metadata } from "next";
import { ChecklistScreen } from "@/features/checklist/checklist-screen";

export const metadata: Metadata = {
  title: "Deliverables",
};

export default function DeliverablesPage() {
  return <ChecklistScreen />;
}

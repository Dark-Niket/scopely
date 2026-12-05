import type { Metadata } from "next";
import { BriefEditorScreen } from "@/features/brief/brief-editor-screen";

export const metadata: Metadata = {
  title: "Project Brief",
};

export default function BriefPage() {
  return <BriefEditorScreen />;
}

import type { Metadata } from "next";
import { DashboardScreen } from "@/features/dashboard/dashboard-screen";

export const metadata: Metadata = {
  title: "New Analysis",
};

export default function DashboardPage() {
  return <DashboardScreen />;
}

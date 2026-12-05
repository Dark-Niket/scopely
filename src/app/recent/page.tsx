import type { Metadata } from "next";
import { RecentScreen } from "@/features/recent/recent-screen";

export const metadata: Metadata = {
  title: "Recent Activity",
};

export default function RecentPage() {
  return <RecentScreen />;
}

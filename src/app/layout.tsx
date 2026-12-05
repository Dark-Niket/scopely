import type { Metadata, Viewport } from "next";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/500.css";
import "./globals.css";
import { StoreHydrator } from "@/store/hooks";
import { ToastProvider } from "@/components/ui/toast";

export const metadata: Metadata = {
  title: {
    default: "Scopely — Stop guessing. Start scoping.",
    template: "%s — Scopely",
  },
  description:
    "Turn vague project requests into clear, actionable briefs. Separate confirmed facts from assumptions, surface missing details, and draft client-ready questions.",
  applicationName: "Scopely",
  authors: [{ name: "Scopely" }],
};

export const viewport: Viewport = {
  themeColor: "#006398",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <StoreHydrator />
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}

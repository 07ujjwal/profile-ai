import type { Metadata } from "next";
import "./globals.css";

import AIAssistantProvider from "@/features/ai-assistant/components/ai-assistant-provider";

export const metadata: Metadata = {
  title: "07Ujjwal.Ai | Portfolio",
  description: "AI-powered developer portfolio",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <AIAssistantProvider>
          {children}
        </AIAssistantProvider>
      </body>
    </html>
  );
}
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "QuestFill - AI Security Questionnaire Auto-Filler",
  description: "AI-powered auto-fill for enterprise security assessments. Built for small B2B teams.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}

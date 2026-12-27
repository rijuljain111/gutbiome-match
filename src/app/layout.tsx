import type { Metadata } from "next";
import "./globals.css";
import { ByokKeyBar } from "@/components/ByokKeyBar";

export const metadata: Metadata = {
  title: "GutBiome Match | Microbiome & Gut-Health Diet Matcher",
  description:
    "Match beneficial gut bacterial strains to everyday regional prebiotic and probiotic foods, backed by live NCBI PubMed research and personalized meal blueprints.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased selection:bg-lime-500/30 selection:text-lime-200">
        {children}
        <ByokKeyBar />
      </body>
    </html>
  );
}

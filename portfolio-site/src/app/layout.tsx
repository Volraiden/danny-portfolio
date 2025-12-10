import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import StarField from "@/components/StarField";
import CarEasterEgg from "@/components/CarEasterEgg";
import Providers from "./providers";
import { getSiteProfile } from "@/lib/site-content";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export async function generateMetadata() {
  const profile = await getSiteProfile();
  return {
    title: profile?.heroTitle || "Daniel Lee Buckley | Software Developer & Photographer",
    description: profile?.bio || "Portfolio of Daniel Lee Buckley - Software Developer and Photographer based in the creative intersection of code and imagery.",
    keywords: ["photographer", "software developer", "portfolio", "Daniel Lee Buckley"],
    authors: [{ name: "Daniel Lee Buckley" }],
    openGraph: {
      title: profile?.heroTitle || "Daniel Lee Buckley | Software Developer & Photographer",
      description: profile?.bio || "Portfolio of Daniel Lee Buckley - Software Developer and Photographer",
      type: "website",
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const profile = await getSiteProfile();
  const logoUrl = profile?.logoAsset?.thumbPath || profile?.logoAsset?.originalPath;

  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-[var(--color-bg)] text-[var(--color-text)] transition-colors duration-300`}
      >
        <Providers>
          <StarField />
          <Navigation logoUrl={logoUrl} />
          <main className="min-h-screen pt-16">
            {children}
          </main>
          <Footer socials={profile?.socials as any[]} />
          <CarEasterEgg />
        </Providers>
      </body>
    </html>
  );
}

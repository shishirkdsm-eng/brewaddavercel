import type { Metadata, Viewport } from "next";
import { Montserrat, Pacifico } from "next/font/google";
import "./globals.css";
import { PostHogProvider } from "@/components/PostHogProvider";

const montserrat = Montserrat({
  variable: "--font-bold",
  subsets: ["latin"],
});

const pacifico = Pacifico({
  variable: "--font-flowy",
  weight: "400",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "BrewAdda — India's Craft Beer Adda",
  description:
    "Discover craft breweries, curated beer catalogues, Indian food pairings, and a community of enthusiasts. BrewAdda is the digital home of India's craft beer movement.",
  openGraph: {
    title: "BrewAdda — India's Craft Beer Adda",
    description:
      "India's first dedicated craft beer discovery & community platform. Tell us what excites you most.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#000000",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${montserrat.variable} ${pacifico.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-black text-white">
        <PostHogProvider>{children}</PostHogProvider>
      </body>
    </html>
  );
}

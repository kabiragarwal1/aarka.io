import type { Metadata } from "next";
import { Inter, Geist_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "./globals.css";
import ThemeProvider from "@/components/ThemeProvider";
import CursorProvider from "@/components/CursorProvider";
import ScrollReset from "@/components/ScrollReset";
import ScrollProgress from "@/components/ScrollProgress";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://aarka.io"),
  title: "AARKA — Strategy, Product, AI & Execution | Led by Kabir Agarwal",
  description:
    "AARKA is a strategic consulting and technology firm led by Kabir Agarwal. We build intelligent businesses at the intersection of strategy, product, automation, and capital.",
  keywords: ["AI strategy", "product consulting", "automation", "business strategy", "Kabir Agarwal", "AARKA", "AI ventures", "digital transformation"],
  authors: [{ name: "Kabir Agarwal" }],
  creator: "Kabir Agarwal",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
    apple: "/favicon.svg",
  },
  openGraph: {
    title: "AARKA — Strategy, Product, AI & Execution",
    description:
      "Your bridge to success. Strategy, product, automation, capital. Led by Kabir Agarwal.",
    type: "website",
    url: "https://aarka.io",
    siteName: "AARKA",
  },
  twitter: {
    card: "summary_large_image",
    title: "AARKA — Strategy, Product, AI & Execution",
    description:
      "Your bridge to success. Strategy, product, automation, capital. Led by Kabir Agarwal.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "AARKA",
  url: "https://aarka.io",
  founder: {
    "@type": "Person",
    name: "Kabir Agarwal",
  },
  description:
    "Strategic consulting and technology firm building intelligent businesses at the intersection of strategy, product, automation, and capital.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${inter.variable} ${geistMono.variable} antialiased`}
        style={{ background: "var(--bg)", color: "var(--fg)" }}
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:px-4 focus:py-2 focus:text-sm focus:font-medium"
          style={{ background: "var(--accent-indigo)", color: "#fff" }}
        >
          Skip to content
        </a>
        <ThemeProvider>
          <ScrollReset />
          <ScrollProgress />
          <CursorProvider>{children}</CursorProvider>
        </ThemeProvider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}

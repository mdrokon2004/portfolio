import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { PERSONAL_INFO, SITE_CONFIG } from "@/data/portfolio";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#07090F",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: SITE_CONFIG.pageTitle,
  description: SITE_CONFIG.metaDescription,
  keywords: [
    "MD. Rokonuzzaman Rokon",
    "ROKON.DEV",
    "Computer Science & Engineering",
    "Daffodil International University",
    "AI Data Annotator",
    "Image Labeler",
    "Portfolio",
  ],
  authors: [{ name: PERSONAL_INFO.fullName, url: PERSONAL_INFO.github }],
  creator: PERSONAL_INFO.fullName,
  ...(SITE_CONFIG.isProductionConfigured
    ? {
        metadataBase: new URL(SITE_CONFIG.productionUrl),
        alternates: {
          canonical: SITE_CONFIG.productionUrl,
        },
      }
    : {}),
  openGraph: {
    type: "website",
    title: SITE_CONFIG.pageTitle,
    description: SITE_CONFIG.metaDescription,
    siteName: SITE_CONFIG.brand,
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: `${PERSONAL_INFO.fullName} — ${SITE_CONFIG.brand}`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_CONFIG.pageTitle,
    description: SITE_CONFIG.metaDescription,
    images: ["/opengraph-image"],
  },
  icons: {
    icon: "/icon.svg",
    shortcut: "/icon.svg",
    apple: "/icon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: PERSONAL_INFO.fullName,
    jobTitle: PERSONAL_INFO.title,
    affiliation: {
      "@type": "CollegeOrUniversity",
      name: PERSONAL_INFO.university,
    },
    address: {
      "@type": "PostalAddress",
      addressLocality: "Dhaka",
      addressCountry: "BD",
    },
    email: `mailto:${PERSONAL_INFO.email}`,
    sameAs: [PERSONAL_INFO.github, PERSONAL_INFO.linkedin],
    ...(SITE_CONFIG.isProductionConfigured ? { url: SITE_CONFIG.productionUrl } : {}),
  };

  return (
    <html lang="en" className={`${spaceGrotesk.variable} ${inter.variable}`}>
      <body className="min-h-screen bg-[#07090F] text-[#F1F5F9] antialiased selection:bg-[#00E5FF]/25 selection:text-[#00E5FF]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:rounded-lg focus:bg-[#00E5FF] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#07090F]"
        >
          Skip to main content
        </a>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}

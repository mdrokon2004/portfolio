import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { PERSONAL_INFO, SITE_CONFIG } from "@/data/portfolio";
import { ThemeProvider } from "@/components/ThemeContext";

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
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#07090F" },
    { media: "(prefers-color-scheme: light)", color: "#F5F7FB" },
  ],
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
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icon-192.png", type: "image/png", sizes: "192x192" },
    ],
    shortcut: "/icon.svg",
    apple: "/icon-192.png",
  },
};

const themeInitScript = `
(function(){
  try {
    var t = localStorage.getItem('rokon-theme');
    if (t !== 'light' && t !== 'dark') t = 'dark';
    document.documentElement.setAttribute('data-theme', t);
    document.documentElement.style.colorScheme = t;
  } catch (e) {
    document.documentElement.setAttribute('data-theme', 'dark');
  }
})();
`;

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
    <html lang="en" data-theme="dark" suppressHydrationWarning className={`${spaceGrotesk.variable} ${inter.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen antialiased selection:bg-[#00E5FF]/25 selection:text-[#00E5FF]">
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
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}

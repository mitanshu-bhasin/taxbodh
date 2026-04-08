import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { Inter, Outfit } from "next/font/google";

import Script from "next/script";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

export const viewport = {
  themeColor: "#10b981",
};

export const metadata = {
  title: "TaxBodh.ai — India's Most Advanced AI Tax Consultant | Expert Tax Advice",
  description:
    "Get instant, expert-level answers on the Income Tax Act 2025, GST, and complex tax slabs. TaxBodh.ai is India's premier AI tax advisor designed to simplify taxation for individuals and businesses.",
  keywords: [
    "Tax Bodh",
    "TaxBodh.ai",
    "TaxBodh",
    "Indian tax AI",
    "tax consultant AI",
    "AI tax advisor India",
    "Income Tax Act 2025 AI",
    "GST assistant",
    "Indian income tax calculator",
    "tax expert AI",
    "best tax ai india",
    "chartered accountant ai",
    "ai for tax filing india",
    "tax queries ai",
    "online tax consultant india",
    "tax advisor for startups",
    "legal ai india",
    "tax saving tips ai",
    "itr filing assistant",
    "cdbt circulars ai",
    "tax consultant delhi",
    "tax consultant mumbai",
    "tax consultant bangalore",
    "budget 2025 ai analysis",
    "new tax regime vs old tax regime ai",
    "deductions under section 80c ai",
    "capital gains tax india ai",
    "business tax advisor ai",
    "startup tax compliance india",
    "taxbodh.com",
    "rohan kumar taxbodh",
    "explyra",
    "explyra products",
    "tax saving calculator 2025",
    "income tax department assistant",
    "tax filing ai",
    "chartered accountant online",
    "tax consultant near me",
  ].join(", "),
  openGraph: {
    title: "TaxBodh.ai — AI-Powered Indian Tax Consultant",
    description: "Instant, accurate, and expert-level tax advice for India. Powered by Advanced Generative AI.",
    url: "https://taxbodh.com",
    siteName: "TaxBodh.ai",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "TaxBodh.ai - India's First AI Tax Expert",
      },
    ],
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "TaxBodh.ai — India's Most Advanced AI Tax Consultant",
    description: "Unlock expert tax intelligence instantly. No appointment needed. Trained on 2025 Act.",
    images: ["/og-image.png"],
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${inter.variable} ${outfit.variable}`}>
        <head>
          <link rel="icon" href="/favicon.png" />
          <link rel="manifest" href="/manifest.json" />
          <meta name="theme-color" content="#10b981" />
          <meta name="apple-mobile-web-app-capable" content="yes" />
          <meta name="apple-mobile-web-app-status-bar-style" content="default" />
          <meta name="apple-mobile-web-app-title" content="TaxBodh.ai" />
          <link rel="apple-touch-icon" href="/logo.png" />
          <Script id="sw-registration" strategy="afterInteractive">
            {`
              if ('serviceWorker' in navigator && window.location.hostname !== 'localhost') {
                window.addEventListener('load', function() {
                  navigator.serviceWorker.register('/sw.js');
                });
              }
            `}
          </Script>
        </head>
      <body className="font-sans antialiased text-slate-900 bg-white selection:bg-emerald-100 selection:text-emerald-900">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}


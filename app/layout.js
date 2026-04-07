import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { Inter, Outfit } from "next/font/google";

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

export const metadata = {
  title: "TaxBodh.ai — India's Most Advanced AI Tax Consultant",
  description:
    "Get instant, expert-level answers on the Income Tax Act 2025, GST, and complex tax slabs. TaxBodh.ai is a professional AI tax advisor designed to simplify Indian taxation.",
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
  ].join(", "),
  openGraph: {
    title: "TaxBodh.ai — AI-Powered Indian Tax Consultant",
    description: "Instant, accurate, and expert-level tax advice for India. Powered by Gemini AI.",
    url: "https://taxbodh.com",
    siteName: "TaxBodh.ai",
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "TaxBodh.ai — India's Most Advanced AI Tax Consultant",
    description: "Unlock expert tax intelligence instantly. No appointment needed.",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${inter.variable} ${outfit.variable}`}>
       <head>
          <link rel="icon" href="/favicon.ico" />
       </head>
      <body className="font-sans antialiased text-slate-900 bg-white selection:bg-emerald-100 selection:text-emerald-900">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}


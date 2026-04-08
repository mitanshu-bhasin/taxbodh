export default function manifest() {
  return {
    name: "TaxBodh AI — India's Premium Tax Intelligence",
    short_name: "TaxBodh",
    description: "Professional Indian Tax Advice. Direct Income Tax Act 2025 Consultation.",
    start_url: "/chat",
    display: "standalone",
    background_color: "#0a0a0a",
    theme_color: "#10b981",
    icons: [
      {
        src: "/logo.png",
        sizes: "512x512",
        type: "image/png"
      }
    ]
  };
}

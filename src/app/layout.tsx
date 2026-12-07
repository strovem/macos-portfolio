import type { Metadata, Viewport } from "next";
import { getSiteUrl, SOCIAL_LINKS } from "@/lib/siteConfig";
import "./globals.css";

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Hüseyin Korumtaş — Reklamcılık · Yazılım · Müzik & Ses Prodüksiyonu",
  description:
    "Ideas into experiences. Reklam jingle’ları (Casper Excalibur), 17 özgün elektronik müzik çalışması ve etkileşimli macOS Web OS portfolyosu — Hüseyin Korumtaş Studio.",
  keywords: [
    "Hüseyin Korumtaş",
    "korumtas.com",
    "Reklamcılık",
    "Yazılım",
    "Müzik Prodüksiyonu",
    "Ses Tasarımı",
    "Casper Excalibur Jingle",
    "Creative Producer",
    "Music Producer",
    "Interactive Web OS",
  ],
  authors: [{ name: "Hüseyin Korumtaş", url: SOCIAL_LINKS.linkedin }],
  creator: "Hüseyin Korumtaş",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: siteUrl,
    locale: "tr_TR",
    alternateLocale: ["en_US"],
    title: "Hüseyin Korumtaş — Reklamcılık · Yazılım · Müzik Prodüksiyonu",
    description:
      "Marka jingle’ları, 17 özgün parça ve etkileşimli macOS Web OS deneyimi — Hüseyin Korumtaş Studio.",
    siteName: "Hüseyin Korumtaş Studio",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Hüseyin Korumtaş — Reklamcılık · Yazılım · Müzik & Ses Prodüksiyonu (korumtas.com)",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Hüseyin Korumtaş — Reklamcılık · Yazılım · Müzik Prodüksiyonu",
    description:
      "Ideas into experiences. Etkileşimli macOS Web OS portfolyosu ve 17 özgün müzik prodüksiyonu.",
    images: ["/og-image.png"],
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icons/macos/app_finder.png", type: "image/png" },
    ],
    apple: "/icons/macos/app_finder.png",
  },
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Korumtaş OS",
  },
  other: {
    "mobile-web-app-capable": "yes",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F5F7FA" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var s=localStorage.getItem('korumtas-os-settings');if(s){var p=JSON.parse(s);if(p&&p.state){if(p.state.isDarkMode){document.documentElement.classList.add('dark');}if(p.state.language==='tr'||p.state.language==='en'){document.documentElement.lang=p.state.language;}}}}catch(e){}})()`,
          }}
        />
      </head>
      <body className="antialiased w-screen h-screen h-[100dvh] overflow-hidden select-none bg-[#F5F7FA] dark:bg-black text-slate-800 dark:text-neutral-100">
        {children}
      </body>
    </html>
  );
}

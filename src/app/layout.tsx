import type { Metadata, Viewport } from "next";
import { getSiteUrl, SOCIAL_LINKS } from "@/lib/siteConfig";
import { PORTFOLIO_COPY } from "@/data/portfolioCopy";
import "./globals.css";

const siteUrl = getSiteUrl();
const defaultSeo = PORTFOLIO_COPY.tr.seo;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: defaultSeo.title,
  description: defaultSeo.description,
  keywords: [
    "Hüseyin Korumtaş",
    "korumtas.com",
    "Reklamcılık",
    "Müzik",
    "Yazılım",
    "Elektronik müzik",
    "Set sesi",
    "RobotReady",
    "Casper Excalibur",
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
    title: defaultSeo.title,
    description: defaultSeo.description,
    siteName: PORTFOLIO_COPY.tr.brand,
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: defaultSeo.title,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: defaultSeo.title,
    description: defaultSeo.description,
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
    title: "korumtas.com",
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

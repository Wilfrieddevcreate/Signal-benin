import type { Metadata } from "next";
import { Geist_Mono, Sora } from "next/font/google";
import Header from "@/components/ui/header";
import Footer from "@/components/ui/footer";
import "./globals.css";

const sora = Sora({
  variable: "--font-sora",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://signalbenin.bj";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "SignalBenin — Signalement urbain citoyen au Bénin",
    template: "%s | SignalBenin",
  },
  description:
    "Plateforme citoyenne pour signaler les problèmes urbains à Cotonou et dans tout le Bénin. Routes dégradées, éclairage en panne, déchets — signalez sans inscription, on s'en occupe.",
  keywords: [
    "signalement urbain",
    "Bénin",
    "Cotonou",
    "problème urbain",
    "route dégradée",
    "éclairage public",
    "déchets",
    "civic tech",
    "plateforme citoyenne",
    "SignalBenin",
    "signaler problème ville",
    "infrastructure Bénin",
  ],
  authors: [{ name: "SignalBenin" }],
  creator: "SignalBenin",
  openGraph: {
    type: "website",
    locale: "fr_BJ",
    url: siteUrl,
    siteName: "SignalBenin",
    title: "SignalBenin — Signalez les problèmes urbains de votre ville",
    description:
      "Prenez une photo, localisez le problème et envoyez votre signalement. Sans inscription. Gratuit. 24/7.",
    images: [
      {
        url: "/og-image.svg",
        width: 1200,
        height: 630,
        alt: "SignalBenin — Plateforme citoyenne de signalement urbain",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "SignalBenin — Signalement urbain citoyen",
    description:
      "Signalez les problèmes urbains de votre ville au Bénin. Sans inscription.",
    images: ["/og-image.svg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: "/favicon.svg",
    apple: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="fr"
      className={`${sora.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebApplication",
              name: "SignalBenin",
              url: siteUrl,
              description:
                "Plateforme citoyenne pour signaler les problèmes urbains au Bénin.",
              applicationCategory: "UtilitiesApplication",
              operatingSystem: "Web",
              offers: {
                "@type": "Offer",
                price: "0",
                priceCurrency: "XOF",
              },
              areaServed: {
                "@type": "Country",
                name: "Bénin",
              },
              inLanguage: "fr",
            }),
          }}
        />
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}

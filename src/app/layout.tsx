import "./globals.css";
import type { Metadata, Viewport } from "next";
import Header from "@/components/Header";
import { Providers } from "./providers";
import { DexWalletProvider } from "@/contexts/DexWalletContext";
import { Toaster } from "react-hot-toast";
import TxToastStack from "@/components/TxToastStack";
import AutoPageTranslator from "@/components/language/AutoPageTranslator";

export const viewport: Viewport = {
  themeColor: "#020617",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  metadataBase: new URL("https://ecoin.edenkingdom.org"),
  title: {
    default: "E-Coin (E-Coin) | EdenKingDom Corporate Currency & DeFi Ecosystem",
    template: "%s | E-Coin · EdenKingDom Corporation",
  },
  description:
    "E-Coin é a moeda corporativa oficial da EdenKingDom Corporation na BNB Smart Chain (BEP-20). Adquira E-Coin on-chain, faça staking neural, ganhe dividendos em tempo real e opere no ecossistema financeiro descentralizado ePay & ecnTrading.",
  applicationName: "E-Coin · EdenKingDom",
  authors: [{ name: "EdenKingDom Corporation", url: "https://edenkingdom.org" }],
  creator: "EdenKingDom Corporation",
  publisher: "EdenKingDom Corporation",
  keywords: [
    "E-Coin",
    "EdenKingDom Coin",
    "EdenKingDom Corporation",
    "eDollar",
    "EUSD",
    "ecGas",
    "ecnSwap",
    "ecnTrading",
    "ePay",
    "BNB Smart Chain",
    "BEP-20",
    "DeFi",
    "Corporate Currency",
    "Staking",
    "Web3",
  ],
  icons: {
    icon: [
      { url: "/crypto/ecoin1.png", type: "image/png" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    apple: [{ url: "/crypto/ecoin1.png" }],
  },
  openGraph: {
    type: "website",
    locale: "pt_PT",
    alternateLocale: ["en_US", "es_ES"],
    url: "https://ecoin.edenkingdom.org",
    siteName: "E-Coin | EdenKingDom Corporation",
    title: "E-Coin | EdenKingDom Corporate Currency & DeFi Ecosystem",
    description:
      "A moeda corporativa oficial da EdenKingDom Corporation na BNB Smart Chain. Liquidez on-chain, swap instantâneo, staking neural e pagamentos globais.",
    images: [
      {
        url: "/crypto/ecoin1.png",
        width: 512,
        height: 512,
        alt: "E-Coin — EdenKingDom Corporate Currency",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "E-Coin | EdenKingDom Group",
    description:
      "Liquidez on-chain, swap instantâneo e ecossistema financeiro corporativo da EdenKingDom Corporation na BNB Smart Chain (BEP-20).",
    images: ["/crypto/ecoin1.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  category: "finance",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt" className="dark scroll-smooth">
      <body className="min-h-screen bg-[#020617] text-white antialiased overflow-x-hidden selection:bg-[#D4AF37]/30 selection:text-[#FDE68A]">
        <Providers>
          <AutoPageTranslator />
          <DexWalletProvider>
            <div className="relative flex min-h-screen flex-col">
              <Header />
              <main className="flex-1 pt-16">{children}</main>
            </div>
            <TxToastStack />
            <Toaster
              position="bottom-center"
              toastOptions={{
                style: {
                  background: "#0B0E14",
                  color: "#FFFFFF",
                  border: "1px solid rgba(212, 175, 55, 0.3)",
                  borderRadius: "16px",
                  fontSize: "13px",
                  fontWeight: 600,
                },
                success: {
                  iconTheme: {
                    primary: "#00FF9C",
                    secondary: "#0B0E14",
                  },
                },
                error: {
                  iconTheme: {
                    primary: "#F43F5E",
                    secondary: "#0B0E14",
                  },
                },
              }}
            />
          </DexWalletProvider>
        </Providers>
      </body>
    </html>
  );
}
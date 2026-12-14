"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { SessionProvider } from "next-auth/react";
import "@rainbow-me/rainbowkit/styles.css";
import {
  RainbowKitProvider,
  getDefaultConfig,
} from "@rainbow-me/rainbowkit";
import {
  WagmiProvider,
  http,
  fallback,
} from "wagmi";
import {
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";
import { bsc } from "@/lib/chains";

import { CacheContextProvider } from "@/components/language/i18n/context/CacheContext";
import { LanguageProvider } from "@/components/language/i18n/context/LanguageProvider";
import { TranslationProvider } from "@/components/language/i18n/context/TranslationProvider";

const config = getDefaultConfig({
  appName: "EdenKingDom Coin (E-Coin) DApp",
  projectId: process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID ?? "",
  chains: [bsc],
  transports: {
    [bsc.id]: fallback([
      http("https://bsc-dataseed.binance.org"),
      http("https://bsc-dataseed1.defibit.io"),
      http("https://bsc-dataseed1.ninicoin.io"),
      http("https://rpc.ankr.com/bsc"),
      http("https://bsc-rpc.publicnode.com"),
      http("https://1rpc.io/bnb"),
    ]),
  },
  ssr: true,
});

export function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(() => new QueryClient());

  return (
    <SessionProvider>
      <CacheContextProvider>
        <LanguageProvider>
          <TranslationProvider>
            <WagmiProvider config={config}>
              <QueryClientProvider client={queryClient}>
                <RainbowKitProvider>
                  {children}
                </RainbowKitProvider>
              </QueryClientProvider>
            </WagmiProvider>
          </TranslationProvider>
        </LanguageProvider>
      </CacheContextProvider>
    </SessionProvider>
  );
}
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Programa BuyBack | EdenKingDom",
  description:
    "Acompanhe em tempo real o fundo de BuyBack e SellBack, reservas on-chain, desempenho de feeding dos motores neurais como: ecnTrading e histórico de execuções na PancakeSwap Infinity CL.",
};

export default function BuyBackLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <section className="min-h-screen w-full bg-[#07090E] text-white">
      {children}
    </section>
  );
}
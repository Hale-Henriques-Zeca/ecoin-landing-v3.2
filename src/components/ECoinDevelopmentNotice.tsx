"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { BsInfoCircle } from "react-icons/bs";
import {
  LineChart,
  Scale,
  HeartHandshake,
  Globe,
  ExternalLink,
  X,
} from "lucide-react";

export default function ECoinDevelopmentNotice() {
  const [showModal, setShowModal] = useState(false);

  return (
    <section className="relative isolate overflow-hidden bg-gradient-to-b from-[#0A0A0A] via-[#050505] to-black text-gray-200 border border-[#D4AF37]/20 rounded-3xl shadow-lg py-12 px-6 mx-auto mt-12 max-w-6xl text-center">
      {/* Fundo visual leve via radial-gradient (sem blur pesado de GPU mobile) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(circle at 50% 0%, rgba(212, 175, 55, 0.12) 0%, transparent 55%), radial-gradient(circle at 90% 100%, rgba(0, 195, 255, 0.10) 0%, transparent 50%)",
        }}
      />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="space-y-6 transform-gpu"
      >
        {/* Ícone e Título */}
        <div className="flex flex-col items-center justify-center gap-3">
          <BsInfoCircle className="text-[#D4AF37] text-4xl" />
          <h2 className="text-2xl md:text-3xl font-bold text-[#D4AF37]">
            🛠️ Sistema em Desenvolvimento Contínuo
          </h2>
        </div>

        {/* Mensagem principal */}
        <p className="max-w-3xl mx-auto text-sm sm:text-base leading-relaxed text-gray-300">
          O website e os sistemas de produção baseados em banco de dados do
          ecossistema{" "}
          <span className="text-[#D4AF37] font-semibold">E-Coin</span> ainda
          estão em desenvolvimento significativo. Atualmente, estima-se que
          cerca de{" "}
          <span className="text-[#00FF9C] font-semibold">40%</span> da
          plataforma esteja funcional com bases de dados reais, enquanto o
          restante utiliza temporariamente templates estruturais que serão
          substituídos conforme os módulos forem integrados à produção real.
        </p>

        <p className="max-w-3xl mx-auto text-sm sm:text-base leading-relaxed text-gray-400">
          A equipe{" "}
          <span className="text-[#00C3FF] font-semibold">E-Code+</span> está
          trabalhando incansavelmente para garantir que tudo o que foi lançado na
          plataforma funcione de forma 100% operacional possivelmente até{" "}
          <span className="text-[#D4AF37] font-semibold">
            Q2 ou mesmo Q4 - 2026
          </span>
          .
        </p>

        {/* LINKS INSTITUCIONAIS */}
        <div className="max-w-3xl mx-auto text-left space-y-4 pt-2">
          {/* SHAREHOLDERS */}
          <div className="flex gap-3 items-start border-t border-white/10 pt-4">
            <LineChart className="w-5 h-5 text-cyan-400 mt-0.5 shrink-0" />
            <div>
              <div className="font-semibold text-white">
                Acionistas & Participação
              </div>
              <p className="text-sm text-gray-300">
                Entenda a nossa política para acionistas em:
              </p>
              <a
                href="https://eshare.edenkingdom.org"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-cyan-400 hover:text-cyan-300 hover:underline text-sm mt-0.5"
              >
                eshare.edenkingdom.org <ExternalLink size={14} />
              </a>
            </div>
          </div>

          {/* LEGAL */}
          <div className="flex gap-3 items-start border-t border-white/10 pt-4">
            <Scale className="w-5 h-5 text-purple-400 mt-0.5 shrink-0" />
            <div>
              <div className="font-semibold text-white">
                Estrutura Jurídica & Organizacional
              </div>
              <p className="text-sm text-gray-300">
                Conheça o posicionamento jurídico da EdenKingdom em:
              </p>
              <a
                href="https://elaw.edenkingdom.org"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-purple-400 hover:text-purple-300 hover:underline text-sm mt-0.5"
              >
                elaw.edenkingdom.org <ExternalLink size={14} />
              </a>
            </div>
          </div>

          {/* SOCIAL */}
          <div className="flex gap-3 items-start border-t border-white/10 pt-4">
            <HeartHandshake className="w-5 h-5 text-rose-400 mt-0.5 shrink-0" />
            <div>
              <div className="font-semibold text-white">Projeto Social</div>
              <p className="text-sm text-gray-300">Doe e salve vidas em:</p>
              <a
                href="https://esocial.edenkingdom.org"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-rose-400 hover:text-rose-300 hover:underline text-sm mt-0.5"
              >
                esocial.edenkingdom.org <ExternalLink size={14} />
              </a>
            </div>
          </div>

          {/* ORGANIZATION */}
          <div className="flex gap-3 items-start border-t border-white/10 pt-4">
            <Globe className="w-5 h-5 text-blue-400 mt-0.5 shrink-0" />
            <div>
              <div className="font-semibold text-white">
                Organização Oficial
              </div>
              <p className="text-sm text-gray-300">
                Política, manifesto, visão e missão oficial em:
              </p>
              <a
                href="https://edenkingdom.org"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-blue-400 hover:text-blue-300 hover:underline text-sm mt-0.5"
              >
                edenkingdom.org <ExternalLink size={14} />
              </a>
            </div>
          </div>
        </div>

        {/* Botão Manifesto */}
        <div className="text-center pt-6">
          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="bg-gradient-to-r from-[#00FF9C] to-[#00C3FF] text-black font-bold py-3 px-8 sm:px-10 rounded-full hover:opacity-90 transition shadow-md"
          >
            ⚖️ Manifesto Official da EdenKingDom Corporation
          </button>
        </div>

        {/* Link para o site oficial */}
        <div className="pt-2">
          <a
            href="https://edenkingdom.org"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block bg-gradient-to-r from-[#D4AF37] to-[#f5d97e] text-black font-bold py-3 px-8 rounded-full hover:opacity-90 transition shadow-lg"
          >
            🌐 Visite a EdenKingDom Corporation Official
          </a>
        </div>
      </motion.div>

      {/* SEPARADOR */}
      <div className="relative z-10 mt-14 mb-10 flex items-center gap-4">
        <div className="h-px flex-1 bg-gradient-to-r from-transparent via-[#D4AF37]/40 to-transparent" />
        <span className="text-[11px] sm:text-xs uppercase tracking-[0.35em] text-[#D4AF37]/80">
          EdenKingDom Coin (eCoin) Market Listing
        </span>
        <div className="h-px flex-1 bg-gradient-to-r from-transparent via-[#D4AF37]/40 to-transparent" />
      </div>

      {/* ================= PANCAKESWAP PANEL ================= */}
      <div className="bg-black/90 border border-white/10 text-white p-6 sm:p-8 rounded-2xl mt-10 text-center">
        <h3 className="text-lg sm:text-xl text-[#D4AF37] font-semibold mb-4">
          E-Coin / USDT Pair — PancakeSwap
        </h3>

        <p className="mb-6 text-sm sm:text-base text-gray-300">
          The E-Coin pair is already pre-listed on PancakeSwap.
        </p>

        <a
          href="https://pancakeswap.finance/swap?chain=bsc&inputCurrency=0xDf69235019cc416dd5Be75dfc0eDc922aB4b5964&outputCurrency=0x55d398326f99059fF775485246999027B3197955"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block px-8 py-4 bg-[#D4AF37] text-black font-semibold rounded-full hover:bg-white transition"
        >
          Access E-Coin / USDT Pair →
        </a>
      </div>

      {/* MODAL (fora do motion.div para evitar conflito de stacking/transform no mobile) */}
      {showModal && (
        <div
          onClick={() => setShowModal(false)}
          className="fixed inset-0 bg-black/85 flex items-center justify-center p-4 z-50"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative bg-[#0a0a0a] border border-[#00FF9C]/30 rounded-2xl p-6 sm:p-8 max-w-lg w-full max-h-[85vh] overflow-y-auto text-center shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setShowModal(false)}
              aria-label="Fechar modal"
              className="absolute top-4 right-4 text-gray-400 hover:text-white transition"
            >
              <X size={20} />
            </button>

            <h3 className="text-xl sm:text-2xl font-semibold text-[#00FF9C] mb-4 pr-6">
              ⚖️ Manifesto Official da EdenKingDom Corporation
            </h3>

            <p className="text-gray-300 mb-6 text-sm leading-relaxed text-left sm:text-center">
              A EdenKingDom Corporation é uma entidade global, independente e
              multissetorial, regida por princípios universais de legalidade,
              ética, sustentabilidade e soberania institucional. Não competimos
              por especulação nem por preços artificiais: operamos com
              excelência técnica, ciência aplicada e responsabilidade social
              real.
              <br />
              <br />
              Atuamos acima de ideologias políticas, religiosas ou interesses
              individuais. Nossa estrutura responde exclusivamente ao Conselho
              Central, preservando a integridade, a continuidade e a
              inviolabilidade corporativa em todas as jurisdições onde operamos.
              <br />
              <br />
              A participação pública ocorre de forma inclusiva e transparente
              através de modelos sem direito a voto{" "}
              <span className="text-[#D4AF37] font-semibold">
                Buy Your Seat
              </span>{" "}
              na sessão dos acionistas, assegurando prosperidade compartilhada
              sem interferência política interna. Servimos à vida, à verdade e
              ao progresso humano sustentável.
            </p>

            <a
              href="https://www.edenkingdom.org/whitepaper"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block bg-gradient-to-r from-[#D4AF37] to-[#f5d97e] text-black font-bold py-3 px-6 sm:px-8 rounded-full hover:opacity-90 transition shadow-lg text-sm sm:text-base"
            >
              📜 Visite o whitepaper da EdenKingDom Corporation
            </a>
          </div>
        </div>
      )}
    </section>
  );
}
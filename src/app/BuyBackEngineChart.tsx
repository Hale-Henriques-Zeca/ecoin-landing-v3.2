"use client";

export default function BuyBackSmartPool() {
  const flowArrows = [
    { angle: 0 },
    { angle: 60 },
    { angle: 120 },
    { angle: 180 },
    { angle: 240 },
    { angle: 300 },
  ];

  const cycleLabels = [
    { label: "Venda", angle: 270 },
    { label: "Recompra", angle: 330 },
    { label: "Queima Parcial", angle: 30 },
    { label: "Estabilização", angle: 90 },
    { label: "Emissão Controlada", angle: 150 },
    { label: "Crescimento", angle: 210 },
  ];

  const highlights = [
    {
      title: "🛡️ Anti-Dump & Anti-Liquidação",
      description:
        "O buy-back absorve vendas massivas automaticamente, impedindo colapsos de preço e liquidações forçadas.",
    },
    {
      title: "🔥 Deflação Inteligente",
      description:
        "Parte dos tokens recomprados é queimada, reduzindo supply e fortalecendo escassez real.",
    },
    {
      title: "🏦 Lastro Corporativo Real",
      description:
        "Todo o sistema é sustentado por receitas reais da EdenKingDom Corporation.",
    },
  ];

  return (
    <section id="buyback" className="relative bg-black py-24">
      <div className="max-w-6xl mx-auto px-6">
        <div className="relative overflow-hidden rounded-2xl border border-[#1C2D5A] bg-gradient-to-br from-[#020617] via-[#020617] to-[#0a1a3a] p-8 md:p-14 text-white">
          {/* FUNDO CINEMATOGRÁFICO */}
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute -top-32 left-1/2 h-[420px] w-[420px] -translate-x-1/2 rounded-full bg-[#D4AF37]/20 blur-[30px] animate-pulse" />
            <div className="absolute bottom-0 right-0 h-[380px] w-[380px] rounded-full bg-[#1C2D5A]/60 blur-[160px]" />
          </div>

          {/* TÍTULO */}
          <h2 className="relative z-10 text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold text-[#D4AF37] text-center mb-4">
            E-Coin Buy-Back Bot Engine
          </h2>

          <p className="relative z-10 max-w-3xl mx-auto text-center text-gray-300 text-sm sm:text-base mb-10 sm:mb-14">
            Um sistema econômico vivo, projetado para eliminar liquidações,
            absorver dumps e garantir a expansão, valorização e crescimento
            orgânico do preço da E-Coin no mercado sustentado por receitas reais
            e diversas.
          </p>

          {/* DIAGRAMA SVG — CINEMATOGRÁFICO E RESPONSIVO */}
          <div className="relative z-10 flex justify-center">
            <svg
              viewBox="0 0 420 420"
              className="w-full max-w-[420px]"
              aria-label="E-Coin Buy-Back Cycle"
            >
              {/* ÓRBITA GIRATÓRIA (LINHA E SETAS) */}
              <g className="animate-spin-slow origin-center">
                <circle
                  cx="210"
                  cy="210"
                  r="160"
                  fill="none"
                  stroke="#D4AF37"
                  strokeWidth="3"
                  strokeDasharray="8 12"
                />

                {flowArrows.map((item, i) => {
                  const radius = 160;
                  const angleInRadians = (item.angle * Math.PI) / 180;
                  const x = 210 + radius * Math.cos(angleInRadians);
                  const y = 210 + radius * Math.sin(angleInRadians);

                  return (
                    <polygon
                      key={i}
                      points="0,-8 16,0 0,8"
                      fill="#D4AF37"
                      transform={`translate(${x}, ${y}) rotate(${item.angle + 90}) scale(0.6)`}
                    />
                  );
                })}
              </g>

              {/* CONTEÚDO ESTÁTICO (CENTRO E LABELS) */}
              <g>
                <circle
                  cx="210"
                  cy="210"
                  r="56"
                  fill="black"
                  stroke="#D4AF37"
                  strokeWidth="4"
                />
                <text
                  x="210"
                  y="216"
                  textAnchor="middle"
                  fontSize="18"
                  fontWeight="bold"
                  fill="#D4AF37"
                >
                  E-Coin
                </text>

                {cycleLabels.map((item, i) => {
                  const radius = 160;
                  const angleInRadians = (item.angle * Math.PI) / 180;
                  const x = 210 + radius * Math.cos(angleInRadians);
                  const y = 210 + radius * Math.sin(angleInRadians);

                  return (
                    <g key={i} transform={`translate(${x}, ${y})`}>
                      <rect
                        x={-48}
                        y={-14}
                        rx="8"
                        ry="8"
                        width="96"
                        height="28"
                        fill="black"
                        stroke="#D4AF37"
                        strokeWidth="1"
                      />
                      <text
                        x="0"
                        y="4"
                        textAnchor="middle"
                        fontSize="11"
                        fontWeight="500"
                        fill="#D4AF37"
                        className="select-none"
                      >
                        {item.label}
                      </text>
                    </g>
                  );
                })}
              </g>
            </svg>
          </div>

          {/* EXPLICAÇÃO */}
          <div className="relative z-10 max-w-5xl mx-auto mt-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 text-sm">
            {highlights.map((card) => (
              <div
                key={card.title}
                className="rounded-xl border border-gray-800 bg-black/60 p-5"
              >
                <h4 className="text-[#D4AF37] font-semibold mb-2">
                  {card.title}
                </h4>
                <p className="text-gray-300">{card.description}</p>
              </div>
            ))}
          </div>

          {/* RESULTADO */}
          <div className="relative z-10 mt-12 text-center">
            <span className="inline-block rounded-full bg-[#4ade80]/10 border border-[#4ade80]/40 px-4 py-2 sm:px-6 sm:py-3 text-xs sm:text-sm text-[#4ade80] font-semibold text-center leading-snug">
              ✔️ Resultado: Imunidade à liquidação, estabilidade e valorização
              orgânica — progressiva 🚀
            </span>
          </div>
        </div>
      </div>

      <style jsx>{`
        .animate-spin-slow {
          animation: spin 20s linear infinite;
        }
        @keyframes spin {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }
      `}</style>
    </section>
  );
}
export function formatPrice(price: number): string {
  if (!Number.isFinite(price) || price <= 0) return "0.000000";
  if (price < 0.0001) return price.toFixed(8);
  if (price < 1) return price.toFixed(6);
  return price.toFixed(4);
}

/**
 * Formata preços muito pequenos no estilo Trust Wallet: ex. 0.00006755 -> { prefix: "0.0", zeros: 4, digits: "6755" }
 */
export function formatSubscriptPrice(price: number): {
  isSubscript: boolean;
  prefix: string;
  zeros: number;
  digits: string;
  plain: string;
} {
  if (!Number.isFinite(price) || price <= 0) {
    return { isSubscript: false, prefix: "", zeros: 0, digits: "", plain: "0.000000" };
  }

  const fixed = price.toFixed(10);
  const match = fixed.match(/^0\.(0{3,})([1-9]\d{0,3})/);
  if (match) {
    return {
      isSubscript: true,
      prefix: "0.0",
      zeros: match[1].length,
      digits: match[2],
      plain: price.toFixed(8),
    };
  }

  return {
    isSubscript: false,
    prefix: "",
    zeros: 0,
    digits: "",
    plain: formatPrice(price),
  };
}

/**
 * Compacta números astronómicos (Quintilhões / Triliões / Biliões) mantendo precisão legível
 */
export function formatCompactNumber(value: number, prefix = ""): string {
  if (!Number.isFinite(value) || value === 0) return `${prefix}0`;

  const abs = Math.abs(value);
  const sign = value < 0 ? "-" : "";

  const units = [
    { threshold: 1e18, suffix: "Q" },  // Quintilhões
    { threshold: 1e15, suffix: "Qa" }, // Quadrilhões
    { threshold: 1e12, suffix: "T" },  // Triliões
    { threshold: 1e9, suffix: "B" },   // Biliões
    { threshold: 1e6, suffix: "M" },   // Milhões
    { threshold: 1e3, suffix: "K" },   // Milhares
  ];

  for (const unit of units) {
    if (abs >= unit.threshold) {
      const scaled = abs / unit.threshold;
      const decimals = scaled >= 100 ? 1 : 2;
      return `${sign}${prefix}${scaled.toLocaleString("en-US", {
        minimumFractionDigits: 0,
        maximumFractionDigits: decimals,
      })}${unit.suffix}`;
    }
  }

  return `${sign}${prefix}${abs.toLocaleString("en-US", {
    minimumFractionDigits: abs < 1 ? 4 : 2,
    maximumFractionDigits: abs < 1 ? 6 : 2,
  })}`;
}

/**
 * Escala tipográfica elástica para cards de métricas (nunca vaza do retângulo)
 */
export function getElasticCardTextSize(text: string): string {
  const len = text.length;
  if (len <= 9) return "text-[clamp(1rem,2.2vw,1.35rem)]";
  if (len <= 13) return "text-[clamp(0.88rem,1.9vw,1.15rem)]";
  if (len <= 17) return "text-[clamp(0.78rem,1.6vw,1rem)]";
  return "text-[clamp(0.68rem,1.4vw,0.88rem)]";
}

/**
 * Escala tipográfica elástica para o preço principal no topo
 */
export function getElasticHeroPriceSize(text: string): string {
  const len = text.length;
  if (len <= 11) return "text-[clamp(1.65rem,4.5vw,3rem)]";
  if (len <= 14) return "text-[clamp(1.4rem,3.8vw,2.5rem)]";
  return "text-[clamp(1.2rem,3.2vw,2.1rem)]";
}
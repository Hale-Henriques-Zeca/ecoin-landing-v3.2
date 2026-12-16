export type ChartTimeframe = "1H" | "4H" | "1D" | "1W" | "1M";

export interface Candle {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}
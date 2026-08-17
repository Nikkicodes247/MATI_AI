export interface MarketInput {
  cropId: string;
  cropName: string;
  areaHa: number;
  expectedYieldTHa: number;
  mandiPricePerQuintal: number;
  mspPerQuintal: number;
  inputCostPerHa?: number;
}

export interface MarketAnalysis {
  cropName: string;
  expectedYieldTotalQuintals: number;
  mandiPricePerQuintal: number;
  mspPerQuintal: number;
  mspDeltaPercent: number;
  grossRevenue: number;
  estimatedInputCost: number;
  netMargin: number;
  currency: 'INR';
}

export function computeMarketMetrics(input: MarketInput): MarketAnalysis {
  const { cropName, areaHa, expectedYieldTHa, mandiPricePerQuintal, mspPerQuintal, inputCostPerHa = 18000 } = input;

  const totalQuintals = Number((expectedYieldTHa * 10 * areaHa).toFixed(1)); // 1 tonne = 10 quintals
  const grossRevenue = Math.round(totalQuintals * mandiPricePerQuintal);
  const totalInputCost = Math.round(inputCostPerHa * areaHa);
  const netMargin = grossRevenue - totalInputCost;
  const mspDeltaPercent = Number((((mandiPricePerQuintal - mspPerQuintal) / mspPerQuintal) * 100).toFixed(1));

  return {
    cropName,
    expectedYieldTotalQuintals: totalQuintals,
    mandiPricePerQuintal,
    mspPerQuintal,
    mspDeltaPercent,
    grossRevenue,
    estimatedInputCost: totalInputCost,
    netMargin,
    currency: 'INR',
  };
}

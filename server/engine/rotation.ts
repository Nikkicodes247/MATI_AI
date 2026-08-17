export interface CropRotationPlan {
  seasonName: string;
  suggestedCrop: string;
  family: string;
  soilBenefit: string;
  projectedNRecoveryKgHa: number;
  reason: string;
}

export function computeCropRotation(currentCropFamily: string): CropRotationPlan[] {
  if (currentCropFamily === 'cereal') {
    return [
      {
        seasonName: 'Next Season (Kharif)',
        suggestedCrop: 'Soybean / Chickpea (Legume)',
        family: 'legume',
        soilBenefit: 'Biological Nitrogen Fixation (+25 to +40 kg N/ha)',
        projectedNRecoveryKgHa: 35,
        reason: 'Legume crop breaks cereal pest cycle and naturally restores soil Nitrogen.',
      },
      {
        seasonName: 'Season +2 (Rabi)',
        suggestedCrop: 'Mustard (Oilseed)',
        family: 'oilseed',
        soilBenefit: 'Breaks root disease pans and deep nutrient uptake',
        projectedNRecoveryKgHa: 10,
        reason: 'Oilseed uses different root depth than cereals.',
      },
      {
        seasonName: 'Season +3 (Zaid)',
        suggestedCrop: 'Moong Dal (Legume Cover)',
        family: 'legume',
        soilBenefit: 'Organic matter enrichment & green manure',
        projectedNRecoveryKgHa: 20,
        reason: 'Short duration pulse adds organic residue.',
      },
    ];
  }

  return [
    {
      seasonName: 'Next Season (Rabi)',
      suggestedCrop: 'Wheat (Cereal)',
      family: 'cereal',
      soilBenefit: 'Utilizes fixed Nitrogen from previous legume crop',
      projectedNRecoveryKgHa: 0,
      reason: 'High yield cereal capitalizing on legume N-credit.',
    },
    {
      seasonName: 'Season +2 (Kharif)',
      suggestedCrop: 'Maize / Groundnut',
      family: 'cereal/legume',
      soilBenefit: 'Balanced soil nutrient drawdown',
      projectedNRecoveryKgHa: 15,
      reason: 'Alternates crop family and root architecture.',
    },
  ];
}

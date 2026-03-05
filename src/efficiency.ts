import type { TemperatureRecord, DegreeDayResult, EfficiencyMetrics, CostProjection, BaseTemperatureConfig, EnergyRateConfig, EfficiencyRating } from "./types.js";

/**
 * Calculate efficiency metrics from degree-day results and energy usage.
 * @param degreeDays - Array of degree-day calculations
 * @param energyUsed - Total energy consumed in kWh
 * @param config - Base temperature configuration
 * @returns Efficiency metrics including seasonal breakdown
 */
export function calculateEfficiency(
  degreeDays: DegreeDayResult[],
  energyUsed: number,
  config: BaseTemperatureConfig,
): EfficiencyMetrics {
  const seasonalMetrics = {
    heating: { efficiency: 0, degreeDays: 0, energyUsed: 0 },
    cooling: { efficiency: 0, degreeDays: 0, energyUsed: 0 },
  } satisfies Record<DegreeDayType, { efficiency: number; degreeDays: number; energyUsed: number }>;

  let totalDegreeDays = 0;

  for (const day of degreeDays) {
    seasonalMetrics[day.type].degreeDays += day.degreeDays;
    totalDegreeDays += day.degreeDays;
  }

  const energyPerDegreeDay = totalDegreeDays > 0 ? energyUsed / totalDegreeDays : 0;

  // Calculate seasonal efficiency (inverse of energy per degree day, normalized)
  for (const type of ["heating", "cooling"] as const) {
    const dd = seasonalMetrics[type].degreeDays;
    if (dd > 0) {
      seasonalMetrics[type].energyUsed = (dd / totalDegreeDays) * energyUsed;
      seasonalMetrics[type].efficiency = seasonalMetrics[type].energyUsed / dd;
    }
  }

  const seasonalRating = getSeasonalRating(energyPerDegreeDay);

  return {
    energyPerDegreeDay,
    seasonalRating,
    seasonalMetrics,
  };
}

/**
 * Determine efficiency rating based on energy per degree-day.
 * @param energyPerDegreeDay - Calculated kWh per degree-day
 * @returns Efficiency category
 */
function getSeasonalRating(energyPerDegreeDay: number): EfficiencyRating {
  if (energyPerDegreeDay <= 0.5) return "excellent";
  if (energyPerDegreeDay <= 0.7) return "good";
  if (energyPerDegreeDay <= 1.0) return "average";
  if (energyPerDegreeDay <= 1.5) return "fair";
  return "poor";
}

/**
 * Project HVAC costs based on efficiency metrics.
 * @param metrics - Calculated efficiency metrics
 * @param energyConfig - Energy cost and system efficiency
 * @param totalDegreeDays - Total degree-days for the projection period
 * @returns Cost projection with potential savings
 */
export function projectCosts(
  metrics: EfficiencyMetrics,
  energyConfig: EnergyRateConfig,
  totalDegreeDays: number,
): CostProjection {
  const currentCostPerUnit = energyConfig.costPerKwh;
  const currentEnergy = metrics.energyPerDegreeDay * totalDegreeDays;
  const currentTotal = currentEnergy * currentCostPerUnit;

  // Projected scenario assumes 20% efficiency improvement
  const efficiencyGain = 0.2;
  const projectedEnergyPerDegreeDay = metrics.energyPerDegreeDay * (1 - efficiencyGain);
  const projectedEnergy = projectedEnergyPerDegreeDay * totalDegreeDays;
  const projectedTotal = projectedEnergy * currentCostPerKwh;
  const totalSavings = currentTotal - projectedTotal;

  return {
    current: {
      costPerUnit: currentCostPerUnit,
      totalCost: currentTotal,
    },
    projected: {
      costPerUnit: currentCostPerUnit,
      efficiencyGain,
      totalSavings,
    },
  };
}
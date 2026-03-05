import { calculateHDD, calculateCDD } from './degree-days.js';
import { calculateEfficiency, projectCosts } from './efficiency.js';
export type {
  DateString,
  TemperatureCelsius,
  TemperatureRecord,
  DegreeDayType,
  DegreeDayResult,
  EfficiencyRating,
  EfficiencyMetrics,
  CostProjection,
  BaseTemperatureConfig,
  EnergyRateConfig,
  ValidationError,
  CalculationResult,
} from './types.js';

export {
  calculateHDD,
  calculateCDD,
  calculateEfficiency,
  projectCosts,
};
import type { Brand } from "util";

/** ISO 8601 date string (YYYY-MM-DD) validated at runtime */
export type DateString = Brand<string, "DateString">;

/** Temperature in degrees Celsius with validation range */
export type TemperatureCelsius = Brand<number, "TemperatureCelsius">;

/**
 * Daily temperature reading from weather station input data
 * @property date - ISO date of measurement
 * @property meanTemp - Daily average temperature in °C
 */
export interface TemperatureRecord {
  readonly date: DateString;
  readonly meanTemp: TemperatureCelsius;
}

/** Type discriminator for degree day calculations */
export type DegreeDayType = "heating" | "cooling";

/**
 * Result of degree-day calculation for a single day
 * @property type - Whether this represents heating/cooling demand
 * @property degreeDays - Calculated degree-days for the date
 * @property baseTemp - Temperature threshold used in calculation (°C)
 */
export interface DegreeDayResult {
  readonly type: DegreeDayType;
  readonly degreeDays: number;
  readonly baseTemp: TemperatureCelsius;
}

/** Seasonal efficiency rating category */
export type EfficiencyRating =
  | "poor"
  | "fair"
  | "average"
  | "good"
  | "excellent";

/**
 * Calculated HVAC efficiency metrics
 * @property energyPerDegreeDay - kWh per degree-day (lower is better)
 * @property seasonalRating - Efficiency category based on historical benchmarks
 * @property seasonalMetrics - Efficiency breakdown by heating/cooling season
 */
export interface EfficiencyMetrics {
  readonly energyPerDegreeDay: number;
  readonly seasonalRating: EfficiencyRating;
  readonly seasonalMetrics: Record<DegreeDayType, {
    readonly efficiency: number;
    readonly degreeDays: number;
    readonly energyUsed: number;
  }>;
}

/**
 * Cost projection for HVAC operation
 * @property current - Costs using current efficiency metrics
 * @property projected - Estimated costs after efficiency improvements
 */
export interface CostProjection {
  readonly current: {
    readonly costPerUnit: number;
    readonly totalCost: number;
  };
  readonly projected?: {
    readonly costPerUnit: number;
    readonly efficiencyGain: number;
    readonly totalSavings: number;
  };
}

/**
 * Base temperature configuration for degree-day calculations
 * @property heating - Temperature threshold for heating degree days (°C)
 * @property cooling - Temperature threshold for cooling degree days (°C)
 */
export interface BaseTemperatureConfig {
  readonly heating: TemperatureCelsius;
  readonly cooling: TemperatureCelsius;
}

/**
 * Energy cost and efficiency rate configuration
 * @property costPerKwh - Local electricity rate in currency/kWh
 * @property systemEfficiency - HVAC system coefficient (0-1 range)
 */
export interface EnergyRateConfig {
  readonly costPerKwh: number;
  readonly systemEfficiency: number;
}

/** Error reporting structure for validation failures */
export interface ValidationError {
  readonly code: "INVALID_DATE" | "TEMP_RANGE" | "MISSING_DATA";
  readonly message: string;
  readonly context?: Record<string, unknown>;
}

/**
 * Unified result type for degree-day calculation batches
 * @discriminator status
 */
export type CalculationResult =
  | {
      readonly status: "success";
      readonly degreeDays: DegreeDayResult[];
      readonly metrics: EfficiencyMetrics;
    }
  | {
      readonly status: "partial";
      readonly degreeDays: DegreeDayResult[];
      readonly errors: ValidationError[];
      readonly metrics?: EfficiencyMetrics;
    };
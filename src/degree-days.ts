import type { TemperatureRecord, DegreeDayResult, TemperatureCelsius } from './types.js';

/** Error thrown when invalid temperature data is encountered. */
class TemperatureDataError extends Error {
  constructor(message: string, public readonly context?: Record<string, unknown>) {
    super(message);
    this.name = 'TemperatureDataError';
  }
}

/**
 * Converts Fahrenheit to Celsius.
 * @param fahrenheit - Temperature in degrees Fahrenheit
 * @returns Temperature in degrees Celsius
 */
function fahrenheitToCelsius(fahrenheit: number): number {
  return (fahrenheit - 32) * 5 / 9;
}

/**
 * Validates temperature records array and individual temperature values.
 * @throws {TemperatureDataError} If validation fails
 */
function validateRecords(records: readonly TemperatureRecord[]): void {
  if (records.length === 0) {
    throw new TemperatureDataError('At least one temperature record is required', {
      code: 'MISSING_DATA'
    });
  }

  records.forEach((record, index) => {
    if (typeof record.meanTemp !== 'number' || isNaN(record.meanTemp)) {
      throw new TemperatureDataError(`Invalid mean temperature at index ${index}`, {
        index,
        code: 'TEMP_RANGE'
      });
    }
  });
}

/**
 * Calculate Heating Degree Days (HDD) for given base temperature.
 * @param records - Array of daily temperature records
 * @param baseTemp - Base temperature in specified unit
 * @param unit - Temperature unit ('C' or 'F'), defaults to Celsius
 * @returns HDD calculation result with base temperature in Celsius
 * @example
 * const hdd = calculateHDD(records, 65, 'F');
 */
export function calculateHDD(
  records: readonly TemperatureRecord[],
  baseTemp: number,
  unit: 'C' | 'F' = 'C'
): DegreeDayResult {
  validateRecords(records);

  const baseTempCelsius = unit === 'F'
    ? fahrenheitToCelsius(baseTemp)
    : baseTemp;

  if (!Number.isFinite(baseTempCelsius)) {
    throw new RangeError('Base temperature must be a finite number');
  }

  const degreeDays = records.reduce((sum, record) => {
    const delta = baseTempCelsius - record.meanTemp;
    return sum + Math.max(0, delta);
  }, 0);

  return {
    type: "heating",
    degreeDays,
    baseTemp: baseTempCelsius as TemperatureCelsius
  };
}

/**
 * Calculate Cooling Degree Days (CDD) for given base temperature.
 * @param records - Array of daily temperature records
 * @param baseTemp - Base temperature in specified unit
 * @param unit - Temperature unit ('C' or 'F'), defaults to Celsius
 * @returns CDD calculation result with base temperature in Celsius
 * @example
 * const cdd = calculateCDD(records, 65, 'F');
 */
export function calculateCDD(
  records: readonly TemperatureRecord[],
  baseTemp: number,
  unit: 'C' | 'F' = 'C'
): DegreeDayResult {
  validateRecords(records);

  const baseTempCelsius = unit === 'F'
    ? fahrenheitToCelsius(baseTemp)
    : baseTemp;

  if (!Number.isFinite(baseTempCelsius)) {
    throw new RangeError('Base temperature must be a finite number');
  }

  const degreeDays = records.reduce((sum, record) => {
    const delta = record.meanTemp - baseTempCelsius;
    return sum + Math.max(0, delta);
  }, 0);

  return {
    type: "cooling",
    degreeDays,
    baseTemp: baseTempCelsius as TemperatureCelsius
  };
}
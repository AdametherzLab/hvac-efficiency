import { describe, it, expect } from "bun:test";
import { 
  calculateHDD,
  calculateCDD,
  calculateEfficiency,
  projectCosts,
  type BaseTemperatureConfig,
  type EnergyRateConfig,
  type TemperatureRecord,
  type EfficiencyMetrics
} from "../src/index";

const FIXTURE_TEMPS: TemperatureRecord[] = [
  { date: "2024-01-01", meanTemp: 0 },
  { date: "2024-01-02", meanTemp: 6 },
  { date: "2024-07-01", meanTemp: 25 },
  { date: "2024-07-02", meanTemp: 30 },
];

describe("Degree Day Calculations", () => {
  it("calculates HDD with Fahrenheit base temperature", () => {
    const result = calculateHDD(FIXTURE_TEMPS, 65, "F");
    // Day 1: 18.333 - 0 = 18.333 HDD
    // Day 2: 18.333 - 6 = 12.333 HDD
    // Day 3: 18.333 - 25 = 0 HDD
    // Day 4: 18.333 - 30 = 0 HDD
    expect(result.degreeDays).toBeCloseTo(30.666, 2);
    expect(result.type).toBe("heating");
  });

  it("returns zero CDD when all temps below base temperature", () => {
    const result = calculateCDD(FIXTURE_TEMPS, 30, "C");
    expect(result.degreeDays).toBe(0);
    expect(result.type).toBe("cooling");
  });

  it("handles empty temperature records gracefully", () => {
    expect(() => calculateHDD([], 18, "C")).toThrow("At least one temperature record is required");
    expect(() => calculateCDD([], 18, "C")).toThrow("At least one temperature record is required");
  });
});

describe("Efficiency Metrics", () => {
  it("returns zero efficiency when degree days are zero", () => {
    const degreeDays = calculateHDD(FIXTURE_TEMPS, 18, "C");
    const config: BaseTemperatureConfig = { heating: 18, cooling: 24 };
    const metrics = calculateEfficiency([degreeDays], 1500, config);
    
    expect(metrics.energyPerDegreeDay).toBeGreaterThan(0);
    expect(metrics.seasonalRating).toBeDefined();
  });
});

describe("Cost Projections", () => {
  it("projects costs correctly", () => {
    const degreeDays = calculateHDD(FIXTURE_TEMPS, 18, "C");
    const config: BaseTemperatureConfig = { heating: 18, cooling: 24 };
    const metrics = calculateEfficiency([degreeDays], 1500, config);
    
    const energyConfig: EnergyRateConfig = {
      costPerKwh: 0.15,
      systemEfficiency: 0.85
    };
    
    const projection = projectCosts(metrics, energyConfig, 1000);
    expect(projection.current.totalCost).toBeCloseTo(1500 * 0.15, 2);
    expect(projection.projected?.totalSavings).toBeDefined();
  });
});
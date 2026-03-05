# HVAC Efficiency Toolkit 🏡🌡️  
[![CI](https://github.com/AdametherzLab/hvac-efficiency/actions/workflows/ci.yml/badge.svg)](https://github.com/AdametherzLab/hvac-efficiency/actions) [![TypeScript](https://img.shields.io/badge/TypeScript-strict-blue)](https://www.typescriptlang.org/) [![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)  

## Features 💡  
✅ Heating/Cooling Degree Day (HDD/CDD) calculations  
✅ Energy efficiency metrics with seasonal breakdowns  
✅ Cost projections with potential savings estimates  
✅ Full TypeScript support with strict type safety  
✅ Configurable base temperatures and energy rates  

## Installation  
```bash  
npm install @adametherzlab/hvac-efficiency  
# or  
bun add @adametherzlab/hvac-efficiency  
```  

## Quick Start 🚀  
```typescript  
// REMOVED external import: import { calculateHDD, calculateCDD, calculateEfficiency, projectCosts } from '@adametherzlab/hvac-efficiency';

// Sample weekly temperature data (°C)  
const temps: TemperatureRecord[] = [  
  { date: '2024-01-01', meanTemp: 4.5 },  
  { date: '2024-01-02', meanTemp: 6.2 }  
];  

const hddResults = calculateHDD(temps, 18);  // Base temp 18°C  
const efficiency = calculateEfficiency(hddResults, 150);  // 150 kWh used  
const costs = projectCosts(efficiency, { costPerKwh: 0.15 });  
```  

## API Reference 📚  

### `calculateHDD(records, baseTemp, unit?)`  
**Parameters:**  
- `records`: Array of daily `TemperatureRecord`  
- `baseTemp`: Heating threshold in specified unit  
- `unit`: 'C' (default) or 'F'  

**Returns:** `DegreeDayResult[]` with daily HDD values  
```typescript  
const hdd = calculateHDD(temps, 65, 'F');  // 65°F base temp  
```  

### `calculateCDD(records, baseTemp, unit?)`  
**Parameters:** Same as HDD but for cooling  
**Returns:** `DegreeDayResult[]` with daily CDD values  
```typescript  
const cdd = calculateCDD(temps, 24);  // 24°C base temp  
```  

### `calculateEfficiency(degreeDays, energyUsed, config?)`  
**Parameters:**  
- `degreeDays`: HDD/CDD results  
- `energyUsed`: Total kWh consumed  
- `config`: Optional base temp configuration  

**Returns:** `EfficiencyMetrics` with energy/degree-day ratio  
```typescript  
const metrics = calculateEfficiency([...hdd, ...cdd], 300);  
```  

### `projectCosts(metrics, energyConfig, totalDegreeDays?)`  
**Parameters:**  
- `metrics`: From `calculateEfficiency`  
- `energyConfig`: `{ costPerKwh: number, systemEfficiency?: number }`  
- `totalDegreeDays`: Annual projection if provided  

**Returns:** `CostProjection` with current/projected costs  
```typescript  
const projection = projectCosts(metrics, { costPerKwh: 0.18 });  
```  

## Advanced Usage 🔥  
```typescript  
// Full annual projection example  
const annualHDD = calculateHDD(yearlyTemps, 18);  
const annualCDD = calculateCDD(yearlyTemps, 24);  
const annualMetrics = calculateEfficiency([...annualHDD, ...annualCDD], 4200);  

const rates: EnergyRateConfig = {  
  costPerKwh: 0.22,  
  systemEfficiency: 0.85  // 85% efficient system  
};  

const annualCosts = projectCosts(annualMetrics, rates);  
console.log(`Potential savings: $${annualCosts.projected.savings.toFixed(2)}`);  
```  

## Methodology 📐  
**Degree-days** measure how much (and how long) outside temp deviates from a base temperature:  
- Heating Degree Days: `HDD = max(baseTemp - meanTemp, 0)`  
- Cooling Degree Days: `CDD = max(meanTemp - baseTemp, 0)`  

Used **base temperatures**:  
- Typical heating: 18°C (65°F)  
- Typical cooling: 24°C (75°F)  

## Contributing  
See [CONTRIBUTING.md](CONTRIBUTING.md) for development guidelines.  

## License  
MIT © [AdametherzLab](https://github.com/AdametherzLab)
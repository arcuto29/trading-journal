import { getDailyPnL } from './stats'

export interface MonteCarloResult {
  days: number
  simulations: number
  percentiles: {
    p5: number[]    // worst 5% outcome path
    p25: number[]   // 25th percentile
    p50: number[]   // median (expected)
    p75: number[]   // 75th percentile
    p95: number[]   // best 5% outcome path
  }
  finalValues: {
    p5: number
    p25: number
    p50: number
    p75: number
    p95: number
    mean: number
  }
  maxDrawdown: {
    p50: number
    p95: number  // worst-case drawdown
  }
  winProbability: number  // % of sims that end positive
}

/**
 * Monte Carlo simulation using bootstrap resampling.
 * Takes actual daily P&L data, resamples with replacement,
 * builds N simulated equity curves, extracts percentiles.
 */
export async function runMonteCarlo(
  forwardDays: number = 90,
  numSimulations: number = 2000
): Promise<MonteCarloResult | null> {
  // Get all historical daily P&L
  const historical = await getDailyPnL(365)
  
  if (historical.length < 10) return null // need minimum data
  
  const dailyReturns = historical.map(d => d.pnl)
  const n = dailyReturns.length
  
  // Run simulations
  const allPaths: number[][] = []
  const finalValues: number[] = []
  const maxDrawdowns: number[] = []
  
  for (let sim = 0; sim < numSimulations; sim++) {
    const path: number[] = [0] // start at 0
    let peak = 0
    let maxDD = 0
    
    for (let day = 0; day < forwardDays; day++) {
      // Bootstrap: randomly sample from historical returns
      const randomIdx = Math.floor(Math.random() * n)
      const dailyPnL = dailyReturns[randomIdx]
      const cumulative = path[path.length - 1] + dailyPnL
      path.push(cumulative)
      
      // Track drawdown
      if (cumulative > peak) peak = cumulative
      const dd = peak - cumulative
      if (dd > maxDD) maxDD = dd
    }
    
    allPaths.push(path)
    finalValues.push(path[path.length - 1])
    maxDrawdowns.push(maxDD)
  }
  
  // Sort final values for percentiles
  finalValues.sort((a, b) => a - b)
  maxDrawdowns.sort((a, b) => a - b)
  
  const getPercentile = (arr: number[], p: number) => {
    const idx = Math.floor(arr.length * (p / 100))
    return arr[Math.min(idx, arr.length - 1)]
  }
  
  // Extract path percentiles at each day
  const p5Path: number[] = []
  const p25Path: number[] = []
  const p50Path: number[] = []
  const p75Path: number[] = []
  const p95Path: number[] = []
  
  for (let day = 0; day <= forwardDays; day++) {
    const valuesAtDay = allPaths.map(path => path[day]).sort((a, b) => a - b)
    p5Path.push(getPercentile(valuesAtDay, 5))
    p25Path.push(getPercentile(valuesAtDay, 25))
    p50Path.push(getPercentile(valuesAtDay, 50))
    p75Path.push(getPercentile(valuesAtDay, 75))
    p95Path.push(getPercentile(valuesAtDay, 95))
  }
  
  const winCount = finalValues.filter(v => v > 0).length
  const mean = finalValues.reduce((s, v) => s + v, 0) / finalValues.length
  
  return {
    days: forwardDays,
    simulations: numSimulations,
    percentiles: {
      p5: p5Path,
      p25: p25Path,
      p50: p50Path,
      p75: p75Path,
      p95: p95Path,
    },
    finalValues: {
      p5: getPercentile(finalValues, 5),
      p25: getPercentile(finalValues, 25),
      p50: getPercentile(finalValues, 50),
      p75: getPercentile(finalValues, 75),
      p95: getPercentile(finalValues, 95),
      mean,
    },
    maxDrawdown: {
      p50: getPercentile(maxDrawdowns, 50),
      p95: getPercentile(maxDrawdowns, 95),
    },
    winProbability: (winCount / numSimulations) * 100,
  }
}

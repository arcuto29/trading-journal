import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { getOverviewStats, getDailyPnL } from '@/lib/stats'
import { useAppStore } from '@/stores/appStore'

interface RiskConfig {
  accountSize: number
  maxDrawdown: number
  riskPerTrade: number
  stopLoss: number
  rrRatio: number
  target: number
}

const DEFAULT_CONFIG: RiskConfig = {
  accountSize: 50000,
  maxDrawdown: 2000,
  riskPerTrade: 100,
  stopLoss: 10,
  rrRatio: 1.5,
  target: 3000,
}

export function Risk() {
  const { refreshKey } = useAppStore()
  const [config, setConfig] = useState<RiskConfig>(DEFAULT_CONFIG)
  const [stats, setStats] = useState({ winRate: 0, avgWin: 0, avgLoss: 0, maxStreak: 0, actualRR: 0 })

  useEffect(() => { load() }, [refreshKey])

  const load = async () => {
    const daily = await getDailyPnL(365)
    if (daily.length === 0) return

    const wins = daily.filter(d => d.pnl > 0)
    const losses = daily.filter(d => d.pnl < 0)
    const winRate = daily.length > 0 ? (wins.length / daily.length) * 100 : 0
    const avgWin = wins.length > 0 ? wins.reduce((s, d) => s + d.pnl, 0) / wins.length : 0
    const avgLoss = losses.length > 0 ? Math.abs(losses.reduce((s, d) => s + d.pnl, 0) / losses.length) : 0
    const actualRR = avgLoss > 0 ? avgWin / avgLoss : 0

    // Calculate max win streak
    let maxStreak = 0
    let current = 0
    for (const d of daily) {
      if (d.pnl > 0) { current++; maxStreak = Math.max(maxStreak, current) }
      else current = 0
    }

    setStats({ winRate, avgWin, avgLoss, maxStreak, actualRR })
  }

  // Derived calculations
  const takeProfit = config.stopLoss * config.rrRatio
  const maxLosses = Math.floor(config.maxDrawdown / config.riskPerTrade)
  const winSize = config.riskPerTrade * config.rrRatio
  const winsNeeded = Math.ceil(config.target / winSize)
  const lossesUntilFailed = maxLosses
  const winsToPass = winsNeeded
  const perWin = winSize

  // Probability matrix: chance of hitting X consecutive losses
  const winRates = [30, 35, 40, 45, 50, 55, 60, 65, 70]
  const lossStreaks = [3, 4, 5, 6, 7, 8, 10, 12, 15, 20]

  function calcProbability(winRate: number, consecutiveLosses: number, trades: number): number {
    // Probability of hitting a streak of L consecutive losses in N trades
    // Using approximation: 1 - (1 - (1-w)^L)^(N-L+1)
    const w = winRate / 100
    const lossProb = Math.pow(1 - w, consecutiveLosses)
    const n = trades
    const prob = 1 - Math.pow(1 - lossProb, Math.max(n - consecutiveLosses + 1, 1))
    return Math.min(prob * 100, 99.9)
  }

  function getProbColor(prob: number): string {
    if (prob < 1) return 'text-emerald-400'
    if (prob < 5) return 'text-emerald-300/70'
    if (prob < 20) return 'text-amber-300/80'
    if (prob < 50) return 'text-orange-400'
    return 'text-red-400'
  }

  function formatProb(prob: number): string {
    if (prob < 1) return '<1%'
    return `${Math.round(prob)}%`
  }

  // Highlight user's closest win rate row
  const userWinRateRow = winRates.reduce((closest, rate) =>
    Math.abs(rate - stats.winRate) < Math.abs(closest - stats.winRate) ? rate : closest, winRates[0])

  const totalTradesEstimate = winsNeeded + maxLosses // rough estimate of trades to pass

  return (
    <div className="py-8 animate-reveal">
      <h1 className="text-xl font-bold text-white mb-6">Risk Plan</h1>

      {/* Main layout: 2 columns */}
      <div className="grid grid-cols-[1fr_300px] gap-5">
        {/* LEFT: Risk Plan + Matrix */}
        <div className="space-y-5">
          {/* Risk Plan Header */}
          <div className="glass-card p-6 text-center">
            <p className="text-[10px] font-semibold uppercase tracking-[2px] text-white/30 mb-2">
              {config.accountSize >= 100000 ? '100K' : config.accountSize >= 50000 ? '50K' : '25K'} Risk Plan
            </p>
            <p className="text-4xl stat-value text-sky-400" style={{ textShadow: '0 0 16px rgba(14,165,233,0.3)' }}>
              ${config.riskPerTrade}
            </p>
            <p className="text-[11px] text-white/30 mt-1">
              max loss per trade ({((config.riskPerTrade / config.maxDrawdown) * 100).toFixed(1)}% of drawdown)
            </p>
          </div>

          {/* Key metrics row */}
          <div className="grid grid-cols-3 gap-3">
            <KeyMetric label="Losses Until Failed" value={lossesUntilFailed.toString()} color="text-red-400" />
            <KeyMetric label="Wins To Pass" value={winsToPass.toString()} color="text-emerald-400" />
            <KeyMetric label="Per Win @ {config.rrRatio}:1" value={`$${perWin.toFixed(0)}`} color="text-sky-400" />
          </div>

          {/* Config inputs */}
          <div className="glass-card p-5">
            <div className="grid grid-cols-2 gap-4">
              <ConfigInput label="Max Drawdown" prefix="$" value={config.maxDrawdown} onChange={(v) => setConfig({...config, maxDrawdown: v})} />
              <ConfigInput label="Risk Per Trade" prefix="$" value={config.riskPerTrade} onChange={(v) => setConfig({...config, riskPerTrade: v})} />
              <ConfigInput label="Stop Loss" suffix="pts" value={config.stopLoss} onChange={(v) => setConfig({...config, stopLoss: v})} />
              <ConfigInput label="R:R Ratio" suffix=":1" value={config.rrRatio} onChange={(v) => setConfig({...config, rrRatio: v})} step={0.1} />
              <ConfigInput label="Account Target" prefix="$" value={config.target} onChange={(v) => setConfig({...config, target: v})} />
              <ConfigInput label="Max Trades/Session" value={2} onChange={() => {}} />
            </div>
          </div>

          {/* Probability Matrix */}
          <div className="glass-card p-5">
            <h3 className="text-sm font-bold text-white mb-1">Probability Matrix</h3>
            <p className="text-[11px] text-white/30 mb-4">
              Chance of hitting X consecutive losses while passing ({winsNeeded} wins needed)
            </p>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr>
                    <th className="text-left text-[10px] font-semibold uppercase tracking-[1.5px] text-white/30 pb-3 pr-4">Win Rate</th>
                    {lossStreaks.map(l => (
                      <th key={l} className={`text-center text-[10px] font-semibold uppercase tracking-[1px] pb-3 px-2 ${
                        l === maxLosses ? 'text-red-400' : 'text-white/30'
                      }`}>{l}L</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {winRates.map(rate => {
                    const isUserRow = rate === userWinRateRow && stats.winRate > 0
                    const tradesNeeded = Math.ceil(winsNeeded / (rate / 100)) // estimate total trades
                    return (
                      <tr key={rate} className={`${isUserRow ? 'bg-sky-500/[0.04]' : ''}`}
                        style={isUserRow ? { borderLeft: '2px solid rgba(14,165,233,0.4)', borderRight: '2px solid rgba(14,165,233,0.4)' } : {}}>
                        <td className={`py-2 pr-4 text-[12px] font-medium ${isUserRow ? 'text-sky-300' : 'text-white/50'}`}>
                          {rate}% <span className="text-white/20 text-[10px]">({-Math.round((1 - rate / 100) * maxLosses)})</span>
                        </td>
                        {lossStreaks.map(l => {
                          const prob = calcProbability(rate, l, tradesNeeded)
                          return (
                            <td key={l} className={`py-2 px-2 text-center text-[11px] font-mono font-semibold ${getProbColor(prob)} ${
                              l === maxLosses ? 'bg-red-500/[0.04]' : ''
                            }`}>
                              {formatProb(prob)}
                            </td>
                          )
                        })}
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            {/* Legend */}
            <div className="flex items-center gap-4 mt-4 pt-3 border-t border-white/[0.04]">
              <LegendDot color="text-emerald-400" label="<1%" />
              <LegendDot color="text-emerald-300/70" label="<5%" />
              <LegendDot color="text-amber-300/80" label="<20%" />
              <LegendDot color="text-orange-400" label="<50%" />
              <LegendDot color="text-red-400" label=">50%" />
            </div>

            {/* User's row callout */}
            {stats.winRate > 0 && (
              <div className="mt-3 px-3 py-2 rounded-md" style={{ background: 'rgba(14,165,233,0.05)', border: '1px solid rgba(14,165,233,0.15)' }}>
                <p className="text-[11px] text-sky-300">
                  Your win rate: <span className="font-bold">{stats.winRate.toFixed(0)}%</span> (highlighted)
                </p>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT: Stats + Quick Reference */}
        <div className="space-y-4">
          {/* Your Stats */}
          <div className="glass-card p-5">
            <h3 className="text-sm font-bold text-white mb-4">Your Stats</h3>
            <div className="grid grid-cols-2 gap-3 mb-4">
              <StatBox label="Win Rate" value={`${stats.winRate.toFixed(0)}%`} color={stats.winRate >= 50 ? 'text-emerald-400' : 'text-red-400'} />
              <StatBox label="Max Streak" value={stats.maxStreak.toString()} color="text-sky-400" />
              <StatBox label="Avg Win" value={`$${stats.avgWin.toFixed(0)}`} color="text-emerald-400" />
              <StatBox label="Avg Loss" value={`$${stats.avgLoss.toFixed(0)}`} color="text-red-400" />
            </div>
            <div className="p-3 rounded-lg text-center" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.04)' }}>
              <p className="text-[9px] font-semibold uppercase tracking-[2px] text-white/25 mb-1">Your Actual R:R</p>
              <p className="text-xl stat-value text-sky-400">{stats.actualRR > 0 ? stats.actualRR.toFixed(1) : '—'}:1</p>
            </div>
          </div>

          {/* Quick Reference */}
          <div className="glass-card p-5">
            <h3 className="text-sm font-bold text-white mb-4">Quick Reference</h3>
            <div className="space-y-3">
              <RefRow label="Max Drawdown" value={`$${config.maxDrawdown}`} color="text-white" />
              <RefRow label="Risk/Trade" value={`$${config.riskPerTrade}`} color="text-white" />
              <RefRow label="Max Losses" value={maxLosses.toString()} color="text-white" />
              <div className="border-t border-white/[0.04] my-2" />
              <RefRow label="Stop Loss" value={`${config.stopLoss} pts`} color="text-red-400" />
              <RefRow label={`Take Profit (${config.rrRatio}:1)`} value={`${takeProfit.toFixed(0)} pts`} color="text-emerald-400" />
              <div className="border-t border-white/[0.04] my-2" />
              <RefRow label="Target" value={`$${config.target}`} color="text-emerald-400" />
              <RefRow label="Win Size" value={`$${winSize.toFixed(0)}`} color="text-emerald-400" />
              <RefRow label="Wins Needed" value={winsNeeded.toString()} color="text-white" />
            </div>
          </div>

          {/* Contract Sizing */}
          <div className="glass-card p-5">
            <h3 className="text-sm font-bold text-white mb-3">Contract Sizing</h3>
            <div className="flex items-center gap-3">
              <div className="flex-1 flex items-center rounded-md px-3 py-2" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
                <span className="text-xl stat-value text-white">{config.stopLoss}</span>
              </div>
              <span className="text-[11px] text-white/30 font-medium">pt SL</span>
            </div>
            <div className="mt-3 space-y-1.5">
              {[
                { symbol: 'ES', ppt: 50, name: 'E-mini S&P' },
                { symbol: 'NQ', ppt: 20, name: 'E-mini Nasdaq' },
                { symbol: 'YM', ppt: 5, name: 'E-mini Dow' },
                { symbol: 'RTY', ppt: 50, name: 'E-mini Russell' },
                { symbol: 'CL', ppt: 1000, name: 'Crude Oil' },
                { symbol: 'GC', ppt: 100, name: 'Gold' },
              ].map(contract => {
                const riskPerContract = config.stopLoss * contract.ppt
                const maxContracts = Math.floor(config.riskPerTrade / riskPerContract)
                const tooRisky = maxContracts < 1
                return (
                  <div key={contract.symbol} className="flex items-center justify-between py-1.5">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-mono font-bold text-white/70 w-8">{contract.symbol}</span>
                      <span className="text-[10px] text-white/25">${contract.ppt}/pt</span>
                    </div>
                    <span className={`text-[11px] font-mono font-semibold ${tooRisky ? 'text-red-400/60' : 'text-white/70'}`}>
                      {tooRisky ? 'Too risky' : `${maxContracts} ${maxContracts === 1 ? 'contract' : 'contracts'}`}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── Sub-components ───

function KeyMetric({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="glass-card p-4 text-center">
      <p className="text-[9px] font-semibold uppercase tracking-[2px] text-white/25 mb-1.5">{label}</p>
      <p className={`text-2xl stat-value ${color}`}>{value}</p>
    </div>
  )
}

function StatBox({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="p-3 rounded-lg text-center" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.04)' }}>
      <p className="text-[8px] font-semibold uppercase tracking-[2px] text-white/25 mb-1">{label}</p>
      <p className={`text-base stat-value ${color}`}>{value}</p>
    </div>
  )
}

function RefRow({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-[11px] text-white/40">{label}</span>
      <span className={`text-[12px] font-mono font-semibold ${color}`}>{value}</span>
    </div>
  )
}

function ConfigInput({ label, value, onChange, prefix, suffix, step = 1 }: {
  label: string; value: number; onChange: (v: number) => void; prefix?: string; suffix?: string; step?: number
}) {
  return (
    <div>
      <p className="text-[9px] font-semibold uppercase tracking-[2px] text-white/25 mb-1.5">{label}</p>
      <div className="flex items-center rounded-md px-3 py-2" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
        {prefix && <span className="text-white/25 text-[11px] font-mono mr-1">{prefix}</span>}
        <input
          type="number"
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
          step={step}
          className="flex-1 bg-transparent text-white text-[12px] font-mono outline-none w-full"
        />
        {suffix && <span className="text-white/25 text-[11px] font-mono ml-1">{suffix}</span>}
      </div>
    </div>
  )
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center gap-1.5">
      <span className={`text-[10px] font-mono font-bold ${color}`}>●</span>
      <span className="text-[9px] text-white/25">{label}</span>
    </div>
  )
}

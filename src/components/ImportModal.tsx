import { useState, useCallback } from 'react'
import { X, Upload, FileText, Check, AlertTriangle } from 'lucide-react'
import { motion } from 'framer-motion'
import { importCSV, type ImportResult } from '@/lib/csvImport'
import { useAppStore } from '@/stores/appStore'

interface ImportModalProps {
  onClose: () => void
}

export function ImportModal({ onClose }: ImportModalProps) {
  const { refresh } = useAppStore()
  const [dragging, setDragging] = useState(false)
  const [importing, setImporting] = useState(false)
  const [result, setResult] = useState<ImportResult | null>(null)
  const [fileName, setFileName] = useState('')

  const handleFile = async (file: File) => {
    if (!file.name.endsWith('.csv')) {
      setResult({ success: 0, skipped: 0, totalRows: 0, errors: ['Please select a CSV file'], dateRange: null })
      return
    }
    setFileName(file.name)
    setImporting(true)
    try {
      const text = await file.text()
      const res = await importCSV(text)
      setResult(res)
      if (res.success > 0) refresh()
    } catch (e: any) {
      setResult({ success: 0, skipped: 0, totalRows: 0, errors: [e.message || 'Import failed'], dateRange: null })
    } finally {
      setImporting(false)
    }
  }

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) handleFile(file)
  }, [])

  const handleFileSelect = () => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.csv'
    input.onchange = (e: any) => {
      const file = e.target.files?.[0]
      if (file) handleFile(file)
    }
    input.click()
  }

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50">
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="w-[520px] flex flex-col shadow-2xl overflow-hidden"
        style={{
          background: 'rgba(12, 12, 16, 0.92)',
          backdropFilter: 'blur(24px)',
          border: '1px solid rgba(255,255,255,0.06)',
          borderRadius: '16px',
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-white/[0.04]">
          <h2 className="text-[13px] font-semibold text-white">Import Trades</h2>
          <button onClick={onClose} className="text-white/30 hover:text-white/60 transition-colors p-1">
            <X size={16} />
          </button>
        </div>

        {/* Content */}
        <div className="px-5 py-5">
          {!result ? (
            <>
              {/* Drop zone */}
              <div
                onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
                onDragLeave={() => setDragging(false)}
                onDrop={handleDrop}
                onClick={handleFileSelect}
                className={`flex flex-col items-center justify-center py-12 rounded-xl border-2 border-dashed cursor-pointer transition-all ${
                  dragging
                    ? 'border-sky-400/50 bg-sky-500/5'
                    : 'border-white/[0.08] hover:border-white/[0.15] bg-white/[0.01]'
                }`}
              >
                {importing ? (
                  <div className="flex flex-col items-center gap-2">
                    <div className="w-8 h-8 border-2 border-sky-400 border-t-transparent rounded-full animate-spin" />
                    <p className="text-sm text-white/50">Importing {fileName}...</p>
                  </div>
                ) : (
                  <>
                    <Upload size={24} className={`mb-3 ${dragging ? 'text-sky-400' : 'text-white/20'}`} />
                    <p className="text-sm font-medium text-white/50 mb-1">Drop CSV here or click to browse</p>
                    <p className="text-[11px] text-white/25">Works with any broker or prop firm export</p>
                  </>
                )}
              </div>

              {/* Supported platforms */}
              <div className="mt-5">
                <p className="text-[9px] font-semibold uppercase tracking-[2px] text-white/20 mb-2">Supported Platforms</p>
                <div className="grid grid-cols-3 gap-x-4 gap-y-1">
                  {[
                    'NinjaTrader', 'Tradovate', 'TopStep',
                    'Apex', 'MFFU', 'Tradeify',
                    'Rithmic', 'Interactive Brokers', 'TradeStation',
                    'TradingView', 'Sierra Chart', 'AMP Futures',
                    'Bulenox', 'Earn2Trade', 'Leeloo',
                  ].map(p => (
                    <span key={p} className="text-[10px] text-white/25 py-0.5">{p}</span>
                  ))}
                </div>
                <p className="text-[10px] text-white/15 mt-2">
                  Any CSV with a date column and P&L column will work.
                </p>
              </div>
            </>
          ) : (
            /* Results */
            <div className="space-y-4">
              {/* Summary */}
              <div className="flex items-center gap-3 p-4 rounded-xl" style={{
                background: result.success > 0 ? 'rgba(16,185,129,0.06)' : 'rgba(239,68,68,0.06)',
                border: `1px solid ${result.success > 0 ? 'rgba(16,185,129,0.15)' : 'rgba(239,68,68,0.15)'}`,
              }}>
                {result.success > 0 ? (
                  <Check size={18} className="text-emerald-400" />
                ) : (
                  <AlertTriangle size={18} className="text-red-400" />
                )}
                <div>
                  <p className="text-sm font-semibold text-white">
                    {result.success > 0
                      ? `Imported ${result.success} day${result.success !== 1 ? 's' : ''} of trades`
                      : 'Import failed'}
                  </p>
                  <p className="text-[11px] text-white/40 mt-0.5">
                    {result.totalRows} rows processed
                    {result.skipped > 0 && ` · ${result.skipped} skipped (already exist)`}
                  </p>
                </div>
              </div>

              {/* Date range */}
              {result.dateRange && (
                <p className="text-[11px] text-white/30">
                  Date range: {result.dateRange.from} to {result.dateRange.to}
                </p>
              )}

              {/* Errors */}
              {result.errors.length > 0 && (
                <div className="space-y-1">
                  <p className="text-[10px] font-semibold uppercase tracking-[2px] text-white/25">Issues</p>
                  {result.errors.map((err, i) => (
                    <p key={i} className="text-[11px] text-red-400/70 leading-relaxed">{err}</p>
                  ))}
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-3 pt-2">
                {result.success > 0 && (
                  <button onClick={onClose}
                    className="btn-primary flex-1 py-2.5 text-[12px] press-scale">
                    Done
                  </button>
                )}
                <button onClick={() => { setResult(null); setFileName('') }}
                  className="btn-ghost flex-1 py-2.5 text-[12px] press-scale">
                  {result.success > 0 ? 'Import More' : 'Try Again'}
                </button>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  )
}

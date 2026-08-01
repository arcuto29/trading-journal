import { v4 as uuid } from 'uuid'
import { format, parse } from 'date-fns'
import { db } from './db'
import { calculateGrade } from './grading'

/**
 * UNIVERSAL CSV IMPORT
 * 
 * Works with ANY broker or prop firm export:
 * 
 * PROP FIRMS:
 * - TopStep / TopStepX (Performance Stats export)
 * - Apex Trader Funding
 * - MFFU (My Funded Futures)
 * - Tradeify
 * - Bulenox
 * - Earn2Trade
 * - The Trading Pit
 * - Leeloo Trading
 * - OneUp Trader
 * 
 * LIVE BROKERS:
 * - NinjaTrader (Trade Performance export)
 * - Tradovate (Account Performance CSV)
 * - Rithmic (R|Trader Pro export)
 * - Interactive Brokers (Activity Statement)
 * - TD Ameritrade / Charles Schwab (thinkorswim export)
 * - TradeStation
 * - TradingView (strategy report)
 * - Sierra Chart
 * - Quantower
 * - AMP Futures
 * - Dorman Trading
 * 
 * HOW IT WORKS:
 * 1. Reads all column headers
 * 2. Fuzzy-matches to known column names across all platforms
 * 3. Groups trades by date
 * 4. Creates one journal entry per day with net P&L + trade count
 * 5. Skips dates that already have entries (no duplicates)
 */

export interface ImportResult {
  success: number
  skipped: number
  totalRows: number
  errors: string[]
  dateRange: { from: string; to: string } | null
}

// All known column name variations across platforms
const DATE_COLUMNS = [
  'date', 'trade date', 'session date', 'day', 'exit date', 'close date',
  'entry date', 'time', 'entry time', 'exit time', 'datetime', 'date/time',
  'settlement date', 'execution date', 'fill date', 'order date',
  'trade day', 'session', 'trading day',
]

const PNL_COLUMNS = [
  'pnl', 'p&l', 'profit', 'net p&l', 'net profit', 'realized pnl',
  'net pnl', 'profit/loss', 'profit & loss', 'total p&l', 'realized p&l',
  'gross p&l', 'net_pnl', 'net profit/loss', 'gain/loss', 'amount',
  'realized profit', 'unrealized pnl', 'trade pnl', 'trade p&l',
  'cumulative p&l', 'daily pnl', 'daily p&l', 'result', 'return',
  'profit loss', 'profitloss', 'tradepnl', 'mae', 'mfe',
  // NinjaTrader specific
  'profit (currency)', 'net profit (currency)',
  // Rithmic
  'buy/sell p&l', 'closed p&l',
  // Interactive Brokers
  'realized p/l', 'realized p&l', 'mtm p/l',
  // TradingView
  'profit %', 'net profit',
]

const TRADE_COUNT_COLUMNS = [
  'trades', 'trade count', '# trades', 'num trades', 'total trades',
  'trade_count', 'number of trades', 'qty', 'quantity', 'contracts',
  'lots', 'size', 'volume', '# of trades', 'fills',
]

const INSTRUMENT_COLUMNS = [
  'instrument', 'symbol', 'ticker', 'contract', 'market', 'product',
  'asset', 'security', 'name', 'description', 'underlying',
]

export async function importCSV(csvContent: string): Promise<ImportResult> {
  const lines = csvContent.trim().split(/\r?\n/)
  if (lines.length < 2) return { success: 0, skipped: 0, totalRows: 0, errors: ['File is empty or has no data rows'], dateRange: null }

  // Find header row (some exports have metadata rows before headers)
  let headerIdx = 0
  for (let i = 0; i < Math.min(lines.length, 10); i++) {
    const cols = parseCSVLine(lines[i]).map(c => c.toLowerCase().replace(/"/g, '').trim())
    // If this row contains at least one known column name, it's likely the header
    const hasDateCol = cols.some(c => DATE_COLUMNS.includes(c))
    const hasPnlCol = cols.some(c => PNL_COLUMNS.includes(c))
    if (hasDateCol || hasPnlCol) {
      headerIdx = i
      break
    }
  }

  const headers = parseCSVLine(lines[headerIdx]).map(h => h.toLowerCase().replace(/"/g, '').trim())

  // Fuzzy match columns
  const dateCol = findColumn(headers, DATE_COLUMNS)
  const pnlCol = findColumn(headers, PNL_COLUMNS)
  const tradesCol = findColumn(headers, TRADE_COUNT_COLUMNS)
  const instrumentCol = findColumn(headers, INSTRUMENT_COLUMNS)

  const errors: string[] = []

  if (dateCol === -1 && pnlCol === -1) {
    return {
      success: 0, skipped: 0, totalRows: lines.length - 1,
      errors: [
        'Could not detect columns. Expected a Date column and a P&L column.',
        `Found headers: ${headers.slice(0, 8).join(', ')}${headers.length > 8 ? '...' : ''}`,
        'Supported formats: NinjaTrader, Tradovate, TopStep, Rithmic, Interactive Brokers, TradingView, and more.',
      ],
      dateRange: null,
    }
  }

  if (dateCol === -1) {
    errors.push('Warning: No date column found. Using today\'s date for all trades.')
  }
  if (pnlCol === -1) {
    return {
      success: 0, skipped: 0, totalRows: lines.length - 1,
      errors: ['Could not find a P&L / Profit column. The file must have profit/loss data.'],
      dateRange: null,
    }
  }

  // Parse rows and group by date
  const dayMap = new Map<string, { pnl: number; trades: number; instruments: Set<string> }>()
  let totalRows = 0

  for (let i = headerIdx + 1; i < lines.length; i++) {
    const line = lines[i].trim()
    if (!line || line.startsWith('#') || line.startsWith('//')) continue
    
    const cols = parseCSVLine(line)
    if (cols.length <= Math.max(dateCol, pnlCol)) continue
    totalRows++

    // Parse date
    let dateStr: string
    if (dateCol >= 0) {
      const rawDate = cols[dateCol].replace(/"/g, '').trim()
      const parsed = parseFlexibleDate(rawDate)
      if (!parsed) {
        errors.push(`Row ${i + 1}: Could not parse date "${rawDate}"`)
        continue
      }
      dateStr = parsed
    } else {
      dateStr = format(new Date(), 'yyyy-MM-dd')
    }

    // Parse P&L
    const rawPnl = cols[pnlCol].replace(/"/g, '').replace(/[$,()]/g, '').trim()
    // Handle parentheses as negative: (500) = -500
    let pnlValue: number
    if (cols[pnlCol].includes('(') && cols[pnlCol].includes(')')) {
      pnlValue = -Math.abs(parseFloat(rawPnl))
    } else {
      pnlValue = parseFloat(rawPnl)
    }
    if (isNaN(pnlValue)) {
      if (rawPnl && rawPnl !== '-' && rawPnl !== 'N/A') {
        errors.push(`Row ${i + 1}: Could not parse P&L "${cols[pnlCol]}"`)
      }
      continue
    }

    // Parse trade count
    let trades = 1
    if (tradesCol >= 0 && cols[tradesCol]) {
      const parsed = parseInt(cols[tradesCol].replace(/"/g, '').trim())
      if (!isNaN(parsed) && parsed > 0) trades = parsed
    }

    // Parse instrument
    let instrument = ''
    if (instrumentCol >= 0 && cols[instrumentCol]) {
      instrument = cols[instrumentCol].replace(/"/g, '').trim()
    }

    // Accumulate by date
    const existing = dayMap.get(dateStr) || { pnl: 0, trades: 0, instruments: new Set<string>() }
    existing.pnl += pnlValue
    existing.trades += trades
    if (instrument) existing.instruments.add(instrument)
    dayMap.set(dateStr, existing)
  }

  if (dayMap.size === 0) {
    return {
      success: 0, skipped: 0, totalRows,
      errors: [...errors, 'No valid trade data found in the file.'],
      dateRange: null,
    }
  }

  // Insert entries
  let success = 0
  let skipped = 0
  const dates = Array.from(dayMap.keys()).sort()

  for (const [date, data] of dayMap.entries()) {
    // Skip if entry already exists
    const existing = await db.get<any>('SELECT id FROM entries WHERE date = ?', date)
    if (existing) {
      skipped++
      continue
    }

    const id = uuid()
    const dayOfWeek = format(new Date(date + 'T12:00:00'), 'EEEE')
    const grade = calculateGrade({ net_pnl: data.pnl })

    await db.run(
      `INSERT INTO entries (id, date, trade_count, net_pnl, grade, day_of_week)
       VALUES (?, ?, ?, ?, ?, ?)`,
      id, date, data.trades, Math.round(data.pnl * 100) / 100, grade, dayOfWeek
    )
    success++
  }

  return {
    success,
    skipped,
    totalRows,
    errors: errors.slice(0, 15),
    dateRange: dates.length > 0 ? { from: dates[0], to: dates[dates.length - 1] } : null,
  }
}

/** Find the best matching column index */
function findColumn(headers: string[], knownNames: string[]): number {
  // Exact match first
  for (const name of knownNames) {
    const idx = headers.indexOf(name)
    if (idx !== -1) return idx
  }
  // Partial match (header contains the known name)
  for (const name of knownNames) {
    const idx = headers.findIndex(h => h.includes(name))
    if (idx !== -1) return idx
  }
  // Known name contains the header
  for (let i = 0; i < headers.length; i++) {
    if (headers[i].length < 2) continue
    if (knownNames.some(name => name.includes(headers[i]))) return i
  }
  return -1
}

/** Parse date from any common format */
function parseFlexibleDate(raw: string): string | null {
  if (!raw) return null
  
  // Remove time portion if present (keep just the date)
  const dateOnly = raw.split(/[T\s]/)[0].trim()
  
  // Try known formats
  const formats = [
    'yyyy-MM-dd',
    'MM/dd/yyyy',
    'M/d/yyyy',
    'dd/MM/yyyy',
    'd/M/yyyy',
    'yyyy/MM/dd',
    'MM-dd-yyyy',
    'dd-MM-yyyy',
    'yyyyMMdd',
    'MM.dd.yyyy',
    'dd.MM.yyyy',
  ]
  
  for (const fmt of formats) {
    try {
      const parsed = parse(dateOnly, fmt, new Date())
      if (!isNaN(parsed.getTime()) && parsed.getFullYear() > 2000 && parsed.getFullYear() < 2100) {
        return format(parsed, 'yyyy-MM-dd')
      }
    } catch {}
  }
  
  // Fallback: native Date parse
  try {
    const d = new Date(raw)
    if (!isNaN(d.getTime()) && d.getFullYear() > 2000) {
      return format(d, 'yyyy-MM-dd')
    }
  } catch {}
  
  return null
}

/** Parse a CSV line handling quoted fields with commas inside */
function parseCSVLine(line: string): string[] {
  const result: string[] = []
  let current = ''
  let inQuotes = false

  for (let i = 0; i < line.length; i++) {
    const char = line[i]
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"'
        i++ // skip escaped quote
      } else {
        inQuotes = !inQuotes
      }
    } else if (char === ',' && !inQuotes) {
      result.push(current)
      current = ''
    } else {
      current += char
    }
  }
  result.push(current)
  return result
}

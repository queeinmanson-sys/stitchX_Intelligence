// The race's start list: which riders and bikes the officials will scan. Loaded from a CSV on this
// device; without one, the five demo bikes are used so the app can still be shown.
import type { Bike } from './types'
import { BIKES } from './data'
import { parseCSV, csvLine } from './csv'

export const START_LIST_COLUMNS = ['bib', 'rider', 'team', 'tag_id', 'transponder', 'bike_brand', 'frame_model', 'frame_serial', 'groupset', 'wheels', 'status'] as const
const KEY = 'stitchx_start_list'
export const START_LIST_EVENT = 'stitchx-start-list'

export interface StartList { name: string; loadedAt: string; bikes: Bike[] }

export function getImportedStartList(): StartList | null {
  if (typeof window === 'undefined') return null
  try { return JSON.parse(localStorage.getItem(KEY) || 'null') } catch { return null }
}

export function currentBikes(): { bikes: Bike[]; name: string; demo: boolean } {
  const s = getImportedStartList()
  return s?.bikes.length ? { bikes: s.bikes, name: s.name, demo: false } : { bikes: BIKES, name: 'Demo bikes', demo: true }
}

export function startListTemplate(): string {
  return [
    csvLine([...START_LIST_COLUMNS]),
    csvLine(['1', 'Rider Name', 'Team name as on the start list', '', 'TRN-0001', 'Frame brand', 'Frame model', '', '', '', 'Active']),
  ].join('\n')
}

export interface ImportResult { count: number; skipped: number; error?: string }

// Needs bib, rider and team; everything else is optional. Without a tag, the bib number is the tag.
export function importStartList(text: string, name: string): ImportResult {
  const rows = parseCSV(text)
  if (rows.length < 2) return { count: 0, skipped: 0, error: 'The file has no rows under the header' }
  const head = rows[0].map(h => h.trim().toLowerCase().replace(/\s+/g, '_'))
  for (const need of ['bib', 'rider', 'team']) if (!head.includes(need)) return { count: 0, skipped: 0, error: `Missing column "${need}" (use the template)` }
  const col = (r: string[], k: string) => (head.indexOf(k) >= 0 ? (r[head.indexOf(k)] ?? '').trim() : '')
  let skipped = 0
  const bikes: Bike[] = []
  for (const r of rows.slice(1)) {
    const bib = col(r, 'bib'), rider = col(r, 'rider'), team = col(r, 'team')
    if (!bib || !rider || rider === 'Rider Name') { skipped++; continue }
    const st = col(r, 'status').toLowerCase()
    bikes.push({
      tagId: col(r, 'tag_id') || `BIB-${bib}`,
      rider, bib, team,
      bikeBrand: col(r, 'bike_brand'),
      frameModel: col(r, 'frame_model'),
      frameSerial: col(r, 'frame_serial'),
      wheels: col(r, 'wheels'),
      groupset: col(r, 'groupset'),
      transponder: col(r, 'transponder'),
      status: st === 'flagged' ? 'Flagged' : st === 'inactive' ? 'Inactive' : 'Active',
    })
  }
  if (!bikes.length) return { count: 0, skipped, error: 'No riders found (each row needs bib, rider and team)' }
  bikes.sort((a, b) => Number(a.bib) - Number(b.bib) || a.bib.localeCompare(b.bib))
  localStorage.setItem(KEY, JSON.stringify({ name, loadedAt: new Date().toISOString(), bikes }))
  window.dispatchEvent(new Event(START_LIST_EVENT))
  return { count: bikes.length, skipped }
}

export function clearStartList(): void {
  localStorage.removeItem(KEY)
  window.dispatchEvent(new Event(START_LIST_EVENT))
}

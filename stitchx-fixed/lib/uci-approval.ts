// Lookups in the UCI approved lists (public/uci/*.json, extracted from the UCI PDFs:
// framesets version 2026.01.17, wheels version 2025.03.22). A match is a hint for the official,
// who still checks the approval label on the bike; a model missing from these versions may be newer.

export interface UciList { version: string; source: string; columns: string[]; rows: string[][] }
export interface UciMatch { brand: string; name: string; detail: string; approved: string; code?: string }
export interface UciResult { status: 'found' | 'brand-only' | 'not-found' | 'no-input'; matches: UciMatch[]; version: string; brandCount?: number }

const cache: Record<string, Promise<UciList>> = {}
export const loadList = (kind: 'frames' | 'wheels') =>
  (cache[kind] ??= fetch(`/uci/${kind}.json`).then(r => {
    if (!r.ok) throw new Error(`UCI ${kind} list not available`)
    return r.json() as Promise<UciList>
  }))

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '')
const SKIP = ['cicli', 'bicycle', 'bicycles', 'bikes', 'cycles', 'cycling', 'sports', 'spa', 'srl', 'gmbh', 'ltd', 'inc', 'the']
// Ways a listed company name can be written: whole name, first word, first two words, each part of 'SRAM – ZIPP'.
function brandKeys(b: string): string[] {
  const words = b.split(/[\s–\-&/,.]+/).filter(Boolean)
  const keys = [norm(b), norm(words.slice(0, 2).join('')), ...words.map(norm)]
  return Array.from(new Set(keys)).filter(k => k.length >= 3 && !SKIP.includes(k))
}
// The listed brand that best matches the start of the text (longest key wins); returns its rows and the key used.
function matchBrand(list: UciList, text: string): { rows: string[][]; key: string } {
  const t = norm(text)
  let best = ''
  const byBrand = new Map<string, string[][]>()
  for (const r of list.rows) {
    const b = r[0] ?? ''
    for (const k of brandKeys(b)) {
      if ((t.startsWith(k) || (t.length >= 3 && k.startsWith(t))) && k.length >= best.length) {
        if (k.length > best.length) byBrand.clear()
        best = k
        byBrand.set(b, [...(byBrand.get(b) ?? []), r])
      }
    }
  }
  const rows: string[][] = []
  byBrand.forEach(v => rows.push(...v))
  return { rows, key: best }
}
// Exact model names first, then names that start with the model, then names that contain it.
function rank(rows: string[][], col: number, m: string, dateCol: number): string[][] {
  const score = (r: string[]) => {
    const parts = (r[col] ?? '').split('/').map(norm)
    if (parts.some(x => x === m)) return 3
    if (parts.some(x => x.startsWith(m))) return 2
    if (m.length >= 3 && parts.some(x => x.includes(m))) return 1
    return 0
  }
  // Same score: most recently approved first (dates are dd.mm.yyyy, in the 'approved' column).
  const when = (r: string[]) => { const d = r[dateCol] ?? ''; return d.slice(6, 10) + d.slice(3, 5) + d.slice(0, 2) }
  return rows.map(r => [score(r), r] as const).filter(([sc]) => sc > 0)
    .sort((a, b) => b[0] - a[0] || when(b[1]).localeCompare(when(a[1]))).map(([, r]) => r)
}

export async function checkFrame(brand: string, model: string): Promise<UciResult> {
  const list = await loadList('frames')
  if (!brand.trim()) return { status: 'no-input', matches: [], version: list.version }
  const { rows } = matchBrand(list, brand)
  const m = norm(model)
  const hits = m ? rank(rows, 1, m, 3) : []
  const toMatch = (r: string[]): UciMatch => ({ brand: r[0] ?? '', name: r[1] ?? '', detail: r[2] ?? '', approved: r[3] ?? '', code: r[4] })
  if (hits.length) return { status: 'found', matches: hits.slice(0, 5).map(toMatch), version: list.version }
  return { status: rows.length ? 'brand-only' : 'not-found', matches: [], version: list.version, brandCount: rows.length }
}

export async function checkWheels(text: string): Promise<UciResult> {
  const list = await loadList('wheels')
  if (!text.trim()) return { status: 'no-input', matches: [], version: list.version }
  const { rows, key } = matchBrand(list, text)
  const rest = norm(text).slice(key.length)
  const hits = rest.length >= 2 ? rank(rows, 1, rest, 4) : []
  const toMatch = (r: string[]): UciMatch => ({ brand: r[0] ?? '', name: r[1] ?? '', detail: `${r[2] ?? ''} mm rim, ${r[3] ?? ''} spokes`, approved: r[4] ?? '' })
  if (hits.length) return { status: 'found', matches: hits.slice(0, 5).map(toMatch), version: list.version }
  return { status: rows.length ? 'brand-only' : 'not-found', matches: [], version: list.version, brandCount: rows.length }
}

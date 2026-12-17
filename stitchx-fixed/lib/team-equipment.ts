// Season equipment per team: pre-fills the parts list when a bike from that team is scanned.
// Built-in: 2026 men's WorldTour teams, from BikeRadar's public team equipment guide
// (https://www.bikeradar.com/features/pro-bike/what-groupsets-tyres-and-pedals-do-worldtour-teams-use, read 17 Dec 2026).
// Brand-level only; officials confirm on the bike. Teams can send their own sheet (template below), which overrides this.

import type { BikeParts, PartKey } from './parts'
import { PART_FIELDS } from './parts'

export interface TeamEquipment {
  code: string
  team: string
  aliases?: string[]
  season: string
  source: string
  frames: string
  parts: BikeParts
}

const SRC = 'Public team guide, 2026'
const t = (code: string, team: string, frames: string, parts: BikeParts, aliases: string[] = []): TeamEquipment =>
  ({ code, team, aliases, season: '2026', source: SRC, frames, parts })

export const BUILT_IN_TEAMS: TeamEquipment[] = [
  t('APT', 'Alpecin-Premier Tech', 'Canyon Aeroad CFR / Speedmax CFR (TT)', { groupset: 'Shimano Dura-Ace', wheels: 'Shimano Dura-Ace', bar_stem: 'Canyon', pedals: 'Shimano', power_meter: 'Shimano', tyres: 'Pirelli', saddle: 'Selle Italia', computer: 'Wahoo' }, ['Alpecin']),
  t('TBV', 'Bahrain Victorious', 'Bianchi Specialissima RC / Oltre RC / Aquila (TT)', { groupset: 'Shimano Dura-Ace', crankset: 'Elilee', wheels: 'Vision', bar_stem: 'FSA / Vision', pedals: 'Shimano', power_meter: 'FSA Powerbox', tyres: 'Continental', saddle: 'Prologo', computer: 'Wahoo' }, ['Bahrain']),
  t('DCT', 'Decathlon CMA CGM Team', 'Van Rysel RCR-F / RCR Pro / XCR (TT)', { groupset: 'SRAM Red AXS', wheels: 'Swiss Side', bar_stem: 'Deda', pedals: 'Look', power_meter: 'SRAM Red AXS', tyres: 'Continental', saddle: 'Fizik', computer: 'Wahoo' }, ['Decathlon']),
  t('EFE', 'EF Education-EasyPost', 'Cannondale SuperSix EVO / SuperSlice (TT)', { groupset: 'SRAM Red AXS', wheels: 'Vision', bar_stem: 'Cannondale / Vision', pedals: 'Wahoo Speedplay', power_meter: 'SRAM Red AXS', tyres: 'Vittoria', saddle: 'Prologo', computer: 'Wahoo' }, ['EF Education']),
  t('GFC', 'Groupama-FDJ United', 'Wilier Filante SLR ID2 / Verticale SLR / Supersonica SLR (TT)', { groupset: 'Shimano Dura-Ace', wheels: 'Miche', bar_stem: 'Wilier', pedals: 'Shimano Dura-Ace', power_meter: 'Shimano Dura-Ace', tyres: 'Continental', saddle: 'Prologo', computer: 'iGPSport' }, ['Groupama-FDJ', 'FDJ']),
  t('IGD', 'Ineos Grenadiers', 'Pinarello Dogma F / Bolide (TT)', { groupset: 'Shimano Dura-Ace', wheels: 'Scope', bar_stem: 'Most', pedals: 'Shimano', power_meter: 'Shimano Dura-Ace', tyres: 'Continental', saddle: 'Prologo', computer: 'Garmin' }, ['INEOS']),
  t('LTK', 'Lidl-Trek', 'Trek Madone SLR / Speed Concept SLR (TT)', { groupset: 'SRAM Red AXS', wheels: 'Bontrager Aeolus', bar_stem: 'Trek', pedals: 'Shimano', power_meter: 'SRAM Red AXS', tyres: 'Pirelli', saddle: 'Trek', computer: 'Wahoo' }, ['Lidl Trek']),
  t('LOI', 'Lotto-Intermarché', 'Orbea Orca Aero / Orca / Ordu (TT)', { groupset: 'Shimano Dura-Ace', wheels: 'Oquo', bar_stem: 'Orbea OC', pedals: 'Shimano', power_meter: 'Shimano Dura-Ace', tyres: 'Vittoria', saddle: 'Selle Italia', computer: 'Garmin' }, ['Lotto']),
  t('MOV', 'Movistar Team', 'Canyon Aeroad CFR / Speedmax CFR (TT)', { groupset: 'SRAM Red AXS', wheels: 'Zipp', bar_stem: 'Canyon', pedals: 'Time', power_meter: 'SRAM Red AXS', tyres: 'Continental', saddle: 'Fizik', computer: 'Garmin' }, ['Movistar']),
  t('NSN', 'NSN Cycling Team', 'Scott Foil RC / Plasma RC (TT)', { groupset: 'SRAM Red AXS', wheels: 'Zipp', bar_stem: 'Scott', pedals: 'Shimano Dura-Ace', power_meter: 'SRAM Red AXS', tyres: 'Continental', saddle: 'Selle Italia', computer: 'Garmin' }, ['NSN']),
  t('RBH', 'Red Bull-Bora-Hansgrohe', 'Specialized Tarmac SL8 / Shiv (TT)', { groupset: 'SRAM Red AXS', wheels: 'Roval', bar_stem: 'Specialized / Roval', pedals: 'Shimano Dura-Ace', power_meter: 'SRAM Red AXS', tyres: 'Specialized', saddle: 'Specialized', computer: 'Hammerhead' }, ['BORA-hansgrohe', 'Bora', 'Red Bull']),
  t('SOQ', 'Soudal Quick-Step', 'Specialized Tarmac SL8 / Shiv (TT)', { groupset: 'Shimano Dura-Ace', wheels: 'Roval', bar_stem: 'Specialized / Roval', pedals: 'Shimano Dura-Ace', power_meter: 'Shimano Dura-Ace', tyres: 'Specialized', saddle: 'Specialized', computer: 'Garmin' }, ['Quick-Step', 'Soudal']),
  t('JAY', 'Team Jayco AlUla', 'Giant Propel Advanced SL / TCR Advanced SL / Trinity Advanced SL (TT)', { groupset: 'Shimano Dura-Ace', wheels: 'Cadex', bar_stem: 'Giant / Cadex', pedals: 'Shimano Dura-Ace', power_meter: 'Shimano Dura-Ace', tyres: 'Cadex', saddle: 'Cadex', computer: 'Giant' }, ['Jayco']),
  t('TPP', 'Team Picnic PostNL', 'Lapierre Xelius DRS / Aerostorm DRS (TT)', { groupset: 'Shimano Dura-Ace', wheels: 'Ursus', bar_stem: 'Lapierre', pedals: 'Shimano Dura-Ace', power_meter: 'Shimano Dura-Ace', tyres: 'Vittoria', saddle: 'Prologo', computer: 'Wahoo' }, ['Picnic', 'PostNL']),
  t('TVL', 'Team Visma | Lease a Bike', 'Cervélo S5 / R5 / Soloist / P5 (TT)', { groupset: 'SRAM Red AXS', wheels: 'Reserve', bar_stem: 'Cervélo', pedals: 'Wahoo Speedplay', power_meter: 'SRAM Red AXS', tyres: 'Vittoria', saddle: 'Prologo', computer: 'Garmin' }, ['Visma']),
  t('UAD', 'UAE Team Emirates-XRG', 'Colnago Y1Rs / V5Rs / TT1 (TT)', { groupset: 'Shimano Dura-Ace', chainrings: 'Carbon-Ti', wheels: 'ENVE', bar_stem: 'Colnago / ENVE', pedals: 'Shimano Dura-Ace', power_meter: 'Shimano Dura-Ace', tyres: 'Continental', saddle: 'Fizik', computer: 'Wahoo' }, ['UAE Team Emirates', 'UAE']),
  t('UXM', 'Uno-X Mobility', 'Ridley Noah Fast / Dean Fast (TT)', { groupset: 'SRAM Red AXS', wheels: 'DT Swiss', bar_stem: 'Ridley', bottom_bracket: 'CeramicSpeed', power_meter: 'SRAM', tyres: 'Continental', saddle: 'Prologo', computer: 'Garmin' }, ['Uno-X']),
  t('XAT', 'XDS Astana Team', 'X-Lab AD9 / DB01 (TT)', { groupset: 'Shimano Dura-Ace', wheels: 'Vision', bar_stem: 'Vision', pedals: 'Shimano Dura-Ace', power_meter: 'Shimano Dura-Ace', tyres: 'Continental', saddle: 'Prologo', computer: 'Magene' }, ['Astana']),
]

const IMPORT_KEY = 'stitchx_team_equipment'

export function getImportedTeams(): TeamEquipment[] {
  if (typeof window === 'undefined') return []
  try { return JSON.parse(localStorage.getItem(IMPORT_KEY) || '[]') } catch { return [] }
}

export function allTeams(): TeamEquipment[] {
  const imported = getImportedTeams()
  const codes = new Set(imported.map(x => norm(x.team)))
  return [...imported, ...BUILT_IN_TEAMS.filter(b => !codes.has(norm(b.team)))]
}

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '')

export function findTeamEquipment(teamName: string): TeamEquipment | null {
  const n = norm(teamName)
  if (!n) return null
  const teams = allTeams()
  return (
    teams.find(x => norm(x.team) === n || norm(x.code) === n) ??
    teams.find(x => [x.team, ...(x.aliases ?? [])].some(a => n.includes(norm(a)) || norm(a).includes(n))) ??
    null
  )
}

// Template columns = team, season, frames, then every part field.
export const TEMPLATE_COLUMNS = ['team', 'season', 'frames', ...PART_FIELDS.map(f => f.key)] as const

export function templateCSV(): string {
  const example = ['Example Team', '2027', 'Frame model / TT frame model', ...PART_FIELDS.map(() => '')]
  return [TEMPLATE_COLUMNS.join(','), example.map(v => (v.includes(',') ? `"${v}"` : v)).join(',')].join('\n')
}

function parseCSV(text: string): string[][] {
  const rows: string[][] = []
  let row: string[] = [], cell = '', q = false
  for (let i = 0; i < text.length; i++) {
    const c = text.charAt(i)
    if (q) {
      if (c === '"' && text.charAt(i + 1) === '"') { cell += '"'; i++ }
      else if (c === '"') q = false
      else cell += c
    } else if (c === '"') q = true
    else if (c === ',') { row.push(cell); cell = '' }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text.charAt(i + 1) === '\n') i++
      row.push(cell); rows.push(row); row = []; cell = ''
    } else cell += c
  }
  if (cell || row.length) { row.push(cell); rows.push(row) }
  return rows.filter(r => r.some(v => v.trim()))
}

// Reads a filled-in template; returns how many teams were loaded. Rows without a team name are skipped.
export function importTeamCSV(text: string): number {
  const rows = parseCSV(text)
  if (rows.length < 2) return 0
  const head = rows[0].map(h => h.trim().toLowerCase())
  const col = (r: string[], k: string) => (r[head.indexOf(k)] ?? '').trim()
  const partKeys = PART_FIELDS.map(f => f.key)
  const teams: TeamEquipment[] = rows.slice(1).filter(r => col(r, 'team') && col(r, 'team') !== 'Example Team').map(r => {
    const parts: BikeParts = {}
    for (const k of partKeys) { const v = col(r, k); if (v) parts[k as PartKey] = v }
    return { code: col(r, 'team'), team: col(r, 'team'), season: col(r, 'season'), source: 'Team sheet (imported)', frames: col(r, 'frames'), parts }
  })
  const keep = getImportedTeams().filter(x => !teams.some(t2 => norm(t2.team) === norm(x.team)))
  localStorage.setItem(IMPORT_KEY, JSON.stringify([...teams, ...keep]))
  return teams.length
}

export function clearImportedTeams(): void {
  localStorage.removeItem(IMPORT_KEY)
}

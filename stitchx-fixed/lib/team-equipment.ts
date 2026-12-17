// Season equipment per team: pre-fills the parts list when a bike from that team is scanned.
// Built-in: 2026 teams from two public equipment guides: BikeRadar's men's WorldTour guide
// (https://www.bikeradar.com/features/pro-bike/what-groupsets-tyres-and-pedals-do-worldtour-teams-use, read 17 Dec 2026)
// and Cyclist's Tour de France / Femmes 2026 guide (https://www.cyclist.co.uk/in-depth/worldtour-team-bikes, updated 10 Aug 2026).
// Where they differ, the newer Tour guide wins.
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
const t = (code: string, team: string, frames: string, parts: BikeParts, aliases: string[] = [], source: string = SRC): TeamEquipment =>
  ({ code, team, aliases, season: '2026', source, frames, parts })

export const BUILT_IN_TEAMS: TeamEquipment[] = [
  t('AGIN', 'AG Insurance-Soudal', 'Specialized S-Works Tarmac SL9, Shiv TT', { groupset: 'Shimano Dura-Ace Di2', wheels: 'Roval', tyres: 'Specialized', saddle: 'Specialized', computer: 'Garmin' }, [], 'Cyclist Tour 2026 guide (Aug 2026)'),
  t('APT', 'Alpecin-Premier Tech', 'Canyon Aeroad, Ultimate, Speedmax TT', { groupset: 'Shimano Dura-Ace Di2', wheels: 'Shimano Dura-Ace', bar_stem: 'Canyon', pedals: 'Shimano', power_meter: 'Shimano', tyres: 'Pirelli', saddle: 'Selle Italia', computer: 'Wahoo' }, ['Alpecin'], 'BikeRadar 2026 guide + Cyclist Tour 2026 guide (Aug 2026)'),
  t('TBV', 'Bahrain Victorious', 'Bianchi Oltre RC, Specialissima RC, Aquila RC', { groupset: 'Shimano Dura-Ace Di2', crankset: 'Elilee', wheels: 'Vision', bar_stem: 'FSA', pedals: 'Shimano', power_meter: 'Elilee (crank-based)', tyres: 'Continental', saddle: 'Prologo', computer: 'Wahoo', seatpost: 'FSA' }, ['Bahrain'], 'BikeRadar 2026 guide + Cyclist Tour 2026 guide (Aug 2026)'),
  t('CAJA', 'Caja Rural-Seguros RGA', 'MMR Adrenaline SL, Aelion SL', { groupset: 'Shimano Dura-Ace', chain: 'KMC', wheels: 'Vision', tyres: 'Vittoria', pedals: 'Shimano', power_meter: 'Shimano Dura-Ace', saddle: 'Selle Italia', computer: 'Garmin', bar_stem: 'Vision', bottom_bracket: 'Bikeone' }, [], 'Cyclist Tour 2026 guide (Aug 2026)'),
  t('CANY', 'Canyon-SRAM', 'Canyon Aeroad, Canyon Ultimate, Canyon Speedmax TT', { groupset: 'SRAM Red AXS', wheels: 'Zipp', tyres: 'Schwalbe', pedals: 'Time', power_meter: 'Quarq', saddle: 'Ergon', computer: 'Hammerhead Karoo' }, [], 'Cyclist Tour 2026 guide (Aug 2026)'),
  t('COFI', 'Cofidis', 'Look', { groupset: 'Campagnolo Super Record 13', wheels: 'Campagnolo', tyres: 'Vittoria', pedals: 'Look', power_meter: 'Campagnolo HPPM', saddle: 'Selle Italia', computer: 'Wahoo' }, [], 'Cyclist Tour 2026 guide (Aug 2026)'),
  t('DCT', 'Decathlon CMA CGM Team', 'Van Rysel RCR-R, RCR-F, XCR', { groupset: 'SRAM', wheels: 'Swiss Side Hadron', bar_stem: 'Deda', pedals: 'Look', power_meter: 'SRAM Red AXS', tyres: 'Continental Grand-Prix 5000 S TR, Continental Aero 111', saddle: 'Fizik', computer: 'Wahoo' }, ['Decathlon'], 'BikeRadar 2026 guide + Cyclist Tour 2026 guide (Aug 2026)'),
  t('EFE', 'EF Education-EasyPost', 'Cannondale SuperSix Evo, SystemSix, SuperSlice', { groupset: 'SRAM Red AXS', wheels: 'Vision', bar_stem: 'Cannondale', pedals: 'Wahoo Speedplay', power_meter: 'Quarq', tyres: 'Vittoria', saddle: 'Fizik', computer: 'Wahoo', bottom_bracket: 'Shimano' }, ['EF Education', 'EF Education-Oatly'], 'BikeRadar 2026 guide + Cyclist Tour 2026 guide (Aug 2026)'),
  t('FDJU', 'FDJ United-Suez', 'Specialized S-Works Tarmac SL9, Shiv TT', { groupset: 'Shimano Dura-Ace Di2', wheels: 'Roval', tyres: 'Continental', pedals: 'Shimano Dura-Ace', saddle: 'Specialized', computer: 'Garmin' }, [], 'Cyclist Tour 2026 guide (Aug 2026)'),
  t('FENI', 'Fenix-Premier Tech', 'Canyon Aeroad, Ultimate, Speedmax TT', { groupset: 'Shimano Dura-Ace Di2', wheels: 'Shimano Dura-Ace', tyres: 'Pirelli', saddle: 'Selle Italia', computer: 'Wahoo' }, [], 'Cyclist Tour 2026 guide (Aug 2026)'),
  t('GFC', 'Groupama-FDJ United', 'Wilier Filante, Verticale, Supersonica', { groupset: 'Shimano', wheels: 'Miche', bar_stem: 'Wilier', pedals: 'Shimano Dura-Ace', power_meter: 'Shimano Dura-Ace', tyres: 'Continental', saddle: 'Prologo', computer: 'iGPSport' }, ['Groupama-FDJ', 'FDJ'], 'BikeRadar 2026 guide + Cyclist Tour 2026 guide (Aug 2026)'),
  t('HUMA', 'Human Powered Health', 'Factor One, Ostro VAM, O2 VAM, Hanzo', { groupset: 'SRAM Red AXS', wheels: 'Black Inc', tyres: 'Vittoria', pedals: 'Wahoo Speedplay', power_meter: 'Quarq', computer: 'Wahoo', bar_stem: 'Black Inc' }, [], 'Cyclist Tour 2026 guide (Aug 2026)'),
  t('LABO', 'Laboral Kutxa-Fundación Euskadi', 'X-Lab AD9', { groupset: 'Shimano', crankset: 'FSA', wheels: 'Branta', tyres: 'Vittoria', pedals: 'Shimano', saddle: 'Prologo', computer: 'Magene', bottom_bracket: 'Bikeone' }, [], 'Cyclist Tour 2026 guide (Aug 2026)'),
  t('LTK', 'Lidl-Trek', 'Trek Madone, Domane, Speed Concept', { groupset: 'SRAM Red AXS', wheels: 'Bontrager', bar_stem: 'Trek', pedals: 'Shimano Dura-Ace', power_meter: 'Quarq', tyres: 'Pirelli', saddle: 'Bontrager', computer: 'Wahoo' }, ['Lidl Trek'], 'BikeRadar 2026 guide + Cyclist Tour 2026 guide (Aug 2026)'),
  t('LOI', 'Lotto-Intermarché', 'Orbea Orca', { groupset: 'Shimano', wheels: 'Oquo', bar_stem: 'Orbea OC', pedals: 'Time', power_meter: 'Shimano Dura-Ace', tyres: 'Vittoria', saddle: 'Selle Italia', computer: 'Garmin' }, ['Lotto'], 'BikeRadar 2026 guide + Cyclist Tour 2026 guide (Aug 2026)'),
  t('MAPE', 'Ma Petite Entreprise', 'Factor Ostro VAM, Monza, Hanzo TT', { groupset: 'Shimano', wheels: 'Black Inc', tyres: 'Hutchinson', pedals: 'Look', power_meter: 'Shimano Dura-Ace', saddle: 'Selle Italia', computer: 'Wahoo' }, [], 'Cyclist Tour 2026 guide (Aug 2026)'),
  t('MAYE', 'Mayenne Monbana My Pie', 'Winspace T1600, M6, SLC5.0', { groupset: 'Shimano', chainrings: 'Cybrei', wheels: 'Lun Hyper', tyres: 'Hutchinson', pedals: 'Shimano', power_meter: 'Favero Assioma', saddle: 'Prologo', computer: 'Garmin' }, [], 'Cyclist Tour 2026 guide (Aug 2026)'),
  t('MOV', 'Movistar Team', 'Canyon Aeroad, Canyon Ultimate, Speedmax CFR TT', { groupset: 'SRAM Red AXS', wheels: 'Zipp', bar_stem: 'Canyon', pedals: 'Time', power_meter: 'Quarq', tyres: 'Continental', saddle: 'Fizik', computer: 'Garmin' }, ['Movistar'], 'BikeRadar 2026 guide + Cyclist Tour 2026 guide (Aug 2026)'),
  t('IGD', 'Netcompany Ineos', 'Pinarello Dogma F, Bolide F TT', { groupset: 'Shimano Dura-Ace Di2', wheels: 'Scope', bar_stem: 'Most', pedals: 'Shimano Dura-Ace', power_meter: 'Shimano Dura-Ace', tyres: 'Continental', saddle: 'Prologo', computer: 'Garmin' }, ['INEOS', 'Ineos Grenadiers', 'INEOS'], 'BikeRadar 2026 guide + Cyclist Tour 2026 guide (Aug 2026)'),
  t('NSN', 'NSN Cycling Team', 'Scott Foil, Addict, Plasma', { groupset: 'SRAM Red AXS', wheels: 'Zipp', bar_stem: 'Scott', pedals: 'Shimano Dura-Ace', power_meter: 'Quarq', tyres: 'Continental', saddle: 'Syncros', computer: 'Garmin' }, ['NSN'], 'BikeRadar 2026 guide + Cyclist Tour 2026 guide (Aug 2026)'),
  t('PINA', 'Pinarello Q36.5', 'Pinarello Dogma F, Bolide TT', { groupset: 'SRAM', wheels: 'Zipp', tyres: 'Vittoria', pedals: 'Shimano, Q36.5', power_meter: 'Quarq', saddle: 'Prologo', computer: 'Garmin' }, [], 'Cyclist Tour 2026 guide (Aug 2026)'),
  t('RBH', 'Red Bull-Bora-Hansgrohe', 'Specialized S-Works Tarmac SL9, Roubaix, Shiv TT', { groupset: 'SRAM', wheels: 'Roval', bar_stem: 'Roval', pedals: 'Shimano Dura-Ace', power_meter: 'Quarq', tyres: 'Specialized', saddle: 'Specialized', computer: 'Garmin' }, ['BORA-hansgrohe', 'Bora', 'Red Bull'], 'BikeRadar 2026 guide + Cyclist Tour 2026 guide (Aug 2026)'),
  t('SDWO', 'SD Worx-Protime', 'Specialized S-Works Tarmac SL9, Shiv TT', { groupset: 'SRAM', wheels: 'Roval', tyres: 'Specialized', pedals: 'Time', power_meter: 'Quarq', saddle: 'Specialized', computer: 'Garmin', bar_stem: 'Roval' }, [], 'Cyclist Tour 2026 guide (Aug 2026)'),
  t('SOQ', 'Soudal Quick-Step', 'Specialized S-Works Tarmac SL9, Shiv TT', { groupset: 'Shimano', wheels: 'Roval', bar_stem: 'Specialized / Roval', pedals: 'Shimano Dura-Ace', power_meter: 'Shimano Dura-Ace', tyres: 'Specialized', saddle: 'Specialized', computer: 'Garmin', bottom_bracket: 'CeramicSpeed' }, ['Quick-Step', 'Soudal'], 'BikeRadar 2026 guide + Cyclist Tour 2026 guide (Aug 2026)'),
  t('STMI', 'St Michel-Preference Home-Auber93', 'Cannondale', { groupset: 'SRAM', wheels: 'Mavic', tyres: 'Michelin', pedals: 'Look', power_meter: 'Quarq', saddle: 'Prologo', computer: 'Wahoo' }, [], 'Cyclist Tour 2026 guide (Aug 2026)'),
  t('JAY', 'Team Jayco AlUla', 'Giant Propel, TCR, Trinity Advanced Pro TT, Liv Langma Advanced Disc SL', { groupset: 'Shimano Dura-Ace Di2', wheels: 'Cadex', bar_stem: 'Giant / Cadex', pedals: 'Shimano', power_meter: 'Shimano Dura-Ace', tyres: 'Cadex', saddle: 'Giant, Cadex Boost, Cadex Amp, Cadex Amp 3D', computer: 'Garmin' }, ['Jayco', 'Liv AlUla Jayco'], 'BikeRadar 2026 guide + Cyclist Tour 2026 guide (Aug 2026)'),
  t('TPP', 'Team Picnic PostNL', 'Lapierre Xelius DRS, Aerostorm DRS', { groupset: 'Shimano Dura-Ace Di2', wheels: 'Ursus', bar_stem: 'Lapierre', pedals: 'Shimano Dura-Ace', power_meter: 'Shimano Dura-Ace', tyres: 'Michelin', saddle: 'Prologo', computer: 'Wahoo' }, ['Picnic', 'PostNL'], 'BikeRadar 2026 guide + Cyclist Tour 2026 guide (Aug 2026)'),
  t('TVL', 'Team Visma | Lease a Bike', 'Cervélo R5, S5, Soloist, P5', { groupset: 'SRAM Red AXS', wheels: 'Reserve', bar_stem: 'Cervélo', pedals: 'Wahoo Speedplay', power_meter: 'Quarq', tyres: 'Vittoria', saddle: 'Prologo', computer: 'Garmin' }, ['Visma'], 'BikeRadar 2026 guide + Cyclist Tour 2026 guide (Aug 2026)'),
  t('TOTA', 'TotalEnergies', 'Cube Litening', { groupset: 'Shimano', chainrings: 'Carbon-Ti', wheels: 'Newmen', tyres: 'Continental', pedals: 'Shimano', power_meter: 'Shimano', saddle: 'Selle Italia', computer: 'Garmin' }, [], 'Cyclist Tour 2026 guide (Aug 2026)'),
  t('TUDO', 'Tudor Pro Cycling', 'BMC Teammachine, Roadmachine, Timemachine', { groupset: 'SRAM', wheels: 'DT Swiss', tyres: 'Schwalbe', pedals: 'Time', power_meter: 'SRAM', saddle: 'Selle Italia', computer: 'Wahoo' }, [], 'Cyclist Tour 2026 guide (Aug 2026)'),
  t('UAD', 'UAE Team Emirates-XRG', 'Colnago V5Rs, Y1Rs, TT01', { groupset: 'Shimano Dura-Ace Di2', chainrings: 'Carbon-Ti', wheels: 'Enve', bar_stem: 'Enve', pedals: 'Shimano Dura-Ace', power_meter: 'Shimano Dura-Ace', tyres: 'Continental', saddle: 'Fizik', computer: 'Wahoo' }, ['UAE Team Emirates', 'UAE', 'UAE Team ADQ'], 'BikeRadar 2026 guide + Cyclist Tour 2026 guide (Aug 2026)'),
  t('UXM', 'Uno-X Mobility', 'Ridley Noah Fast, Falcn RS, Dean Fast', { groupset: 'SRAM Red AXS', wheels: 'DT Swiss', bar_stem: 'Ridley', bottom_bracket: 'CeramicSpeed', power_meter: 'SRAM', tyres: 'Continental', saddle: 'Prologo', computer: 'Garmin' }, ['Uno-X'], 'BikeRadar 2026 guide + Cyclist Tour 2026 guide (Aug 2026)'),
  t('VOLK', 'VolkerWessels', 'Specialized', { groupset: 'Shimano', wheels: 'FFWD', tyres: 'Schwalbe', pedals: 'Shimano', power_meter: 'Shimano', saddle: 'Specialized', computer: 'Wahoo' }, [], 'Cyclist Tour 2026 guide (Aug 2026)'),
  t('XAT', 'XDS Astana Team', 'X-Lab AD9, RT9', { groupset: 'Shimano Dura-Ace Di2', wheels: 'Vision', bar_stem: 'Vision', pedals: 'Shimano Dura-Ace', power_meter: 'Shimano Dura-Ace', tyres: 'Continental', saddle: 'Prologo', computer: 'Magene' }, ['Astana'], 'BikeRadar 2026 guide + Cyclist Tour 2026 guide (Aug 2026)'),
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

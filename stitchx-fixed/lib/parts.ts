// Fixed vocabulary for what is on a bike and what happened to it in the race.
// The same keys on every record are what make bikes comparable across teams and events.

export const PART_FIELDS = [
  { key: 'groupset', label: 'Groupset', placeholder: 'e.g. 12-speed electronic' },
  { key: 'chain', label: 'Chain', placeholder: 'model or code' },
  { key: 'cassette', label: 'Cassette', placeholder: 'e.g. 11-34' },
  { key: 'chainrings', label: 'Chainrings', placeholder: 'e.g. 54/40' },
  { key: 'crankset', label: 'Crankset and length', placeholder: 'e.g. 170 mm' },
  { key: 'power_meter', label: 'Power meter', placeholder: 'crank, spider or pedal' },
  { key: 'wheels', label: 'Wheels', placeholder: 'model, rim depth' },
  { key: 'tyres', label: 'Tyres', placeholder: 'model, width' },
  { key: 'tyre_type', label: 'Tyre type', placeholder: 'tubeless, tubular, clincher' },
  { key: 'pressure_front_bar', label: 'Front pressure (bar)', placeholder: 'e.g. 4.8' },
  { key: 'pressure_rear_bar', label: 'Rear pressure (bar)', placeholder: 'e.g. 5.0' },
  { key: 'bar_stem', label: 'Bar and stem', placeholder: 'integrated or separate' },
  { key: 'saddle', label: 'Saddle', placeholder: 'model' },
  { key: 'bike_mass_kg', label: 'Bike mass (kg)', placeholder: 'e.g. 6.9' },
] as const

export type PartKey = (typeof PART_FIELDS)[number]['key']
export type BikeParts = Partial<Record<PartKey, string>>

export const MECHANICALS = [
  { key: 'puncture', label: 'Puncture' },
  { key: 'chain_drop', label: 'Chain drop' },
  { key: 'shifting', label: 'Shifting problem' },
  { key: 'brake', label: 'Brake problem' },
  { key: 'broken_part', label: 'Broken part' },
  { key: 'wheel_change', label: 'Wheel change' },
  { key: 'bike_change', label: 'Bike change' },
  { key: 'crash', label: 'Crash' },
] as const

export type MechanicalKey = (typeof MECHANICALS)[number]['key']

export interface RaceOutcome {
  status: 'finished' | 'dnf' | 'dns'
  mechanicals: MechanicalKey[]
  parts_replaced: string
  notes: string
  recorded_at: string
}

export const partsSummary = (p?: BikeParts | null) =>
  p ? PART_FIELDS.filter(f => p[f.key]).map(f => `${f.label}: ${p[f.key]}`).join('; ') : ''

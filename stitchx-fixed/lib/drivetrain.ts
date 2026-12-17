// Drivetrain efficiency from the US sports-engineering lab's bench work (2023-2025):
// efficiency % = 99.1 - 16.3 x (cadence_rpm^0.3 / drive_torque_Nm), fitted on 42:17 after 1.3 h of chain time (R2 0.998),
// valid for about 200-500 W at 60-110 rpm. Wax plateau efficiencies are bench results in clean lab conditions.

export const DRIVETRAIN_FIT = { intercept: 99.1, slope: -16.3, ratio: '42:17', minW: 200, maxW: 500, minRpm: 60, maxRpm: 110 }

export interface Lubricant {
  id: string
  label: string
  plateauEff: number | null   // % on the bench; null = not bench-tested, use the fit
  meltC?: number
}

export const LUBRICANTS: Lubricant[] = [
  { id: 'fit', label: 'Freshly lubricated (bench fit)', plateauEff: null },
  { id: 'alpha_olefin_wax', label: 'Alpha-olefin wax', plateauEff: 98.0, meltC: 62.6 },
  { id: 'lab_blend_wax', label: 'Wax blend', plateauEff: 97.8, meltC: 60.1 },
  { id: 'paraffin_wax', label: 'Paraffin wax', plateauEff: 97.5, meltC: 67 },
  { id: 'plant_wax', label: 'Natural plant wax', plateauEff: 97.5, meltC: 66 },
  { id: 'low_melt_wax', label: 'Low-melting wax', plateauEff: 97.6, meltC: 51.1 },
  { id: 'microcrystalline_wax', label: 'High-melting microcrystalline wax', plateauEff: 97.1, meltC: 79.1 },
]

export interface DrivetrainEntry {
  lubricant: string
  chainHours: number | null
  powerW: number
  cadenceRpm: number
  efficiencyPct: number
  wattsLost: number
  outsideFit: boolean
}

export function estimateDrivetrain(lubricantId: string, powerW: number, cadenceRpm: number, chainHours: number | null): DrivetrainEntry {
  const torque = powerW / ((2 * Math.PI * cadenceRpm) / 60)
  const lub = LUBRICANTS.find(l => l.id === lubricantId) ?? LUBRICANTS[0]
  const fitEff = DRIVETRAIN_FIT.intercept + DRIVETRAIN_FIT.slope * (Math.pow(cadenceRpm, 0.3) / torque)
  const eff = lub.plateauEff ?? fitEff
  const outsideFit = powerW < DRIVETRAIN_FIT.minW || powerW > DRIVETRAIN_FIT.maxW || cadenceRpm < DRIVETRAIN_FIT.minRpm || cadenceRpm > DRIVETRAIN_FIT.maxRpm
  return {
    lubricant: lub.id,
    chainHours,
    powerW,
    cadenceRpm,
    efficiencyPct: Math.round(eff * 10) / 10,
    wattsLost: Math.round(powerW * (1 - eff / 100) * 10) / 10,
    outsideFit: lub.plateauEff == null && outsideFit,
  }
}

'use client'

import type { SavedInspection, CheckResult } from './types'
import { supabase } from './supabase'
import { partsSummary, type RaceOutcome } from './parts'

const STORAGE_KEY = 'stitchx_inspections'

export function getLocalInspections(): SavedInspection[] {
  if (typeof window === 'undefined') return []
  try {
    const rows: SavedInspection[] = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
    // Rows saved before sync existed have no local_id: give them one so they can sync once.
    return rows.map((r, i) => (r.local_id ? r : { ...r, local_id: `legacy-${r.created_at}-${i}` }))
  } catch {
    return []
  }
}

export function setLocalInspections(rows: SavedInspection[]): void {
  if (typeof window === 'undefined') return
  localStorage.setItem(STORAGE_KEY, JSON.stringify(rows))
}

export function saveInspection(inspection: SavedInspection): void {
  const rows = getLocalInspections()
  rows.unshift(inspection)
  setLocalInspections(rows)
}

// Adds or changes the race outcome of a saved inspection; it is sent to the cloud on the next sync.
export function setInspectionOutcome(localId: string, outcome: RaceOutcome): void {
  setLocalInspections(getLocalInspections().map(r => (r.local_id === localId ? { ...r, outcome, _synced: false } : r)))
}

export function newLocalId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

// Sends every not-yet-synced inspection to Supabase for the signed-in official.
// Row Level Security keeps each official's rows private; without a session nothing is sent.
// Returns how many rows were synced, or null when nobody is signed in.
export async function syncPendingInspections(): Promise<number | null> {
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) return null
  const rows = getLocalInspections()
  const pending = rows.filter(r => !r._synced)
  if (!pending.length) return 0
  const payload = pending.map(r => ({
    local_id: r.local_id,
    event_name: r.event_name,
    bike_tag: r.bike_tag,
    rider: r.rider,
    bib: r.bib,
    team: r.team,
    bike_brand: r.bike_brand,
    frame_model: r.frame_model,
    frame_serial: r.frame_serial ?? null,
    transponder: r.transponder ?? null,
    overall_result: r.overall_result,
    checks: r.checks,
    notes: r.notes,
    drivetrain: r.drivetrain ?? null,
    parts: r.parts ?? null,
    outcome: r.outcome ?? null,
    created_at: r.created_at,
  }))
  const { error } = await supabase.from('inspections').upsert(payload, { onConflict: 'user_id,local_id' })
  if (error) throw error
  const done = new Set(pending.map(r => r.local_id))
  setLocalInspections(rows.map(r => (done.has(r.local_id) ? { ...r, _synced: true } : r)))
  return pending.length
}

export function deriveOverallResult(checks: CheckResult[]): 'PASS' | 'WARNING' | 'FAIL' {
  if (checks.some(c => c.result === 'FAIL')) return 'FAIL'
  if (checks.some(c => c.result === 'WARNING')) return 'WARNING'
  return 'PASS'
}

export function exportInspectionsCSV(): void {
  const rows = getLocalInspections()
  
  if (!rows.length) {
    alert('No inspections to export')
    return
  }

  const headers = [
    'created_at', 'event_name', 'rider', 'bib', 'team',
    'bike_tag', 'bike_brand', 'frame_model', 'overall_result', 'notes', 'lubricant', 'chain_hours', 'drivetrain_watts_lost', 'parts', 'race_status', 'mechanicals', 'parts_replaced', 'synced'
  ]

  const escapeCSV = (value: unknown): string => {
    const str = String(value == null ? '' : value)
    if (str.includes('"') || str.includes(',') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`
    }
    return str
  }

  const lines = [
    headers.join(','),
    ...rows.map(row =>
      [
        row.created_at,
        row.event_name,
        row.rider,
        row.bib,
        row.team,
        row.bike_tag,
        row.bike_brand,
        row.frame_model,
        row.overall_result,
        row.notes,
        row.drivetrain?.lubricant ?? '',
        row.drivetrain?.chainHours ?? '',
        row.drivetrain?.wattsLost ?? '',
        partsSummary(row.parts),
        row.outcome?.status ?? '',
        (row.outcome?.mechanicals ?? []).join(' '),
        row.outcome?.parts_replaced ?? '',
        row._synced === true ? 'yes' : 'no'
      ].map(escapeCSV).join(',')
    )
  ]

  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' })
  downloadBlob(`stitchx_inspections_${Date.now()}.csv`, blob)
}

export function exportInspectionsJSON(): void {
  const rows = getLocalInspections()

  if (!rows.length) {
    alert('No inspections to export')
    return
  }

  const payload = {
    exported_at: new Date().toISOString(),
    count: rows.length,
    inspections: rows
  }

  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
  downloadBlob(`stitchx_inspections_backup_${Date.now()}.json`, blob)
}

export function exportSingleInspectionJSON(
  bike: { tagId: string; rider: string; bib: string; team: string; bikeBrand: string; frameModel: string },
  inspection: { checks: CheckResult[]; notes: string; overall_result: string },
  event: { name: string } | null
): void {
  const payload = {
    bike,
    inspection,
    event,
    exported_at: new Date().toISOString()
  }
  
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
  downloadBlob(`inspection_${bike.bib}_${Date.now()}.json`, blob)
}

function downloadBlob(filename: string, blob: Blob): void {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}

'use client'

import { useEffect, useState } from 'react'
import { checkFrame, checkWheels, type UciResult } from '@/lib/uci-approval'

// Shown under "Frame approved" and "Wheels approved": what the UCI lists say about this bike.
export function UciApprovalHint({ kind, brand, model, wheels }: { kind: 'frame' | 'wheels'; brand?: string; model?: string; wheels?: string }) {
  const [res, setRes] = useState<UciResult | null>(null)
  const [err, setErr] = useState(false)
  useEffect(() => {
    let live = true
    const p = kind === 'frame' ? checkFrame(brand ?? '', model ?? '') : checkWheels(wheels ?? '')
    p.then(r => live && setRes(r)).catch(() => live && setErr(true))
    return () => { live = false }
  }, [kind, brand, model, wheels])

  if (err) return <p className="text-xs text-muted-foreground mt-2">UCI list could not be loaded; check the label on the bike.</p>
  if (!res) return <p className="text-xs text-muted-foreground mt-2">Checking the UCI list…</p>
  const what = kind === 'frame' ? `${brand} ${model}`.trim() : wheels
  const v = `UCI ${kind === 'frame' ? 'frameset' : 'wheel'} list ${res.version}`
  if (res.status === 'no-input') return <p className="text-xs text-muted-foreground mt-2">Enter the {kind === 'frame' ? 'frame' : 'wheel model in Parts'} to check it against the {v}.</p>
  if (res.status === 'found') {
    const m = res.matches[0]
    return (
      <p className="text-xs mt-2">
        <span className="text-stitchx-green font-semibold">In the {v}:</span>{' '}
        {m.name} ({m.detail}), approved {m.approved}{m.code ? `, code ${m.code}` : ''}
        {res.matches.length > 1 ? ` and ${res.matches.length - 1} similar` : ''}. Check the approval label matches.
      </p>
    )
  }
  if (res.status === 'brand-only') return (
    <p className="text-xs mt-2">
      <span className="text-stitchx-gold font-semibold">Brand found, model not matched:</span> {what}. The {v} has {res.brandCount} models from this brand; enter the exact model, or check the label (newer models may not be in this version).
    </p>
  )
  return <p className="text-xs mt-2"><span className="text-stitchx-gold font-semibold">Not in the {v}:</span> {what}. Check the approval label on the bike.</p>
}

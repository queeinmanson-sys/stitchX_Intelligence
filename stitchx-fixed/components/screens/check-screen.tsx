'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { useInspection } from '@/components/inspection-context'
import { useToast } from '@/components/stitchx-toast'
import { CHECK_SECTIONS } from '@/lib/data'
import { cn } from '@/lib/utils'
import type { CheckResult } from '@/lib/types'
import { LUBRICANTS, estimateDrivetrain } from '@/lib/drivetrain'
import { PART_FIELDS } from '@/lib/parts'
import { UciApprovalHint } from '@/components/uci-approval-hint'

const RESULT_OPTIONS: CheckResult['result'][] = ['PASS', 'WARNING', 'FAIL', 'SKIP']

export function CheckScreen() {
  const { currentBike, inspectionDraft, updateCheck, updateNotes, updateDrivetrain, updateParts, markPhotoAdded, completeInspection, setScreen } = useInspection()
  const toast = useToast()
  
  const [notes, setNotes] = useState(inspectionDraft?.notes || '')
  const [photoConfirmed, setPhotoConfirmed] = useState(inspectionDraft?.photoAdded || false)
  const [lubricant, setLubricant] = useState(inspectionDraft?.drivetrain?.lubricant ?? '')
  const [chainHours, setChainHours] = useState(inspectionDraft?.drivetrain?.chainHours?.toString() ?? '')
  const [powerW, setPowerW] = useState(inspectionDraft?.drivetrain?.powerW ?? 300)
  const [cadence, setCadence] = useState(inspectionDraft?.drivetrain?.cadenceRpm ?? 90)

  if (!inspectionDraft) {
    return (
      <div className="text-center text-muted-foreground py-8">
        No inspection in progress
      </div>
    )
  }

  const getCheckResult = (code: string): CheckResult['result'] => {
    return inspectionDraft.checks.find(c => c.code === code)?.result || 'SKIP'
  }

  const handleNotesChange = (value: string) => {
    setNotes(value)
    updateNotes(value)
  }

  const drivetrain = lubricant
    ? estimateDrivetrain(lubricant, powerW, cadence, chainHours.trim() === '' ? null : Number(chainHours))
    : null

  const handleDrivetrain = (next: { lubricant?: string; chainHours?: string; powerW?: number; cadence?: number }) => {
    const lub = next.lubricant ?? lubricant
    const hrs = next.chainHours ?? chainHours
    const p = next.powerW ?? powerW
    const c = next.cadence ?? cadence
    if (next.lubricant !== undefined) setLubricant(next.lubricant)
    if (next.chainHours !== undefined) setChainHours(next.chainHours)
    if (next.powerW !== undefined) setPowerW(next.powerW)
    if (next.cadence !== undefined) setCadence(next.cadence)
    updateDrivetrain(lub ? estimateDrivetrain(lub, p, c, hrs.trim() === '' ? null : Number(hrs)) : null)
  }

  const handlePhotoConfirm = () => {
    setPhotoConfirmed(true)
    markPhotoAdded()
    toast('Photo marked as added')
  }

  const handleComplete = () => {
    updateNotes(notes)
    completeInspection()
    toast('Inspection complete - review summary')
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="font-semibold text-lg">Compliance Check</h3>
          <p className="text-sm text-muted-foreground">Complete all checklist items</p>
        </div>
      </div>

      {/* Checklist sections */}
      <div className="space-y-4">
        {CHECK_SECTIONS.map(section => (
          <div key={section.section} className="space-y-2">
            <h4 className="font-semibold text-foreground">{section.section}</h4>
            {section.items.map(item => {
              const currentResult = getCheckResult(item.code)
              return (
                <div
                  key={item.code}
                  className="p-3 border border-border rounded-2xl bg-secondary"
                >
                  <div className="flex items-center justify-between gap-4 flex-wrap">
                    <span className="font-medium">{item.label}</span>
                    <div className="flex gap-1">
                      {RESULT_OPTIONS.map(result => (
                        <button
                          key={result}
                          onClick={() => updateCheck(item.code, result)}
                          className={cn(
                            'px-2.5 py-1.5 rounded-full text-xs font-semibold border transition-all',
                            currentResult === result
                              ? result === 'PASS'
                                ? 'bg-stitchx-green/20 text-stitchx-green border-stitchx-green/50'
                                : result === 'WARNING'
                                  ? 'bg-stitchx-gold/20 text-stitchx-gold border-stitchx-gold/50'
                                  : result === 'FAIL'
                                    ? 'bg-stitchx-red/20 text-stitchx-red border-stitchx-red/50'
                                    : 'bg-stitchx-blue/20 text-stitchx-blue border-stitchx-blue/50'
                              : 'bg-card border-border text-muted-foreground hover:border-muted-foreground/50'
                          )}
                        >
                          {result}
                        </button>
                      ))}
                    </div>
                  </div>
                  {item.code === 'frame_approved' && (
                    <UciApprovalHint kind="frame" brand={currentBike?.bikeBrand} model={currentBike?.frameModel} />
                  )}
                  {item.code === 'wheels_approved' && (
                    <UciApprovalHint kind="wheels" wheels={inspectionDraft?.parts?.wheels} />
                  )}
                </div>
              )
            })}
          </div>
        ))}
      </div>

      {/* Parts on this bike */}
      <div className="space-y-3 p-4 border border-border rounded-2xl bg-secondary">
        <div>
          <h4 className="font-semibold text-foreground">Parts on this bike</h4>
          <p className="text-sm text-muted-foreground">Fill in what you can see. The same fields on every bike make teams and events comparable.</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {PART_FIELDS.map(f => (
            <label key={f.key} className="block space-y-1">
              <span className="block text-xs text-muted-foreground uppercase tracking-wider">{f.label}</span>
              <input
                type="text"
                value={inspectionDraft?.parts?.[f.key] ?? ''}
                onChange={(e) => updateParts({ ...(inspectionDraft?.parts ?? {}), [f.key]: e.target.value })}
                placeholder={f.placeholder}
                className="w-full bg-card border border-border text-foreground px-3 py-2 rounded-xl outline-none focus:ring-2 focus:ring-primary"
              />
            </label>
          ))}
        </div>
      </div>

      {/* Drivetrain */}
      <div className="space-y-3 p-4 border border-border rounded-2xl bg-secondary">
        <div>
          <h4 className="font-semibold text-foreground">Drivetrain</h4>
          <p className="text-sm text-muted-foreground">Record the chain lubricant and see the watts the drivetrain is likely costing the rider.</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block space-y-1">
            <span className="block text-xs text-muted-foreground uppercase tracking-wider">Chain lubricant</span>
            <select
              value={lubricant}
              onChange={(e) => handleDrivetrain({ lubricant: e.target.value })}
              className="w-full bg-card border border-border text-foreground px-3 py-2 rounded-xl outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="">Not recorded</option>
              {LUBRICANTS.map(l => (
                <option key={l.id} value={l.id}>{l.label}</option>
              ))}
            </select>
          </label>
          <label className="block space-y-1">
            <span className="block text-xs text-muted-foreground uppercase tracking-wider">Chain hours since lubrication</span>
            <input
              type="number"
              min={0}
              step={0.5}
              value={chainHours}
              onChange={(e) => handleDrivetrain({ chainHours: e.target.value })}
              placeholder="e.g. 12"
              className="w-full bg-card border border-border text-foreground px-3 py-2 rounded-xl outline-none focus:ring-2 focus:ring-primary"
            />
          </label>
          <label className="block space-y-1">
            <span className="block text-xs text-muted-foreground uppercase tracking-wider">Rider power: {powerW} W</span>
            <input type="range" min={100} max={600} step={10} value={powerW} onChange={(e) => handleDrivetrain({ powerW: Number(e.target.value) })} className="w-full" />
          </label>
          <label className="block space-y-1">
            <span className="block text-xs text-muted-foreground uppercase tracking-wider">Cadence: {cadence} rpm</span>
            <input type="range" min={60} max={110} step={5} value={cadence} onChange={(e) => handleDrivetrain({ cadence: Number(e.target.value) })} className="w-full" />
          </label>
        </div>
        {drivetrain ? (
          <p className="text-sm">
            About <span className="font-semibold">{drivetrain.efficiencyPct.toFixed(1)} %</span> drivetrain efficiency:
            {' '}<span className="font-semibold">{drivetrain.wattsLost.toFixed(1)} W</span> of {powerW} W lost before the wheel.
            {drivetrain.outsideFit && <span className="text-muted-foreground"> Outside the bench-tested range (200–500 W, 60–110 rpm): an estimate.</span>}
          </p>
        ) : (
          <p className="text-sm text-muted-foreground">Choose a lubricant to estimate drivetrain losses.</p>
        )}
        <p className="text-xs text-muted-foreground">Bench results in clean lab conditions; dirt and wear raise the losses.</p>
      </div>

      {/* Notes */}
      <label className="block space-y-2">
        <span className="block text-xs text-muted-foreground uppercase tracking-wider">Inspection notes</span>
        <textarea
          value={notes}
          onChange={(e) => handleNotesChange(e.target.value)}
          placeholder="Add technical notes, concerns or follow-up..."
          rows={4}
          className="w-full bg-secondary border border-border text-foreground px-3 py-3 rounded-xl outline-none focus:ring-2 focus:ring-primary resize-y min-h-[100px]"
        />
      </label>

      {/* Photo evidence */}
      <label className="block space-y-2">
        <span className="block text-xs text-muted-foreground uppercase tracking-wider">Photo evidence</span>
        <input
          type="file"
          accept="image/*"
          className="w-full bg-secondary border border-border text-foreground px-3 py-3 rounded-xl outline-none"
        />
      </label>

      <div className="flex items-center gap-3">
        <Button
          onClick={handlePhotoConfirm}
          variant="outline"
          className="border-border"
          disabled={photoConfirmed}
        >
          {photoConfirmed ? 'Photo Confirmed' : 'Confirm Photo Added'}
        </Button>
        <span className="text-sm text-muted-foreground">
          {photoConfirmed ? 'Photo confirmed' : 'No photo attached'}
        </span>
      </div>

      <div className="flex gap-3">
        <Button
          onClick={() => setScreen('profile')}
          variant="outline"
          className="border-border"
        >
          Back
        </Button>
        <Button
          onClick={handleComplete}
          className="bg-gradient-to-b from-primary to-primary/80 text-primary-foreground font-bold px-6"
        >
          Complete Inspection
        </Button>
      </div>
    </div>
  )
}

// Built-in insights used when the hosted intelligence backend cannot be reached.
// Race numbers move on a simple clock-based simulation of the app's demo stage; the officials view
// summarises the inspections saved on this device. Same block shape as the backend: { label, accent, line1, line2 }.

import { GC_RIDERS, INITIAL_STAGE_STATE, SOCIAL_POSTS } from './data'
import { getLocalInspections } from './inspection-store'

type Mode = 'live' | 'fan' | 'officials'
interface Block { label: string; accent: string; line1: string; line2: string }

const START = Date.now()

function raceState() {
  // Demo race runs 10x real time so the numbers visibly move; after the finish it holds
  // for 5 simulated minutes, then starts again from the first position.
  const kmPerSec = INITIAL_STAGE_STATE.avgSpeed / 3600
  const raceSec = INITIAL_STAGE_STATE.kmToGo / kmPerSec + 300
  const simSec = (((Date.now() - START) / 1000) * 10) % raceSec
  const kmToGo = Math.max(0, INITIAL_STAGE_STATE.kmToGo - simSec * kmPerSec)
  const covered = INITIAL_STAGE_STATE.kmToGo - kmToGo
  // Chase closes about 2.2 s per km.
  const gapSec = Math.max(0, Math.round(INITIAL_STAGE_STATE.gapSec - covered * 2.2))
  return { kmToGo, gapSec, covered }
}

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

export function localInsights(mode: Mode): Record<string, Block> {
  const { kmToGo, gapSec, covered } = raceState()
  const leader = GC_RIDERS[0]
  const second = GC_RIDERS[1]
  const kmLeft = kmToGo.toFixed(1)
  const catchKm = gapSec > 0 ? Math.max(0, kmToGo - gapSec / 2.2) : 0
  const breakSurvives = gapSec / 2.2 > kmToGo

  if (mode === 'officials') {
    const rows = getLocalInspections()
    const pass = rows.filter(r => r.overall_result === 'PASS').length
    const warn = rows.filter(r => r.overall_result === 'WARNING').length
    const fail = rows.filter(r => r.overall_result === 'FAIL').length
    const pending = rows.filter(r => !r._synced).length
    const dt = rows.map(r => r.drivetrain?.wattsLost).filter((w): w is number => typeof w === 'number')
    const avgLoss = dt.length ? (dt.reduce((a, b) => a + b, 0) / dt.length).toFixed(1) : null
    return {
      inspections: {
        label: 'INSPECTIONS ON THIS DEVICE',
        accent: fail ? 'red' : 'green',
        line1: rows.length ? `${rows.length} saved: ${pass} pass, ${warn} warning, ${fail} fail` : 'No inspections saved yet',
        line2: rows.length ? (pending ? `${pending} not yet saved to the cloud` : 'All saved to the cloud') : 'Start with Event, then scan a bike tag',
      },
      outcomes: (() => {
        const withOutcome = rows.filter(r => r.outcome)
        const mech = withOutcome.reduce((n, r) => n + (r.outcome?.mechanicals.length ?? 0), 0)
        return {
          label: 'RACE OUTCOMES',
          accent: mech ? 'red' : 'blue',
          line1: withOutcome.length ? `${withOutcome.length} of ${rows.length} bikes have an outcome · ${mech} mechanicals` : 'No race outcomes recorded yet',
          line2: 'Add them after the race from Recent Inspections',
        }
      })(),
      drivetrain: {
        label: 'DRIVETRAIN',
        accent: 'blue',
        line1: avgLoss ? `Average estimated loss ${avgLoss} W across ${dt.length} bikes` : 'No drivetrain readings yet',
        line2: 'From the Drivetrain card on the Check screen',
      },
      timing: {
        label: 'TIMING POINT',
        accent: 'yellow',
        line1: `${kmLeft} km to go · race passing km ${(INITIAL_STAGE_STATE.kmMarker + covered).toFixed(0)}`,
        line2: 'Plan finish-line checks for the top 5 on GC',
      },
    }
  }

  if (mode === 'fan') {
    const post = SOCIAL_POSTS[Math.floor(Date.now() / 15000) % SOCIAL_POSTS.length]
    return {
      question: {
        label: 'WILL THE BREAK SURVIVE?',
        accent: breakSurvives ? 'green' : 'red',
        line1: breakSurvives ? 'Yes, on current pace the break stays clear' : `Likely caught with about ${catchKm.toFixed(1)} km to go`,
        line2: `Gap ${clock(gapSec)} with ${kmLeft} km left; the chase takes about 2 s per km`,
      },
      watch: {
        label: 'WHO TO WATCH',
        accent: 'yellow',
        line1: `${leader.name} (${leader.team})`,
        line2: leader.status,
      },
      feed: { label: post.src.toUpperCase(), accent: 'blue', line1: post.msg, line2: '' },
    }
  }

  return {
    gap: {
      label: 'BREAKAWAY GAP',
      accent: gapSec < 45 ? 'red' : 'yellow',
      line1: `${clock(gapSec)} with ${kmLeft} km to go`,
      line2: breakSurvives ? 'Break holding: chase not closing fast enough' : `Catch expected around ${catchKm.toFixed(1)} km to go`,
    },
    gc: {
      label: 'GC',
      accent: 'blue',
      line1: `${leader.name} leads ${second.name} by ${second.gap.replace('+', '')}`,
      line2: `${leader.power} · ${leader.cadence}`,
    },
    next: {
      label: 'NEXT',
      accent: 'green',
      line1: kmToGo > 10 ? 'Final climb approaching: expect GC attacks' : 'Final kilometres: positioning for the finish',
      line2: 'Built-in race model (live feed offline)',
    },
  }
}

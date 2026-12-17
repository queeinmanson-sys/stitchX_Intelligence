'use client'

import { Fragment, useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

// Private performance views for signed-in officials. Data comes from the Supabase table
// performance_datasets (readable only when signed in); nothing here is bundled into the public page.

type Row = Record<string, string | number>
type Sets = Record<string, Row[]>

const RIDER_TYPES = ['Sprint-leaning', 'All-round', 'Endurance-leaning']

function Card({ title, sub, children }: { title: string; sub?: string; children: React.ReactNode }) {
  return (
    <div className="bg-card border border-border rounded-3xl p-6 shadow-lg space-y-4">
      <div>
        <h3 className="font-semibold text-lg">{title}</h3>
        {sub && <p className="text-sm text-muted-foreground">{sub}</p>}
      </div>
      {children}
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-border bg-secondary/40 p-4">
      <div className="text-2xl font-bold">{value}</div>
      <div className="text-xs text-muted-foreground uppercase tracking-wider mt-1">{label}</div>
    </div>
  )
}

function Bar({ value, max }: { value: number; max: number }) {
  return (
    <div className="h-2 rounded-full bg-secondary w-full">
      <div className="h-2 rounded-full bg-primary" style={{ width: `${Math.max(2, (value / max) * 100)}%` }} />
    </div>
  )
}

export function PerformancePane() {
  const [sets, setSets] = useState<Sets | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [mass, setMass] = useState<55 | 65 | 75>(65)

  useEffect(() => {
    supabase
      .from('performance_datasets')
      .select('id, rows')
      .then(({ data, error }) => {
        if (error) return setError(error.message)
        const out: Sets = {}
        for (const d of data ?? []) out[d.id as string] = d.rows as Row[]
        setSets(out)
      })
  }, [])

  if (error) return <Card title="Performance">{<p className="text-sm text-destructive">Could not load performance data: {error}</p>}</Card>
  if (!sets) return <Card title="Performance"><p className="text-sm text-muted-foreground">Loading…</p></Card>
  if (!sets.rider_summary?.length) {
    return (
      <Card title="Performance" sub="No data loaded yet">
        <p className="text-sm text-muted-foreground">Run the private performance data SQL in the Supabase SQL Editor to fill this page.</p>
      </Card>
    )
  }

  const s = sets.rider_summary[0]
  const groups = sets.rider_groups ?? []
  const profile = sets.rider_profile ?? []
  const yearly = sets.rider_yearly ?? []
  const stages = sets.trainer_stages ?? []
  const segments = sets.trainer_segments ?? []

  const durations = Array.from(new Set(profile.map(p => `${p.order}|${p.duration}`)))
    .sort((a, b) => Number(a.split('|')[0]) - Number(b.split('|')[0]))
    .map(d => d.split('|')[1])
  const profileFor = (group: string, duration: string) =>
    profile.find(p => p.group === group && p.duration === duration)?.median as number | undefined

  const totalMin = stages.reduce((a, r) => a + Number(r.minutes), 0)
  const peakKey = `peak_w_${mass}` as const
  const maxWkg = Math.max(...segments.map(r => Number(r.wkg)), 1)

  return (
    <div className="space-y-4">
      <Card title="Rider twin: group view" sub={`${s.riders} riders · ${Number(s.races).toLocaleString()} races · ${s.first} to ${s.last}. Group results only; no individual riders shown.`}>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <Stat label="Median race distance" value={`${s.median_dist_km} km`} />
          <Stat label="Median race power" value={`${s.median_race_wkg} W/kg`} />
          <Stat label="Median average HR" value={`${s.median_hr_avg} bpm`} />
          <Stat label="Median best 20 min" value={`${groups.find(g => g.group === 'All riders')?.best_20min ?? '–'} W/kg`} />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-xs text-muted-foreground uppercase tracking-wider">
              <tr className="text-left">
                <th className="py-2 pr-4">Best power (median, W/kg)</th>
                {durations.map(d => <th key={d} className="py-2 pr-4 text-right">{d}</th>)}
              </tr>
            </thead>
            <tbody>
              {['All riders', ...RIDER_TYPES].map(g => (
                <tr key={g} className="border-t border-border">
                  <td className="py-2 pr-4 font-medium">{g}</td>
                  {durations.map(d => <td key={d} className="py-2 pr-4 text-right tabular-nums">{profileFor(g, d)?.toFixed(2) ?? '–'}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-xs text-muted-foreground uppercase tracking-wider">
              <tr className="text-left">
                <th className="py-2 pr-4">Group</th><th className="py-2 pr-4 text-right">Riders</th><th className="py-2 pr-4 text-right">Races</th>
                <th className="py-2 pr-4 text-right">15 s</th><th className="py-2 pr-4 text-right">5 min</th><th className="py-2 pr-4 text-right">20 min</th>
              </tr>
            </thead>
            <tbody>
              {groups.filter(g => g.group !== 'All riders').map(g => (
                <tr key={`${g.grouping}-${g.group}`} className="border-t border-border">
                  <td className="py-2 pr-4"><span className="text-muted-foreground">{g.grouping}: </span>{g.group}</td>
                  <td className="py-2 pr-4 text-right tabular-nums">{g.riders}</td>
                  <td className="py-2 pr-4 text-right tabular-nums">{Number(g.races).toLocaleString()}</td>
                  <td className="py-2 pr-4 text-right tabular-nums">{g.best_15s}</td>
                  <td className="py-2 pr-4 text-right tabular-nums">{g.best_5min}</td>
                  <td className="py-2 pr-4 text-right tabular-nums">{g.best_20min}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {yearly.length > 0 && (
          <div className="space-y-2">
            <div className="text-xs text-muted-foreground uppercase tracking-wider">Median best 20 min by year (W/kg)</div>
            {yearly.map(y => (
              <div key={String(y.year)} className="grid grid-cols-[48px_1fr_90px] items-center gap-3 text-sm">
                <span>{y.year}</span>
                <Bar value={Number(y.median_best20)} max={6} />
                <span className="text-right tabular-nums">{y.median_best20} <span className="text-muted-foreground">({y.riders})</span></span>
              </div>
            ))}
            <p className="text-xs text-muted-foreground">Years with fewer than 3 riders are left out.</p>
          </div>
        )}
      </Card>

      <Card title="Trainer homologation test" sub={`${segments.length} segments · ${totalMin} min a run · three stages`}>
        <div className="flex gap-2">
          {([55, 65, 75] as const).map(m => (
            <button key={m} type="button" onClick={() => setMass(m)}
              className={m === mass ? 'px-3 py-1.5 rounded-full text-sm font-semibold bg-primary text-primary-foreground' : 'px-3 py-1.5 rounded-full text-sm border border-border text-muted-foreground'}>
              {m} kg rider
            </button>
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {stages.map(st => (
            <div key={String(st.stage)} className="rounded-2xl border border-border bg-secondary/40 p-4">
              <div className="font-semibold">{st.stage}</div>
              <div className="text-sm text-muted-foreground">{st.segments} segments · {st.minutes} min</div>
              <div className="text-sm mt-2">Peak {st.peak_wkg} W/kg = <span className="font-semibold">{Number(st[peakKey]).toLocaleString()} W</span></div>
            </div>
          ))}
        </div>
        <div className="space-y-1 max-h-80 overflow-y-auto pr-2">
          {segments.map(seg => (
            <div key={String(seg.seq)} className="grid grid-cols-[70px_1fr_120px_80px] items-center gap-3 text-sm">
              <span className="text-muted-foreground">{String(seg.stage).replace('Stage ', 'S')}{seg.lap ? ` L${seg.lap}` : ''}</span>
              <span className="truncate">{seg.label}</span>
              <Bar value={Number(seg.wkg)} max={maxWkg} />
              <span className="text-right tabular-nums">{Math.round(Number(seg.wkg) * mass)} W</span>
            </div>
          ))}
        </div>
        <p className="text-xs text-muted-foreground">Set power = W/kg × rider mass. Accuracy per segment = (reference rig − trainer) ÷ reference rig. Results from the test logs are below.</p>
      </Card>

      <TrainerResults runs={sets.trainer_runs ?? []} results={sets.trainer_results ?? []} />
    </div>
  )
}

// Trainer accuracy from the test logs: per run, overall error and how many steady segments
// (60 s or longer) stay within the chosen limit. Pass = overall error within the limit AND
// at least 90 % of steady segments within it. The rule is provisional: set it with the UCI.
const LIMITS = [1, 2, 3, 5]
function TrainerResults({ runs, results }: { runs: Row[]; results: Row[] }) {
  const [limit, setLimit] = useState(2)
  const [open, setOpen] = useState<string | null>(null)
  if (!runs.length) {
    return (
      <Card title="Trainer test results" sub="No test logs loaded yet">
        <p className="text-sm text-muted-foreground">Run the private trainer results SQL in the Supabase SQL Editor to fill this table.</p>
      </Card>
    )
  }
  const byRun = new Map<string, Row[]>()
  for (const r of results) byRun.set(String(r.run_id), [...(byRun.get(String(r.run_id)) ?? []), r])
  const rows = runs.map(r => {
    const segs = byRun.get(String(r.run_id)) ?? []
    const steady = segs.filter(x => Number(x.time_s) >= 60)
    const ok = steady.filter(x => Math.abs(Number(x.error_pct)) <= limit).length
    const worst = steady.reduce<Row | null>((w, x) => (!w || Math.abs(Number(x.error_pct)) > Math.abs(Number(w.error_pct)) ? x : w), null)
    const overall = Number(r.overall_error_pct)
    const pass = Math.abs(overall) <= limit && steady.length > 0 && ok / steady.length >= 0.9
    return { r, segs, steady, ok, worst, overall, pass }
  }).sort((a, b) => String(a.r.unit).localeCompare(String(b.r.unit)) || Number(a.r.mass_kg) - Number(b.r.mass_kg))
  const passed = rows.filter(x => x.pass).length
  return (
    <Card title="Trainer test results" sub={`${runs.length} runs from the test logs · ${passed} pass at \u00b1${limit} %`}>
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm text-muted-foreground">Accuracy limit:</span>
        {LIMITS.map(l => (
          <button key={l} type="button" onClick={() => setLimit(l)}
            className={l === limit ? 'px-3 py-1.5 rounded-full text-sm font-semibold bg-primary text-primary-foreground' : 'px-3 py-1.5 rounded-full text-sm border border-border text-muted-foreground'}>
            \u00b1{l} %
          </button>
        ))}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-xs text-muted-foreground uppercase tracking-wider">
            <tr className="text-left">
              <th className="py-2 pr-3">Trainer</th><th className="py-2 pr-3">Test</th><th className="py-2 pr-3 text-right">Rider mass</th>
              <th className="py-2 pr-3 text-right">Overall error</th><th className="py-2 pr-3 text-right">Steady segments within limit</th>
              <th className="py-2 pr-3 text-right">Worst steady segment</th><th className="py-2 pr-3">Result</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ r, segs, steady, ok, worst, overall, pass }) => (
              <Fragment key={String(r.run_id)}>
                <tr className="border-t border-border cursor-pointer" onClick={() => setOpen(open === r.run_id ? null : String(r.run_id))}>
                  <td className="py-2 pr-3 font-medium">{r.unit}</td>
                  <td className="py-2 pr-3 text-muted-foreground">{r.campaign} · {r.date}{r.setup ? ` · ${r.setup}` : ''}</td>
                  <td className="py-2 pr-3 text-right tabular-nums">{r.mass_kg} kg</td>
                  <td className="py-2 pr-3 text-right tabular-nums">{overall > 0 ? '+' : ''}{overall.toFixed(2)} %</td>
                  <td className="py-2 pr-3 text-right tabular-nums">{ok} of {steady.length}</td>
                  <td className="py-2 pr-3 text-right tabular-nums">{worst ? `${Number(worst.error_pct).toFixed(1)} %` : '\u2013'}</td>
                  <td className={pass ? 'py-2 pr-3 font-semibold text-stitchx-green' : 'py-2 pr-3 font-semibold text-stitchx-red'}>{pass ? 'Pass' : 'Fail'}</td>
                </tr>
                {open === r.run_id && (
                  <tr><td colSpan={7} className="pb-3">
                    <div className="rounded-2xl border border-border bg-secondary/40 p-3 text-xs space-y-1">
                      <div className="text-muted-foreground">Largest differences ({segs.length} segments measured; positive = trainer reads low):</div>
                      {[...segs].sort((a, b) => Math.abs(Number(b.error_pct)) - Math.abs(Number(a.error_pct))).slice(0, 6).map(x => (
                        <div key={String(x.seq)} className="grid grid-cols-[1fr_90px_90px_70px] gap-2">
                          <span className="truncate">{x.seq}. {x.label} ({x.time_s} s)</span>
                          <span className="text-right tabular-nums">rig {Math.round(Number(x.rig_w))} W</span>
                          <span className="text-right tabular-nums">trainer {Math.round(Number(x.trainer_w))} W</span>
                          <span className="text-right tabular-nums">{Number(x.error_pct).toFixed(1)} %</span>
                        </div>
                      ))}
                    </div>
                  </td></tr>
                )}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-muted-foreground">Error = (reference rig \u2212 trainer) \u00f7 rig, averaged over each segment after its first 5 s. Pass = overall error within the limit and at least 90 % of steady segments (60 s or longer) within it; short sprints are shown but not scored. This rule is provisional, to be agreed with the UCI. Click a row for its largest differences.</p>
    </Card>
  )
}

'use client'

import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { currentBikes, importStartList, clearStartList, startListTemplate, START_LIST_EVENT } from '@/lib/start-list'
import { downloadText } from '@/lib/csv'

// Load the race's start list (riders, bibs, teams, bike tags) from a CSV in one step.
export function StartListPanel() {
  const [info, setInfo] = useState({ name: '', count: 0, demo: true })
  const [msg, setMsg] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  useEffect(() => {
    const refresh = () => { const c = currentBikes(); setInfo({ name: c.name, count: c.bikes.length, demo: c.demo }) }
    refresh()
    window.addEventListener(START_LIST_EVENT, refresh)
    return () => window.removeEventListener(START_LIST_EVENT, refresh)
  }, [])

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (!f) return
    const r = importStartList(await f.text(), f.name.replace(/\.csv$/i, ''))
    setMsg(r.error ?? `Loaded ${r.count} riders${r.skipped ? `, ${r.skipped} rows skipped` : ''}`)
    e.target.value = ''
  }

  return (
    <div className="bg-card border border-border rounded-3xl p-4 shadow-lg space-y-3">
      <div>
        <h3 className="font-semibold">Start list</h3>
        <p className="text-sm text-muted-foreground">
          {info.demo ? `Using ${info.count} demo bikes. Load the race's start list to inspect real riders.` : `${info.name}: ${info.count} riders.`}
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="secondary" onClick={() => downloadText('stitchx_start_list_template.csv', startListTemplate())}>Download template</Button>
        <Button size="sm" variant="secondary" onClick={() => fileRef.current?.click()}>Load start list</Button>
        {!info.demo && <Button size="sm" variant="ghost" onClick={() => { clearStartList(); setMsg('Back to demo bikes') }}>Use demo bikes</Button>}
        <input ref={fileRef} type="file" accept=".csv,text/csv" className="hidden" onChange={onFile} />
      </div>
      {msg && <p className="text-sm text-muted-foreground">{msg}</p>}
      <p className="text-xs text-muted-foreground">Needed columns: bib, rider, team. Tag, transponder and bike details are optional; without a tag, the bib number works as the tag.</p>
    </div>
  )
}

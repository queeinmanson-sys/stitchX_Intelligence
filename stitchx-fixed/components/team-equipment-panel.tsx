'use client'

import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { allTeams, getImportedTeams, importTeamCSV, templateCSV, clearImportedTeams } from '@/lib/team-equipment'

// Shows which teams' equipment is loaded, and lets an official load a team's own sheet.
export function TeamEquipmentPanel() {
  const [count, setCount] = useState({ all: 0, imported: 0 })
  const [msg, setMsg] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const refresh = () => setCount({ all: allTeams().length, imported: getImportedTeams().length })
  useEffect(refresh, [])

  const download = () => {
    const blob = new Blob([templateCSV()], { type: 'text/csv' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'stitchx_team_equipment_template.csv'
    a.click()
    URL.revokeObjectURL(a.href)
  }

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (!f) return
    const n = importTeamCSV(await f.text())
    setMsg(n ? `Loaded ${n} team${n > 1 ? 's' : ''} from ${f.name}` : 'No teams found: check the file uses the template columns')
    refresh()
    e.target.value = ''
  }

  return (
    <div className="bg-card border border-border rounded-3xl p-4 shadow-lg space-y-3">
      <div>
        <h3 className="font-semibold">Team equipment</h3>
        <p className="text-sm text-muted-foreground">
          {count.all} teams loaded{count.imported ? ` (${count.imported} from team sheets)` : ''}. Scanning a bike fills in its team&apos;s parts; confirm them on the bike.
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="secondary" onClick={download}>Download template</Button>
        <Button size="sm" variant="secondary" onClick={() => fileRef.current?.click()}>Load team sheet</Button>
        {count.imported > 0 && <Button size="sm" variant="ghost" onClick={() => { clearImportedTeams(); refresh(); setMsg('Team sheets removed') }}>Remove sheets</Button>}
        <input ref={fileRef} type="file" accept=".csv,text/csv" className="hidden" onChange={onFile} />
      </div>
      {msg && <p className="text-sm text-muted-foreground">{msg}</p>}
      <p className="text-xs text-muted-foreground">Built-in list: 34 teams racing in 2026 (men&apos;s and women&apos;s), from two public equipment guides, brand level only.</p>
    </div>
  )
}

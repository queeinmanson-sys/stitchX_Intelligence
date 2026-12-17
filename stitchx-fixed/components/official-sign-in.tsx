'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useInspection } from '@/components/inspection-context'

// Officials sign in with a one-time link sent to their email: no passwords to remember or share.
// Signed in: inspections also save to the cloud (each official sees only their own).
// Not signed in: inspections stay on this device, as before.
export function OfficialSignIn() {
  const { signedIn, currentUser, syncState, runSync } = useInspection()
  const [email, setEmail] = useState('')
  const [sending, setSending] = useState(false)
  const [sentTo, setSentTo] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const sendLink = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSending(true)
    try {
      const { error } = await supabase.auth.signInWithOtp({
        email: email.trim(),
        options: { emailRedirectTo: window.location.origin, shouldCreateUser: false },
      })
      if (error) setError(error.message.includes('Signups not allowed') ? 'This email is not registered as an official. Ask the race admin to invite you.' : error.message)
      else setSentTo(email.trim())
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send the link')
    } finally {
      setSending(false)
    }
  }

  if (signedIn) {
    const label =
      syncState === 'syncing' ? 'Saving to cloud…'
      : syncState === 'synced' ? 'All inspections saved to cloud'
      : syncState === 'error' ? 'Cloud save failed: kept on this device'
      : 'Ready'
    return (
      <div className="bg-card border border-border rounded-3xl p-4 shadow-lg space-y-2">
        <div className="text-xs text-muted-foreground uppercase tracking-wider">Signed in as official</div>
        <div className="font-semibold break-all">{currentUser?.email}</div>
        <div className="flex items-center justify-between gap-2">
          <span className={syncState === 'error' ? 'text-sm text-destructive' : 'text-sm text-muted-foreground'}>{label}</span>
          <div className="flex gap-2">
            {syncState === 'error' && <Button size="sm" variant="secondary" onClick={runSync}>Retry</Button>}
            <Button size="sm" variant="ghost" onClick={() => supabase.auth.signOut()}>Sign out</Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-card border border-border rounded-3xl p-4 shadow-lg space-y-3">
      <div>
        <h3 className="font-semibold">Official sign-in</h3>
        <p className="text-sm text-muted-foreground">Sign in to save inspections to the cloud. Without it, they stay on this device.</p>
      </div>
      {sentTo ? (
        <div className="space-y-2">
          <p className="text-sm">Check <span className="font-semibold">{sentTo}</span> and open the sign-in link on this device.</p>
          <Button size="sm" variant="ghost" onClick={() => setSentTo(null)}>Use another email</Button>
        </div>
      ) : (
        <form onSubmit={sendLink} className="space-y-2">
          <Input type="email" required autoComplete="email" placeholder="official@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
          <Button type="submit" size="sm" disabled={sending} className="w-full">{sending ? 'Sending…' : 'Email me a sign-in link'}</Button>
          {error && <p className="text-sm text-destructive">{error}</p>}
        </form>
      )}
    </div>
  )
}

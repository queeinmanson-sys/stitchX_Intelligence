'use client'

import { createContext, useContext, useState, useCallback, useEffect, useRef, type ReactNode } from 'react'
import type { Event, Bike, CheckResult, InspectionDraft, SavedInspection, AppUser, AppProfile } from '@/lib/types'
import { EVENTS, CHECK_SECTIONS } from '@/lib/data'
import { deriveOverallResult, saveInspection as saveToStorage, newLocalId, syncPendingInspections, getLocalInspections } from '@/lib/inspection-store'
import { supabase } from '@/lib/supabase'
import type { DrivetrainEntry } from '@/lib/drivetrain'
import type { BikeParts } from '@/lib/parts'
import { findTeamEquipment } from '@/lib/team-equipment'

type WorkflowScreen = 'login' | 'event' | 'scan' | 'profile' | 'check' | 'save'

interface InspectionContextType {
  // User state
  currentUser: AppUser | null
  currentProfile: AppProfile | null
  
  // Workflow state
  currentScreen: WorkflowScreen
  currentEvent: Event | null
  currentStage: string | null
  currentBike: Bike | null
  inspectionDraft: InspectionDraft | null
  
  // Actions
  setScreen: (screen: WorkflowScreen) => void
  selectEvent: (eventIndex: number, stageIndex: number) => void
  selectBike: (bike: Bike) => void
  updateCheck: (code: string, result: CheckResult['result']) => void
  updateNotes: (notes: string) => void
  updateDrivetrain: (entry: DrivetrainEntry | null) => void
  updateParts: (parts: BikeParts) => void
  markPhotoAdded: () => void
  completeInspection: () => void
  saveCurrentInspection: () => boolean
  resetInspection: () => void
  enableEvaluatorMode: () => void
  syncState: 'local' | 'syncing' | 'synced' | 'error'
  signedIn: boolean
  runSync: () => void
}

const InspectionContext = createContext<InspectionContextType | null>(null)

export function InspectionProvider({ children }: { children: ReactNode }) {
  // User state
  const [currentUser, setCurrentUser] = useState<AppUser | null>(null)
  const [currentProfile, setCurrentProfile] = useState<AppProfile | null>(null)
  
  // Workflow state
  const [currentScreen, setCurrentScreen] = useState<WorkflowScreen>('event')
  const [currentEvent, setCurrentEvent] = useState<Event | null>(null)
  const [currentStage, setCurrentStage] = useState<string | null>(null)
  const [currentBike, setCurrentBike] = useState<Bike | null>(null)
  const [inspectionDraft, setInspectionDraft] = useState<InspectionDraft | null>(null)
  const [syncState, setSyncState] = useState<'local' | 'syncing' | 'synced' | 'error'>('local')

  const [signedIn, setSignedIn] = useState(false)
  const signedInRef = useRef(false)

  const runSync = useCallback(() => {
    setSyncState('syncing')
    syncPendingInspections()
      .then(n => setSyncState(n === null ? 'local' : 'synced'))
      .catch(() => setSyncState('error'))
  }, [])

  // Use the signed-in Supabase account when there is one; otherwise keep the local evaluator.
  useEffect(() => {
    const apply = (session: { user: { id: string; email?: string } } | null) => {
      signedInRef.current = !!session
      setSignedIn(!!session)
      if (session) {
        setCurrentUser({ id: session.user.id, email: session.user.email ?? '' })
        setCurrentProfile({ id: session.user.id, full_name: session.user.email ?? 'Official', role: 'official' })
        runSync()
      } else {
        setCurrentUser({ id: 'evaluator-local-user', email: 'evaluator@local' })
        setCurrentProfile({ id: 'evaluator-local-user', full_name: 'Evaluator', role: 'official' })
        setSyncState('local')
      }
    }
    supabase.auth.getSession().then(({ data }) => apply(data.session))
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => apply(session))
    return () => sub.subscription.unsubscribe()
  }, [runSync])

  // Retry unsynced inspections when the app opens and whenever the browser comes back online.
  useEffect(() => {
    runSync()
    window.addEventListener('online', runSync)
    // Also retry every minute, so inspections saved during an outage go up without a reload.
    const timer = setInterval(() => {
      if (signedInRef.current && getLocalInspections().some(r => !r._synced)) runSync()
    }, 60_000)
    return () => {
      window.removeEventListener('online', runSync)
      clearInterval(timer)
    }
  }, [runSync])

  const enableEvaluatorMode = useCallback(() => {
    // Never replace a signed-in official with the local evaluator.
    if (signedInRef.current) return
    setCurrentUser({
      id: 'evaluator-local-user',
      email: 'evaluator@local'
    })
    setCurrentProfile({
      id: 'evaluator-local-user',
      full_name: 'Evaluator',
      role: 'official'
    })
  }, [])

  const setScreen = useCallback((screen: WorkflowScreen) => {
    setCurrentScreen(screen)
  }, [])

  const selectEvent = useCallback((eventIndex: number, stageIndex: number) => {
    const event = EVENTS[eventIndex] || EVENTS[0]
    setCurrentEvent(event)
    setCurrentStage(event.stages[stageIndex] || event.stages[0])
  }, [])

  const selectBike = useCallback((bike: Bike) => {
    setCurrentBike(bike)
    // Initialize inspection draft with all checks set to SKIP
    const checks: CheckResult[] = CHECK_SECTIONS.flatMap(section =>
      section.items.map(item => ({
        code: item.code,
        result: 'SKIP' as const
      }))
    )
    setInspectionDraft({
      checks,
      notes: '',
      photoAdded: false,
      overall_result: 'PASS',
      created_at: new Date().toISOString(),
      // Start the parts list from the team's season equipment, then what the bike record itself says.
      parts: { ...(findTeamEquipment(bike.team)?.parts ?? {}), ...(bike.groupset ? { groupset: bike.groupset } : {}), ...(bike.wheels ? { wheels: bike.wheels } : {}) }
    })
    setCurrentScreen('profile')
  }, [])

  const updateCheck = useCallback((code: string, result: CheckResult['result']) => {
    setInspectionDraft(draft => {
      if (!draft) return draft
      const updatedChecks = draft.checks.map(c =>
        c.code === code ? { ...c, result } : c
      )
      return {
        ...draft,
        checks: updatedChecks,
        overall_result: deriveOverallResult(updatedChecks)
      }
    })
  }, [])

  const updateNotes = useCallback((notes: string) => {
    setInspectionDraft(draft => {
      if (!draft) return draft
      return { ...draft, notes }
    })
  }, [])

  const updateParts = useCallback((parts: BikeParts) => {
    setInspectionDraft(draft => (draft ? { ...draft, parts } : draft))
  }, [])

  const updateDrivetrain = useCallback((entry: DrivetrainEntry | null) => {
    setInspectionDraft(draft => (draft ? { ...draft, drivetrain: entry } : draft))
  }, [])

  const markPhotoAdded = useCallback(() => {
    setInspectionDraft(draft => {
      if (!draft) return draft
      return { ...draft, photoAdded: true }
    })
  }, [])

  const completeInspection = useCallback(() => {
    if (!inspectionDraft) return
    setInspectionDraft(draft => {
      if (!draft) return draft
      return {
        ...draft,
        overall_result: deriveOverallResult(draft.checks)
      }
    })
    setCurrentScreen('save')
  }, [inspectionDraft])

  const saveCurrentInspection = useCallback((): boolean => {
    if (!currentBike || !inspectionDraft || !currentUser) {
      return false
    }

    const payload: SavedInspection = {
      local_id: newLocalId(),
      user_id: currentUser.id,
      bike_tag: currentBike.tagId,
      rider: currentBike.rider,
      bib: currentBike.bib,
      team: currentBike.team,
      bike_brand: currentBike.bikeBrand,
      frame_model: currentBike.frameModel,
      frame_serial: currentBike.frameSerial,
      transponder: currentBike.transponder,
      overall_result: inspectionDraft.overall_result,
      checks: inspectionDraft.checks,
      notes: inspectionDraft.notes,
      event_name: currentEvent?.name || '',
      created_at: new Date().toISOString(),
      drivetrain: inspectionDraft.drivetrain ?? null,
      parts: inspectionDraft.parts ?? null,
      outcome: null,
      _synced: false
    }

    saveToStorage(payload)
    runSync()
    return true
  }, [currentBike, inspectionDraft, currentUser, currentEvent, runSync])

  const resetInspection = useCallback(() => {
    setCurrentBike(null)
    setInspectionDraft(null)
    setCurrentScreen('scan')
  }, [])

  // Auto-enable evaluator mode on mount
  useState(() => {
    enableEvaluatorMode()
  })

  return (
    <InspectionContext.Provider
      value={{
        currentUser,
        currentProfile,
        currentScreen,
        currentEvent,
        currentStage,
        currentBike,
        inspectionDraft,
        setScreen,
        selectEvent,
        selectBike,
        updateCheck,
        updateNotes,
        updateDrivetrain,
        updateParts,
        markPhotoAdded,
        completeInspection,
        saveCurrentInspection,
        resetInspection,
        enableEvaluatorMode,
        syncState,
        signedIn,
        runSync
      }}
    >
      {children}
    </InspectionContext.Provider>
  )
}

export function useInspection() {
  const context = useContext(InspectionContext)
  if (!context) {
    throw new Error('useInspection must be used within an InspectionProvider')
  }
  return context
}

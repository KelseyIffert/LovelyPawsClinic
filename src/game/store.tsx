import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { reducer } from './engine'
import type { GameAction, GameState } from './types'

const AUTOSAVE_KEY = 'vcs.autosave.v1'
const SLOTS_KEY = 'vcs.slots.v1'

export interface SaveMeta {
  slot: number
  clinicName: string
  day: number
  money: number
  reputation: number
  updated: number
  scenarioId: string
  difficulty: string
}

interface GameContextValue {
  state: GameState | null
  dispatch: React.Dispatch<GameAction>
  slots: SaveMeta[]
  startNew: (state: GameState) => void
  loadSlot: (slot: number) => boolean
  saveNow: (slot?: number) => void
  deleteSlot: (slot: number) => void
  refreshSlots: () => void
  quitToTitle: () => void
  exportSave: () => void
  importSave: (text: string) => { ok: boolean; message: string }
  hasAutosave: boolean
}

const GameContext = createContext<GameContextValue | null>(null)

const readSlots = (): SaveMeta[] => {
  try {
    const raw = localStorage.getItem(SLOTS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as Record<string, SaveMeta>
    return Object.values(parsed).sort((a, b) => a.slot - b.slot)
  } catch {
    return []
  }
}

const readSlotState = (slot: number): GameState | null => {
  try {
    const raw = localStorage.getItem(`vcs.save.${slot}.v1`)
    if (!raw) return null
    return JSON.parse(raw) as GameState
  } catch {
    return null
  }
}

const readAutosave = (): GameState | null => {
  try {
    const raw = localStorage.getItem(AUTOSAVE_KEY)
    if (!raw) return null
    return JSON.parse(raw) as GameState
  } catch {
    return null
  }
}

const gameReducer = (state: GameState | null, action: GameAction): GameState | null => {
  if (action.type === 'NEW_GAME' || action.type === 'LOAD') return action.state ?? null
  if (!state) return state
  return reducer(state, action)
}

export const GameProvider = ({ children }: { children: ReactNode }) => {
  const initial = useMemo(() => readAutosave(), [])
  const [state, dispatch] = useReducer(gameReducer, initial)
  const [slots, setSlots] = useState<SaveMeta[]>(() => readSlots())
  const saveTimer = useRef<number | null>(null)

  const refreshSlots = useCallback(() => setSlots(readSlots()), [])

  useEffect(() => {
    if (!state) return
    if (saveTimer.current) window.clearTimeout(saveTimer.current)
    saveTimer.current = window.setTimeout(() => {
      try {
        const snapshot: GameState = { ...state, lastSaved: Date.now() }
        localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(snapshot))
        if (state.slot >= 0) {
          localStorage.setItem(`vcs.save.${state.slot}.v1`, JSON.stringify(snapshot))
          const meta: SaveMeta = {
            slot: state.slot,
            clinicName: state.setup.clinicName,
            day: state.day,
            money: Math.round(state.money),
            reputation: Math.round(state.reputation),
            updated: Date.now(),
            scenarioId: state.setup.scenarioId,
            difficulty: state.setup.difficulty,
          }
          const existing = readSlots().filter((s) => s.slot !== state.slot)
          const next = [...existing, meta].sort((a, b) => a.slot - b.slot)
          localStorage.setItem(SLOTS_KEY, JSON.stringify(Object.fromEntries(next.map((s) => [s.slot, s]))))
          setSlots(next)
        }
      } catch {
        // Storage can be full or blocked; the game still runs in memory.
      }
    }, 350)
    return () => {
      if (saveTimer.current) window.clearTimeout(saveTimer.current)
    }
  }, [state])

  const startNew = useCallback((next: GameState) => {
    dispatch({ type: 'NEW_GAME', state: { ...next } })
  }, [])

  const loadSlot = useCallback((slot: number): boolean => {
    const loaded = readSlotState(slot)
    if (!loaded) return false
    dispatch({ type: 'LOAD', state: { ...loaded, slot } })
    return true
  }, [])

  const saveNow = useCallback(
    (slot?: number) => {
      if (!state) return
      const target = slot ?? (state.slot >= 0 ? state.slot : 0)
      const snapshot: GameState = { ...state, slot: target, lastSaved: Date.now() }
      try {
        localStorage.setItem(`vcs.save.${target}.v1`, JSON.stringify(snapshot))
        localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(snapshot))
        const meta: SaveMeta = {
          slot: target,
          clinicName: snapshot.setup.clinicName,
          day: snapshot.day,
          money: Math.round(snapshot.money),
          reputation: Math.round(snapshot.reputation),
          updated: Date.now(),
          scenarioId: snapshot.setup.scenarioId,
          difficulty: snapshot.setup.difficulty,
        }
        const next = [...readSlots().filter((s) => s.slot !== target), meta].sort((a, b) => a.slot - b.slot)
        localStorage.setItem(SLOTS_KEY, JSON.stringify(Object.fromEntries(next.map((s) => [s.slot, s]))))
        setSlots(next)
        dispatch({ type: 'LOAD', state: snapshot })
      } catch {
        // Ignore storage failures.
      }
    },
    [state],
  )

  const deleteSlot = useCallback((slot: number) => {
    try {
      localStorage.removeItem(`vcs.save.${slot}.v1`)
      const next = readSlots().filter((s) => s.slot !== slot)
      localStorage.setItem(SLOTS_KEY, JSON.stringify(Object.fromEntries(next.map((s) => [s.slot, s]))))
      setSlots(next)
    } catch {
      // Ignore.
    }
  }, [])

  const quitToTitle = useCallback(() => {
    try {
      localStorage.removeItem(AUTOSAVE_KEY)
    } catch {
      // Ignore.
    }
    dispatch({ type: 'NEW_GAME', state: null as unknown as GameState })
  }, [])

  const exportSave = useCallback(() => {
    if (!state) return
    const blob = new Blob([JSON.stringify(state)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${state.setup.clinicName.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}-day-${state.day}.json`
    link.click()
    URL.revokeObjectURL(url)
  }, [state])

  const importSave = useCallback((text: string) => {
    try {
      const parsed = JSON.parse(text) as GameState
      if (!parsed || !parsed.setup || !parsed.departments || typeof parsed.day !== 'number') {
        return { ok: false, message: 'That file is not a Veterinary Clinic Simulator save.' }
      }
      dispatch({ type: 'LOAD', state: parsed })
      return { ok: true, message: 'Save loaded.' }
    } catch {
      return { ok: false, message: 'Could not read that save file.' }
    }
  }, [])

  const value: GameContextValue = {
    state,
    dispatch,
    slots,
    startNew,
    loadSlot,
    saveNow,
    deleteSlot,
    refreshSlots,
    quitToTitle,
    exportSave,
    importSave,
    hasAutosave: Boolean(initial),
  }

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>
}

export const useGame = (): GameContextValue => {
  const context = useContext(GameContext)
  if (!context) throw new Error('useGame must be used inside GameProvider')
  return context
}

export const loadStateFromSlot = readSlotState

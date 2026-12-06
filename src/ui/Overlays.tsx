import { useEffect, useRef, useState } from 'react'
import { EVENTS, SCENARIO_MAP } from '../game/data'
import { clinicTier } from '../game/engine'
import { money } from '../game/format'
import { useGame } from '../game/store'
import { Icon } from './art'
import { Button, ConfirmInline, Modal, Tag } from './kit'

// ---------------------------------------------------------------------------
// Toasts
// ---------------------------------------------------------------------------

export const Toasts = () => {
  const { state: s, dispatch } = useGame()
  useEffect(() => {
    if (!s || s.toasts.length === 0) return
    const timer = window.setTimeout(() => dispatch({ type: 'CLEAR_TOASTS' }), 4500)
    return () => window.clearTimeout(timer)
  }, [s?.toasts.length, dispatch])

  if (!s?.toasts.length) return null
  return (
    <div className="toast-stack">
      {s.toasts.map((toast) => (
        <div key={toast.id} className={`toast toast-${toast.tone}`}>
          <Icon name={toast.tone === 'good' ? 'check' : toast.tone === 'bad' ? 'alert' : 'spark'} size={16} />
          <span>{toast.text}</span>
          <button className="toast-close" onClick={() => dispatch({ type: 'DISMISS_TOAST', id: toast.id })} aria-label="Dismiss">
            <Icon name="close" size={13} />
          </button>
        </div>
      ))}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Event modal
// ---------------------------------------------------------------------------

export const EventModal = () => {
  const { state: s, dispatch } = useGame()
  if (!s?.pendingEvent) return null
  const event = EVENTS.find((entry) => entry.id === s.pendingEvent)
  if (!event) return null

  return (
    <div className="modal-backdrop">
      <div className="modal modal-md event-modal" role="dialog" aria-modal="true">
        <header className="event-head">
          <span className="event-icon"><Icon name={event.icon} size={24} /></span>
          <div>
            <span className="eyebrow">Clinic event</span>
            <h2>{event.title}</h2>
          </div>
        </header>
        <div className="modal-body">
          <p className="event-body">{event.body}</p>
          <div className="event-options">
            {event.options.map((option, index) => {
              const effects: { label: string; tone: 'teal' | 'red' | 'purple' | 'blue' | 'green' }[] = []
              if (option.money) effects.push({ label: `${option.money > 0 ? '+' : ''}${money(option.money)}`, tone: option.money > 0 ? 'teal' : 'red' })
              if (option.reputation) effects.push({ label: `Reputation ${option.reputation > 0 ? '+' : ''}${option.reputation}`, tone: option.reputation > 0 ? 'teal' : 'red' })
              if (option.welfare) effects.push({ label: `Welfare ${option.welfare > 0 ? '+' : ''}${option.welfare}`, tone: 'blue' })
              if (option.morale) effects.push({ label: `Morale ${option.morale > 0 ? '+' : ''}${option.morale}`, tone: 'purple' })
              if (option.spawnClients) effects.push({ label: `+${option.spawnClients} client requests`, tone: 'green' })
              if (option.spawnEmergency) effects.push({ label: `+${option.spawnEmergency} emergency`, tone: 'red' })
              return (
                <button key={index} className="event-option" onClick={() => dispatch({ type: 'RESOLVE_EVENT', optionIndex: index })}>
                  <strong>{option.label}</strong>
                  <span>{option.detail}</span>
                  {effects.length > 0 && (
                    <span className="effect-row">
                      {effects.map((effect) => <Tag key={effect.label} tone={effect.tone}>{effect.label}</Tag>)}
                    </span>
                  )}
                </button>
              )
            })}
          </div>
          <p className="hint-line">The day cannot end until this is resolved.</p>
        </div>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Save / menu modal
// ---------------------------------------------------------------------------

export const SaveModal = ({ onClose }: { onClose: () => void }) => {
  const { state: s, slots, saveNow, loadSlot, deleteSlot, quitToTitle, exportSave, importSave } = useGame()
  const [confirmNew, setConfirmNew] = useState(false)
  const [message, setMessage] = useState('')
  const fileRef = useRef<HTMLInputElement | null>(null)
  if (!s) return null
  const slotIndexes = [0, 1, 2, 3, 4, 5]

  return (
    <Modal
      title="Saves & settings"
      subtitle="Progress saves in this browser. Keep separate slots for different clinics."
      onClose={onClose}
      size="lg"
      footer={
        <>
          <span className="muted small">{message || `${s.setup.clinicName} · day ${s.day}`}</span>
          <div className="row-actions">
            <Button icon="save" onClick={exportSave}>Export file</Button>
            <Button icon="clipboard" onClick={() => fileRef.current?.click()}>Import file</Button>
            <Button variant="primary" onClick={onClose}>Close</Button>
          </div>
        </>
      }
    >
      <div className="slot-grid">
        {slotIndexes.map((slot) => {
          const meta = slots.find((entry) => entry.slot === slot)
          const current = s.slot === slot
          return (
            <div key={slot} className={`slot-card${current ? ' current' : ''}`}>
              <div className="slot-head">
                <strong>Slot {slot + 1}</strong>
                {current && <Tag tone="teal">Active</Tag>}
              </div>
              {meta ? (
                <>
                  <span className="slot-name">{meta.clinicName}</span>
                  <span className="slot-meta">Day {meta.day} · {money(meta.money)} · rep {meta.reputation}</span>
                  <span className="slot-meta">{clinicTier(meta.reputation)}</span>
                  <div className="slot-actions">
                    <Button size="sm" variant="primary" onClick={() => { const ok = loadSlot(slot); if (ok) { onClose() } else { setMessage('That save could not be read.') } }}>
                      Load
                    </Button>
                    <Button size="sm" onClick={() => saveNow(slot)}>Overwrite</Button>
                    <Button size="sm" variant="ghost" icon="trash" onClick={() => deleteSlot(slot)} aria-label="Delete slot" />
                  </div>
                </>
              ) : (
                <>
                  <span className="slot-empty">Empty slot</span>
                  <span className="slot-meta">Save the current clinic here.</span>
                  <div className="slot-actions">
                    <Button size="sm" onClick={() => saveNow(slot)}>Save here</Button>
                  </div>
                </>
              )}
            </div>
          )
        })}
      </div>

      <div className="save-extras">
        <div>
          <h4>Current clinic</h4>
          <p>{s.setup.clinicName} — {SCENARIO_MAP[s.setup.scenarioId]?.name}</p>
          <p className="muted small">{clinicTier(s.reputation)} · {s.staff.length} staff · day {s.day}</p>
        </div>
        <div className="save-actions">
          <Button icon="save" onClick={() => saveNow()}>Quick save</Button>
        </div>
      </div>

      <div className="danger-zone">
        <div>
          <h4>Start over</h4>
          <p>Return to the title screen and create a new clinic. Save first if you want to keep this one.</p>
        </div>
        {confirmNew ? (
          <ConfirmInline
            text="Unsaved progress will be lost."
            confirmLabel="Quit and start over"
            onConfirm={() => { quitToTitle(); onClose() }}
            onCancel={() => setConfirmNew(false)}
          />
        ) : (
          <Button variant="danger" icon="arrowLeft" onClick={() => setConfirmNew(true)}>Quit to title</Button>
        )}
      </div>

      <input
        ref={fileRef}
        type="file"
        accept="application/json,.json"
        className="hidden-input"
        onChange={async (event) => {
          const file = event.target.files?.[0]
          if (!file) return
          const text = await file.text()
          const result = importSave(text)
          setMessage(result.message)
          event.target.value = ''
        }}
      />
    </Modal>
  )
}

// ---------------------------------------------------------------------------
// Help
// ---------------------------------------------------------------------------

export const HelpModal = ({ onClose }: { onClose: () => void }) => (
  <Modal title="How to run the clinic" subtitle="A day-by-day management loop, with animals at the centre." onClose={onClose} size="lg">
    <div className="help-grid">
      <section>
        <h4><Icon name="calendar" size={16} /> The day</h4>
        <p>
          Each day runs from 08:00 to 19:00. Every action uses clinic time and room capacity. Use <strong>Wait 1h</strong>{' '}
          to reach a later shift, then <strong>End day</strong> to advance recovery, welcome new requests and pay bills
          every 30 days.
        </p>
      </section>
      <section>
        <h4><Icon name="stethoscope" size={16} /> Clinical flow</h4>
        <p>
          Check in an appointment → examine → run diagnostics → choose a treatment → monitor recovery → discharge.
          Confidence above 60% suggests a diagnosis; above 85% confirms it. Low confidence lowers treatment success.
        </p>
      </section>
      <section>
        <h4><Icon name="coins" size={16} /> Money</h4>
        <p>
          Diagnostics are paid as they are run; treatment fees are collected on discharge. Staff salaries, rent, upkeep
          and insurance are charged every 30 days. Set service prices and a treatment markup to protect your margin.
        </p>
      </section>
      <section>
        <h4><Icon name="building" size={16} /> Rooms & equipment</h4>
        <p>
          Departments unlock case types and staff requirements. Equipment inside them adds capacity. Comfort items add
          ambience, which raises owner satisfaction. Place outdoor items in the bottom two floor-plan rows.
        </p>
      </section>
      <section>
        <h4><Icon name="users" size={16} /> People</h4>
        <p>
          Procedures need someone with the right role on shift. Hire, train and promote staff, set their rota and keep
          morale up. Exotics and large animals need their own departments before check-in.
        </p>
      </section>
      <section>
        <h4><Icon name="shield" size={16} /> Welfare & reputation</h4>
        <p>
          Waiting too long, overcrowding, complications and untreated patients lower welfare and reputation. Good
          outcomes, comfort and follow-ups raise them — and reputation unlocks departments and new locations.
        </p>
      </section>
    </div>
    <div className="setup-disclaimer">
      <Icon name="alert" size={15} />
      <span>
        This is a fictional management simulation. Cases are simplified for gameplay and are not veterinary training,
        diagnosis or a substitute for professional veterinary care.
      </span>
    </div>
  </Modal>
)

export const GameOverModal = ({ onQuit }: { onQuit: () => void }) => {
  const { state: s } = useGame()
  if (!s?.gameOver) return null
  return (
    <div className="modal-backdrop">
      <div className="modal modal-sm">
        <div className="modal-body centre">
          <span className="gameover-icon"><Icon name="alert" size={28} /></span>
          <h2>The doors close</h2>
          <p>{s.gameOver}</p>
          <p className="muted small">Day {s.day} · {s.stats.patients} patients treated · {clinicTier(s.reputation)}</p>
        </div>
        <footer className="modal-foot centre">
          <Button variant="primary" icon="arrowLeft" onClick={onQuit}>Start a new clinic</Button>
        </footer>
      </div>
    </div>
  )
}

export const TopBarMenu = ({ onSave, onHelp }: { onSave: () => void; onHelp: () => void }) => (
  <div className="topbar-menu">
    <Button size="sm" variant="ghost" icon="save" onClick={onSave}>Saves</Button>
    <Button size="sm" variant="ghost" icon="book" onClick={onHelp}>How to play</Button>
  </div>
)

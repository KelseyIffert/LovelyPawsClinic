import { DEPARTMENTS, LOCATION_MAP, SCENARIO_MAP } from '../game/data'
import {
  ambience,
  avgMorale,
  avgSatisfaction,
  bedCapacity,
  bedLoad,
  clinicTier,
  deptCapacity,
  efficiency,
  goalProgress,
  missingStaffFor,
  pendingPatientCount,
  todayAppointments,
} from '../game/engine'
import { dayLabel, money, pct, severityLabel } from '../game/format'
import { useGame } from '../game/store'
import { AnimalArt, Icon } from './art'
import { CaseCard } from './CaseCard'
import { Button, Empty, Meter, Panel, Stat, Tag, TrendChart } from './kit'
import type { Screen } from './nav'

export const Dashboard = ({
  onOpenCase,
  onNavigate,
  onEndDay,
  onSave,
}: {
  onOpenCase: (id: string) => void
  onNavigate: (screen: Screen) => void
  onEndDay: () => void
  onSave: () => void
}) => {
  const { state: s, dispatch } = useGame()
  if (!s) return null
  const scenario = SCENARIO_MAP[s.setup.scenarioId]
  const location = LOCATION_MAP[s.setup.locationId]
  const goal = goalProgress(s)
  const schedule = todayAppointments(s)
  const active = [...s.cases].sort((a, b) => {
    const order = { waiting: 0, examined: 1, complication: 2, ready: 3, recovering: 4 }
    return order[a.stage] - order[b.stage]
  })
  const ready = s.cases.filter((c) => c.stage === 'ready')
  const requests = [...s.requests].sort((a, b) => b.urgency - a.urgency)
  const beds = bedLoad(s)
  const bedMax = bedCapacity(s)
  const mood = avgMorale(s)
  const satisfaction = avgSatisfaction(s)

  const alerts: { tone: 'red' | 'purple' | 'teal' | 'blue'; icon: string; text: string; go?: Screen }[] = []
  if (ready.length) {
    alerts.push({ tone: 'teal', icon: 'check', text: `${ready.length} patient${ready.length === 1 ? '' : 's'} ready for discharge.`, go: 'patients' })
  }
  if (bedMax > 0 && beds >= bedMax) {
    alerts.push({ tone: 'red', icon: 'bed', text: 'All recovery beds are occupied. Discharge or build ward space.', go: 'clinic' })
  }
  for (const def of DEPARTMENTS) {
    if (!s.departments[def.id].built || !def.staff.length) continue
    const missing = missingStaffFor(s, def.id)
    if (missing.length === def.staff.length && deptCapacity(s, def.id) > 0) {
      alerts.push({
        tone: 'purple',
        icon: 'users',
        text: `No one is on shift for the ${def.short.toLowerCase()}.`,
        go: 'staff',
      })
    }
  }
  const expiring = s.requests.filter((r) => r.expiresDay <= s.day)
  if (expiring.length) {
    alerts.push({ tone: 'red', icon: 'clock', text: `${expiring.length} appointment request${expiring.length === 1 ? '' : 's'} expire today.`, go: 'appointments' })
  }
  if (s.money < 2000) {
    alerts.push({ tone: 'red', icon: 'coins', text: 'Cash is low. Review prices and collect outstanding fees.', go: 'finance' })
  }
  if (s.welfare < 45) {
    alerts.push({ tone: 'red', icon: 'shield', text: 'Welfare standards need attention: add space and comfort.', go: 'clinic' })
  }
  if (mood < 45) {
    alerts.push({ tone: 'purple', icon: 'heart', text: 'The team is running low on morale. Consider training or cover.', go: 'staff' })
  }
  const unlocked = DEPARTMENTS.filter((def) => !s.departments[def.id].built && s.reputation >= def.unlockRep)
  if (unlocked.length) {
    alerts.push({ tone: 'teal', icon: 'grid', text: `Unlocked: ${unlocked[0].name}.`, go: 'clinic' })
  }

  const history = s.history.slice(-7)
  const onboarding = [
    { label: 'Check in an animal', done: s.stats.patients > 0 },
    { label: 'Examine a patient', done: s.stats.tests > 0 || s.stats.procedures > 0 },
    { label: 'Run a diagnostic test', done: s.stats.tests > 0 },
    { label: 'Complete a treatment', done: s.stats.procedures > 0 },
    { label: 'Discharge a recovered patient', done: s.stats.recovered > 0 },
  ]
  const onboardingDone = onboarding.filter((item) => item.done).length

  return (
    <div className="screen dashboard">
      <header className="page-head">
        <div>
          <span className="eyebrow">{clinicTier(s.reputation)} · {location?.name ?? ''}</span>
          <h1>{s.setup.clinicName}</h1>
          <p>
            {dayLabel(s.day)} · {scenario?.name ?? 'Clinic'} · {s.staff.length} staff ·{' '}
            {DEPARTMENTS.filter((d) => s.departments[d.id].built).length} departments
          </p>
        </div>
        <div className="head-actions dash-head-actions">
          <Button icon="save" onClick={onSave}>Save</Button>
          <Button variant="primary" icon="moon" onClick={onEndDay}>End day</Button>
        </div>
      </header>

      {goal && (
        <section className={`goal-banner${goal.done ? ' done' : ''}`}>
          <div className="goal-copy">
            <span className="goal-icon"><Icon name={goal.done ? 'trophy' : 'target'} size={20} /></span>
            <div>
              <strong>{goal.done ? 'Challenge complete' : 'Current challenge'}</strong>
              <span>{goal.label}</span>
            </div>
          </div>
          <div className="goal-progress">
            <Meter value={Math.min(goal.current, goal.target)} max={goal.target} tone={goal.done ? 'green' : 'teal'} />
            <span>{Math.min(goal.current, goal.target)} / {goal.target}</span>
          </div>
        </section>
      )}

      <div className="stat-grid dash-stats">
        <Stat label="Cash on hand" value={money(s.money)} hint={`${s.dayRevenue > 0 ? `+${money(s.dayRevenue)}` : money(0)} taken today`} icon="coins" tone="teal" />
        <Stat label="In the clinic" value={s.cases.length} hint={`${pendingPatientCount(s)} awaiting care · ${beds}/${bedMax} beds`} icon="paw" tone="purple" />
        <Stat label="Reputation" value={Math.round(s.reputation)} hint={clinicTier(s.reputation)} icon="chart" tone="blue" />
        <Stat label="Welfare" value={pct(s.welfare)} hint={s.welfare >= 80 ? 'Excellent standards' : s.welfare >= 60 ? 'Good, with gaps' : 'Needs improvement'} icon="shield" tone={s.welfare < 50 ? 'red' : 'teal'} />
        <Stat label="Owner satisfaction" value={satisfaction ? pct(satisfaction) : '—'} hint={`${s.stats.complaints} complaint${s.stats.complaints === 1 ? '' : 's'} recorded`} icon="heart" tone="purple" />
      </div>

      <div className="dash-grid">
        <div className="dash-main">
          <Panel
            title="Today’s schedule"
            subtitle={`${schedule.length} booked appointment${schedule.length === 1 ? '' : 's'} · doors close at 19:00`}
            actions={<Button size="sm" variant="ghost" icon="calendar" onClick={() => onNavigate('appointments')}>Calendar</Button>}
          >
            {schedule.length === 0 ? (
              <Empty icon="calendar" title="No appointments booked for today" text="Accept a request and schedule it for today, or end the day to welcome new clients." action={<Button size="sm" onClick={() => onNavigate('appointments')}>See requests</Button>} />
            ) : (
              <ul className="schedule-list">
                {schedule.map((appointment) => {
                  const pet = s.pets.find((p) => p.id === appointment.petId)
                  const client = s.clients.find((c) => c.id === appointment.ownerId)
                  if (!pet || !client) return null
                  return (
                    <li key={appointment.id} className={`schedule-row sev-${appointment.urgency}`}>
                      <span className="schedule-time">{String(appointment.hour).padStart(2, '0')}:00</span>
                      <AnimalArt species={pet.species} size={40} />
                      <span className="schedule-main">
                        <strong>{pet.name} <small>· {pet.breed}</small></strong>
                        <span>{appointment.reason}</span>
                        <em>{client.name} · {client.personality}</em>
                      </span>
                      <span className="schedule-tags">
                        <Tag tone={appointment.urgency === 3 ? 'red' : appointment.urgency === 2 ? 'purple' : 'neutral'}>
                          {appointment.kind === 'preventive' ? 'Preventive' : severityLabel(appointment.urgency)}
                        </Tag>
                        <Button
                          size="sm"
                          variant="primary"
                          icon="door"
                          onClick={() => {
                            dispatch({ type: 'CHECK_IN', appointmentId: appointment.id })
                            onNavigate('patients')
                          }}
                        >
                          Check in
                        </Button>
                      </span>
                    </li>
                  )
                })}
              </ul>
            )}
          </Panel>

          <Panel
            title="In the clinic"
            subtitle="Every patient is a case file: examine, test, treat and discharge."
            actions={<Button size="sm" variant="ghost" icon="paw" onClick={() => onNavigate('patients')}>All patients</Button>}
          >
            {active.length === 0 ? (
              <Empty icon="paw" title="The waiting room is quiet" text="Check in an appointment, or accept a new request from the schedule screen." />
            ) : (
              <div className="case-list">
                {active.slice(0, 6).map((c) => (
                  <CaseCard key={c.id} s={s} c={c} onOpen={onOpenCase} />
                ))}
              </div>
            )}
          </Panel>

          {onboardingDone < onboarding.length && (
            <Panel title="Your first week" subtitle="A quick rhythm for running the clinic.">
              <ol className="onboarding-list">
                {onboarding.map((item) => (
                  <li key={item.label} className={item.done ? 'done' : ''}>
                    <span className="tick">{item.done ? <Icon name="check" size={13} /> : null}</span>
                    {item.label}
                  </li>
                ))}
              </ol>
              <p className="hint-line">
                Tip: run the diagnostics that match the symptoms. Confidence above 60% reveals a likely diagnosis, and
                above 85% confirms it.
              </p>
            </Panel>
          )}

          <Panel
            title="Appointment requests"
            subtitle="Owners waiting for an answer"
            actions={<Tag tone={requests.length ? 'red' : 'neutral'}>{requests.length} waiting</Tag>}
          >
            {requests.length === 0 ? (
              <Empty icon="phone" title="No unanswered requests" text="New requests arrive each morning. Marketing brings more." />
            ) : (
              <div className="request-strip">
                {requests.slice(0, 3).map((request) => {
                  const pet = s.pets.find((p) => p.id === request.petId)
                  const client = s.clients.find((c) => c.id === request.ownerId)
                  if (!pet || !client) return null
                  return (
                    <button key={request.id} className="request-mini" onClick={() => onNavigate('appointments')}>
                      <AnimalArt species={pet.species} size={38} />
                      <span>
                        <strong>{pet.name}</strong>
                        <small>{request.reason}</small>
                        <em>{client.name}</em>
                      </span>
                      <Icon name="arrowRight" size={15} />
                    </button>
                  )
                })}
              </div>
            )}
          </Panel>
        </div>

        <aside className="dash-side">
          <Panel title="Needs attention" subtitle="Small problems become expensive ones.">
            {alerts.length === 0 ? (
              <div className="all-clear">
                <Icon name="check" size={18} />
                <span>Everything is running smoothly today.</span>
              </div>
            ) : (
              <ul className="alert-list">
                {alerts.slice(0, 5).map((alert, index) => (
                  <li key={index} className={`alert alert-${alert.tone}`}>
                    <Icon name={alert.icon} size={16} />
                    <span>{alert.text}</span>
                    {alert.go && (
                      <button className="alert-link" onClick={() => onNavigate(alert.go as Screen)}>
                        Open
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <Panel title="Clinic pulse" subtitle="How the practice feels from the inside">
            <div className="pulse">
              <Meter label="Animal welfare" right={pct(s.welfare)} value={s.welfare} tone={s.welfare < 50 ? 'red' : 'teal'} />
              <Meter label="Team morale" right={pct(mood)} value={mood} tone={mood < 50 ? 'red' : 'purple'} />
              <Meter label="Satisfaction" right={satisfaction ? pct(satisfaction) : '—'} value={satisfaction} tone="blue" />
              <Meter label="Comfort & ambience" right={`${ambience(s)} pts`} value={Math.min(100, ambience(s) * 4)} tone="green" />
              <Meter label="Operational efficiency" right={pct(efficiency(s) * 100)} value={efficiency(s) * 100} tone="teal" />
            </div>
            <div className="pulse-note">
              <Icon name="spark" size={14} />
              <span>Staff coverage, comfort and welfare all feed into treatment success and owner satisfaction.</span>
            </div>
          </Panel>

          <Panel title="Recent activity" actions={<span className="muted small">Journal</span>}>
            <ul className="journal">
              {s.journal.slice(0, 7).map((entry, index) => (
                <li key={index}>{entry}</li>
              ))}
            </ul>
          </Panel>

          <Panel title="Income trend" subtitle="End the day to record takings and spending.">
            <TrendChart data={history.map((h) => ({ day: h.day, revenue: h.revenue, expenses: h.expenses }))} height={110} />
          </Panel>

          {ready.length > 0 && (
            <div className="side-cta">
              <Icon name="check" size={18} />
              <div>
                <strong>{ready.length} ready to go home</strong>
                <span>{ready.map((c) => s.pets.find((p) => p.id === c.petId)?.name).filter(Boolean).join(', ')}</span>
              </div>
              <Button size="sm" variant="primary" onClick={() => onNavigate('patients')}>Discharge</Button>
            </div>
          )}
        </aside>
      </div>
    </div>
  )
}

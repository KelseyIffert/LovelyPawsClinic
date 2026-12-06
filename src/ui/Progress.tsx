import { useState } from 'react'
import { ACHIEVEMENTS, LOCATIONS, SCENARIO_MAP } from '../game/data'
import { avgSatisfaction, clinicTier, departmentCount, goalProgress } from '../game/engine'
import { money, pct } from '../game/format'
import { useGame } from '../game/store'
import type { Achievement, GameState } from '../game/types'
import { Icon } from './art'
import { Button, Meter, Panel, Tag, Toggle } from './kit'

const TIERS = [0, 44, 60, 74, 88]

const achievementValue = (s: GameState, achievement: Achievement): number => {
  if (achievement.stat === 'reputation') return s.reputation
  if (achievement.stat === 'welfare') return s.welfare
  if (achievement.stat === 'money') return s.money
  if (achievement.stat === 'staffCount') return s.staff.length
  if (achievement.stat === 'departmentCount') return departmentCount(s)
  return s.stats[achievement.stat as keyof typeof s.stats] ?? 0
}

export const Progress = () => {
  const { state: s, dispatch } = useGame()
  const [branchLocation, setBranchLocation] = useState<string | null>(null)
  const [branchName, setBranchName] = useState('')
  if (!s) return null

  const scenario = SCENARIO_MAP[s.setup.scenarioId]
  const nextTier = TIERS.find((entry) => entry > s.reputation) ?? 100
  const previousTier = [...TIERS].reverse().find((entry) => entry <= s.reputation) ?? 0
  const tierProgress = nextTier === 100 ? 100 : ((s.reputation - previousTier) / (nextTier - previousTier)) * 100
  const goal = goalProgress(s)
  const satisfaction = avgSatisfaction(s)
  const unlockedCount = s.achievements.length

  const stats: { label: string; value: string | number; hint?: string }[] = [
    { label: 'Patients seen', value: s.stats.patients },
    { label: 'Recovered', value: s.stats.recovered },
    { label: 'Complications', value: s.stats.lost },
    { label: 'Referred', value: s.stats.referred },
    { label: 'Procedures', value: s.stats.procedures },
    { label: 'Surgeries', value: s.stats.surgeries },
    { label: 'Emergencies', value: s.stats.emergencies },
    { label: 'Vaccinations', value: s.stats.vaccinations },
    { label: 'Diagnostics run', value: s.stats.tests },
    { label: 'Follow-ups booked', value: s.stats.followUps },
    { label: 'Complaints', value: s.stats.complaints },
    { label: 'Rescue animals', value: s.stats.rescues + s.pets.filter((p) => p.rescued).length },
    { label: 'Revenue', value: money(s.stats.revenue) },
    { label: 'Expenses', value: money(s.stats.expenses) },
    { label: 'Satisfaction', value: satisfaction ? pct(satisfaction) : '—' },
    { label: 'Perfect ratings', value: s.stats.perfectCases },
  ]

  const openBranch = (locationId: string) => {
    const loc = LOCATIONS.find((entry) => entry.id === locationId)
    if (!loc) return
    dispatch({ type: 'OPEN_BRANCH', locationId, name: branchName.trim() || `${s.setup.clinicName} — ${loc.name}` })
    setBranchLocation(null)
    setBranchName('')
  }

  return (
    <div className="screen">
      <header className="page-head">
        <div>
          <span className="eyebrow">Growth</span>
          <h1>A practice worth trusting</h1>
          <p>Reputation opens departments and locations. Welfare, comfort and good medicine raise it.</p>
        </div>
        <div className="head-actions">
          <Tag tone="purple">{unlockedCount} / {ACHIEVEMENTS.length} achievements</Tag>
          {s.branches.length > 0 && <Tag tone="teal">{s.branches.length + 1} sites</Tag>}
        </div>
      </header>

      <div className="progress-hero">
        <div className="tier-block">
          <span className="eyebrow">Current standing</span>
          <h2>{clinicTier(s.reputation)}</h2>
          <div className="tier-meter">
            <Meter value={tierProgress} tone="purple" />
            <div className="tier-labels">
              <span>{Math.round(s.reputation)} reputation</span>
              <span>{nextTier === 100 ? 'Top tier reached' : `${nextTier} for next tier`}</span>
            </div>
          </div>
          <p className="hint-line">Every satisfied owner nudges reputation up. Complications, missed appointments and poor welfare pull it down.</p>
        </div>
        <div className="tier-summary">
          <div><span>Welfare</span><strong>{Math.round(s.welfare)}</strong></div>
          <div><span>Team morale</span><strong>{Math.round(s.staff.reduce((sum, m) => sum + m.morale, 0) / Math.max(1, s.staff.length))}</strong></div>
          <div><span>Departments</span><strong>{departmentCount(s)} / 14</strong></div>
          <div><span>Branches</span><strong>{s.branches.length}</strong></div>
        </div>
        {goal && (
          <div className={`goal-card${goal.done ? ' done' : ''}`}>
            <Icon name={goal.done ? 'trophy' : 'target'} size={20} />
            <div>
              <span>{goal.done ? 'Challenge complete' : scenario?.name}</span>
              <strong>{goal.label}</strong>
              <Meter value={Math.min(goal.current, goal.target)} max={goal.target} tone={goal.done ? 'green' : 'teal'} small />
            </div>
            <em>{Math.min(goal.current, goal.target)} / {goal.target}</em>
          </div>
        )}
      </div>

      <div className="progress-grid">
        <div className="progress-main">
          <Panel title="Clinic statistics" subtitle="A record of everything the practice has done.">
            <div className="stat-table">
              {stats.map((stat) => (
                <div key={stat.label} className="stat-line">
                  <span>{stat.label}</span>
                  <strong>{stat.value}</strong>
                </div>
              ))}
            </div>
            <div className="history-chart">
              <h4>Reputation over time</h4>
              {s.history.length === 0 ? (
                <p className="muted small">Complete a few days to see the trend.</p>
              ) : (
                <div className="rep-bars">
                  {s.history.slice(-21).map((day) => (
                    <span key={day.day} title={`Day ${day.day}: ${day.reputation}`} style={{ height: `${Math.max(4, day.reputation)}%` }} />
                  ))}
                </div>
              )}
            </div>
          </Panel>

          <Panel title="Achievements" subtitle="Milestones unlock bonuses for the clinic.">
            <div className="achievement-grid">
              {ACHIEVEMENTS.map((achievement) => {
                const unlocked = s.achievements.includes(achievement.id)
                const value = achievementValue(s, achievement)
                const progress = Math.min(100, (value / achievement.target) * 100)
                return (
                  <div key={achievement.id} className={`achievement${unlocked ? ' unlocked' : ''}`}>
                    <span className="achievement-icon"><Icon name={unlocked ? 'trophy' : 'lock'} size={18} /></span>
                    <div className="achievement-main">
                      <strong>{achievement.name}</strong>
                      <span>{achievement.desc}</span>
                      {!unlocked && <Meter value={progress} tone="purple" small right={`${Math.min(Math.round(value), achievement.target)}/${achievement.target}`} />}
                      {unlocked && <em>+{money(achievement.reward)} awarded</em>}
                    </div>
                  </div>
                )
              })}
            </div>
          </Panel>

          <Panel title="Event log" subtitle="Moments that shaped the clinic.">
            {s.eventLog.length === 0 ? (
              <p className="muted small">No events yet. Random events begin as the clinic gets busy.</p>
            ) : (
              <ul className="event-log">
                {s.eventLog.slice(0, 10).map((event, index) => (
                  <li key={index}>
                    <span>Day {event.day}</span>
                    <strong>{event.title}</strong>
                    <p>{event.result}</p>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>

        <aside className="progress-side">
          <Panel title="Network" subtitle="Satellite clinics add demand and reputation.">
            {s.branches.length === 0 ? (
              <p className="muted small">No branches yet. Open one to grow the network.</p>
            ) : (
              <ul className="branch-list">
                <li>
                  <span className="branch-dot main" />
                  <div><strong>{s.setup.clinicName}</strong><span>Flagship clinic · day 1</span></div>
                  <Tag tone="teal">Main</Tag>
                </li>
                {s.branches.map((branch) => (
                  <li key={branch.id}>
                    <span className="branch-dot" />
                    <div><strong>{branch.name}</strong><span>{LOCATIONS.find((l) => l.id === branch.locationId)?.name} · day {branch.openedDay}</span></div>
                    <Tag tone="blue">Branch</Tag>
                  </li>
                ))}
              </ul>
            )}
            <div className="branch-options">
              {LOCATIONS.filter((loc) => !s.branches.some((branch) => branch.locationId === loc.id)).map((loc) => {
                const locked = s.reputation < loc.unlockRep
                return (
                  <div key={loc.id} className={`branch-option${locked ? ' locked' : ''}`}>
                    <div>
                      <strong>{loc.name}</strong>
                      <span>{loc.region}</span>
                      <small>{loc.desc}</small>
                    </div>
                    <div className="branch-option-foot">
                      <Tag tone={locked ? 'neutral' : 'teal'}>{locked ? `Needs rep ${loc.unlockRep}` : 'Available'}</Tag>
                      <Button
                        size="sm"
                        variant="primary"
                        disabled={locked || s.money < 24000}
                        onClick={() => { setBranchLocation(loc.id); setBranchName(`${s.setup.clinicName} — ${loc.name}`) }}
                      >
                        Open · {money(24000)}
                      </Button>
                    </div>
                  </div>
                )
              })}
            </div>
          </Panel>

          <Panel title="Animal rescue partnership" subtitle="Welfare cases, adoption support and community goodwill.">
            <Toggle checked={s.rescuePartner} onChange={() => dispatch({ type: 'TOGGLE_RESCUE' })} label={s.rescuePartner ? 'Partnership active' : 'Partnership inactive'} />
            <p className="hint-line">
              Rescue animals arrive at reduced fees, raise welfare and reputation, and occasionally find new homes through
              the clinic. They also consume time and beds.
            </p>
            <Tag tone="teal">{s.pets.filter((pet) => pet.rescued).length} rescue animals treated</Tag>
          </Panel>

          <Panel title="What to grow next">
            <ul className="tips">
              <li><Icon name="building" size={14} /> New departments open new case types and higher fees.</li>
              <li><Icon name="grid" size={14} /> Extra exam tables and kennels raise how much you can do in a day.</li>
              <li><Icon name="users" size={14} /> A second vet unlocks surgeries and emergency cover.</li>
              <li><Icon name="heart" size={14} /> Comfort items lift satisfaction, which lifts reputation.</li>
            </ul>
          </Panel>
        </aside>
      </div>

      {branchLocation && (
        <div className="modal-backdrop" onMouseDown={() => setBranchLocation(null)}>
          <div className="modal modal-sm" onMouseDown={(event) => event.stopPropagation()}>
            <header className="modal-head">
              <div><h2>Open a branch</h2><p>{LOCATIONS.find((l) => l.id === branchLocation)?.name}</p></div>
              <button className="icon-btn" onClick={() => setBranchLocation(null)} aria-label="Close"><Icon name="close" size={18} /></button>
            </header>
            <div className="modal-body">
              <label className="field">
                <span className="field-label">Branch name</span>
                <input className="input" value={branchName} onChange={(event) => setBranchName(event.target.value)} maxLength={50} />
              </label>
              <p className="hint-line">Costs {money(24000)}. Adds roughly 15% more appointment demand and 200 dollars a month in operating costs.</p>
            </div>
            <footer className="modal-foot">
              <Button variant="ghost" onClick={() => setBranchLocation(null)}>Cancel</Button>
              <Button variant="primary" icon="building" onClick={() => openBranch(branchLocation)}>Open branch</Button>
            </footer>
          </div>
        </div>
      )}
    </div>
  )
}

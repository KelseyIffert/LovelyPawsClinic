import { useState } from 'react'
import { DEPARTMENTS, DEPT_MAP, ROLE_INFO } from '../game/data'
import {
  WEEKDAYS,
  avgMorale,
  efficiency,
  missingStaffFor,
  roleAvailable,
  staffOnShift,
  weekdayIndex,
} from '../game/engine'
import { money, pct } from '../game/format'
import { useGame } from '../game/store'
import type { Shift, Staff as StaffMember } from '../game/types'
import { Icon, StaffAvatar } from './art'
import { Button, ConfirmInline, Empty, Meter, Panel, Tabs, Tag } from './kit'

export const StaffScreen = () => {
  const { state: s, dispatch } = useGame()
  const [tab, setTab] = useState<'team' | 'hiring' | 'rota'>('team')
  const [firing, setFiring] = useState<string | null>(null)
  if (!s) return null

  const payroll = s.staff.reduce((sum, member) => sum + member.salary, 0)
  const onNow = staffOnShift(s)
  const missingCoverage = DEPARTMENTS.filter(
    (def) => s.departments[def.id].built && def.staff.length > 0 && missingStaffFor(s, def.id).length === def.staff.length,
  )

  return (
    <div className="screen">
      <header className="page-head">
        <div>
          <span className="eyebrow">People</span>
          <h1>Team</h1>
          <p>Hire for the rooms you have, train the people you keep, and watch the rota against demand.</p>
        </div>
        <div className="head-actions">
          <Tag tone="purple">{s.staff.length} employed</Tag>
          <Tag tone="teal">{money(payroll)}/mo payroll</Tag>
          <Button icon="cup" onClick={() => dispatch({ type: 'TEAM_LUNCH' })}>Team lunch · {money(220)}</Button>
        </div>
      </header>

      <div className="stat-grid compact">
        <div className="mini-stat"><span>On shift now</span><strong>{onNow.length} / {s.staff.length}</strong><small>{weekdayIndex(s.day) >= 5 ? 'Weekend rota' : 'Weekday rota'}</small></div>
        <div className="mini-stat"><span>Average morale</span><strong>{pct(avgMorale(s))}</strong><Meter value={avgMorale(s)} tone={avgMorale(s) < 50 ? 'red' : 'purple'} small /></div>
        <div className="mini-stat"><span>Operational efficiency</span><strong>{pct(efficiency(s) * 100)}</strong><small>Coverage, admin and morale</small></div>
        <div className="mini-stat"><span>Open roles</span><strong>{missingCoverage.length}</strong><small>{missingCoverage.length ? 'Departments without cover' : 'All rooms covered'}</small></div>
      </div>

      <Tabs
        tabs={[
          { id: 'team', label: 'My team', count: s.staff.length },
          { id: 'hiring', label: 'Hiring', count: s.applicants.length },
          { id: 'rota', label: 'Rota & coverage' },
        ]}
        value={tab}
        onChange={setTab}
      />

      {missingCoverage.length > 0 && (
        <div className="banner warn">
          <Icon name="alert" size={17} />
          <div>
            <strong>Some rooms have no cover right now</strong>
            <span>{missingCoverage.map((def) => def.short).join(', ')} — procedures needing those rooms are blocked until someone with the right role is on shift.</span>
          </div>
          <Button size="sm" onClick={() => setTab('rota')}>Fix rota</Button>
        </div>
      )}

      {tab === 'team' && (
        <>
          {s.staff.length === 0 ? (
            <Panel><Empty icon="users" title="No staff yet" text="Hire a veterinarian and a receptionist to open the clinic." action={<Button variant="primary" onClick={() => setTab('hiring')}>See applicants</Button>} /></Panel>
          ) : (
            <div className="staff-grid">
              {s.staff.map((member) => (
                <StaffCard
                  key={member.id}
                  member={member}
                  onTrain={() => dispatch({ type: 'TRAIN', staffId: member.id })}
                  onPromote={() => dispatch({ type: 'PROMOTE', staffId: member.id })}
                  onFire={() => setFiring(member.id)}
                />
              ))}
            </div>
          )}
          {firing && (
            <Panel title="Let a team member go">
              <ConfirmInline
                text={`End ${s.staff.find((m) => m.id === firing)?.name ?? 'their'} employment? Severance is 60% of a month’s salary and the team will notice.`}
                confirmLabel="Confirm"
                onConfirm={() => { dispatch({ type: 'FIRE', staffId: firing }); setFiring(null) }}
                onCancel={() => setFiring(null)}
              />
            </Panel>
          )}
        </>
      )}

      {tab === 'hiring' && (
        <div className="staff-grid">
          {s.applicants.map((applicant) => (
            <article key={applicant.id} className="staff-card applicant">
              <header>
                <StaffAvatar seed={applicant.avatar} size={46} />
                <div className="staff-id">
                  <h3>{applicant.name}</h3>
                  <span>{applicant.title} · {applicant.experience} yrs</span>
                </div>
                <Tag tone="blue">{ROLE_INFO[applicant.role].name}</Tag>
              </header>
              <div className="staff-traits">
                <span className="trait"><Icon name="spark" size={13} /> {applicant.personality}</span>
                <span className="trait"><Icon name="heart" size={13} /> Morale {applicant.morale}%</span>
              </div>
              <Meter label="Clinical skill" right={`${applicant.skill}/100`} value={applicant.skill} tone="teal" small />
              <div className="staff-facts">
                <div><span>Salary</span><strong>{money(applicant.salary)}/mo</strong></div>
                <div><span>Signing fee</span><strong>{money(Math.round(applicant.salary * 0.5))}</strong></div>
                <div><span>Shift</span><strong>{applicant.shift}</strong></div>
              </div>
              <p className="staff-role-desc">{ROLE_INFO[applicant.role].desc}</p>
              <footer>
                <Button
                  size="sm"
                  variant="primary"
                  icon="plus"
                  disabled={s.money < Math.round(applicant.salary * 0.5)}
                  onClick={() => dispatch({ type: 'HIRE', applicantId: applicant.id })}
                >
                  Hire
                </Button>
                <span className="muted small">Applicants refresh weekly</span>
              </footer>
            </article>
          ))}
          {s.applicants.length === 0 && (
            <Panel><Empty icon="users" title="No applicants this week" text="End a few days and a new shortlist will arrive." /></Panel>
          )}
        </div>
      )}

      {tab === 'rota' && (
        <div className="rota-layout">
          <Panel title="Weekly rota" subtitle="Shift and days off. An empty room blocks procedures.">
            <div className="rota-list">
              {s.staff.map((member) => (
                <RotaRow key={member.id} member={member} day={s.day} clock={s.clock} />
              ))}
            </div>
          </Panel>
          <aside>
            <Panel title="Coverage right now">
              <ul className="coverage-list">
                {DEPARTMENTS.filter((def) => s.departments[def.id].built).map((def) => {
                  const covered = def.staff.some((role) => roleAvailable(s, role))
                  return (
                    <li key={def.id} className={covered ? 'covered' : 'missing'}>
                      <span className="cov-icon"><Icon name={def.icon} size={15} /></span>
                      <span>
                        <strong>{def.short}</strong>
                        <small>{def.staff.map((role) => ROLE_INFO[role].plural).join(' / ')}</small>
                      </span>
                      <Tag tone={covered ? 'green' : 'red'}>{covered ? 'Covered' : 'No cover'}</Tag>
                    </li>
                  )
                })}
              </ul>
            </Panel>
            <Panel title="How shifts work">
              <ul className="tips">
                <li>Morning shift: 08:00–13:30. Evening: 13:30–19:00. Full day covers both.</li>
                <li>Days off are counted in the seven-day cycle starting day 1 (Monday).</li>
                <li>Use <strong>Wait 1h</strong> in the top bar to reach a later shift.</li>
                <li>Administrators improve efficiency; nurses and assistants keep wards running.</li>
              </ul>
            </Panel>
          </aside>
        </div>
      )}
    </div>
  )
}

const StaffCard = ({
  member,
  onTrain,
  onPromote,
  onFire,
}: {
  member: StaffMember
  onTrain: () => void
  onPromote: () => void
  onFire: () => void
}) => {
  const trainCost = Math.round(280 + member.skill * 3)
  return (
    <article className="staff-card">
      <header>
        <StaffAvatar seed={member.avatar} size={46} />
        <div className="staff-id">
          <h3>{member.name}</h3>
          <span>{member.title} · {member.experience} yrs</span>
        </div>
        <Tag tone={member.morale >= 70 ? 'teal' : member.morale >= 45 ? 'blue' : 'red'}>{Math.round(member.morale)}%</Tag>
      </header>
      <div className="staff-traits">
        <span className="trait"><Icon name="spark" size={13} /> {member.personality}</span>
        <span className="trait"><Icon name="clock" size={13} /> {member.shift}{member.trainingDays > 0 ? ` · training ${member.trainingDays}d` : ''}</span>
      </div>
      <Meter label="Clinical skill" right={`${member.skill}/100`} value={member.skill} tone="teal" small />
      <Meter label="Morale" right={`${Math.round(member.morale)}%`} value={member.morale} tone={member.morale < 45 ? 'red' : 'purple'} small />
      <div className="staff-facts">
        <div><span>Salary</span><strong>{money(member.salary)}/mo</strong></div>
        <div><span>Role</span><strong>{ROLE_INFO[member.role].name}</strong></div>
        <div><span>Days off</span><strong>{member.offDays.map((d) => WEEKDAYS[d]).join(', ')}</strong></div>
      </div>
      <footer>
        <Button size="sm" icon="book" onClick={onTrain} disabled={member.trainingDays > 0} title={`${money(trainCost)}`}>
          Train · {money(trainCost)}
        </Button>
        <Button size="sm" icon="award" onClick={onPromote}>Promote · {money(900)}</Button>
        <Button size="sm" variant="ghost" icon="trash" onClick={onFire}>Let go</Button>
      </footer>
    </article>
  )
}

const RotaRow = ({ member, day, clock }: { member: StaffMember; day: number; clock: number }) => {
  const { dispatch } = useGame()
  const update = (shift: Shift, offDays: number[]) =>
    dispatch({ type: 'SET_SCHEDULE', staffId: member.id, shift, offDays })
  const todayOff = member.offDays.includes(weekdayIndex(day))
  const workingNow = !todayOff && (member.shift === 'full' || (member.shift === 'morning' ? clock < 13.5 : clock >= 13))

  return (
    <div className={`rota-row${workingNow ? ' working' : ''}`}>
      <div className="rota-person">
        <StaffAvatar seed={member.avatar} size={34} />
        <div>
          <strong>{member.name}</strong>
          <small>{ROLE_INFO[member.role].name}</small>
        </div>
      </div>
      <div className="rota-shift">
        {(['morning', 'evening', 'full'] as Shift[]).map((shift) => (
          <button
            key={shift}
            className={member.shift === shift ? 'active' : ''}
            onClick={() => update(shift, member.offDays)}
          >
            {shift}
          </button>
        ))}
      </div>
      <div className="rota-days">
        {WEEKDAYS.map((label, index) => {
          const off = member.offDays.includes(index)
          return (
            <button
              key={label}
              className={`day-dot${off ? ' off' : ''}${index === weekdayIndex(day) ? ' today' : ''}`}
              title={`${label}${off ? ' — off' : ' — working'}`}
              onClick={() => {
                const next = off ? member.offDays.filter((d) => d !== index) : [...member.offDays, index]
                update(member.shift, next.slice(0, 2))
              }}
            >
              {label[0]}
            </button>
          )
        })}
      </div>
      <Tag tone={workingNow ? 'green' : todayOff ? 'neutral' : 'blue'}>{todayOff ? 'Day off' : workingNow ? 'On shift' : 'Later'}</Tag>
    </div>
  )
}

export const DepartmentStaffNote = ({ deptId }: { deptId: keyof typeof DEPT_MAP }) => {
  const { state: s } = useGame()
  if (!s) return null
  const def = DEPT_MAP[deptId]
  return (
    <span className="muted small">
      Needs {def.staff.map((role) => ROLE_INFO[role].name.toLowerCase()).join(' or ')}
    </span>
  )
}

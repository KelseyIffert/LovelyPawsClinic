import { useState } from 'react'
import { appointmentsForDay, fmtHour, todayAppointments, weekdayName } from '../game/engine'
import { money, severityLabel } from '../game/format'
import { useGame } from '../game/store'
import { AnimalArt, Icon } from './art'
import { Button, Empty, Panel, Tabs, Tag } from './kit'

export const Appointments = ({ onGoToPatients }: { onGoToPatients: () => void }) => {
  const { state: s, dispatch } = useGame()
  const [tab, setTab] = useState<'requests' | 'calendar'>('requests')
  const [dayOffset, setDayOffset] = useState(0)
  if (!s) return null

  const requests = [...s.requests].sort((a, b) => {
    if (a.urgency !== b.urgency) return b.urgency - a.urgency
    return a.expiresDay - b.expiresDay
  })
  const selectedDay = s.day + dayOffset
  const dayAppointments = appointmentsForDay(s, selectedDay)
  const today = todayAppointments(s)
  const week = Array.from({ length: 7 }, (_, index) => s.day + index)

  return (
    <div className="screen">
      <header className="page-head">
        <div>
          <span className="eyebrow">Front desk</span>
          <h1>Schedule</h1>
          <p>Answer requests, book appointments and check animals in. Requests that expire become lost clients.</p>
        </div>
        <div className="head-actions">
          <Tag tone={requests.length ? 'red' : 'neutral'}>{requests.length} request{requests.length === 1 ? '' : 's'}</Tag>
          <Tag tone="teal">{today.length} today</Tag>
          <Button icon="paw" onClick={onGoToPatients}>Waiting room</Button>
        </div>
      </header>

      <Tabs
        tabs={[
          { id: 'requests', label: 'Requests', count: requests.length },
          { id: 'calendar', label: 'Calendar', count: s.appointments.filter((a) => a.status === 'scheduled').length },
        ]}
        value={tab}
        onChange={setTab}
      />

      {tab === 'requests' && (
        <>
          {requests.length === 0 ? (
            <Panel>
              <Empty
                icon="phone"
                title="No waiting requests"
                text="New owners get in touch each morning. Launch a marketing campaign to raise demand."
                action={<Button onClick={() => setTab('calendar')}>View calendar</Button>}
              />
            </Panel>
          ) : (
            <div className="request-grid">
              {requests.map((request) => {
                const pet = s.pets.find((p) => p.id === request.petId)
                const client = s.clients.find((c) => c.id === request.ownerId)
                if (!pet || !client) return null
                const urgency = request.urgency
                const canToday = request.expiresDay >= s.day
                const canTomorrow = request.expiresDay >= s.day + 1
                const expiresToday = request.expiresDay <= s.day
                return (
                  <article key={request.id} className={`request-card urgency-${urgency}`}>
                    <div className="request-head">
                      <AnimalArt species={pet.species} size={52} />
                      <div className="request-title">
                        <strong>{pet.name}</strong>
                        <span>{pet.breed} · {client.name}</span>
                      </div>
                      <Tag tone={urgency === 3 ? 'red' : urgency === 2 ? 'purple' : 'neutral'}>
                        {request.kind === 'preventive' ? 'Preventive' : severityLabel(urgency)}
                      </Tag>
                    </div>
                    <p className="request-reason">{request.reason}</p>
                    <p className="request-note">{request.note}</p>
                    <div className="request-meta">
                      <span><Icon name="clock" size={13} /> Prefers day {request.day}, {fmtHour(request.hour)}</span>
                      <span className={expiresToday ? 'text-red' : ''}>
                        <Icon name="calendar" size={13} /> {expiresToday ? 'Expires today' : `Hold until day ${request.expiresDay}`}
                      </span>
                    </div>
                    <div className="request-actions">
                      <Button
                        size="sm"
                        variant="primary"
                        disabled={!canToday}
                        onClick={() => dispatch({ type: 'BOOK_REQUEST', requestId: request.id, day: s.day })}
                      >
                        Book today
                      </Button>
                      <Button
                        size="sm"
                        disabled={!canTomorrow}
                        onClick={() => dispatch({ type: 'BOOK_REQUEST', requestId: request.id, day: s.day + 1 })}
                      >
                        Tomorrow
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        disabled={request.expiresDay < s.day + 2}
                        onClick={() => dispatch({ type: 'BOOK_REQUEST', requestId: request.id, day: s.day + 2 })}
                      >
                        Day {s.day + 2}
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => dispatch({ type: 'DECLINE_REQUEST', requestId: request.id })}>
                        Decline
                      </Button>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
          <Panel title="How the front desk works">
            <div className="how-grid">
              <div><span className="how-num">1</span><strong>Book</strong><p>Choose a day within the owner’s window. Urgent cases expire today.</p></div>
              <div><span className="how-num">2</span><strong>Check in</strong><p>On the day, check the animal in. It joins your waiting room.</p></div>
              <div><span className="how-num">3</span><strong>Treat</strong><p>Examine, test, treat and discharge. Waiting too long costs satisfaction.</p></div>
            </div>
          </Panel>
        </>
      )}

      {tab === 'calendar' && (
        <div className="calendar-layout">
          <Panel title="Choose a day" subtitle="Booked appointments for the next week">
            <div className="day-strip">
              {week.map((day, index) => {
                const count = appointmentsForDay(s, day).length
                return (
                  <button
                    key={day}
                    className={`day-pill${dayOffset === index ? ' selected' : ''}${day === s.day ? ' today' : ''}`}
                    onClick={() => setDayOffset(index)}
                  >
                    <span>{index === 0 ? 'Today' : weekdayName(day)}</span>
                    <strong>Day {day}</strong>
                    <em>{count} appt{count === 1 ? '' : 's'}</em>
                  </button>
                )
              })}
            </div>
            <div className="day-summary">
              <div>
                <strong>{dayOffset === 0 ? 'Today' : `Day ${selectedDay}`}</strong>
                <span>{dayAppointments.length} appointment{dayAppointments.length === 1 ? '' : 's'} · {weekdayName(selectedDay)}</span>
              </div>
              {dayOffset === 0 && <Tag tone="teal">Open 08:00 — 19:00</Tag>}
            </div>
            {dayAppointments.length === 0 ? (
              <Empty icon="calendar" title="Nothing booked" text="Accept a request and schedule it for this day." />
            ) : (
              <ul className="appointment-list">
                {dayAppointments.map((appointment) => {
                  const pet = s.pets.find((p) => p.id === appointment.petId)
                  const client = s.clients.find((c) => c.id === appointment.ownerId)
                  if (!pet || !client) return null
                  return (
                    <li key={appointment.id} className={`appointment-row sev-${appointment.urgency}`}>
                      <span className="appt-hour">{fmtHour(appointment.hour)}</span>
                      <AnimalArt species={pet.species} size={38} />
                      <span className="appt-main">
                        <strong>{pet.name} <small>· {client.name}</small></strong>
                        <span>{appointment.reason}</span>
                      </span>
                      {dayOffset === 0 ? (
                        <Button
                          size="sm"
                          variant="primary"
                          icon="door"
                          onClick={() => {
                            dispatch({ type: 'CHECK_IN', appointmentId: appointment.id })
                            onGoToPatients()
                          }}
                        >
                          Check in
                        </Button>
                      ) : (
                        <Tag tone={appointment.urgency === 3 ? 'red' : 'neutral'}>{appointment.kind === 'preventive' ? 'Preventive' : severityLabel(appointment.urgency)}</Tag>
                      )}
                    </li>
                  )
                })}
              </ul>
            )}
          </Panel>

          <aside className="calendar-side">
            <Panel title="Today at a glance">
              <ul className="agenda">
                {today.length === 0 && <li className="muted small">No appointments booked today.</li>}
                {today.map((appointment) => {
                  const pet = s.pets.find((p) => p.id === appointment.petId)
                  return (
                    <li key={appointment.id}>
                      <strong>{fmtHour(appointment.hour)}</strong>
                      <span>{pet?.name ?? 'Patient'}</span>
                      <em>{appointment.kind === 'preventive' ? 'Preventive' : severityLabel(appointment.urgency)}</em>
                    </li>
                  )
                })}
              </ul>
            </Panel>
            <Panel title="Requests expiring">
              {s.requests.filter((r) => r.expiresDay <= s.day + 1).length === 0 ? (
                <p className="muted small">Nothing urgent in the inbox.</p>
              ) : (
                <ul className="expiring-list">
                  {s.requests
                    .filter((r) => r.expiresDay <= s.day + 1)
                    .slice(0, 5)
                    .map((request) => {
                      const pet = s.pets.find((p) => p.id === request.petId)
                      return (
                        <li key={request.id}>
                          <Icon name="clock" size={14} />
                          <span>{pet?.name ?? 'Patient'} — expires day {request.expiresDay}</span>
                        </li>
                      )
                    })}
                </ul>
              )}
              <Button size="sm" full onClick={() => setTab('requests')}>Review requests</Button>
            </Panel>
            <Panel title="Your prices" subtitle="Demand reacts to what you charge.">
              <ul className="price-mini">
                {s.prices.consult && (
                  <>
                    <li><span>Consultation</span><strong>{money(s.prices.consult)}</strong></li>
                    <li><span>Vaccination</span><strong>{money(s.prices.vaccination)}</strong></li>
                    <li><span>Grooming</span><strong>{money(s.prices.grooming)}</strong></li>
                  </>
                )}
              </ul>
            </Panel>
          </aside>
        </div>
      )}
    </div>
  )
}

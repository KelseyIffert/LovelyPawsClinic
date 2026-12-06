import { useMemo, useState } from 'react'
import { DEPT_MAP, SERVICES, SPECIES_MAP, TESTS, TEST_MAP } from '../game/data'
import {
  ambience,
  caseTemplate,
  clientOf,
  confidenceLabel,
  deptCapacity,
  deptLoad,
  deptUsable,
  diagnosisVisible,
  estimatedFee,
  petOf,
  previewSuccess,
  treatmentOf,
} from '../game/engine'
import { ageLabel, money, pct, severityLabel, speciesName } from '../game/format'
import { useGame } from '../game/store'
import type { GameState, PatientCase, Pet } from '../game/types'
import { AnimalArt, Icon } from './art'
import { CaseCard, stageLabel, stageTone } from './CaseCard'
import { Button, ConfirmInline, Empty, Meter, Panel, Ring, Tabs, Tag } from './kit'

// ---------------------------------------------------------------------------
// Patient list
// ---------------------------------------------------------------------------

export const Patients = ({ onOpenCase }: { onOpenCase: (id: string) => void }) => {
  const { state: s } = useGame()
  const [tab, setTab] = useState<'clinic' | 'records'>('clinic')
  const [query, setQuery] = useState('')
  const [recordPet, setRecordPet] = useState<string | null>(null)
  if (!s) return null

  const active = s.cases.filter((c) => c.kind === 'medical' || c.kind === 'preventive')
  const waiting = active.filter((c) => c.stage === 'waiting' || c.stage === 'examined')
  const recovering = active.filter((c) => c.stage === 'recovering' || c.stage === 'complication')
  const ready = active.filter((c) => c.stage === 'ready')

  const search = query.trim().toLowerCase()
  const pets = useMemo(() => {
    const list = s.pets.filter((pet) => {
      if (!search) return true
      const owner = s.clients.find((client) => client.id === pet.ownerId)
      return (
        pet.name.toLowerCase().includes(search) ||
        pet.breed.toLowerCase().includes(search) ||
        speciesName(pet.species).toLowerCase().includes(search) ||
        (owner?.name.toLowerCase().includes(search) ?? false) ||
        pet.history.some(
          (record) =>
            record.diagnosis.toLowerCase().includes(search) || record.treatment.toLowerCase().includes(search),
        )
      )
    })
    return list.sort((a, b) => {
      const lastA = a.history[0]?.day ?? 0
      const lastB = b.history[0]?.day ?? 0
      if (lastA !== lastB) return lastB - lastA
      return a.name.localeCompare(b.name)
    })
  }, [s, search])

  const current = recordPet ? s.pets.find((p) => p.id === recordPet) : null

  return (
    <div className="screen">
      <header className="page-head">
        <div>
          <span className="eyebrow">Clinical work</span>
          <h1>Patients</h1>
          <p>Examine, diagnose, treat and keep a record of every animal that comes through the door.</p>
        </div>
        <div className="head-actions">
          <Tag tone="purple">{active.length} active</Tag>
          <Tag tone="teal">{s.stats.recovered} recovered</Tag>
        </div>
      </header>

      <Tabs
        tabs={[
          { id: 'clinic', label: 'In the clinic', count: active.length },
          { id: 'records', label: 'Patient records', count: s.pets.length },
        ]}
        value={tab}
        onChange={setTab}
      />

      {tab === 'clinic' && (
        <>
          {active.length === 0 ? (
            <Panel>
              <Empty
                icon="paw"
                title="No animals in the clinic"
                text="Check a booked appointment in from the schedule, or accept a request to arrange one."
              />
            </Panel>
          ) : (
            <div className="patient-groups">
              {ready.length > 0 && (
                <section>
                  <h3 className="group-title"><Icon name="check" size={16} /> Ready to go home <Tag tone="green">{ready.length}</Tag></h3>
                  <div className="case-list">
                    {ready.map((c) => <CaseCard key={c.id} s={s} c={c} onOpen={onOpenCase} />)}
                  </div>
                </section>
              )}
              {recovering.length > 0 && (
                <section>
                  <h3 className="group-title"><Icon name="bed" size={16} /> In recovery <Tag tone="purple">{recovering.length}</Tag></h3>
                  <div className="case-list">
                    {recovering.map((c) => <CaseCard key={c.id} s={s} c={c} onOpen={onOpenCase} />)}
                  </div>
                </section>
              )}
              {waiting.length > 0 && (
                <section>
                  <h3 className="group-title"><Icon name="clock" size={16} /> Waiting to be seen <Tag tone="neutral">{waiting.length}</Tag></h3>
                  <div className="case-list">
                    {waiting.map((c) => <CaseCard key={c.id} s={s} c={c} onOpen={onOpenCase} />)}
                  </div>
                </section>
              )}
            </div>
          )}
        </>
      )}

      {tab === 'records' && (
        <>
          <div className="toolbar">
            <div className="search">
              <Icon name="search" size={16} />
              <input
                className="input"
                placeholder="Search pets, owners, breeds, diagnoses…"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </div>
            <span className="muted small">{pets.length} record{pets.length === 1 ? '' : 's'}</span>
          </div>
          {pets.length === 0 ? (
            <Panel><Empty icon="search" title="No records match" text="Try a pet name, an owner, a breed or a diagnosis." /></Panel>
          ) : (
            <div className="record-grid">
              {pets.map((pet) => {
                const owner = s.clients.find((client) => client.id === pet.ownerId)
                const last = pet.history[0]
                const inClinic = s.cases.find((c) => c.petId === pet.id)
                return (
                  <button key={pet.id} className="record-card" onClick={() => setRecordPet(pet.id)}>
                    <AnimalArt species={pet.species} size={46} />
                    <span className="record-main">
                      <strong>{pet.name} {inClinic && <Tag tone="purple">In clinic</Tag>}</strong>
                      <span>{pet.breed} · {ageLabel(pet.ageYears)}</span>
                      <em>{owner?.name ?? 'Unknown owner'}</em>
                    </span>
                    <span className="record-side">
                      {last ? (
                        <>
                          <strong>{last.diagnosis}</strong>
                          <small>Day {last.day} · {money(last.fee)}</small>
                        </>
                      ) : (
                        <small>No visits yet</small>
                      )}
                      <span className="record-count">{pet.history.length} record{pet.history.length === 1 ? '' : 's'}</span>
                    </span>
                  </button>
                )
              })}
            </div>
          )}
        </>
      )}

      {current && <PetRecordModal s={s} pet={current} onClose={() => setRecordPet(null)} onOpenCase={onOpenCase} />}
    </div>
  )
}

const PetRecordModal = ({
  s,
  pet,
  onClose,
  onOpenCase,
}: {
  s: GameState
  pet: Pet
  onClose: () => void
  onOpenCase: (id: string) => void
}) => {
  const { dispatch } = useGame()
  const owner = s.clients.find((client) => client.id === pet.ownerId)
  const activeCase = s.cases.find((c) => c.petId === pet.id)
  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div className="modal modal-lg" onMouseDown={(event) => event.stopPropagation()}>
        <header className="modal-head">
          <div className="record-head">
            <AnimalArt species={pet.species} size={58} />
            <div>
              <h2>{pet.name}</h2>
              <p>{pet.breed} · {speciesName(pet.species)} · {pet.sex} · {ageLabel(pet.ageYears)} · {pet.weightKg} kg</p>
            </div>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Close"><Icon name="close" size={18} /></button>
        </header>
        <div className="modal-body">
          <div className="record-facts">
            <div><span>Owner</span><strong>{owner?.name ?? '—'}</strong></div>
            <div><span>Personality</span><strong>{pet.personality}</strong></div>
            <div><span>Temperament notes</span><strong>{pet.notes || 'Calm handling works well.'}</strong></div>
            <div><span>Owner since</span><strong>{owner ? `Day ${owner.joinedDay}` : '—'}</strong></div>
          </div>

          {activeCase && (
            <div className="inline-cta">
              <Icon name="paw" size={18} />
              <div>
                <strong>Currently in the clinic</strong>
                <span>{activeCase.reason} · {stageLabel(activeCase)}</span>
              </div>
              <Button size="sm" variant="primary" onClick={() => { onClose(); onOpenCase(activeCase.id) }}>Open case</Button>
            </div>
          )}

          <h3 className="subhead">Medical & treatment history</h3>
          {pet.history.length === 0 ? (
            <Empty icon="clipboard" title="Nothing on file yet" text="This patient has no recorded visits." />
          ) : (
            <ul className="history-list">
              {pet.history.map((record) => (
                <li key={record.id}>
                  <span className={`history-dot outcome-${record.outcome}`} />
                  <div>
                    <strong>{record.diagnosis}</strong>
                    <span>{record.treatment} · {record.vetName}</span>
                    <em>Day {record.day} · {record.reason} · {money(record.fee)}</em>
                  </div>
                  <Tag tone={record.outcome === 'recovered' ? 'teal' : record.outcome === 'referred' ? 'blue' : 'red'}>
                    {record.outcome}
                  </Tag>
                </li>
              ))}
            </ul>
          )}

          {owner && (
            <div className="record-notes">
              <h4>Client notes</h4>
              <ul>
                {owner.notes.slice(-3).map((note, index) => <li key={index}>{note}</li>)}
              </ul>
            </div>
          )}
        </div>
        <footer className="modal-foot">
          <span className="muted small">Follow-ups build loyalty and catch problems early.</span>
          <div className="row-actions">
            <Button
              size="sm"
              icon="calendar"
              onClick={() => dispatch({ type: 'FOLLOW_UP', petId: pet.id, caseId: activeCase?.id ?? '' })}
            >
              Book follow-up in 7 days
            </Button>
            <Button size="sm" variant="primary" onClick={onClose}>Close record</Button>
          </div>
        </footer>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Case detail
// ---------------------------------------------------------------------------

export const CaseView = ({ caseId, onBack }: { caseId: string; onBack: () => void }) => {
  const { state: s, dispatch } = useGame()
  const [confirmRefer, setConfirmRefer] = useState(false)
  if (!s) return null
  const c = s.cases.find((x) => x.id === caseId)
  if (!c) {
    return (
      <div className="screen">
        <Panel>
          <Empty
            icon="paw"
            title="This case is closed"
            text="The patient has been discharged or referred. Their full record lives in Patient records."
            action={<Button variant="primary" onClick={onBack}>Back to patients</Button>}
          />
        </Panel>
      </div>
    )
  }
  const pet = petOf(s, c)
  const client = clientOf(s, c)
  const template = caseTemplate(c)
  if (!pet || !client) return null
  const treatment = treatmentOf(c)
  const species = SPECIES_MAP[pet.species]
  const wait = Math.max(0, s.clock - c.checkedInAt)
  const patience = 2 + client.patience * 0.75
  const examRoom = s.departments.exam
  const feeRange = template ? template.treatments.map((t) => estimatedFee(s, c, t)) : []
  const estFee = treatment ? estimatedFee(s, c) : feeRange.length ? Math.min(...feeRange) : s.prices.consult
  const overBudget = estFee > client.budget

  return (
    <div className="screen case-screen">
      <div className="case-topbar">
        <button className="back-link" onClick={onBack}>
          <Icon name="arrowLeft" size={16} /> Back
        </button>
        <div className="case-crumbs">
          <span>{pet.name}</span>
          <Icon name="arrowRight" size={12} />
          <span>{c.kind === 'preventive' ? 'Preventive care' : 'Medical case'}</span>
        </div>
        <Tag tone={stageTone(c)}>{stageLabel(c)}</Tag>
      </div>

      <section className="case-hero">
        <div className="case-hero-art">
          <AnimalArt species={pet.species} size={96} />
          <span className="case-hero-badge">{species.name}</span>
        </div>
        <div className="case-hero-main">
          <span className="eyebrow">
            {c.kind === 'preventive' ? 'Preventive appointment' : severityLabel(c.severity)} · Checked in {String(Math.floor(c.checkedInAt)).padStart(2, '0')}:00
          </span>
          <h1>{pet.name}</h1>
          <p>{pet.breed} · {pet.sex} · {ageLabel(pet.ageYears)} · {pet.weightKg} kg · {pet.personality.toLowerCase()}</p>
          <div className="case-hero-tags">
            <Tag tone="blue" icon="heart">{client.name}</Tag>
            <Tag tone="neutral" icon="clock">{wait.toFixed(1)}h wait · patience {patience.toFixed(1)}h</Tag>
            {pet.rescued && <Tag tone="teal" icon="paw">Rescue partner</Tag>}
            {pet.history.length > 0 && <Tag tone="purple" icon="clipboard">Returning patient</Tag>}
          </div>
          <p className="case-reason-line">{c.reason}</p>
        </div>
        <div className="case-hero-side">
          <Ring value={c.confidence} label="diagnosis confidence" size={96} />
          <div className="diagnosis-line">
            <span>{confidenceLabel(c.confidence)}</span>
            <strong>{diagnosisVisible(c) ? template?.diagnosis : 'Undetermined'}</strong>
            {!diagnosisVisible(c) && <em>Run relevant tests to narrow it down.</em>}
          </div>
        </div>
      </section>

      <div className="case-grid">
        <div className="case-left">
          {c.kind === 'preventive' && c.serviceId && (
            <Panel title="Preventive service" subtitle="Quick, positive visits build loyalty and steady income.">
              <div className="service-hero">
                <span className="service-icon"><Icon name={SERVICES.find((x) => x.id === c.serviceId)?.id === 'grooming' ? 'scissors' : 'heart'} size={22} /></span>
                <div>
                  <h3>{SERVICES.find((x) => x.id === c.serviceId)?.name}</h3>
                  <p>{SERVICES.find((x) => x.id === c.serviceId)?.desc}</p>
                  <div className="row-chips">
                    <Tag tone="blue">{DEPT_MAP[SERVICES.find((x) => x.id === c.serviceId)?.dept ?? 'exam'].short}</Tag>
                    <Tag tone="teal">{money(s.prices[c.serviceId])}</Tag>
                    <Tag tone="neutral">{SERVICES.find((x) => x.id === c.serviceId)?.hours}h</Tag>
                  </div>
                </div>
              </div>
              <div className="inline-cta">
                <Icon name="door" size={18} />
                <div>
                  <strong>Ready to be seen</strong>
                  <span>Perform the service and send the owner home happy.</span>
                </div>
                <Button
                  variant="primary"
                  icon="check"
                  onClick={() => dispatch({ type: 'PERFORM_SERVICE', caseId: c.id })}
                >
                  Perform service · {money(s.prices[c.serviceId])}
                </Button>
              </div>
            </Panel>
          )}

          {c.kind === 'medical' && (
            <>
              <Panel title="Presenting symptoms" subtitle="What the owner reported and what you can observe.">
                <div className="symptom-grid">
                  {c.symptoms.map((symptom) => (
                    <span key={symptom} className="symptom"><Icon name="pulse" size={14} />{symptom}</span>
                  ))}
                </div>
                <div className="exam-note">
                  <Icon name="stethoscope" size={17} />
                  <div>
                    <strong>{c.stage === 'waiting' ? 'Not yet examined' : 'Clinical examination complete'}</strong>
                    <span>
                      {c.stage === 'waiting'
                        ? 'A veterinarian or nurse needs 30 minutes in an exam room.'
                        : 'Findings recorded in the case notes. Further diagnostics will sharpen the picture.'}
                    </span>
                  </div>
                  {c.stage === 'waiting' && (
                    <Button
                      variant="primary"
                      size="sm"
                      icon="stethoscope"
                      onClick={() => dispatch({ type: 'EXAMINE', caseId: c.id })}
                    >
                      Examine patient
                    </Button>
                  )}
                </div>
                {c.stage === 'waiting' && examRoom.built && deptLoad(s, 'exam') >= deptCapacity(s, 'exam') && (
                  <p className="warn-line"><Icon name="alert" size={14} /> All exam rooms are occupied right now.</p>
                )}
              </Panel>

              <Panel
                title="Diagnostics"
                subtitle="Choose tests that will actually answer the question. Every test costs money and clinic time; tests for rooms you have not built are sent to a partner lab at a premium."
              >
                <div className="test-grid">
                  {TESTS.map((test) => {
                    const done = c.testsDone.includes(test.id)
                    const built = deptUsable(s, test.dept)
                    const running = c.occupied && c.occupied.until > s.clock
                    const price = built ? test.price : Math.round(test.price * 1.5)
                    const hours = test.hours + (built ? 0 : 1)
                    return (
                      <button
                        key={test.id}
                        className={`test-card${done ? ' done' : ''}${built ? '' : ' send-out'}`}
                        disabled={done || Boolean(running)}
                        onClick={() => dispatch({ type: 'RUN_TEST', caseId: c.id, testId: test.id })}
                        title={built ? test.desc : `${test.desc} Sent to a partner lab; results take an extra hour and cost 50% more.`}
                      >
                        <span className="test-top">
                          <span className="test-name">{test.name}</span>
                          {done ? <Icon name="check" size={15} /> : <span className="test-price">{money(price)}</span>}
                        </span>
                        <span className="test-desc">{test.desc}</span>
                        <span className="test-meta">
                          <Tag tone={built ? 'blue' : 'purple'}>{DEPT_MAP[test.dept].short}</Tag>
                          <span>{hours}h</span>
                          {!built && <span className="lock"><Icon name="arrowRight" size={11} /> send-out</span>}
                        </span>
                      </button>
                    )
                  })}
                </div>
                <p className="hint-line">
                  Already run: {c.testsDone.length ? c.testsDone.map((id) => TEST_MAP[id]?.name).join(', ') : 'none'}.
                  Some tests are far more useful for a given presentation than others.
                </p>
              </Panel>

              <Panel
                title="Treatment plan"
                subtitle={
                  diagnosisVisible(c)
                    ? `Likely diagnosis: ${template?.diagnosis}. Pick the plan that fits the patient, the owner and the clinic.`
                    : 'You can treat before confirming a diagnosis, but guesswork lowers the chance of success.'
                }
              >
                <div className="treatment-list">
                  {template?.treatments.map((option) => {
                    const chance = previewSuccess(s, c, option)
                    const built = s.departments[option.dept].built
                    const fee = estimatedFee(s, c, option)
                    const busy = Boolean(c.occupied && c.occupied.until > s.clock)
                    return (
                      <div key={option.id} className={`treatment-card${option.best ? ' best' : ''}`}>
                        <div className="treatment-head">
                          <div>
                            <strong>{option.name}</strong>
                            <div className="row-chips">
                              <Tag tone={built ? 'blue' : 'neutral'}>{DEPT_MAP[option.dept].short}</Tag>
                              <Tag tone="neutral">{option.hours}h</Tag>
                              {option.days > 0 && <Tag tone="purple">{option.days}d recovery</Tag>}
                              {!built && <Tag tone="red">Department missing</Tag>}
                            </div>
                          </div>
                          <div className="treatment-price">
                            <strong>{money(fee)}</strong>
                            <span>owner estimate</span>
                          </div>
                        </div>
                        <p className="treatment-note">{option.note}</p>
                        <div className="treatment-foot">
                          <div className="chance">
                            <Meter
                              value={chance}
                              tone={chance >= 75 ? 'green' : chance >= 50 ? 'teal' : 'red'}
                              label="Likely success"
                              right={pct(chance)}
                              small
                            />
                          </div>
                          <Button
                            size="sm"
                            variant={option.best ? 'primary' : 'secondary'}
                            disabled={!built || busy}
                            onClick={() => dispatch({ type: 'TREAT', caseId: c.id, treatmentId: option.id })}
                          >
                            {c.stage === 'complication' ? 'Try this plan' : 'Perform treatment'}
                          </Button>
                        </div>
                      </div>
                    )
                  })}
                </div>
                {!s.departments.pharmacy.built && (
                  <p className="warn-line"><Icon name="alert" size={14} /> A pharmacy is required before any medical treatment can be dispensed.</p>
                )}
              </Panel>
            </>
          )}

          <Panel title="Case notes" subtitle="The clinical story so far">
            {c.notes.length === 0 ? (
              <p className="muted small">No notes yet. Examine the patient to begin.</p>
            ) : (
              <ol className="note-timeline">
                {[...c.notes].reverse().map((note, index) => (
                  <li key={index}>{note}</li>
                ))}
              </ol>
            )}
          </Panel>
        </div>

        <aside className="case-side">
          <Panel title="Owner & estimate">
            <div className="owner-block">
              <span className="owner-avatar"><Icon name="heart" size={20} /></span>
              <div>
                <strong>{client.name}</strong>
                <span>{client.personality}</span>
              </div>
              <Tag tone={client.relationship >= 70 ? 'teal' : client.relationship >= 45 ? 'blue' : 'red'}>
                {Math.round(client.relationship)}/100
              </Tag>
            </div>
            <div className="owner-stats">
              <div><span>Comfortable budget</span><strong>{money(client.budget)}</strong></div>
              <div><span>Visits</span><strong>{client.visits}</strong></div>
              <div><span>Current estimate</span><strong className={overBudget ? 'text-red' : ''}>{money(estFee)}</strong></div>
            </div>
            {overBudget ? (
              <p className="warn-line"><Icon name="alert" size={14} /> Above this owner’s comfort zone. Expect lower satisfaction unless the value is clear.</p>
            ) : (
              <p className="good-line"><Icon name="check" size={14} /> Within this owner’s expected budget.</p>
            )}
            <p className="hint-line">Fees include the consultation, treatment and any recovery stay. Diagnostics are charged as they are run.</p>
          </Panel>

          <Panel title="Actions">
            <div className="action-stack">
              {c.severity === 3 && !c.triaged && s.departments.emergency.built && (
                <Button full icon="pulse" onClick={() => dispatch({ type: 'TRIAGE', caseId: c.id })}>
                  Triage & stabilise
                </Button>
              )}
              {(c.stage === 'recovering' || c.stage === 'complication') && (
                <Button
                  full
                  icon="heart"
                  disabled={c.monitoredDay === s.day}
                  onClick={() => dispatch({ type: 'MONITOR', caseId: c.id })}
                >
                  {c.monitoredDay === s.day ? 'Monitored today' : 'Monitor recovery'}
                </Button>
              )}
              {(c.stage === 'ready' || c.stage === 'complication') && (
                <Button full variant="primary" icon="check" onClick={() => dispatch({ type: 'DISCHARGE', caseId: c.id })}>
                  {c.stage === 'ready' ? 'Discharge patient' : 'Discharge with complications'}
                </Button>
              )}
              {(c.stage === 'ready' || c.stage === 'complication') && (
                <Button full icon="calendar" onClick={() => dispatch({ type: 'FOLLOW_UP', petId: pet.id, caseId: c.id })}>
                  Arrange follow-up
                </Button>
              )}
              {c.kind === 'medical' && (
                <Button full variant="ghost" icon="arrowRight" onClick={() => setConfirmRefer(true)}>
                  Refer to specialist centre
                </Button>
              )}
            </div>
            {confirmRefer && (
              <ConfirmInline
                text="Refer this patient and close the case?"
                confirmLabel="Refer"
                onConfirm={() => { dispatch({ type: 'REFER', caseId: c.id }); setConfirmRefer(false); onBack() }}
                onCancel={() => setConfirmRefer(false)}
              />
            )}
            {c.stage === 'recovering' && c.daysLeft > 0 && (
              <p className="hint-line">Recovery advances when you end the day. Discharge becomes available once the stay is complete.</p>
            )}
            {c.stage === 'waiting' && (
              <p className="hint-line">Examining is the first step. Diagnostics and treatment follow from the exam room.</p>
            )}
          </Panel>

          {template && (
            <Panel title="Learning note">
              <p className="education">{template.education}</p>
              <span className="muted small">Simplified for the game. Not veterinary advice.</span>
            </Panel>
          )}

          <Panel title="Patient history" subtitle={`${pet.history.length} previous record${pet.history.length === 1 ? '' : 's'}`}>
            {pet.history.length === 0 ? (
              <p className="muted small">First visit on file.</p>
            ) : (
              <ul className="mini-history">
                {pet.history.slice(0, 4).map((record) => (
                  <li key={record.id}>
                    <strong>{record.diagnosis}</strong>
                    <span>Day {record.day} · {record.treatment}</span>
                  </li>
                ))}
              </ul>
            )}
            <div className="mini-facts">
              <span>{species.lifespan} lifespan</span>
              <span>{pet.personality}</span>
              <span>{ambience(s)} comfort points</span>
            </div>
          </Panel>
        </aside>
      </div>

      <footer className="case-disclaimer">
        <Icon name="alert" size={14} />
        <span>
          Veterinary Clinic Simulator is a fictional management game. Its cases, treatments and prices are simplified for
          play and are not a veterinary training tool or a substitute for professional care.
        </span>
      </footer>
    </div>
  )
}

export const ActiveCaseCount = ({ s }: { s: GameState }) => <span>{s.cases.length}</span>
export type { PatientCase }

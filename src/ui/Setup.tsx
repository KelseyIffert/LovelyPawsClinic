import { useState } from 'react'
import { DEPT_MAP, DIFFICULTIES, LOCATIONS, ROLE_INFO, SCENARIOS, SCENARIO_MAP, SIZES } from '../game/data'
import { createInitialState, defaultSetup } from '../game/generate'
import { useGame } from '../game/store'
import type { ClinicSize, Difficulty, SetupChoices } from '../game/types'
import { money } from '../game/format'
import { ClinicMark, Icon } from './art'
import { Button, Field, Meter, Tag } from './kit'
import { EMBLEMS, PALETTES, PALETTE_MAP, SIGN_STYLES } from './palettes'

const SCENARIO_ICONS: Record<string, string> = {
  neighborhood: 'home',
  rural: 'tree',
  emergency: 'pulse',
  center: 'building',
  specialist: 'award',
}

export const SetupScreen = () => {
  const { startNew, slots, loadSlot } = useGame()
  const [step, setStep] = useState(0)
  const [choices, setChoices] = useState<SetupChoices>(() => {
    const base = defaultSetup()
    const scenario = SCENARIO_MAP.neighborhood
    return {
      ...base,
      locationId: scenario.locationId,
      size: scenario.size,
      difficulty: scenario.difficulty,
      startingBudget: scenario.money,
    }
  })

  const scenario = SCENARIO_MAP[choices.scenarioId]
  const location = LOCATIONS.find((l) => l.id === choices.locationId) ?? LOCATIONS[0]
  const palette = PALETTE_MAP[choices.palette] ?? PALETTES[0]
  const size = SIZES[choices.size]

  const pickScenario = (id: string) => {
    const next = SCENARIO_MAP[id]
    setChoices((prev) => ({
      ...prev,
      scenarioId: id,
      locationId: next.locationId,
      size: next.size,
      difficulty: next.difficulty,
      startingBudget: next.money,
    }))
  }

  const staffCount = scenario.staff.reduce((sum, entry) => sum + entry.count, 0)
  const monthlyEstimate =
    scenario.staff.reduce((sum, entry) => sum + ROLE_INFO[entry.role].baseSalary * entry.count, 0) *
      DIFFICULTIES[choices.difficulty].salaryMult +
    location.rent +
    Object.keys(scenario.departments).reduce((sum, id) => sum + (DEPT_MAP[id as keyof typeof DEPT_MAP]?.upkeep ?? 0), 0)

  const start = () => {
    const state = createInitialState({
      ...choices,
      clinicName: choices.clinicName.trim() || 'Willow Creek Veterinary',
    })
    startNew(state)
  }

  const update = <K extends keyof SetupChoices>(key: K, value: SetupChoices[K]) =>
    setChoices((prev) => ({ ...prev, [key]: value }))

  return (
    <div className="setup" style={{ ['--accent' as string]: palette.accent, ['--accent-deep' as string]: palette.deep, ['--accent-soft' as string]: palette.soft }}>
      <div className="setup-backdrop" aria-hidden="true">
        <span className="blob b1" />
        <span className="blob b2" />
        <span className="blob b3" />
      </div>
      <header className="setup-top">
        <div className="brand-lockup">
          <span className="brand-mark"><Icon name="paw" size={22} /></span>
          <div>
            <strong>Veterinary Clinic Simulator</strong>
            <span>Build a practice worth trusting</span>
          </div>
        </div>
        <span className="setup-note">Fictional management game</span>
      </header>

      <main className="setup-main">
        <div className="setup-intro">
          <span className="eyebrow">Create your clinic</span>
          <h1>Every practice starts with a door, a name and a plan.</h1>
          <p>
            Choose the kind of clinic you want to run, then build it into a hospital the whole district trusts. Patients,
            owners, staff and money all remember what you do.
          </p>
          <ol className="setup-steps">
            {['Starting scenario', 'Your clinic', 'Open the doors'].map((label, index) => (
              <li key={label} className={index === step ? 'active' : index < step ? 'done' : ''}>
                <span>{index < step ? <Icon name="check" size={13} /> : index + 1}</span>
                {label}
              </li>
            ))}
          </ol>
          {slots.length > 0 && (
            <div className="setup-saves">
              <span className="eyebrow">Saved clinics</span>
              <ul>
                {slots.map((meta) => (
                  <li key={meta.slot}>
                    <div>
                      <strong>{meta.clinicName}</strong>
                      <span>Day {meta.day} · {money(meta.money)} · reputation {meta.reputation}</span>
                    </div>
                    <Button size="sm" variant="secondary" onClick={() => loadSlot(meta.slot)}>
                      Load
                    </Button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="setup-card">
          {step === 0 && (
            <div className="setup-panel">
              <div className="setup-panel-head">
                <h2>Pick a starting scenario</h2>
                <p>Each one begins with different rooms, people and money. You can grow in any direction from there.</p>
              </div>
              <div className="scenario-grid">
                {SCENARIOS.map((option) => (
                  <button
                    key={option.id}
                    className={`scenario-card${choices.scenarioId === option.id ? ' selected' : ''}`}
                    onClick={() => pickScenario(option.id)}
                  >
                    <span className="scenario-icon"><Icon name={SCENARIO_ICONS[option.id] ?? 'paw'} size={22} /></span>
                    <strong>{option.name}</strong>
                    <span className="scenario-tag">{option.tagline}</span>
                    <span className="scenario-desc">{option.desc}</span>
                    <span className="scenario-foot">
                      <Tag tone={option.difficulty === 'relaxed' ? 'teal' : option.difficulty === 'standard' ? 'blue' : 'red'}>
                        {DIFFICULTIES[option.difficulty].name}
                      </Tag>
                      <span className="muted small">Goal: {option.goal.label}</span>
                    </span>
                  </button>
                ))}
              </div>
              <div className="setup-actions">
                <span className="muted small">Step 1 of 3</span>
                <Button variant="primary" icon="arrowRight" onClick={() => setStep(1)}>Continue</Button>
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="setup-panel">
              <div className="setup-panel-head">
                <h2>Make it yours</h2>
                <p>Name the practice, choose the neighbourhood and decide how much room you start with.</p>
              </div>

              <div className="brand-preview" style={{ background: `linear-gradient(135deg, ${palette.deep}, ${palette.accent})` }}>
                <div className="brand-preview-inner">
                  <ClinicMark emblem={choices.emblem} size={46} />
                  <div className={`sign sign-${choices.signStyle}`}>
                    <strong>{choices.clinicName || 'Your clinic name'}</strong>
                    <span>{location.name} · {location.region}</span>
                  </div>
                </div>
                <span className="brand-preview-tag">Open 08:00 — 19:00</span>
              </div>

              <div className="setup-grid">
                <Field label="Clinic name">
                  <input
                    className="input"
                    value={choices.clinicName}
                    maxLength={46}
                    placeholder="Willow Creek Veterinary"
                    onChange={(event) => update('clinicName', event.target.value)}
                  />
                </Field>
                <Field label="Starting funds" hint="Covers equipment, wages and the first weeks of rent.">
                  <div className="budget-input">
                    <input
                      className="input"
                      type="number"
                      min={4000}
                      max={200000}
                      step={500}
                      value={choices.startingBudget}
                      onChange={(event) => update('startingBudget', Number(event.target.value) || 0)}
                    />
                    <div className="budget-presets">
                      {[8000, 16000, 32000, 60000].map((amount) => (
                        <button key={amount} className="chip-btn" onClick={() => update('startingBudget', amount)}>
                          {money(amount)}
                        </button>
                      ))}
                    </div>
                  </div>
                </Field>
              </div>

              <div className="setup-grid two">
                <div>
                  <span className="field-label">Emblem</span>
                  <div className="emblem-row">
                    {EMBLEMS.map((emblem) => (
                      <button
                        key={emblem.id}
                        className={`emblem-btn${choices.emblem === emblem.id ? ' selected' : ''}`}
                        onClick={() => update('emblem', emblem.id)}
                        title={emblem.name}
                      >
                        <ClinicMark emblem={emblem.id} size={34} soft />
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <span className="field-label">Interior palette</span>
                  <div className="palette-row">
                    {PALETTES.map((entry) => (
                      <button
                        key={entry.id}
                        className={`palette-btn${choices.palette === entry.id ? ' selected' : ''}`}
                        onClick={() => update('palette', entry.id)}
                        title={entry.name}
                      >
                        <span style={{ background: entry.accent }} />
                        <span style={{ background: entry.soft }} />
                        <span style={{ background: entry.deep }} />
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="setup-block">
                <span className="field-label">Sign style</span>
                <div className="segmented">
                  {SIGN_STYLES.map((style) => (
                    <button
                      key={style.id}
                      className={`seg${choices.signStyle === style.id ? ' active' : ''}`}
                      onClick={() => update('signStyle', style.id)}
                    >
                      <strong>{style.name}</strong>
                      <span>{style.desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="setup-block">
                <span className="field-label">Location</span>
                <div className="location-list">
                  {LOCATIONS.filter((entry) => entry.unlockRep === 0).map((entry) => (
                    <button
                      key={entry.id}
                      className={`location-row${choices.locationId === entry.id ? ' selected' : ''}`}
                      onClick={() => update('locationId', entry.id)}
                    >
                      <span className="location-pin"><Icon name="building" size={17} /></span>
                      <span className="location-main">
                        <strong>{entry.name}</strong>
                        <span>{entry.region}</span>
                      </span>
                      <span className="location-traits">
                        <span><Meter small value={entry.volume} max={1.5} tone="teal" /> Demand {Math.round(entry.volume * 100)}%</span>
                        <span><Meter small value={entry.budget} max={1.5} tone="purple" /> Budgets {Math.round(entry.budget * 100)}%</span>
                        <span><Meter small value={entry.cost} max={1.5} tone="red" /> Costs {Math.round(entry.cost * 100)}%</span>
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="setup-grid two">
                <div>
                  <span className="field-label">Clinic size</span>
                  <div className="size-row">
                    {(Object.keys(SIZES) as ClinicSize[]).map((id) => (
                      <button
                        key={id}
                        className={`size-card${choices.size === id ? ' selected' : ''}`}
                        onClick={() => update('size', id)}
                      >
                        <strong>{SIZES[id].name}</strong>
                        <span>{SIZES[id].cols} × {SIZES[id].rows} floor</span>
                        <small>{SIZES[id].desc}</small>
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <span className="field-label">Difficulty</span>
                  <div className="difficulty-list">
                    {(Object.keys(DIFFICULTIES) as Difficulty[]).map((id) => (
                      <button
                        key={id}
                        className={`difficulty-row${choices.difficulty === id ? ' selected' : ''}`}
                        onClick={() => update('difficulty', id)}
                      >
                        <span className={`difficulty-dot d-${id}`} />
                        <span>
                          <strong>{DIFFICULTIES[id].name}</strong>
                          <small>{DIFFICULTIES[id].desc}</small>
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="setup-actions">
                <Button variant="ghost" icon="arrowLeft" onClick={() => setStep(0)}>Back</Button>
                <Button variant="primary" icon="arrowRight" onClick={() => setStep(2)}>Review clinic</Button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="setup-panel">
              <div className="setup-panel-head">
                <h2>Ready to open</h2>
                <p>Here is how the practice starts. Nothing is permanent — every choice can grow.</p>
              </div>

              <div className="review-hero">
                <div>
                  <span className="eyebrow">{scenario.name}</span>
                  <h3>{choices.clinicName || 'Your clinic'}</h3>
                  <p>{location.name}, {location.region} · {size.name} building · {DIFFICULTIES[choices.difficulty].name}</p>
                </div>
                <div className="review-money">
                  <span>Starting funds</span>
                  <strong>{money(choices.startingBudget)}</strong>
                  <small>≈ {money(monthlyEstimate)} fixed costs / month</small>
                </div>
              </div>

              <div className="review-grid">
                <div className="review-block">
                  <h4>Departments</h4>
                  <ul className="review-list">
                    {Object.entries(scenario.departments).map(([id, level]) => (
                      <li key={id}>
                        <span className="review-icon"><Icon name={DEPT_MAP[id as keyof typeof DEPT_MAP].icon} size={15} /></span>
                        <span>{DEPT_MAP[id as keyof typeof DEPT_MAP].name}</span>
                        <Tag tone="teal">Level {level}</Tag>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="review-block">
                  <h4>Team</h4>
                  <ul className="review-list">
                    {scenario.staff.map((entry) => (
                      <li key={entry.role}>
                        <span className="review-icon"><Icon name={ROLE_INFO[entry.role].icon} size={15} /></span>
                        <span>{ROLE_INFO[entry.role].plural}</span>
                        <Tag tone="purple">×{entry.count}</Tag>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="review-block">
                  <h4>Challenge</h4>
                  <div className="goal-preview">
                    <Icon name="target" size={20} />
                    <div>
                      <strong>{scenario.goal.label}</strong>
                      <span>Tracked on your dashboard as the practice grows.</span>
                    </div>
                  </div>
                  <div className="perk-list">
                    {scenario.perks.map((perk) => (
                      <span key={perk}><Icon name="check" size={13} /> {perk}</span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="setup-disclaimer">
                <Icon name="alert" size={15} />
                <span>
                  A lighthearted management simulation. All animals, people and cases are fictional, and nothing here is
                  veterinary training or a substitute for professional care.
                </span>
              </div>

              <div className="setup-actions">
                <Button variant="ghost" icon="arrowLeft" onClick={() => setStep(1)}>Back</Button>
                <Button variant="primary" size="lg" icon="paw" onClick={start}>Open the clinic</Button>
              </div>
            </div>
          )}
        </div>
      </main>
      <footer className="setup-foot">
        <span>{SCENARIOS.length} starting scenarios · 14 departments · 12 species · dozens of cases</span>
        <span>Progress saves in this browser</span>
      </footer>
    </div>
  )
}

import { useEffect, useState } from 'react'
import { weekdayName } from './game/engine'
import { dayLabel, money } from './game/format'
import { useGame } from './game/store'
import { Appointments } from './ui/Appointments'
import { Clinic } from './ui/Clinic'
import { Clients } from './ui/Clients'
import { Dashboard } from './ui/Dashboard'
import { Finance } from './ui/Finance'
import { CaseView, Patients } from './ui/Patients'
import { Progress } from './ui/Progress'
import { StaffScreen } from './ui/Staff'
import { SetupScreen } from './ui/Setup'
import { ClinicMark, Icon } from './ui/art'
import { Button } from './ui/kit'
import { NAV_ITEMS } from './ui/nav'
import type { Screen } from './ui/nav'
import { EventModal, GameOverModal, HelpModal, SaveModal, Toasts } from './ui/Overlays'
import { PALETTE_MAP, PALETTES } from './ui/palettes'

const App = () => {
  const { state: s, dispatch, quitToTitle } = useGame()
  const [screen, setScreen] = useState<Screen>('dashboard')
  const [caseId, setCaseId] = useState<string | null>(null)
  const [saveOpen, setSaveOpen] = useState(false)
  const [helpOpen, setHelpOpen] = useState(false)

  const palette = PALETTE_MAP[s?.setup.palette ?? 'seafoam'] ?? PALETTES[0]

  useEffect(() => {
    const root = document.documentElement
    root.style.setProperty('--accent', palette.accent)
    root.style.setProperty('--accent-deep', palette.deep)
    root.style.setProperty('--accent-soft', palette.soft)
  }, [palette])

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [screen, caseId])

  if (!s) return <SetupScreen />

  const go = (next: Screen) => {
    setScreen(next)
    setCaseId(null)
  }

  const openCase = (id: string) => {
    setCaseId(id)
    setScreen('patients')
  }

  const endDay = () => {
    dispatch({ type: 'END_DAY' })
    setCaseId(null)
  }

  const screenForNav = () => {
    if (caseId) return <CaseView caseId={caseId} onBack={() => setCaseId(null)} />
    switch (screen) {
      case 'dashboard':
        return <Dashboard onOpenCase={openCase} onNavigate={go} onEndDay={endDay} onSave={() => setSaveOpen(true)} />
      case 'patients':
        return <Patients onOpenCase={openCase} />
      case 'appointments':
        return <Appointments onGoToPatients={() => go('patients')} />
      case 'clinic':
        return <Clinic />
      case 'staff':
        return <StaffScreen />
      case 'clients':
        return <Clients />
      case 'finance':
        return <Finance />
      case 'progress':
        return <Progress />
      default:
        return null
    }
  }

  return (
    <div className="app-shell" style={{ ['--accent' as string]: palette.accent, ['--accent-deep' as string]: palette.deep, ['--accent-soft' as string]: palette.soft }}>
      <aside className="sidebar">
        <div className="side-brand">
          <ClinicMark emblem={s.setup.emblem} size={40} />
          <div className="side-brand-text">
            <strong>{s.setup.clinicName}</strong>
            <span>{dayLabel(s.day)}</span>
          </div>
        </div>

        <nav className="side-nav">
          <span className="nav-label">Practice</span>
          {NAV_ITEMS.slice(0, 3).map((item) => (
            <button
              key={item.id}
              className={`nav-item${!caseId && screen === item.id ? ' active' : ''}`}
              onClick={() => go(item.id)}
            >
              <Icon name={item.icon} size={18} />
              <span>{item.label}</span>
              {item.id === 'patients' && s.cases.length > 0 && <em className="nav-count">{s.cases.length}</em>}
              {item.id === 'appointments' && s.requests.length > 0 && <em className="nav-dot" />}
            </button>
          ))}
          <span className="nav-label">Manage</span>
          {NAV_ITEMS.slice(3, 6).map((item) => (
            <button
              key={item.id}
              className={`nav-item${!caseId && screen === item.id ? ' active' : ''}`}
              onClick={() => go(item.id)}
            >
              <Icon name={item.icon} size={18} />
              <span>{item.label}</span>
            </button>
          ))}
          <span className="nav-label">Business</span>
          {NAV_ITEMS.slice(6).map((item) => (
            <button
              key={item.id}
              className={`nav-item${!caseId && screen === item.id ? ' active' : ''}`}
              onClick={() => go(item.id)}
            >
              <Icon name={item.icon} size={18} />
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="side-foot">
          <div className="side-funds">
            <span>Cash</span>
            <strong>{money(s.money)}</strong>
          </div>
          <div className="side-actions">
            <Button size="sm" full variant="primary" icon="moon" onClick={endDay}>End day</Button>
            <div className="side-mini">
              <button onClick={() => setSaveOpen(true)} aria-label="Saves"><Icon name="save" size={16} /></button>
              <button onClick={() => setHelpOpen(true)} aria-label="Help"><Icon name="book" size={16} /></button>
            </div>
          </div>
          <span className="side-note">Day {s.day} · {weekdayName(s.day)} · closes 19:00</span>
        </div>
      </aside>

      <div className="main">
        <header className="topbar">
          <div className="topbar-mobile-brand">
            <ClinicMark emblem={s.setup.emblem} size={30} />
            <span>{s.setup.clinicName}</span>
          </div>
          <div className="topbar-stats">
            <div className="tb-chip">
              <span>Day</span>
              <strong>{s.day}<small>{weekdayName(s.day)}</small></strong>
            </div>
            <div className="tb-chip clock">
              <span>Time</span>
              <strong>{String(Math.floor(s.clock)).padStart(2, '0')}:00<small>–19:00</small></strong>
            </div>
            <div className={`tb-chip money${s.money < 2000 ? ' low' : ''}`}>
              <span>Cash</span>
              <strong>{money(s.money)}</strong>
            </div>
            <div className="tb-chip">
              <span>Reputation</span>
              <strong>{Math.round(s.reputation)}<small>/100</small></strong>
            </div>
            <div className={`tb-chip${s.welfare < 45 ? ' low' : ''}`}>
              <span>Welfare</span>
              <strong>{Math.round(s.welfare)}<small>%</small></strong>
            </div>
            <div className="tb-chip hide-sm">
              <span>Waiting</span>
              <strong>{s.cases.length}</strong>
            </div>
          </div>
          <div className="topbar-actions">
            <Button size="sm" icon="clock" onClick={() => dispatch({ type: 'WAIT' })} title="Advance one hour">
              Wait 1h
            </Button>
            <Button size="sm" variant="primary" icon="moon" onClick={endDay}>End day</Button>
            <button className="icon-btn topbar-menu-btn" onClick={() => setSaveOpen(true)} aria-label="Menu">
              <Icon name="grid" size={18} />
            </button>
          </div>
        </header>

        <main className="content">{screenForNav()}</main>

        <nav className="bottom-nav">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              className={`bottom-item${!caseId && screen === item.id ? ' active' : ''}`}
              onClick={() => go(item.id)}
            >
              <Icon name={item.icon} size={19} />
              <span>{item.label}</span>
              {item.id === 'patients' && s.cases.length > 0 && <em>{s.cases.length}</em>}
            </button>
          ))}
        </nav>
      </div>

      <EventModal />
      <Toasts />
      {saveOpen && <SaveModal onClose={() => setSaveOpen(false)} />}
      {helpOpen && <HelpModal onClose={() => setHelpOpen(false)} />}
      <GameOverModal onQuit={() => { quitToTitle(); setSaveOpen(false) }} />
    </div>
  )
}

export default App

import type { GameState, PatientCase } from '../game/types'
import { caseTemplate, clientOf, petOf } from '../game/engine'
import { useGame } from '../game/store'
import { AnimalArt, Icon } from './art'
import { Button, Tag } from './kit'
import { severityLabel } from '../game/format'

export const stageLabel = (c: PatientCase): string => {
  switch (c.stage) {
    case 'waiting':
      return 'Waiting room'
    case 'examined':
      return 'Examined'
    case 'recovering':
      return `Recovering · ${c.daysLeft}d`
    case 'complication':
      return 'Complication'
    case 'ready':
      return 'Ready for home'
  }
}

export const stageTone = (c: PatientCase): 'neutral' | 'teal' | 'purple' | 'blue' | 'red' | 'green' => {
  if (c.stage === 'ready') return 'green'
  if (c.stage === 'complication') return 'red'
  if (c.stage === 'recovering') return 'purple'
  if (c.stage === 'examined') return 'blue'
  return 'neutral'
}

export const CaseCard = ({
  s,
  c,
  onOpen,
  showActions = true,
}: {
  s: GameState
  c: PatientCase
  onOpen: (id: string) => void
  showActions?: boolean
}) => {
  const { dispatch } = useGame()
  const pet = petOf(s, c)
  const client = clientOf(s, c)
  const template = caseTemplate(c)
  if (!pet || !client) return null

  const action = () => {
    if (c.kind === 'preventive') {
      onOpen(c.id)
      return
    }
    if (c.stage === 'waiting') {
      dispatch({ type: 'EXAMINE', caseId: c.id })
      return
    }
    if (c.stage === 'ready') {
      dispatch({ type: 'DISCHARGE', caseId: c.id })
      return
    }
    onOpen(c.id)
  }

  const actionLabel =
    c.kind === 'preventive'
      ? 'Open'
      : c.stage === 'waiting'
        ? 'Examine'
        : c.stage === 'ready'
          ? 'Discharge'
          : c.stage === 'recovering'
            ? 'Review'
            : c.stage === 'complication'
              ? 'Review plan'
              : 'Continue'

  return (
    <article className={`case-card stage-${c.stage}`}>
      <button className="case-main" onClick={() => onOpen(c.id)}>
        <AnimalArt species={pet.species} size={54} />
        <span className="case-text">
          <span className="case-title">
            <strong>{pet.name}</strong>
            <Tag tone={c.severity === 3 ? 'red' : c.severity === 2 ? 'purple' : 'neutral'}>
              {c.kind === 'preventive' ? 'Preventive' : severityLabel(c.severity)}
            </Tag>
          </span>
          <span className="case-sub">
            {pet.breed} · {client.name}
          </span>
          <span className="case-reason">{c.reason}</span>
        </span>
      </button>
      <div className="case-side">
        <Tag tone={stageTone(c)}>{stageLabel(c)}</Tag>
        {showActions && (
          <Button
            size="sm"
            variant={c.stage === 'ready' ? 'primary' : 'soft'}
            icon={c.stage === 'waiting' ? 'stethoscope' : c.stage === 'ready' ? 'check' : 'arrowRight'}
            onClick={action}
          >
            {actionLabel}
          </Button>
        )}
      </div>
    </article>
  )
}

export const MiniCaseChip = ({ s, c, onOpen }: { s: GameState; c: PatientCase; onOpen: (id: string) => void }) => {
  const pet = petOf(s, c)
  if (!pet) return null
  return (
    <button className="mini-case" onClick={() => onOpen(c.id)}>
      <AnimalArt species={pet.species} size={34} />
      <span>
        <strong>{pet.name}</strong>
        <small>{stageLabel(c)}</small>
      </span>
      <Icon name="arrowRight" size={14} />
    </button>
  )
}

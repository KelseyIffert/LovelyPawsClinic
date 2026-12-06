import { useMemo, useState } from 'react'
import { ageLabel, money, pct, speciesName } from '../game/format'
import { useGame } from '../game/store'
import type { Client, GameState } from '../game/types'
import { AnimalArt, Icon } from './art'
import { Button, Empty, Meter, Panel, Tag } from './kit'

export const Clients = () => {
  const { state: s } = useGame()
  const [query, setQuery] = useState('')
  const [openId, setOpenId] = useState<string | null>(null)
  if (!s) return null

  const search = query.trim().toLowerCase()
  const clients = useMemo(() => {
    return s.clients
      .filter((client) => {
        if (!search) return true
        const pets = s.pets.filter((pet) => pet.ownerId === client.id)
        return (
          client.name.toLowerCase().includes(search) ||
          client.personality.toLowerCase().includes(search) ||
          pets.some((pet) => pet.name.toLowerCase().includes(search))
        )
      })
      .sort((a, b) => b.relationship - a.relationship)
  }, [s.clients, s.pets, search])

  const avgRelationship = s.clients.length
    ? s.clients.reduce((sum, client) => sum + client.relationship, 0) / s.clients.length
    : 0
  const loyal = s.clients.filter((client) => client.relationship >= 75).length
  const open = openId ? s.clients.find((client) => client.id === openId) ?? null : null

  return (
    <div className="screen">
      <header className="page-head">
        <div>
          <span className="eyebrow">Relationships</span>
          <h1>Clients</h1>
          <p>Every owner has a budget, a temperament and a memory. Good relationships bring animals back.</p>
        </div>
        <div className="head-actions">
          <Tag tone="teal">{loyal} loyal</Tag>
          <Tag tone="purple">{s.clients.length} clients</Tag>
          <Tag tone={s.stats.complaints ? 'red' : 'neutral'}>{s.stats.complaints} complaints</Tag>
        </div>
      </header>

      <div className="stat-grid compact">
        <div className="mini-stat"><span>Average relationship</span><strong>{pct(avgRelationship)}</strong><Meter value={avgRelationship} tone="purple" small /></div>
        <div className="mini-stat"><span>Repeat visits</span><strong>{s.clients.filter((c) => c.visits > 1).length}</strong><small>Clients who returned</small></div>
        <div className="mini-stat"><span>Rescue partners</span><strong>{s.pets.filter((p) => p.rescued).length}</strong><small>{s.rescuePartner ? 'Partnership active' : 'No partnership yet'}</small></div>
        <div className="mini-stat"><span>Registered pets</span><strong>{s.pets.length}</strong><small>{s.pets.filter((p) => p.history.length > 0).length} with records</small></div>
      </div>

      <div className="toolbar">
        <div className="search">
          <Icon name="search" size={16} />
          <input className="input" placeholder="Search clients or pets…" value={query} onChange={(event) => setQuery(event.target.value)} />
        </div>
        <span className="muted small">{clients.length} shown</span>
      </div>

      {clients.length === 0 ? (
        <Panel><Empty icon="heart" title="No clients found" text="New owners arrive with appointment requests." /></Panel>
      ) : (
        <div className="client-grid">
          {clients.map((client) => {
            const pets = s.pets.filter((pet) => pet.ownerId === client.id)
            return (
              <button key={client.id} className="client-card" onClick={() => setOpenId(client.id)}>
                <header>
                  <span className="client-avatar"><Icon name="users" size={19} /></span>
                  <div>
                    <strong>{client.name}</strong>
                    <span>{client.personality}</span>
                  </div>
                  <Meter value={client.relationship} tone={client.relationship >= 70 ? 'teal' : client.relationship >= 45 ? 'blue' : 'red'} small />
                </header>
                <div className="client-pets">
                  {pets.slice(0, 3).map((pet) => (
                    <span key={pet.id} className="client-pet">
                      <AnimalArt species={pet.species} size={26} />
                      {pet.name}
                    </span>
                  ))}
                  {pets.length > 3 && <span className="muted small">+{pets.length - 3}</span>}
                </div>
                <div className="client-facts">
                  <span><strong>{money(client.budget)}</strong> budget</span>
                  <span><strong>{client.visits}</strong> visits</span>
                  <span><strong>{Math.round(client.relationship)}</strong> relationship</span>
                </div>
                {client.complaints > 0 && <Tag tone="red">{client.complaints} complaint{client.complaints === 1 ? '' : 's'}</Tag>}
              </button>
            )
          })}
        </div>
      )}

      {open && <ClientModal s={s} client={open} onClose={() => setOpenId(null)} />}
    </div>
  )
}

const ClientModal = ({ s, client, onClose }: { s: GameState; client: Client; onClose: () => void }) => {
  const { dispatch } = useGame()
  const pets = s.pets.filter((pet) => pet.ownerId === client.id)
  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div className="modal modal-lg" onMouseDown={(event) => event.stopPropagation()}>
        <header className="modal-head">
          <div>
            <h2>{client.name}</h2>
            <p>{client.personality} · client since day {client.joinedDay}</p>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Close"><Icon name="close" size={18} /></button>
        </header>
        <div className="modal-body">
          <div className="client-detail-top">
            <div className="relationship-card">
              <Meter label="Relationship" value={client.relationship} tone={client.relationship >= 70 ? 'teal' : client.relationship >= 45 ? 'blue' : 'red'} right={`${Math.round(client.relationship)}/100`} />
              <div className="client-detail-facts">
                <div><span>Comfortable budget</span><strong>{money(client.budget)}</strong></div>
                <div><span>Patience</span><strong>{client.patience}/5</strong></div>
                <div><span>Visits</span><strong>{client.visits}</strong></div>
                <div><span>Complaints</span><strong>{client.complaints}</strong></div>
              </div>
            </div>
            <div className="client-contact">
              <span><Icon name="phone" size={14} /> {client.phone}</span>
              <span><Icon name="calendar" size={14} /> Registered pets: {pets.length}</span>
              {client.notes.slice(-3).map((note, index) => (
                <p key={index} className="client-note">{note}</p>
              ))}
            </div>
          </div>

          <h3 className="subhead">Pets</h3>
          <div className="client-pet-list">
            {pets.map((pet) => {
              const active = s.cases.find((c) => c.petId === pet.id)
              return (
                <div key={pet.id} className="client-pet-row">
                  <AnimalArt species={pet.species} size={44} />
                  <div className="cpr-main">
                    <strong>{pet.name} <small>· {speciesName(pet.species)}</small></strong>
                    <span>{pet.breed} · {pet.sex} · {ageLabel(pet.ageYears)} · {pet.weightKg} kg</span>
                    <em>{pet.personality} · {pet.history.length} record{pet.history.length === 1 ? '' : 's'}</em>
                  </div>
                  <div className="cpr-actions">
                    {active ? <Tag tone="purple">In clinic</Tag> : (
                      <Button size="sm" icon="calendar" onClick={() => dispatch({ type: 'FOLLOW_UP', petId: pet.id, caseId: '' })}>
                        Follow-up
                      </Button>
                    )}
                  </div>
                </div>
              )
            })}
            {pets.length === 0 && <p className="muted small">No pets registered yet.</p>}
          </div>
        </div>
        <footer className="modal-foot">
          <span className="muted small">Loyal clients spend more and forgive small delays.</span>
          <Button variant="primary" onClick={onClose}>Close</Button>
        </footer>
      </div>
    </div>
  )
}

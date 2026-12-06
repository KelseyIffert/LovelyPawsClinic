import { useState } from 'react'
import {
  BUILD_ITEMS,
  BUILD_MAP,
  DEPARTMENTS,
  DEPT_MAP,
  LOCATION_MAP,
  ROLE_INFO,
  SIZES,
} from '../game/data'
import {
  ambience,
  bedCapacity,
  bedLoad,
  canPlaceItem,
  deptCapacity,
  deptLoad,
  departmentCount,
  deptUpkeep,
  facilityScore,
  itemUpkeep,
  missingStaffFor,
} from '../game/engine'
import { money } from '../game/format'
import { useGame } from '../game/store'
import type { BuildCategory, DepartmentId } from '../game/types'
import { Icon } from './art'
import { Button, Empty, Meter, Panel, Tabs, Tag } from './kit'
import { PALETTE_MAP, PALETTES } from './palettes'

const CELL = 34

export const Clinic = () => {
  const { state: s, dispatch } = useGame()
  const [tab, setTab] = useState<'departments' | 'floor'>('departments')
  if (!s) return null
  const size = SIZES[s.setup.size]
  const location = LOCATION_MAP[s.setup.locationId]
  const palette = PALETTE_MAP[s.setup.palette] ?? PALETTES[0]
  const built = DEPARTMENTS.filter((def) => s.departments[def.id].built)
  const available = DEPARTMENTS.filter((def) => !s.departments[def.id].built && s.reputation >= def.unlockRep)
  const locked = DEPARTMENTS.filter((def) => !s.departments[def.id].built && s.reputation < def.unlockRep)

  return (
    <div className="screen">
      <header className="page-head">
        <div>
          <span className="eyebrow">Facilities</span>
          <h1>Clinic</h1>
          <p>Build the rooms that unlock new medicine, then furnish them. Space and comfort change outcomes.</p>
        </div>
        <div className="head-actions">
          <Tag tone="teal">{built.length} departments</Tag>
          <Tag tone="purple">{ambience(s)} comfort</Tag>
          <Tag tone="neutral">{s.floor.cols} × {s.floor.rows} floor</Tag>
        </div>
      </header>

      <div className="stat-grid compact">
        <div className="mini-stat"><span>Facility score</span><strong>{facilityScore(s)}</strong><Meter value={facilityScore(s)} tone="teal" small /></div>
        <div className="mini-stat"><span>Department upkeep</span><strong>{money(deptUpkeep(s))}/mo</strong><small>Location cost ×{location?.cost.toFixed(2)}</small></div>
        <div className="mini-stat"><span>Equipment upkeep</span><strong>{money(itemUpkeep(s))}/mo</strong><small>{s.items.length} pieces placed</small></div>
        <div className="mini-stat"><span>Building</span><strong>{size.name}</strong><small>{s.floor.cols * s.floor.rows} tiles of floor</small></div>
      </div>

      <Tabs
        tabs={[
          { id: 'departments', label: 'Departments', count: built.length },
          { id: 'floor', label: 'Floor plan', count: s.items.length },
        ]}
        value={tab}
        onChange={setTab}
      />

      {tab === 'departments' && (
        <>
          <div className="dept-grid">
            {built.map((def) => {
              const state = s.departments[def.id]
              const cap = deptCapacity(s, def.id)
              const load = deptLoad(s, def.id)
              const missing = missingStaffFor(s, def.id)
              const nextCost = state.level < 3 ? Math.round(def.upgrade[state.level - 1] * size.costMult) : 0
              return (
                <article key={def.id} className="dept-card built">
                  <header>
                    <span className="dept-icon"><Icon name={def.icon} size={20} /></span>
                    <div>
                      <h3>{def.name}</h3>
                      <span>{def.provides}</span>
                    </div>
                    <div className="level-pips" title={`Level ${state.level}`}>
                      {[1, 2, 3].map((level) => <i key={level} className={level <= state.level ? 'on' : ''} />)}
                    </div>
                  </header>
                  <p className="dept-desc">{def.desc}</p>
                  <div className="dept-metrics">
                    <span>
                      <strong>{def.beds ? `${bedLoad(s)}/${bedCapacity(s)}` : `${load}/${cap}`}</strong>
                      {def.beds ? ' clinic beds in use' : ' in use now'}
                    </span>
                    <span><strong>{money(def.upkeep * (1 + 0.35 * (state.level - 1)))}</strong> monthly</span>
                    <span><strong>Level {state.level}</strong> of 3</span>
                  </div>
                  {missing.length > 0 && (
                    <div className="dept-warn">
                      <Icon name="alert" size={14} />
                      <span>No on-shift {missing.map((role) => ROLE_INFO[role].name.toLowerCase()).join(' or ')}.</span>
                    </div>
                  )}
                  <footer>
                    <span className="dept-staff">
                      {def.staff.map((role) => (
                        <Tag key={role} tone="neutral">{ROLE_INFO[role].name}</Tag>
                      ))}
                    </span>
                    {state.level < 3 ? (
                      <Button
                        size="sm"
                        icon="plus"
                        onClick={() => dispatch({ type: 'BUY_DEPARTMENT', deptId: def.id })}
                        title="Upgrade"
                        variant="secondary"
                      >
                        Upgrade · {money(nextCost)}
                      </Button>
                    ) : (
                      <Tag tone="green">Fully upgraded</Tag>
                    )}
                  </footer>
                </article>
              )
            })}
          </div>

          {available.length > 0 && (
            <>
              <h2 className="section-heading">Ready to build</h2>
              <div className="dept-grid">
                {available.map((def) => {
                  const cost = Math.round(def.cost * size.costMult)
                  return (
                    <article key={def.id} className="dept-card buildable">
                      <header>
                        <span className="dept-icon"><Icon name={def.icon} size={20} /></span>
                        <div>
                          <h3>{def.name}</h3>
                          <span>{def.provides}</span>
                        </div>
                      </header>
                      <p className="dept-desc">{def.desc}</p>
                      <div className="dept-metrics">
                        <span><strong>{def.beds ? def.capacity[0] : def.capacity[0]}</strong> {def.beds ? 'beds' : 'rooms'}</span>
                        <span><strong>{money(def.upkeep)}</strong> monthly</span>
                        <span><strong>{def.staff.map((role) => ROLE_INFO[role].plural).join(', ')}</strong></span>
                      </div>
                      <footer>
                        <span className="dept-cost">{money(cost)}</span>
                        <Button
                          size="sm"
                          variant="primary"
                          icon="building"
                          disabled={s.money < cost}
                          onClick={() => dispatch({ type: 'BUY_DEPARTMENT', deptId: def.id })}
                        >
                          Build department
                        </Button>
                      </footer>
                    </article>
                  )
                })}
              </div>
            </>
          )}

          {locked.length > 0 && (
            <>
              <h2 className="section-heading">Unlocks as your reputation grows</h2>
              <div className="dept-grid">
                {locked.map((def) => (
                  <article key={def.id} className="dept-card locked">
                    <header>
                      <span className="dept-icon"><Icon name="lock" size={18} /></span>
                      <div>
                        <h3>{def.name}</h3>
                        <span>Needs reputation {def.unlockRep}</span>
                      </div>
                    </header>
                    <p className="dept-desc">{def.desc}</p>
                    <Meter value={s.reputation} max={def.unlockRep} tone="purple" label="Reputation" right={`${Math.round(s.reputation)} / ${def.unlockRep}`} small />
                    <footer>
                      <span className="muted small">Build cost {money(def.cost)}</span>
                      <Tag tone="neutral"><Icon name="lock" size={11} /> Locked</Tag>
                    </footer>
                  </article>
                ))}
              </div>
            </>
          )}
        </>
      )}

      {tab === 'floor' && (
        <FloorPlan />
      )}
    </div>
  )
}

const CATEGORY_LABELS: { id: BuildCategory; label: string }[] = [
  { id: 'clinical', label: 'Clinical' },
  { id: 'equipment', label: 'Equipment' },
  { id: 'ward', label: 'Wards & cages' },
  { id: 'comfort', label: 'Comfort' },
  { id: 'outdoor', label: 'Outdoor' },
]

const FloorPlan = () => {
  const { state: s, dispatch } = useGame()
  const [category, setCategory] = useState<BuildCategory>('clinical')
  const [placing, setPlacing] = useState<{ defId: string; moveId?: string } | null>(null)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [hover, setHover] = useState<{ x: number; y: number } | null>(null)
  if (!s) return null
  const palette = PALETTE_MAP[s.setup.palette] ?? PALETTES[0]
  const cols = s.floor.cols
  const rows = s.floor.rows
  const outdoorStart = rows - 2
  const selected = selectedId ? s.items.find((item) => item.id === selectedId) : null
  const selectedDef = selected ? BUILD_MAP[selected.defId] : null
  const paletteItems = BUILD_ITEMS.filter((item) => item.category === category)

  const handleCell = (x: number, y: number) => {
    if (!placing) {
      setSelectedId(null)
      return
    }
    if (placing.moveId) {
      dispatch({ type: 'MOVE_ITEM', placedId: placing.moveId, x, y })
      setPlacing(null)
      return
    }
    const itemDef = BUILD_MAP[placing.defId]
    const check = canPlaceItem(s, placing.defId, x, y)
    dispatch({ type: 'PLACE_ITEM', defId: placing.defId, x, y })
    if (check.ok && itemDef && s.money >= itemDef.cost) setPlacing(null)
  }

  const ghostDef = placing ? BUILD_MAP[placing.defId] : null
  const ghostValid =
    ghostDef && hover
      ? placing?.moveId
        ? true
        : canPlaceItem(s, placing!.defId, hover.x, hover.y).ok
      : false

  return (
    <div className="floor-layout">
      <div className="floor-main">
        <div className="floor-toolbar">
          <div>
            <h2>Floor plan</h2>
            <p className="muted small">Place equipment, kennels and comfort items. The bottom two rows are outdoor space.</p>
          </div>
          <div className="floor-legend">
            <span><i className="swatch indoor" /> Indoor</span>
            <span><i className="swatch outdoor" /> Outdoor</span>
          </div>
        </div>

        {placing && (
          <div className="placing-bar">
            <Icon name="grid" size={16} />
            <span>
              Placing <strong>{ghostDef?.name}</strong> — click a tile. {ghostDef?.outdoor ? 'Outdoor items go in the grass rows.' : ''}
            </span>
            <Button size="sm" variant="ghost" onClick={() => setPlacing(null)}>Cancel</Button>
          </div>
        )}

        <div className="floor-scroll">
          <div
            className="floorplan"
            style={{
              width: cols * CELL,
              height: rows * CELL,
              background: palette.floor,
              ['--cell' as string]: `${CELL}px`,
            }}
          >
            <div
              className="floor-cells"
              style={{ gridTemplateColumns: `repeat(${cols}, ${CELL}px)`, gridAutoRows: `${CELL}px` }}
            >
              {Array.from({ length: cols * rows }, (_, index) => {
                const x = index % cols
                const y = Math.floor(index / cols)
                return (
                  <button
                    key={index}
                    className={`floor-cell${y >= outdoorStart ? ' outdoor' : ''}${hover && hover.x === x && hover.y === y && placing ? ' hovered' : ''}`}
                    onClick={() => handleCell(x, y)}
                    onMouseEnter={() => setHover({ x, y })}
                    onMouseLeave={() => setHover(null)}
                    aria-label={`Tile ${x + 1},${y + 1}${y >= outdoorStart ? ' outdoors' : ''}`}
                  />
                )
              })}
            </div>

            {s.items.map((item) => {
              const def = BUILD_MAP[item.defId]
              if (!def) return null
              const isSelected = item.id === selectedId
              return (
                <button
                  key={item.id}
                  className={`floor-item cat-${def.category}${def.h === 1 ? ' flat' : ''}${isSelected ? ' selected' : ''}`}
                  style={{
                    left: item.x * CELL + 2,
                    top: item.y * CELL + 2,
                    width: def.w * CELL - 4,
                    height: def.h * CELL - 4,
                  }}
                  onClick={() => {
                    setSelectedId(item.id)
                    setPlacing(null)
                  }}
                  title={`${def.name} — click to manage`}
                >
                  {!(def.h === 1 && def.w >= 2) && <Icon name={def.icon} size={def.w > 1 ? 17 : 15} />}
                  {def.w >= 2 && <span>{def.name}</span>}
                </button>
              )
            })}

            {placing && ghostDef && hover && hover.x + ghostDef.w <= cols && hover.y + ghostDef.h <= rows && (
              <div
                className={`ghost${ghostValid ? ' valid' : ' invalid'}`}
                style={{
                  left: hover.x * CELL,
                  top: hover.y * CELL,
                  width: ghostDef.w * CELL,
                  height: ghostDef.h * CELL,
                }}
              />
            )}

            <span className="floor-zone-label indoor-label">Clinic floor</span>
            <span className="floor-zone-label outdoor-label">Outdoor exercise area</span>
          </div>
        </div>

        <div className="floor-stats">
          <div><Icon name="heart" size={15} /><span>Comfort <strong>{ambience(s)}</strong></span></div>
          <div><Icon name="coins" size={15} /><span>Equipment upkeep <strong>{money(itemUpkeep(s))}/mo</strong></span></div>
          <div><Icon name="grid" size={15} /><span>{s.items.length} items placed</span></div>
        </div>

        {selected && selectedDef && (
          <div className="item-inspector">
            <span className={`inspector-icon cat-${selectedDef.category}`}><Icon name={selectedDef.icon} size={20} /></span>
            <div className="inspector-main">
              <strong>{selectedDef.name}</strong>
              <span>{selectedDef.desc}</span>
              <div className="row-chips">
                {selectedDef.dept && <Tag tone="blue">{DEPT_MAP[selectedDef.dept].short}</Tag>}
                {selectedDef.capacity && <Tag tone="teal">+{selectedDef.capacity} capacity</Tag>}
                {selectedDef.ambience && <Tag tone="purple">+{selectedDef.ambience} comfort</Tag>}
                <Tag tone="neutral">{money(selectedDef.upkeep)}/mo upkeep</Tag>
                <Tag tone="neutral">{selectedDef.w}×{selectedDef.h} tiles</Tag>
              </div>
            </div>
            <div className="row-actions">
              <Button size="sm" icon="grid" onClick={() => { setPlacing({ defId: selectedDef.id, moveId: selected.id }); setSelectedId(null) }}>
                Move
              </Button>
              <Button
                size="sm"
                variant="danger"
                icon="trash"
                onClick={() => {
                  dispatch({ type: 'REMOVE_ITEM', placedId: selected.id })
                  setSelectedId(null)
                }}
              >
                Remove
              </Button>
            </div>
          </div>
        )}
      </div>

      <aside className="floor-side">
        <Panel title="Furnish the clinic" subtitle="Equipment adds capacity to a department. Comfort lifts owner satisfaction.">
          <div className="category-tabs">
            {CATEGORY_LABELS.map((entry) => (
              <button
                key={entry.id}
                className={category === entry.id ? 'active' : ''}
                onClick={() => { setCategory(entry.id); setPlacing(null) }}
              >
                {entry.label}
              </button>
            ))}
          </div>
          <div className="item-list">
            {paletteItems.map((item) => {
              const locked = s.reputation < item.unlockRep
              return (
                <button
                  key={item.id}
                  className={`item-row${placing?.defId === item.id ? ' selected' : ''}`}
                  disabled={locked}
                  onClick={() => { setPlacing({ defId: item.id }); setSelectedId(null) }}
                >
                  <span className={`item-icon cat-${item.category}`}><Icon name={item.icon} size={17} /></span>
                  <span className="item-main">
                    <strong>{item.name}</strong>
                    <span>
                      {item.dept ? DEPT_MAP[item.dept].short : 'Comfort'} · {item.w}×{item.h}
                      {item.capacity ? ` · +${item.capacity} capacity` : ''}
                      {item.ambience ? ` · +${item.ambience} comfort` : ''}
                    </span>
                  </span>
                  <span className="item-cost">{money(item.cost)}</span>
                </button>
              )
            })}
          </div>
        </Panel>

        <Panel title="Expand the building" subtitle="More floor space for theatres, wards and stalls.">
          <div className="expand-box">
            <div>
              <strong>{s.floor.cols} × {s.floor.rows}</strong>
              <span>{s.floor.cols * s.floor.rows} tiles</span>
            </div>
            <div>
              <strong>{money(Math.round(2600 + (s.floor.cols - 14) * 180))}</strong>
              <span>next expansion</span>
            </div>
          </div>
          <Button
            full
            icon="building"
            disabled={s.floor.cols >= 30 || s.money < 2600 + (s.floor.cols - 14) * 180}
            onClick={() => dispatch({ type: 'EXPAND_FLOOR' })}
          >
            {s.floor.cols >= 30 ? 'Maximum size reached' : 'Extend floor by 2 × 1 tiles'}
          </Button>
          <p className="hint-line">Expansion adds two columns and one row. Move items before extending outdoor space.</p>
        </Panel>

        <Panel title="Placement tips">
          <ul className="tips">
            <li><Icon name="table" size={14} /> Exam tables add an extra consultation slot each.</li>
            <li><Icon name="bed" size={14} /> Kennels and cages add recovery beds; a full ward stops treatment.</li>
            <li><Icon name="xray" size={14} /> Extra imaging and lab gear increases daily capacity.</li>
            <li><Icon name="sofa" size={14} /> Comfort items raise ambience and owner satisfaction.</li>
            <li><Icon name="fence" size={14} /> Outdoor runs and paddocks belong in the bottom two rows.</li>
          </ul>
        </Panel>
      </aside>
    </div>
  )
}

export const departmentLabel = (id: DepartmentId): string => DEPT_MAP[id].short

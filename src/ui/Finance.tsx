import { useState } from 'react'
import { LOCATION_MAP, SERVICES } from '../game/data'
import { monthlyBills, priceIndex, totalMonthlyBills } from '../game/engine'
import { estimateDemand } from './financeUtils'
import { compactMoney, money, pct } from '../game/format'
import { useGame } from '../game/store'
import { Icon } from './art'
import { Button, Meter, Panel, Tabs, Tag, TrendChart } from './kit'

export const Finance = () => {
  const { state: s, dispatch } = useGame()
  const [filter, setFilter] = useState<'all' | 'income' | 'expense'>('all')
  if (!s) return null

  const bills = monthlyBills(s)
  const fixed = totalMonthlyBills(s)
  const recent = s.history.slice(-7)
  const avgRevenue = recent.length ? recent.reduce((sum, day) => sum + day.revenue, 0) / recent.length : 0
  const avgExpenses = recent.length ? recent.reduce((sum, day) => sum + day.expenses, 0) / recent.length : 0
  const projected = recent.length ? avgRevenue * 30 - fixed : null
  const index = priceIndex(s)
  const demand = estimateDemand(index)
  const ledger = s.ledger.filter((entry) => filter === 'all' || entry.kind === filter).slice(0, 45)
  const allTimeProfit = s.stats.revenue - s.stats.expenses

  return (
    <div className="screen">
      <header className="page-head">
        <div>
          <span className="eyebrow">Business</span>
          <h1>Finances</h1>
          <p>Set prices, watch demand and keep enough cash for payroll. Fixed costs land every 30 days.</p>
        </div>
        <div className="head-actions">
          <Tag tone={s.money < 2000 ? 'red' : 'teal'} icon="coins">{money(s.money)}</Tag>
          {projected === null ? (
            <Tag tone="neutral" icon="clock">Forecast after day 1</Tag>
          ) : (
            <Tag tone={projected >= 0 ? 'green' : 'red'}>{projected >= 0 ? 'Projected profit' : 'Projected loss'}</Tag>
          )}
        </div>
      </header>

      <div className="stat-grid">
        <div className="stat-card tone-border-teal">
          <div className="stat-top"><span className="stat-label">Cash on hand</span><Icon name="coins" size={16} /></div>
          <strong className="stat-value">{money(s.money)}</strong>
          <span className="stat-hint">Day {s.day} · {money(s.dayRevenue)} in, {money(s.dayExpenses)} out today</span>
        </div>
        <div className="stat-card tone-border-purple">
          <div className="stat-top"><span className="stat-label">All-time profit</span><Icon name="chart" size={16} /></div>
          <strong className="stat-value">{money(allTimeProfit)}</strong>
          <span className="stat-hint">{compactMoney(s.stats.revenue)} earned · {compactMoney(s.stats.expenses)} spent</span>
        </div>
        <div className="stat-card tone-border-blue">
          <div className="stat-top"><span className="stat-label">Fixed costs</span><Icon name="building" size={16} /></div>
          <strong className="stat-value">{money(fixed)}<small>/mo</small></strong>
          <span className="stat-hint">Payroll, rent, upkeep and insurance</span>
        </div>
        <div className="stat-card tone-border-teal">
          <div className="stat-top"><span className="stat-label">30-day projection</span><Icon name="target" size={16} /></div>
          <strong className={`stat-value ${projected !== null && projected < 0 ? 'text-red' : ''}`}>
            {projected === null ? '—' : money(projected)}
          </strong>
          <span className="stat-hint">
            {projected === null ? 'End a day to see a revenue-based forecast' : `From the last ${recent.length} day average`}
          </span>
        </div>
      </div>

      <div className="finance-grid">
        <div className="finance-main">
          <Panel title="Daily cash flow" subtitle="Green is income, red is spending.">
            <TrendChart data={s.history.slice(-14).map((day) => ({ day: day.day, revenue: day.revenue, expenses: day.expenses }))} height={150} />
            <div className="flow-summary">
              <div><span>Avg daily income</span><strong>{money(avgRevenue)}</strong></div>
              <div><span>Avg daily spending</span><strong>{money(avgExpenses)}</strong></div>
              <div><span>Avg daily net</span><strong className={avgRevenue - avgExpenses < 0 ? 'text-red' : ''}>{money(avgRevenue - avgExpenses)}</strong></div>
              <div><span>Monthly fixed</span><strong>{money(fixed)}</strong></div>
            </div>
          </Panel>

          <Panel title="Ledger" subtitle="Every payment in and out" actions={
            <div className="segmented small">
              {(['all', 'income', 'expense'] as const).map((value) => (
                <button key={value} className={filter === value ? 'active' : ''} onClick={() => setFilter(value)}>
                  {value}
                </button>
              ))}
            </div>
          }>
            {ledger.length === 0 ? (
              <p className="muted small">No entries yet. Check in a patient and run a consultation.</p>
            ) : (
              <div className="ledger-table">
                <div className="ledger-head">
                  <span>Day</span><span>Description</span><span>Category</span><span className="right">Amount</span>
                </div>
                {ledger.map((entry) => (
                  <div key={entry.id} className="ledger-row">
                    <span className="muted">{entry.day}</span>
                    <span>{entry.label}</span>
                    <span><Tag tone={entry.kind === 'income' ? 'teal' : 'neutral'}>{entry.category}</Tag></span>
                    <span className={`right ${entry.kind === 'income' ? 'text-teal' : 'text-red'}`}>
                      {entry.kind === 'income' ? '+' : '−'}{money(Math.abs(entry.amount))}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </Panel>
        </div>

        <aside className="finance-side">
          <Panel title="Pricing" subtitle="Higher prices lift margin but soften demand.">
            <div className="price-index">
              <div>
                <span>Price index</span>
                <strong>{index.toFixed(2)}×</strong>
                <small>market average</small>
              </div>
              <div>
                <span>Demand</span>
                <strong>{pct(demand * 100)}</strong>
                <small>of normal arrivals</small>
              </div>
              <div>
                <span>Satisfaction effect</span>
                <strong className={index > 1.15 ? 'text-red' : 'text-teal'}>
                  {index > 1 ? `−${Math.round((index - 1) * 12)}` : `+${Math.round((1 - index) * 12)}`}
                </strong>
                <small>points per visit</small>
              </div>
            </div>
            <div className="price-list">
              {SERVICES.map((service) => {
                const current = s.prices[service.id]
                const diff = current - service.basePrice
                return (
                  <div key={service.id} className="price-row">
                    <div className="price-name">
                      <strong>{service.name}</strong>
                      <span>base {money(service.basePrice)} · {service.hours}h</span>
                    </div>
                    <div className="price-control">
                      <button onClick={() => dispatch({ type: 'SET_PRICE', serviceId: service.id, price: current - 5 })} aria-label="Lower price">−</button>
                      <strong>{money(current)}</strong>
                      <button onClick={() => dispatch({ type: 'SET_PRICE', serviceId: service.id, price: current + 5 })} aria-label="Raise price">+</button>
                    </div>
                    <span className={`price-delta ${diff > 0 ? 'up' : diff < 0 ? 'down' : ''}`}>
                      {diff === 0 ? 'base' : `${diff > 0 ? '+' : ''}${diff}`}
                    </span>
                  </div>
                )
              })}
            </div>
            <div className="markup-block">
              <div className="markup-head">
                <span>Treatment markup</span>
                <strong>{s.markup > 0 ? '+' : ''}{s.markup}%</strong>
              </div>
              <input
                className="range"
                type="range"
                min={-20}
                max={50}
                step={5}
                value={s.markup}
                onChange={(event) => dispatch({ type: 'SET_MARKUP', markup: Number(event.target.value) })}
              />
              <p className="hint-line">Applies to treatment fees. High markups raise income and lower owner satisfaction.</p>
            </div>
          </Panel>

          <Panel title="Monthly bills" subtitle="Charged on day 30, 60, 90…">
            <ul className="bill-list">
              {bills.map((bill) => (
                <li key={bill.label}>
                  <span>{bill.label}</span>
                  <strong>{money(bill.amount)}</strong>
                </li>
              ))}
              <li className="bill-total">
                <span>Total fixed</span>
                <strong>{money(fixed)}</strong>
              </li>
            </ul>
            <Meter value={s.money} max={Math.max(fixed, s.money)} tone={s.money < fixed ? 'red' : 'teal'} label="Cash cover" right={`${fixed ? Math.round((s.money / fixed) * 100) : 0}% of one month`} small />
            <p className="hint-line">Rent is {money(LOCATION_MAP[s.setup.locationId]?.rent ?? 0)} in {LOCATION_MAP[s.setup.locationId]?.name}.</p>
          </Panel>
        </aside>
      </div>
    </div>
  )
}

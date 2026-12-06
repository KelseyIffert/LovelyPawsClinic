import { useEffect } from 'react'
import type { ReactNode } from 'react'
import { Icon } from './art'

export const Panel = ({
  title,
  subtitle,
  actions,
  children,
  className = '',
  flush = false,
}: {
  title?: ReactNode
  subtitle?: ReactNode
  actions?: ReactNode
  children: ReactNode
  className?: string
  flush?: boolean
}) => (
  <section className={`panel ${className}`}>
    {(title || actions) && (
      <header className="panel-head">
        <div>
          {title && <h2>{title}</h2>}
          {subtitle && <p className="panel-sub">{subtitle}</p>}
        </div>
        {actions && <div className="panel-actions">{actions}</div>}
      </header>
    )}
    <div className={flush ? 'panel-body flush' : 'panel-body'}>{children}</div>
  </section>
)

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'soft'

export const Button = ({
  children,
  onClick,
  variant = 'secondary',
  size = 'md',
  icon,
  disabled,
  full,
  title,
  type = 'button',
}: {
  children?: ReactNode
  onClick?: () => void
  variant?: ButtonVariant
  size?: 'sm' | 'md' | 'lg'
  icon?: string
  disabled?: boolean
  full?: boolean
  title?: string
  type?: 'button' | 'submit'
}) => (
  <button
    type={type}
    className={`btn btn-${variant} btn-${size}${full ? ' btn-full' : ''}`}
    onClick={onClick}
    disabled={disabled}
    title={title}
  >
    {icon && <Icon name={icon} size={size === 'sm' ? 14 : 17} />}
    {children && <span>{children}</span>}
  </button>
)

export const Tag = ({
  children,
  tone = 'neutral',
  icon,
}: {
  children: ReactNode
  tone?: 'neutral' | 'teal' | 'purple' | 'blue' | 'red' | 'green'
  icon?: string
}) => (
  <span className={`tag tag-${tone}`}>
    {icon && <Icon name={icon} size={12} />}
    {children}
  </span>
)

export const Meter = ({
  value,
  max = 100,
  tone = 'teal',
  label,
  right,
  small,
}: {
  value: number
  max?: number
  tone?: 'teal' | 'purple' | 'blue' | 'red' | 'green'
  label?: ReactNode
  right?: ReactNode
  small?: boolean
}) => {
  const ratio = Math.max(0, Math.min(1, value / max))
  return (
    <div className={`meter-wrap${small ? ' small' : ''}`}>
      {(label || right) && (
        <div className="meter-labels">
          <span>{label}</span>
          <span className="meter-right">{right}</span>
        </div>
      )}
      <div className="meter" role="meter" aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={max}>
        <span className={`meter-fill tone-${tone}`} style={{ width: `${ratio * 100}%` }} />
      </div>
    </div>
  )
}

export const Stat = ({
  label,
  value,
  hint,
  icon,
  tone = 'neutral',
}: {
  label: string
  value: ReactNode
  hint?: ReactNode
  icon?: string
  tone?: 'neutral' | 'teal' | 'purple' | 'blue' | 'red'
}) => (
  <div className={`stat-card tone-border-${tone}`}>
    <div className="stat-top">
      <span className="stat-label">{label}</span>
      {icon && <Icon name={icon} size={16} />}
    </div>
    <strong className="stat-value">{value}</strong>
    {hint && <span className="stat-hint">{hint}</span>}
  </div>
)

export const Modal = ({
  title,
  subtitle,
  onClose,
  children,
  footer,
  size = 'md',
  closable = true,
}: {
  title: ReactNode
  subtitle?: ReactNode
  onClose: () => void
  children: ReactNode
  footer?: ReactNode
  size?: 'sm' | 'md' | 'lg'
  closable?: boolean
}) => {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && closable) onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose, closable])

  return (
    <div className="modal-backdrop" onMouseDown={closable ? onClose : undefined}>
      <div className={`modal modal-${size}`} onMouseDown={(event) => event.stopPropagation()} role="dialog" aria-modal="true">
        <header className="modal-head">
          <div>
            <h2>{title}</h2>
            {subtitle && <p>{subtitle}</p>}
          </div>
          {closable && (
            <button className="icon-btn" onClick={onClose} aria-label="Close">
              <Icon name="close" size={18} />
            </button>
          )}
        </header>
        <div className="modal-body">{children}</div>
        {footer && <footer className="modal-foot">{footer}</footer>}
      </div>
    </div>
  )
}

export const Field = ({
  label,
  hint,
  children,
  inline,
}: {
  label: string
  hint?: string
  children: ReactNode
  inline?: boolean
}) => (
  <label className={`field${inline ? ' inline' : ''}`}>
    <span className="field-label">{label}</span>
    {children}
    {hint && <span className="field-hint">{hint}</span>}
  </label>
)

export const Tabs = <T extends string>({
  tabs,
  value,
  onChange,
}: {
  tabs: { id: T; label: string; count?: number }[]
  value: T
  onChange: (id: T) => void
}) => (
  <div className="tabs" role="tablist">
    {tabs.map((tab) => (
      <button
        key={tab.id}
        role="tab"
        aria-selected={value === tab.id}
        className={`tab${value === tab.id ? ' active' : ''}`}
        onClick={() => onChange(tab.id)}
      >
        {tab.label}
        {tab.count != null && <span className="tab-count">{tab.count}</span>}
      </button>
    ))}
  </div>
)

export const Empty = ({
  icon = 'paw',
  title,
  text,
  action,
}: {
  icon?: string
  title: string
  text?: string
  action?: ReactNode
}) => (
  <div className="empty">
    <span className="empty-icon">
      <Icon name={icon} size={26} />
    </span>
    <h3>{title}</h3>
    {text && <p>{text}</p>}
    {action}
  </div>
)

export const Ring = ({ value, size = 82, label }: { value: number; size?: number; label?: string }) => {
  const radius = 34
  const circumference = 2 * Math.PI * radius
  const offset = circumference * (1 - Math.max(0, Math.min(100, value)) / 100)
  return (
    <div className="ring" style={{ width: size, height: size }}>
      <svg viewBox="0 0 80 80" width={size} height={size}>
        <circle cx="40" cy="40" r={radius} fill="none" stroke="var(--line)" strokeWidth="7" />
        <circle
          cx="40"
          cy="40"
          r={radius}
          fill="none"
          stroke="var(--accent)"
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform="rotate(-90 40 40)"
        />
      </svg>
      <span className="ring-value">{Math.round(value)}%</span>
      {label && <span className="ring-label">{label}</span>}
    </div>
  )
}

export const TrendChart = ({
  data,
  height = 120,
}: {
  data: { day: number; revenue: number; expenses: number }[]
  height?: number
}) => {
  const width = 560
  const padding = 8
  if (!data.length) {
    return <div className="chart-empty">No history yet — end the day to build a picture.</div>
  }
  const max = Math.max(50, ...data.map((d) => Math.max(d.revenue, d.expenses)))
  const x = (index: number) =>
    data.length === 1 ? width / 2 : padding + (index / (data.length - 1)) * (width - padding * 2)
  const y = (value: number) => height - padding - (value / max) * (height - padding * 2)
  const line = (key: 'revenue' | 'expenses') =>
    data.map((d, index) => `${index === 0 ? 'M' : 'L'}${x(index).toFixed(1)},${y(d[key]).toFixed(1)}`).join(' ')
  const area = `${line('revenue')} L${x(data.length - 1)},${height - padding} L${x(0)},${height - padding} Z`

  return (
    <div className="trend">
      <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" className="trend-svg" height={height}>
        <defs>
          <linearGradient id="revFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.28" />
            <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map((f) => (
          <line key={f} x1="0" y1={height * f} x2={width} y2={height * f} stroke="var(--line)" strokeWidth="1" strokeDasharray="4 6" />
        ))}
        <path d={area} fill="url(#revFill)" />
        <path d={line('revenue')} fill="none" stroke="var(--accent)" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round" />
        <path d={line('expenses')} fill="none" stroke="var(--red)" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" strokeDasharray="5 4" />
      </svg>
      <div className="trend-legend">
        <span><i className="dot accent" /> Income</span>
        <span><i className="dot red" /> Spending</span>
        <span className="muted">Last {data.length} day{data.length === 1 ? '' : 's'}</span>
      </div>
    </div>
  )
}

export const BarStrip = ({ values, tone = 'teal' }: { values: number[]; tone?: string }) => {
  const max = Math.max(1, ...values)
  return (
    <div className="bar-strip">
      {values.map((value, index) => (
        <span
          key={index}
          className={`bar tone-${tone}`}
          style={{ height: `${Math.max(6, (value / max) * 100)}%` }}
          title={`${value}`}
        />
      ))}
    </div>
  )
}

export const Toggle = ({
  checked,
  onChange,
  label,
}: {
  checked: boolean
  onChange: (next: boolean) => void
  label: string
}) => (
  <button className={`toggle${checked ? ' on' : ''}`} onClick={() => onChange(!checked)} role="switch" aria-checked={checked}>
    <span className="toggle-track"><span className="toggle-knob" /></span>
    <span>{label}</span>
  </button>
)

export const ConfirmInline = ({
  text,
  confirmLabel,
  onConfirm,
  onCancel,
}: {
  text: string
  confirmLabel: string
  onConfirm: () => void
  onCancel: () => void
}) => (
  <div className="confirm-inline">
    <span>{text}</span>
    <Button size="sm" variant="danger" onClick={onConfirm}>{confirmLabel}</Button>
    <Button size="sm" variant="ghost" onClick={onCancel}>Cancel</Button>
  </div>
)

import { SPECIES_MAP } from './data'
import { fmtHour, weekdayName } from './engine'
import type { SpeciesId } from './types'

export const money = (value: number): string => {
  const rounded = Math.round(value)
  const sign = rounded < 0 ? '-' : ''
  return `${sign}$${Math.abs(rounded).toLocaleString('en-US')}`
}

export const moneyExact = (value: number): string => money(value)

export const compactMoney = (value: number): string => {
  const abs = Math.abs(value)
  const sign = value < 0 ? '-' : ''
  if (abs >= 1000000) return `${sign}$${(abs / 1000000).toFixed(1)}m`
  if (abs >= 1000) return `${sign}$${(abs / 1000).toFixed(abs >= 10000 ? 0 : 1)}k`
  return `${sign}$${Math.round(abs)}`
}

export const pct = (value: number): string => `${Math.round(value)}%`

export const dayLabel = (day: number): string => `Day ${day} · ${weekdayName(day)}`

export const clockLabel = (hour: number): string => fmtHour(hour)

export const speciesName = (id: SpeciesId): string => SPECIES_MAP[id]?.name ?? id

export const ageLabel = (years: number): string => {
  if (years < 1) return `${Math.round(years * 12)} months`
  const rounded = Math.round(years * 10) / 10
  return `${rounded} ${rounded === 1 ? 'year' : 'years'}`
}

export const plural = (count: number, singular: string, pluralForm?: string): string =>
  `${count} ${count === 1 ? singular : (pluralForm ?? `${singular}s`)}`

export const initials = (name: string): string =>
  name
    .replace(/^Dr\.\s*/, '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')

export const severityLabel = (severity: 1 | 2 | 3): string =>
  severity === 3 ? 'Emergency' : severity === 2 ? 'Urgent' : 'Routine'

export const truncate = (text: string, max: number): string =>
  text.length > max ? `${text.slice(0, max - 1)}…` : text

export type Screen =
  | 'dashboard'
  | 'patients'
  | 'appointments'
  | 'clinic'
  | 'staff'
  | 'clients'
  | 'finance'
  | 'progress'

export interface NavItem {
  id: Screen
  label: string
  icon: string
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: 'home' },
  { id: 'patients', label: 'Patients', icon: 'paw' },
  { id: 'appointments', label: 'Schedule', icon: 'calendar' },
  { id: 'clinic', label: 'Clinic', icon: 'building' },
  { id: 'staff', label: 'Team', icon: 'users' },
  { id: 'clients', label: 'Clients', icon: 'heart' },
  { id: 'finance', label: 'Finances', icon: 'coins' },
  { id: 'progress', label: 'Growth', icon: 'trophy' },
]

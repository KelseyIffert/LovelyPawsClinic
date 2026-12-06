// Core data model for Veterinary Clinic Simulator.
// All patients, cases and owners are fictional.

export type SpeciesId =
  | 'dog'
  | 'cat'
  | 'rabbit'
  | 'guinea_pig'
  | 'hamster'
  | 'bird'
  | 'reptile'
  | 'ferret'
  | 'horse'
  | 'goat'
  | 'sheep'
  | 'pig'

export type DepartmentId =
  | 'exam'
  | 'surgery'
  | 'emergency'
  | 'dental'
  | 'imaging'
  | 'lab'
  | 'pharmacy'
  | 'recovery'
  | 'ward'
  | 'grooming'
  | 'rehab'
  | 'isolation'
  | 'exotic'
  | 'largeAnimal'

export type StaffRole =
  | 'veterinarian'
  | 'nurse'
  | 'technician'
  | 'receptionist'
  | 'assistant'
  | 'groomer'
  | 'lab'
  | 'admin'

export type TestId =
  | 'physical'
  | 'bloodwork'
  | 'xray'
  | 'ultrasound'
  | 'dentalExam'
  | 'skinScrape'
  | 'fecal'
  | 'culture'
  | 'ecg'
  | 'urine'
  | 'eyeStain'
  | 'biopsy'

export type ServiceId =
  | 'consult'
  | 'vaccination'
  | 'wellness'
  | 'dentalCheck'
  | 'grooming'
  | 'nutrition'
  | 'microchip'

export type ArtKey = 'dog' | 'cat' | 'rabbit' | 'rodent' | 'bird' | 'reptile' | 'ferret' | 'hoofed'

export type Difficulty = 'relaxed' | 'standard' | 'challenging'
export type ClinicSize = 'compact' | 'standard' | 'large'

export interface SpeciesDef {
  id: SpeciesId
  name: string
  plural: string
  art: ArtKey
  exotic: boolean
  large: boolean
  breeds: string[]
  names: string[]
  personalities: string[]
  weight: [number, number]
  lifespan: string
}

export interface TestDef {
  id: TestId
  name: string
  dept: DepartmentId
  hours: number
  cost: number
  price: number
  desc: string
}

export interface TreatmentOption {
  id: string
  name: string
  dept: DepartmentId
  hours: number
  cost: number
  price: number
  days: number
  success: number
  best: boolean
  note: string
}

export interface CaseTemplate {
  id: string
  species: SpeciesId[]
  title: string
  severity: 1 | 2 | 3
  symptoms: string[]
  diagnosis: string
  keyTests: TestId[]
  treatments: TreatmentOption[]
  education: string
}

export interface DepartmentDef {
  id: DepartmentId
  name: string
  short: string
  icon: string
  desc: string
  cost: number
  upgrade: [number, number]
  upkeep: number
  capacity: [number, number, number]
  beds: boolean
  staff: StaffRole[]
  unlockRep: number
  provides: string
  supplyFactor: number
}

export interface DepartmentState {
  id: DepartmentId
  built: boolean
  level: number
}

export type BuildCategory = 'clinical' | 'equipment' | 'ward' | 'comfort' | 'outdoor'

export interface BuildItemDef {
  id: string
  name: string
  category: BuildCategory
  icon: string
  w: number
  h: number
  cost: number
  upkeep: number
  dept?: DepartmentId
  capacity?: number
  ambience?: number
  unlockRep: number
  outdoor: boolean
  desc: string
}

export interface PlacedItem {
  id: string
  defId: string
  x: number
  y: number
}

export interface ServiceDef {
  id: ServiceId
  name: string
  dept: DepartmentId
  hours: number
  basePrice: number
  desc: string
  category: string
}

export interface Pet {
  id: string
  name: string
  species: SpeciesId
  breed: string
  sex: 'male' | 'female'
  ageYears: number
  weightKg: number
  personality: string
  ownerId: string
  notes: string
  history: ClinicalRecord[]
  rescued: boolean
  adopted: boolean
}

export interface ClinicalRecord {
  id: string
  day: number
  reason: string
  diagnosis: string
  treatment: string
  outcome: 'recovered' | 'complication' | 'referred'
  vetName: string
  fee: number
}

export interface Client {
  id: string
  name: string
  personality: string
  patience: number
  budget: number
  relationship: number
  visits: number
  complaints: number
  joinedDay: number
  phone: string
  email: string
  notes: string[]
}

export type CaseStage = 'waiting' | 'examined' | 'recovering' | 'complication' | 'ready'

export interface PatientCase {
  id: string
  petId: string
  ownerId: string
  templateId: string
  reason: string
  kind: 'medical' | 'preventive'
  serviceId?: ServiceId
  severity: 1 | 2 | 3
  symptoms: string[]
  confidence: number
  testsDone: TestId[]
  stage: CaseStage
  checkedInDay: number
  checkedInAt: number
  occupied?: { dept: DepartmentId; until: number }
  treatmentId?: string
  treatmentStartedDay?: number
  daysLeft: number
  complications: number
  testsCharged: number
  monitoredDay?: number
  triaged: boolean
  notes: string[]
  vetId?: string
}

export interface AppointmentRequest {
  id: string
  petId: string
  ownerId: string
  kind: 'medical' | 'preventive'
  templateId?: string
  serviceId?: ServiceId
  reason: string
  day: number
  hour: number
  urgency: 1 | 2 | 3
  expiresDay: number
  note: string
}

export interface Appointment {
  id: string
  petId: string
  ownerId: string
  kind: 'medical' | 'preventive'
  templateId?: string
  serviceId?: ServiceId
  reason: string
  day: number
  hour: number
  urgency: 1 | 2 | 3
  status: 'scheduled' | 'checked-in' | 'missed'
}

export type Shift = 'morning' | 'evening' | 'full'

export interface Staff {
  id: string
  name: string
  role: StaffRole
  title: string
  skill: number
  salary: number
  personality: string
  morale: number
  experience: number
  shift: Shift
  offDays: number[]
  hiredDay: number
  trainingDays: number
  avatar: number
}

export interface LedgerEntry {
  id: string
  day: number
  label: string
  amount: number
  kind: 'income' | 'expense'
  category: string
}

export interface DaySnapshot {
  day: number
  revenue: number
  expenses: number
  balance: number
  reputation: number
  welfare: number
  morale: number
  patients: number
}

export interface EventOption {
  label: string
  detail: string
  money?: number
  reputation?: number
  welfare?: number
  morale?: number
  text: string
  spawnEmergency?: number
  spawnClients?: number
  supply?: number
}

export interface GameEventDef {
  id: string
  title: string
  body: string
  icon: string
  minRep?: number
  requiresRescue?: boolean
  options: EventOption[]
}

export interface Achievement {
  id: string
  name: string
  desc: string
  target: number
  stat: keyof Stats | 'reputation' | 'welfare' | 'money' | 'staffCount' | 'departmentCount'
  reward: number
}

export interface Stats {
  patients: number
  recovered: number
  lost: number
  referred: number
  revenue: number
  expenses: number
  surgeries: number
  emergencies: number
  vaccinations: number
  procedures: number
  tests: number
  satisfactionSum: number
  satisfactionCount: number
  complaints: number
  rescues: number
  followUps: number
  perfectCases: number
}

export interface Toast {
  id: string
  text: string
  tone: 'good' | 'bad' | 'info'
}

export interface Branch {
  id: string
  name: string
  locationId: string
  openedDay: number
}

export interface GameState {
  version: number
  createdAt: number
  lastSaved: number
  slot: number
  setup: {
    clinicName: string
    locationId: string
    size: ClinicSize
    difficulty: Difficulty
    scenarioId: string
    startingBudget: number
    palette: string
    emblem: string
    signStyle: string
  }
  day: number
  clock: number
  money: number
  reputation: number
  welfare: number
  staff: Staff[]
  applicants: Staff[]
  clients: Client[]
  pets: Pet[]
  cases: PatientCase[]
  appointments: Appointment[]
  requests: AppointmentRequest[]
  departments: Record<DepartmentId, DepartmentState>
  items: PlacedItem[]
  floor: { cols: number; rows: number }
  prices: Record<ServiceId, number>
  markup: number
  rescuePartner: boolean
  branches: Branch[]
  marketingDays: number
  stats: Stats
  achievements: string[]
  ledger: LedgerEntry[]
  history: DaySnapshot[]
  journal: string[]
  pendingEvent: string | null
  toasts: Toast[]
  eventLog: { day: number; title: string; result: string }[]
  gameOver: string | null
  dayRevenue: number
  dayExpenses: number
}

export type GameAction =
  | { type: 'CHECK_IN'; appointmentId: string }
  | { type: 'BOOK_REQUEST'; requestId: string; day: number }
  | { type: 'DECLINE_REQUEST'; requestId: string }
  | { type: 'EXAMINE'; caseId: string }
  | { type: 'TRIAGE'; caseId: string }
  | { type: 'RUN_TEST'; caseId: string; testId: TestId }
  | { type: 'TREAT'; caseId: string; treatmentId: string }
  | { type: 'PERFORM_SERVICE'; caseId: string }
  | { type: 'MONITOR'; caseId: string }
  | { type: 'DISCHARGE'; caseId: string }
  | { type: 'REFER'; caseId: string }
  | { type: 'FOLLOW_UP'; petId: string; caseId: string }
  | { type: 'END_DAY' }
  | { type: 'WAIT' }
  | { type: 'BUY_DEPARTMENT'; deptId: DepartmentId }
  | { type: 'UPGRADE_DEPARTMENT'; deptId: DepartmentId }
  | { type: 'PLACE_ITEM'; defId: string; x: number; y: number }
  | { type: 'REMOVE_ITEM'; placedId: string }
  | { type: 'MOVE_ITEM'; placedId: string; x: number; y: number }
  | { type: 'EXPAND_FLOOR' }
  | { type: 'HIRE'; applicantId: string }
  | { type: 'FIRE'; staffId: string }
  | { type: 'TRAIN'; staffId: string }
  | { type: 'PROMOTE'; staffId: string }
  | { type: 'SET_SCHEDULE'; staffId: string; shift: Shift; offDays: number[] }
  | { type: 'TEAM_LUNCH' }
  | { type: 'MARKETING' }
  | { type: 'SET_PRICE'; serviceId: ServiceId; price: number }
  | { type: 'SET_MARKUP'; markup: number }
  | { type: 'RESOLVE_EVENT'; optionIndex: number }
  | { type: 'TOGGLE_RESCUE' }
  | { type: 'OPEN_BRANCH'; locationId: string; name: string }
  | { type: 'DISMISS_TOAST'; id: string }
  | { type: 'CLEAR_TOASTS' }
  | { type: 'LOAD'; state: GameState }
  | { type: 'NEW_GAME'; state: GameState }

export interface SetupChoices {
  clinicName: string
  locationId: string
  size: ClinicSize
  difficulty: Difficulty
  scenarioId: string
  startingBudget: number
  palette: string
  emblem: string
  signStyle: string
  seed: number
}

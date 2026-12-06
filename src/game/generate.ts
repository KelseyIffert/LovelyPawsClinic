import {
  CASE_MAP,
  CASES,
  DEPARTMENTS,
  DEPT_MAP,
  DIFFICULTIES,
  LOCATION_MAP,
  LOCATIONS,
  OWNER_FIRST,
  OWNER_LAST,
  OWNER_TRAITS,
  ROLE_INFO,
  SCENARIO_MAP,
  SERVICES,
  SERVICE_MAP,
  SIZES,
  SPECIES,
  SPECIES_MAP,
  STAFF_FIRST,
  STAFF_LAST,
  STAFF_PERSONALITIES,
} from './data'
import type {
  Appointment,
  AppointmentRequest,
  CaseTemplate,
  Client,
  DepartmentId,
  DepartmentState,
  GameState,
  PatientCase,
  Pet,
  ServiceId,
  SetupChoices,
  SpeciesId,
  Staff,
  StaffRole,
} from './types'

let seq = 0
export const uid = (prefix: string): string => {
  seq += 1
  return `${prefix}_${seq.toString(36)}${Math.random().toString(36).slice(2, 5)}`
}

export const pick = <T,>(arr: readonly T[]): T => arr[Math.floor(Math.random() * arr.length)]
export const randInt = (min: number, max: number): number => Math.floor(Math.random() * (max - min + 1)) + min
export const round50 = (n: number): number => Math.round(n / 50) * 50

const FIRST = STAFF_FIRST.map((n) => n.replace(/^Dr\.\s*/, ''))

export const defaultDepartments = (): Record<DepartmentId, DepartmentState> =>
  Object.fromEntries(DEPARTMENTS.map((d) => [d.id, { id: d.id, built: false, level: 0 }])) as Record<
    DepartmentId,
    DepartmentState
  >

export const makeStaff = (role: StaffRole, salaryMult: number, day: number, skill?: number): Staff => {
  const info = ROLE_INFO[role]
  const firstName = pick(FIRST)
  const lastName = pick(STAFF_LAST)
  const skillValue = skill ?? randInt(44, 88)
  const isVet = role === 'veterinarian'
  const name = isVet ? `Dr. ${firstName} ${lastName}` : `${firstName} ${lastName}`
  const salary = round50(info.baseSalary * (0.68 + skillValue / 140) * salaryMult)
  let title = info.name
  if (isVet) title = skillValue >= 78 ? 'Senior veterinarian' : skillValue >= 58 ? 'Veterinarian' : 'Associate veterinarian'
  if (role === 'nurse' && skillValue >= 80) title = 'Head nurse'
  if (role === 'technician' && skillValue >= 80) title = 'Lead technician'
  if (role === 'admin' && skillValue >= 75) title = 'Practice manager'

  const shift: Staff['shift'] = isVet || Math.random() < 0.55 ? 'full' : Math.random() < 0.5 ? 'morning' : 'evening'
  const offA = randInt(0, 6)
  let offB = randInt(0, 6)
  if (offB === offA) offB = (offA + 3) % 7

  return {
    id: uid('staff'),
    name,
    role,
    title,
    skill: skillValue,
    salary,
    personality: pick(STAFF_PERSONALITIES),
    morale: randInt(62, 86),
    experience: randInt(1, 14),
    shift,
    offDays: [offA, offB],
    hiredDay: day,
    trainingDays: 0,
    avatar: randInt(0, 11),
  }
}

export const makeClient = (day: number, budgetMult = 1): Client => {
  const trait = pick(OWNER_TRAITS)
  return {
    id: uid('client'),
    name: `${pick(OWNER_FIRST)} ${pick(OWNER_LAST)}`,
    personality: trait.name,
    patience: trait.patience,
    budget: round50(randInt(trait.budget[0], trait.budget[1]) * budgetMult),
    relationship: trait.relationship,
    visits: 0,
    complaints: 0,
    joinedDay: day,
    phone: `555 ${randInt(100, 999)} ${randInt(1000, 9999)}`,
    email: '',
    notes: [trait.note],
  }
}

const speciesWeights = (locationId: string): Record<SpeciesId, number> => {
  const rural = locationId === 'cedar-hollow'
  const city = locationId === 'harbor-city' || locationId === 'summit-district'
  return {
    dog: 40,
    cat: 34,
    rabbit: 8,
    guinea_pig: 4,
    hamster: 3,
    bird: 5,
    reptile: 3,
    ferret: 2,
    horse: rural ? 7 : 1,
    goat: rural ? 6 : 0.8,
    sheep: rural ? 5 : 0.6,
    pig: rural ? 3 : 0.8,
  }
}

export const allowedSpecies = (state: GameState): SpeciesId[] => {
  const exotic = state.departments.exotic.built
  const large = state.departments.largeAnimal.built
  return SPECIES.filter((s) => (!s.exotic || exotic) && (!s.large || large)).map((s) => s.id)
}

export const pickSpecies = (state: GameState): SpeciesId | null => {
  const allowed = allowedSpecies(state)
  if (!allowed.length) return null
  const weights = speciesWeights(state.setup.locationId)
  const total = allowed.reduce((sum, id) => sum + (weights[id] ?? 1), 0)
  let roll = Math.random() * total
  for (const id of allowed) {
    roll -= weights[id] ?? 1
    if (roll <= 0) return id
  }
  return allowed[0]
}

export const makePet = (ownerId: string, locationId: string, species: SpeciesId): Pet => {
  const def = SPECIES_MAP[species]
  const age = Number((Math.random() * (species === 'hamster' ? 2 : 12) + 0.4).toFixed(1))
  const weight = Number((def.weight[0] + Math.random() * (def.weight[1] - def.weight[0])).toFixed(1))
  return {
    id: uid('pet'),
    name: pick(def.names),
    species,
    breed: pick(def.breeds),
    sex: Math.random() < 0.5 ? 'male' : 'female',
    ageYears: age,
    weightKg: weight,
    personality: pick(def.personalities),
    ownerId,
    notes: '',
    history: [],
    rescued: false,
    adopted: false,
  }
}

export const templatesFor = (species: SpeciesId, allowEmergency: boolean, minSeverity = 1): CaseTemplate[] => {
  const list = CASES.filter((c) => c.species.includes(species) && c.severity >= minSeverity)
  const filtered = allowEmergency ? list : list.filter((c) => c.severity < 3)
  return filtered.length ? filtered : CASES.filter((c) => c.species.includes(species))
}

const availableServices = (state: GameState): ServiceId[] => {
  const list: ServiceId[] = ['consult', 'vaccination', 'wellness', 'nutrition', 'microchip']
  if (state.departments.dental.built) list.push('dentalCheck')
  if (state.departments.grooming.built) list.push('grooming')
  return list
}

export interface RequestOptions {
  forced?: { clientId?: string; day?: number }
  preventiveChance?: number
  forceSeverity?: 1 | 2 | 3
}

export interface RequestResult {
  request: AppointmentRequest
  newClient?: Client
  newPet?: Pet
}

export const makeRequest = (state: GameState, day: number, opts: RequestOptions = {}): RequestResult | null => {
  const species = pickSpecies(state)
  if (!species) return null

  const existingClient =
    opts.forced?.clientId ? state.clients.find((c) => c.id === opts.forced?.clientId) : undefined
  const returning = existingClient ?? (Math.random() < 0.42 ? pick(state.clients) : undefined)
  const client = returning ?? makeClient(day, LOCATION_MAP[state.setup.locationId]?.budget ?? 1)

  let pet: Pet | undefined
  if (returning) {
    const owned = state.pets.filter((p) => p.ownerId === client.id)
    if (owned.length) pet = pick(owned)
  }
  const freshPet = !pet
  if (!pet) {
    const speciesForPet = returning ? speciesOfReturningPet(state, client.id, species) : species
    pet = makePet(client.id, state.setup.locationId, speciesForPet)
  }

  const preventiveChance = opts.preventiveChance ?? 0.32
  const allowEmergency = state.departments.emergency.built
  const isPreventive = !opts.forceSeverity && Math.random() < preventiveChance
  const services = availableServices(state)

  if (isPreventive) {
    const serviceId = pick(services)
    const service = SERVICE_MAP[serviceId]
    return {
      request: {
        id: uid('req'),
        petId: pet.id,
        ownerId: client.id,
        kind: 'preventive',
        serviceId,
        reason: `${service.name} for ${pet.name}`,
        day,
        hour: pick([9, 10, 11, 13, 14, 15, 16]),
        urgency: 1,
        expiresDay: day + 2,
        note: freshPet
          ? `${client.personality} — new to the clinic.`
          : `${client.personality} — has visited ${client.visits} time${client.visits === 1 ? '' : 's'}.`,
      },
      newClient: returning ? undefined : client,
      newPet: freshPet ? pet : undefined,
    }
  }

  const pool = opts.forceSeverity
    ? templatesFor(pet.species, true, opts.forceSeverity)
    : templatesFor(pet.species, allowEmergency)
  // Prefer presentations this clinic can actually treat to a decent standard.
  const viable = pool.filter((t) =>
    t.treatments.some((tr) => state.departments[tr.dept].built && tr.success >= 40),
  )
  const template = pick(viable.length ? viable : pool)
  const urgency = opts.forceSeverity ?? template.severity
  return {
    request: {
      id: uid('req'),
      petId: pet.id,
      ownerId: client.id,
      kind: 'medical',
      templateId: template.id,
      reason: template.title,
      day: urgency >= 3 ? day : day + randInt(0, 1),
      hour: pick([8, 9, 10, 11, 13, 14, 15, 16, 17]),
      urgency,
      expiresDay: day + (urgency >= 3 ? 0 : 2),
      note: freshPet
        ? `${client.personality} — first visit.`
        : `${client.personality} — ${client.relationship > 65 ? 'loyal regular' : 'returning client'}.`,
    },
    newClient: returning ? undefined : client,
    newPet: freshPet ? pet : undefined,
  }
}

const speciesOfReturningPet = (state: GameState, ownerId: string, fallback: SpeciesId): SpeciesId => {
  const owned = state.pets.filter((p) => p.ownerId === ownerId)
  if (owned.length) return pick(owned).species
  return fallback
}

export const makeAppointmentFromRequest = (request: AppointmentRequest, day: number): Appointment => ({
  id: uid('appt'),
  petId: request.petId,
  ownerId: request.ownerId,
  kind: request.kind,
  templateId: request.templateId,
  serviceId: request.serviceId,
  reason: request.reason,
  day,
  hour: request.hour,
  urgency: request.urgency,
  status: 'scheduled',
})

export const makeCaseFromAppointment = (appointment: Appointment, pet: Pet, client: Client): PatientCase | null => {
  if (appointment.kind === 'preventive' && appointment.serviceId) {
    return {
      id: uid('case'),
      petId: pet.id,
      ownerId: client.id,
      templateId: '',
      reason: appointment.reason,
      kind: 'preventive',
      serviceId: appointment.serviceId,
      severity: 1,
      symptoms: [],
      confidence: 0,
      testsDone: [],
      stage: 'waiting',
      checkedInDay: 0,
      checkedInAt: 8,
      daysLeft: 0,
      complications: 0,
      testsCharged: 0,
      triaged: false,
      notes: [],
    }
  }
  const template = appointment.templateId ? CASE_MAP[appointment.templateId] : undefined
  if (!template) return null
  const symptoms = [...template.symptoms].sort(() => Math.random() - 0.5).slice(0, Math.min(3, template.symptoms.length))
  return {
    id: uid('case'),
    petId: pet.id,
    ownerId: client.id,
    templateId: template.id,
    reason: template.title,
    kind: 'medical',
    severity: template.severity,
    symptoms,
    confidence: 0,
    testsDone: [],
    stage: 'waiting',
    checkedInDay: 0,
    checkedInAt: 8,
    daysLeft: 0,
    complications: 0,
    testsCharged: 0,
    triaged: false,
    notes: [],
  }
}

const initialItems = (cols: number, rows: number) => {
  const items: GameState['items'] = []
  const add = (defId: string, x: number, y: number) => items.push({ id: uid('item'), defId, x, y })
  add('receptionDesk', 1, 1)
  add('waitingSofa', Math.min(5, cols - 3), 1)
  add('plant', Math.min(8, cols - 2), 1)
  add('examTable', 1, 4)
  add('recoveryKennel', Math.min(4, cols - 2), 4)
  add('plant', 1, Math.max(2, rows - 4))
  return items
}

export const createInitialState = (choices: SetupChoices): GameState => {
  const scenario = SCENARIO_MAP[choices.scenarioId] ?? SCENARIO_MAP.neighborhood
  const size = SIZES[choices.size]
  const difficulty = DIFFICULTIES[choices.difficulty]
  const location = LOCATION_MAP[choices.locationId] ?? LOCATIONS[0]

  const departments = defaultDepartments()
  for (const [id, level] of Object.entries(scenario.departments)) {
    const dept = departments[id as DepartmentId]
    if (dept) {
      dept.built = true
      dept.level = level ?? 1
    }
  }

  const staff: Staff[] = []
  for (const entry of scenario.staff) {
    for (let i = 0; i < entry.count; i += 1) {
      staff.push(makeStaff(entry.role, difficulty.salaryMult, 1))
    }
  }

  // Starting staff are available on opening day and the day after.
  const starterOffDays = [
    [3, 5],
    [2, 4],
    [5, 6],
    [2, 3],
    [4, 6],
    [2, 5],
  ]
  staff.forEach((member, index) => {
    member.offDays = starterOffDays[index % starterOffDays.length]
  })

  const prices = Object.fromEntries(SERVICES.map((s) => [s.id, s.basePrice])) as Record<ServiceId, number>
  const clients: Client[] = []
  const pets: Pet[] = []
  for (let i = 0; i < 6; i += 1) {
    const client = makeClient(1, location.budget)
    clients.push(client)
    const count = randInt(1, 2)
    for (let p = 0; p < count; p += 1) {
      const species = pickSpecies({
        ...baseShell(choices),
        departments,
      } as GameState)
      if (species) pets.push(makePet(client.id, choices.locationId, species))
    }
  }
  // Ensure at least one pet exists even if somehow nothing was generated.
  if (!pets.length) pets.push(makePet(clients[0].id, choices.locationId, 'dog'))

  const applicants: Staff[] = []
  const roles: StaffRole[] = ['veterinarian', 'nurse', 'technician', 'receptionist', 'assistant', 'groomer', 'lab', 'admin']
  for (let i = 0; i < 6; i += 1) {
    applicants.push(makeStaff(roles[i % roles.length], difficulty.salaryMult, 1))
  }

  const state: GameState = {
    version: 1,
    createdAt: Date.now(),
    lastSaved: Date.now(),
    slot: -1,
    setup: {
      clinicName: choices.clinicName || 'Willow Creek Veterinary',
      locationId: choices.locationId,
      size: choices.size,
      difficulty: choices.difficulty,
      scenarioId: choices.scenarioId,
      startingBudget: choices.startingBudget,
      palette: choices.palette,
      emblem: choices.emblem,
      signStyle: choices.signStyle,
    },
    day: 1,
    clock: 8,
    money: choices.startingBudget,
    reputation: scenario.id === 'specialist' ? 48 : scenario.id === 'center' ? 42 : 32,
    welfare: 78,
    staff,
    applicants,
    clients,
    pets,
    cases: [],
    appointments: [],
    requests: [],
    departments,
    items: initialItems(size.cols, size.rows),
    floor: { cols: size.cols, rows: size.rows },
    prices,
    markup: 0,
    rescuePartner: false,
    branches: [],
    marketingDays: 0,
    stats: {
      patients: 0,
      recovered: 0,
      lost: 0,
      referred: 0,
      revenue: 0,
      expenses: 0,
      surgeries: 0,
      emergencies: 0,
      vaccinations: 0,
      procedures: 0,
      tests: 0,
      satisfactionSum: 0,
      satisfactionCount: 0,
      complaints: 0,
      rescues: 0,
      followUps: 0,
      perfectCases: 0,
    },
    achievements: [],
    ledger: [],
    history: [],
    journal: [`${choices.clinicName || 'The clinic'} opens its doors in ${location.name}.`],
    pendingEvent: null,
    toasts: [],
    eventLog: [],
    gameOver: null,
    dayRevenue: 0,
    dayExpenses: 0,
  }

  // Seed the first days with booked appointments so the player can start at once.
  for (let i = 0; i < 3; i += 1) {
    const result = makeRequest(state, 1, { preventiveChance: i === 0 ? 0.6 : 0.25 })
    if (!result) continue
    if (result.newClient) state.clients.push(result.newClient)
    if (result.newPet) state.pets.push(result.newPet)
    const appointment = makeAppointmentFromRequest(result.request, 1)
    appointment.hour = 8 + i
    state.appointments.push(appointment)
  }
  // And a few pending requests to manage.
  for (let i = 0; i < 3; i += 1) {
    const result = makeRequest(state, 1)
    if (!result) continue
    if (result.newClient) state.clients.push(result.newClient)
    if (result.newPet) state.pets.push(result.newPet)
    state.requests.push(result.request)
  }

  return state
}

const baseShell = (choices: SetupChoices): GameState =>
  ({
    setup: {
      clinicName: choices.clinicName,
      locationId: choices.locationId,
      size: choices.size,
      difficulty: choices.difficulty,
      scenarioId: choices.scenarioId,
      startingBudget: choices.startingBudget,
      palette: choices.palette,
      emblem: choices.emblem,
      signStyle: choices.signStyle,
    },
    departments: defaultDepartments(),
    clients: [],
    pets: [],
  }) as unknown as GameState

export const defaultSetup = (): SetupChoices => ({
  clinicName: 'Willow Creek Veterinary',
  locationId: 'willow-lane',
  size: 'compact',
  difficulty: 'relaxed',
  scenarioId: 'neighborhood',
  startingBudget: 14000,
  palette: 'seafoam',
  emblem: 'paw',
  signStyle: 'modern',
  seed: Math.floor(Math.random() * 100000),
})

export const deptLabel = (id: DepartmentId): string => DEPT_MAP[id].short

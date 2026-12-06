import {
  ACHIEVEMENTS,
  BUILD_MAP,
  CASE_MAP,
  DEPARTMENTS,
  DEPT_MAP,
  DIFFICULTIES,
  EVENTS,
  LOCATION_MAP,
  ROLE_INFO,
  SCENARIO_MAP,
  SERVICES,
  SERVICE_MAP,
  SIZES,
  SPECIES_MAP,
  TEST_MAP,
  TESTS,
} from './data'
import { makeAppointmentFromRequest, makeCaseFromAppointment, makeRequest, makeStaff, uid } from './generate'
import type {
  Achievement,
  Appointment,
  CaseTemplate,
  Client,
  DepartmentId,
  GameAction,
  GameState,
  PatientCase,
  Pet,
  ServiceId,
  Staff,
  StaffRole,
  TestId,
  TreatmentOption,
} from './types'

export const DAY_START = 8
export const DAY_END = 19
export const MONTH_LENGTH = 30
export const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n))
const round = (n: number) => Math.round(n)

export const weekdayIndex = (day: number): number => (((day - 1) % 7) + 7) % 7
export const weekdayName = (day: number): string => WEEKDAYS[weekdayIndex(day)]

export const fmtHour = (hour: number): string => {
  const h = Math.floor(hour)
  const m = Math.round((hour - h) * 60)
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

// ---------------------------------------------------------------------------
// Selectors
// ---------------------------------------------------------------------------

export const onShift = (member: Staff, day: number, clock: number): boolean => {
  if (member.offDays.includes(weekdayIndex(day))) return false
  if (member.shift === 'full') return true
  if (member.shift === 'morning') return clock < 13.5
  return clock >= 13
}

export const staffOnShift = (s: GameState): Staff[] =>
  s.staff.filter((m) => onShift(m, s.day, s.clock))

export const roleAvailable = (s: GameState, role: StaffRole): boolean =>
  s.staff.some((m) => m.role === role && onShift(m, s.day, s.clock))

export const deptStaff = (s: GameState, dept: DepartmentId): Staff | undefined => {
  const def = DEPT_MAP[dept]
  return s.staff
    .filter((m) => def.staff.includes(m.role) && onShift(m, s.day, s.clock))
    .sort((a, b) => b.skill - a.skill)[0]
}

export const deptCapacity = (s: GameState, dept: DepartmentId): number => {
  const state = s.departments[dept]
  if (!state?.built) return 0
  const def = DEPT_MAP[dept]
  let capacity = def.capacity[Math.max(0, state.level - 1)] ?? 0
  const roomCap = def.capacity[0] > 0
  for (const item of s.items) {
    const itemDef = BUILD_MAP[item.defId]
    if (itemDef?.dept === dept && itemDef.capacity) {
      capacity += itemDef.capacity
      if (!roomCap) capacity = Math.max(capacity, 1)
    }
  }
  return capacity
}

export const deptLoad = (s: GameState, dept: DepartmentId): number =>
  s.cases.filter((c) => c.occupied && c.occupied.dept === dept && c.occupied.until > s.clock).length

export const bedCapacity = (s: GameState): number => {
  let total = 0
  for (const def of DEPARTMENTS) {
    if (def.beds) total += deptCapacity(s, def.id)
  }
  return total
}

export const bedLoad = (s: GameState): number =>
  s.cases.filter((c) => c.stage === 'recovering' || c.stage === 'ready').length

export const ambience = (s: GameState): number =>
  s.items.reduce((sum, item) => sum + (BUILD_MAP[item.defId]?.ambience ?? 0), 0)

export const avgMorale = (s: GameState): number =>
  s.staff.length ? s.staff.reduce((sum, m) => sum + m.morale, 0) / s.staff.length : 50

export const avgSatisfaction = (s: GameState): number =>
  s.stats.satisfactionCount ? s.stats.satisfactionSum / s.stats.satisfactionCount : 0

export const priceIndex = (s: GameState): number => {
  const ratios = SERVICES.map((service) => (s.prices[service.id] ?? service.basePrice) / service.basePrice)
  return ratios.reduce((a, b) => a + b, 0) / ratios.length
}

export const deptUpkeep = (s: GameState): number => {
  const loc = LOCATION_MAP[s.setup.locationId]
  return DEPARTMENTS.reduce((sum, def) => {
    const state = s.departments[def.id]
    if (!state.built) return sum
    return sum + def.upkeep * (1 + 0.35 * (state.level - 1)) * (loc?.cost ?? 1)
  }, 0)
}

export const itemUpkeep = (s: GameState): number =>
  s.items.reduce((sum, item) => sum + (BUILD_MAP[item.defId]?.upkeep ?? 0), 0)

export const insuranceCost = (s: GameState): number => 260 + s.staff.length * 40 + s.branches.length * 200

export interface BillLine {
  label: string
  amount: number
  category: string
}

export const monthlyBills = (s: GameState): BillLine[] => {
  const loc = LOCATION_MAP[s.setup.locationId]
  return [
    { label: 'Staff salaries', amount: round(s.staff.reduce((sum, m) => sum + m.salary, 0)), category: 'Payroll' },
    { label: 'Department upkeep', amount: round(deptUpkeep(s)), category: 'Facility' },
    { label: 'Equipment maintenance', amount: round(itemUpkeep(s)), category: 'Equipment' },
    { label: 'Rent', amount: round(loc?.rent ?? 900), category: 'Premises' },
    { label: 'Insurance & administration', amount: round(insuranceCost(s)), category: 'Operating' },
  ]
}

export const totalMonthlyBills = (s: GameState): number =>
  monthlyBills(s).reduce((sum, bill) => sum + bill.amount, 0)

export const efficiency = (s: GameState): number => {
  let missing = 0
  for (const def of DEPARTMENTS) {
    if (!s.departments[def.id].built) continue
    if (!def.staff.length) continue
    if (!def.staff.some((role) => roleAvailable(s, role))) missing += 1
  }
  const admins = s.staff.filter((m) => m.role === 'admin' && onShift(m, s.day, s.clock)).length
  const moraleFactor = (avgMorale(s) - 70) / 280
  return clamp(1 + moraleFactor + Math.min(0.08, admins * 0.02) - missing * 0.06, 0.55, 1.16)
}

export const departmentCount = (s: GameState): number =>
  DEPARTMENTS.filter((def) => s.departments[def.id].built).length

export const clinicTier = (reputation: number): string => {
  if (reputation >= 88) return 'Veterinary Network'
  if (reputation >= 74) return 'Animal Hospital'
  if (reputation >= 60) return 'Veterinary Centre'
  if (reputation >= 44) return 'Community Practice'
  return 'Neighbourhood Clinic'
}

export const caseTemplate = (c: PatientCase | undefined | null): CaseTemplate | undefined =>
  c?.templateId ? CASE_MAP[c.templateId] : undefined

export const petOf = (s: GameState, c: PatientCase): Pet | undefined => s.pets.find((p) => p.id === c.petId)
export const clientOf = (s: GameState, c: PatientCase): Client | undefined =>
  s.clients.find((cl) => cl.id === c.ownerId)

export const treatmentOf = (c: PatientCase): TreatmentOption | undefined =>
  caseTemplate(c)?.treatments.find((t) => t.id === c.treatmentId)

export const diagnosisVisible = (c: PatientCase): boolean => c.confidence >= 60
export const diagnosisConfirmed = (c: PatientCase): boolean => c.confidence >= 85

export const confidenceLabel = (confidence: number): string => {
  if (confidence >= 85) return 'Confirmed'
  if (confidence >= 60) return 'Provisional'
  if (confidence >= 35) return 'Narrowing down'
  return 'Unclear'
}

export const previewSuccess = (s: GameState, c: PatientCase, t: TreatmentOption): number => {
  const vet = deptStaff(s, t.dept)
  const skill = vet?.skill ?? 55
  const value =
    t.success +
    (c.confidence - 60) * 0.35 +
    (skill - 55) * 0.25 +
    (s.welfare - 70) * 0.25 +
    (efficiency(s) - 1) * 30 -
    c.complications * 9
  return clamp(round(value), 5, 99)
}

export const estimatedFee = (s: GameState, c: PatientCase, t?: TreatmentOption): number => {
  if (c.kind === 'preventive' && c.serviceId) return s.prices[c.serviceId]
  const treatment = t ?? treatmentOf(c)
  const consult = s.prices.consult
  if (!treatment) return consult
  const base = treatment.price * (1 + s.markup / 100)
  const modifier = c.stage === 'complication' ? 0.5 : 1
  return round(consult + base * modifier)
}

export const testCost = (id: TestId): number => TEST_MAP[id]?.cost ?? 0
export const testPrice = (id: TestId): number => TEST_MAP[id]?.price ?? 0

export const deptUsable = (s: GameState, dept: DepartmentId): boolean => {
  const def = DEPT_MAP[dept]
  if (!s.departments[dept].built) return false
  if (!def.staff.length) return true
  return def.staff.some((role) => roleAvailable(s, role))
}

export const missingStaffFor = (s: GameState, dept: DepartmentId): StaffRole[] => {
  const def = DEPT_MAP[dept]
  if (!s.departments[dept].built) return []
  return def.staff.filter((role) => !roleAvailable(s, role))
}

export const upcomingDepartments = (s: GameState) =>
  DEPARTMENTS.filter((def) => !s.departments[def.id].built && def.unlockRep <= s.reputation + 4).sort(
    (a, b) => a.unlockRep - b.unlockRep,
  )

export const goalProgress = (s: GameState) => {
  const scenario = SCENARIO_MAP[s.setup.scenarioId]
  if (!scenario) return null
  const current =
    scenario.goal.kind === 'reputation'
      ? s.reputation
      : scenario.goal.kind === 'patients'
        ? s.stats.patients
        : scenario.goal.kind === 'money'
          ? s.money
          : s.branches.length
  return {
    label: scenario.goal.label,
    current: Math.round(current),
    target: scenario.goal.target,
    done: current >= scenario.goal.target,
  }
}

export const pendingPatientCount = (s: GameState): number =>
  s.cases.filter((c) => c.stage === 'waiting' || c.stage === 'examined').length

export const todayAppointments = (s: GameState): Appointment[] =>
  s.appointments
    .filter((a) => a.day === s.day && a.status === 'scheduled')
    .sort((a, b) => a.hour - b.hour)

export const appointmentsForDay = (s: GameState, day: number): Appointment[] =>
  s.appointments.filter((a) => a.day === day && a.status === 'scheduled').sort((a, b) => a.hour - b.hour)

export const serviceDept = (serviceId: ServiceId): DepartmentId => SERVICE_MAP[serviceId]?.dept ?? 'exam'

export const serviceLabel = (serviceId: ServiceId): string => SERVICE_MAP[serviceId]?.name ?? 'Service'

export const canPlaceItem = (
  s: GameState,
  defId: string,
  x: number,
  y: number,
): { ok: boolean; reason?: string } => {
  const def = BUILD_MAP[defId]
  if (!def) return { ok: false, reason: 'Unknown item.' }
  if (x < 0 || y < 0 || x + def.w > s.floor.cols || y + def.h > s.floor.rows) {
    return { ok: false, reason: 'Does not fit on the floor.' }
  }
  const outdoorStart = s.floor.rows - 2
  if (def.outdoor && y < outdoorStart) return { ok: false, reason: 'Outdoor items go in the two grass rows at the bottom.' }
  if (!def.outdoor && y + def.h > outdoorStart) {
    return { ok: false, reason: 'Indoor items cannot stand in the outdoor area.' }
  }
  for (const item of s.items) {
    const other = BUILD_MAP[item.defId]
    if (!other) continue
    const overlaps = x < item.x + other.w && x + def.w > item.x && y < item.y + other.h && y + def.h > item.y
    if (overlaps) return { ok: false, reason: 'That space is already taken.' }
  }
  return { ok: true }
}

export const facilityScore = (s: GameState): number => {
  const comfort = ambience(s)
  const equip = s.items.filter((i) => BUILD_MAP[i.defId]?.capacity).length
  return Math.round(clamp(comfort * 2 + equip * 4 + departmentCount(s) * 3, 0, 100))
}

// ---------------------------------------------------------------------------
// Helpers used by actions
// ---------------------------------------------------------------------------

const pushToast = (s: GameState, text: string, tone: 'good' | 'bad' | 'info' = 'info') => {
  s.toasts.push({ id: uid('toast'), text, tone })
  if (s.toasts.length > 4) s.toasts.shift()
}

const journal = (s: GameState, text: string) => {
  s.journal.unshift(`Day ${s.day} — ${text}`)
  if (s.journal.length > 80) s.journal.length = 80
}

const addLedger = (s: GameState, label: string, amount: number, kind: 'income' | 'expense', category: string) => {
  s.ledger.unshift({ id: uid('led'), day: s.day, label, amount, kind, category })
  if (s.ledger.length > 600) s.ledger.length = 600
}

const charge = (s: GameState, amount: number, label: string, category: string) => {
  if (amount <= 0) return
  s.money -= amount
  s.dayExpenses += amount
  s.stats.expenses += amount
  addLedger(s, label, amount, 'expense', category)
}

const earn = (s: GameState, amount: number, label: string, category: string) => {
  if (amount <= 0) return
  s.money += amount
  s.dayRevenue += amount
  s.stats.revenue += amount
  addLedger(s, label, amount, 'income', category)
}

const requireCash = (s: GameState, amount: number, what: string): boolean => {
  if (s.money < amount) {
    pushToast(s, `Not enough cash for ${what}. You have ${Math.round(s.money).toLocaleString()} dollars.`, 'bad')
    return false
  }
  return true
}

const checkAchievements = (s: GameState) => {
  for (const achievement of ACHIEVEMENTS) {
    if (s.achievements.includes(achievement.id)) continue
    let value = 0
    if (achievement.stat === 'reputation') value = s.reputation
    else if (achievement.stat === 'welfare') value = s.welfare
    else if (achievement.stat === 'money') value = s.money
    else if (achievement.stat === 'staffCount') value = s.staff.length
    else if (achievement.stat === 'departmentCount') value = departmentCount(s)
    else value = s.stats[achievement.stat as keyof typeof s.stats] ?? 0
    if (value >= achievement.target) {
      s.achievements.push(achievement.id)
      if (achievement.reward > 0) {
        earn(s, achievement.reward, `Achievement: ${achievement.name}`, 'Achievement')
      }
      pushToast(s, `Achievement unlocked — ${achievement.name}`, 'good')
      journal(s, `Achievement unlocked: ${achievement.name}.`)
    }
  }
}

const occupy = (s: GameState, c: PatientCase, dept: DepartmentId, hours: number) => {
  c.occupied = { dept, until: s.clock + hours }
  s.clock = Math.min(DAY_END, s.clock + hours)
}

interface CheckResult {
  ok: boolean
  reason?: string
}

const canRunProcedure = (s: GameState, c: PatientCase | null, dept: DepartmentId, hours: number): CheckResult => {
  const def = DEPT_MAP[dept]
  const state = s.departments[dept]
  if (!state?.built) return { ok: false, reason: `${def.name} is not built yet.` }
  if (deptCapacity(s, dept) <= 0) return { ok: false, reason: `There is no working space in ${def.short}.` }
  if (deptLoad(s, dept) >= deptCapacity(s, dept)) {
    return { ok: false, reason: `${def.short} is fully occupied. Let the current procedure finish.` }
  }
  if (def.staff.length && !def.staff.some((role) => roleAvailable(s, role))) {
    return { ok: false, reason: `No ${def.staff.map((r) => ROLE_INFO[r].name.toLowerCase()).join(' or ')} on shift.` }
  }
  if (c?.occupied && c.occupied.until > s.clock) {
    return { ok: false, reason: 'This patient is already in a procedure.' }
  }
  if (s.clock + hours > DAY_END) {
    return { ok: false, reason: 'Not enough time before closing. Wait an hour or end the day.' }
  }
  return { ok: true }
}

const fail = (s: GameState, reason?: string) => {
  if (reason) pushToast(s, reason, 'bad')
}

// ---------------------------------------------------------------------------
// Reducer
// ---------------------------------------------------------------------------

export const reducer = (state: GameState, action: GameAction): GameState => {
  if (action.type === 'LOAD' || action.type === 'NEW_GAME') return action.state
  let s: GameState = structuredClone(state)

  switch (action.type) {
    case 'DISMISS_TOAST': {
      s.toasts = s.toasts.filter((t) => t.id !== action.id)
      return s
    }
    case 'CLEAR_TOASTS': {
      s.toasts = []
      return s
    }
    case 'WAIT': {
      if (s.clock >= DAY_END - 0.5) {
        pushToast(s, 'The clinic is closing. End the day to continue.', 'bad')
        return s
      }
      s.clock = Math.min(DAY_END, s.clock + 1)
      return s
    }
    case 'CHECK_IN': {
      const appt = s.appointments.find((a) => a.id === action.appointmentId && a.status === 'scheduled')
      if (!appt) {
        pushToast(s, 'That appointment is no longer available.', 'bad')
        return s
      }
      if (appt.day !== s.day) {
        pushToast(s, 'That appointment is not for today.', 'bad')
        return s
      }
      if (s.gameOver) return s
      const pet = s.pets.find((p) => p.id === appt.petId)
      const client = s.clients.find((cl) => cl.id === appt.ownerId)
      if (!pet || !client) {
        pushToast(s, 'The client record could not be found.', 'bad')
        return s
      }
      const species = SPECIES_MAP[pet.species]
      if (species.exotic && !s.departments.exotic.built) {
        pushToast(s, `${species.name}s need the exotic animal department before check-in.`, 'bad')
        return s
      }
      if (species.large && !s.departments.largeAnimal.built) {
        pushToast(s, `Large animals need the large animal department before check-in.`, 'bad')
        return s
      }
      if (appt.kind === 'preventive' && appt.serviceId) {
        const dept = serviceDept(appt.serviceId)
        if (!s.departments[dept].built) {
          pushToast(s, `${DEPT_MAP[dept].name} is required for this appointment.`, 'bad')
          return s
        }
      }
      const created = makeCaseFromAppointment(appt, pet, client)
      if (!created) {
        pushToast(s, 'This appointment could not be opened.', 'bad')
        return s
      }
      created.checkedInDay = s.day
      created.checkedInAt = s.clock
      created.severity = appt.urgency
      if (created.kind === 'preventive') created.severity = 1
      s.cases.push(created)
      appt.status = 'checked-in'
      s.stats.patients += 1
      if (created.kind === 'medical' && created.severity === 3) s.stats.emergencies += 1
      if (pet.rescued) s.stats.rescues += 0
      journal(
        s,
        `${pet.name} (${species.name.toLowerCase()}) checked in for ${appt.reason.toLowerCase()}${
          pet.history.length ? ' — returning patient' : ''
        }.`,
      )
      pushToast(s, `${pet.name} is in the waiting room.`, 'info')
      checkAchievements(s)
      return s
    }
    case 'BOOK_REQUEST': {
      const request = s.requests.find((r) => r.id === action.requestId)
      if (!request) return s
      if (action.day < s.day || action.day > request.expiresDay) {
        pushToast(s, 'That time slot is outside the requested window.', 'bad')
        return s
      }
      if (action.day === s.day && request.hour < s.clock) {
        pushToast(s, 'That time has already passed today. Choose a later hour or another day.', 'bad')
        return s
      }
      const appointment = makeAppointmentFromRequest(request, action.day)
      if (action.day === s.day) appointment.hour = Math.max(request.hour, Math.ceil(s.clock))
      s.appointments.push(appointment)
      s.requests = s.requests.filter((r) => r.id !== action.requestId)
      pushToast(
        s,
        `Booked ${appointment.reason} on day ${appointment.day} at ${fmtHour(appointment.hour)}.`,
        'good',
      )
      return s
    }
    case 'DECLINE_REQUEST': {
      const request = s.requests.find((r) => r.id === action.requestId)
      if (!request) return s
      s.requests = s.requests.filter((r) => r.id !== action.requestId)
      const client = s.clients.find((cl) => cl.id === request.ownerId)
      if (client) client.relationship = clamp(client.relationship - 5, 0, 100)
      s.reputation = clamp(s.reputation - 0.4, 0, 100)
      pushToast(s, 'Request declined. The client may look elsewhere.', 'bad')
      return s
    }
    case 'EXAMINE': {
      const c = s.cases.find((x) => x.id === action.caseId)
      if (!c || c.stage !== 'waiting' || c.kind !== 'medical') return s
      const check = canRunProcedure(s, c, 'exam', 0.5)
      if (!check.ok) {
        fail(s, check.reason)
        return s
      }
      const vet = deptStaff(s, 'exam')
      occupy(s, c, 'exam', 0.5)
      c.stage = 'examined'
      c.confidence = clamp(c.confidence + 15 + (c.severity === 3 ? 5 : 0), 0, 100)
      c.vetId = vet?.id
      c.notes.push(`Examined by ${vet?.name ?? 'the duty team'} at ${fmtHour(s.clock)}.`)
      const pet = petOf(s, c)
      journal(s, `${pet?.name ?? 'Patient'} examined: ${c.symptoms.slice(0, 2).join(', ').toLowerCase()}.`)
      pushToast(s, `${pet?.name ?? 'Patient'} examined. Review the findings and choose diagnostics.`, 'good')
      return s
    }
    case 'TRIAGE': {
      const c = s.cases.find((x) => x.id === action.caseId)
      if (!c || c.triaged) return s
      const check = canRunProcedure(s, c, 'emergency', 0.25)
      if (!check.ok) {
        fail(s, check.reason)
        return s
      }
      occupy(s, c, 'emergency', 0.25)
      c.triaged = true
      c.confidence = clamp(c.confidence + 10, 0, 100)
      c.notes.push('Triaged in emergency: stabilised, pain scored and monitored.')
      pushToast(s, 'Patient triaged and stabilised. The owner appreciates the urgency.', 'good')
      return s
    }
    case 'RUN_TEST': {
      const c = s.cases.find((x) => x.id === action.caseId)
      const test = TEST_MAP[action.testId]
      const template = caseTemplate(c)
      if (!c || !test || !template) return s
      if (c.stage === 'recovering' || c.stage === 'ready') return s
      if (c.testsDone.includes(test.id)) {
        pushToast(s, 'That test has already been run for this patient.', 'bad')
        return s
      }
      // Tests we cannot run in-house are sent to a partner lab.
      const sendOut = !deptUsable(s, test.dept)
      const hours = test.hours + (sendOut ? 1 : 0)
      const cost = sendOut ? Math.round(test.cost * 1.5) : test.cost
      const price = sendOut ? Math.round(test.price * 1.5) : test.price
      if (c.occupied && c.occupied.until > s.clock) {
        fail(s, 'This patient is already in a procedure.')
        return s
      }
      if (!sendOut) {
        const check = canRunProcedure(s, c, test.dept, hours)
        if (!check.ok) {
          fail(s, check.reason)
          return s
        }
      } else if (s.clock + hours > DAY_END) {
        fail(s, 'Not enough time before closing. Wait an hour or end the day.')
        return s
      }
      if (!requireCash(s, cost, 'diagnostic supplies')) return s
      charge(s, cost, `${test.name} supplies`, 'Diagnostics')
      earn(s, price, `${test.name} — ${petOf(s, c)?.name ?? 'patient'}`, 'Diagnostics')
      occupy(s, c, test.dept, hours)
      const isKey = template.keyTests.includes(test.id)
      c.confidence = clamp(c.confidence + (isKey ? 30 : 8), 0, 100)
      c.testsDone.push(test.id)
      c.testsCharged += price
      s.stats.tests += 1
      c.notes.push(
        isKey
          ? c.confidence >= 60
            ? `${test.name}${sendOut ? ' (sent out)' : ''}: findings consistent with ${template.diagnosis}.`
            : `${test.name}${sendOut ? ' (sent out)' : ''}: notable findings, but not yet conclusive.`
          : `${test.name}${sendOut ? ' (sent out)' : ''}: no significant findings; other tests may help.`,
      )
      const confidence = c.confidence
      if (confidence >= 85) {
        pushToast(s, `Diagnosis confirmed: ${template.diagnosis}.`, 'good')
      } else if (confidence >= 60) {
        pushToast(s, `The picture is becoming clear: ${template.diagnosis} is likely.`, 'good')
      } else {
        pushToast(s, `${test.name} complete. Diagnosis confidence is ${confidence}%.`, 'info')
      }
      journal(s, `${test.name} run on ${petOf(s, c)?.name ?? 'patient'} (${isKey ? 'useful' : 'inconclusive'}).`)
      return s
    }
    case 'TREAT': {
      const c = s.cases.find((x) => x.id === action.caseId)
      const template = caseTemplate(c)
      if (!c || !template) return s
      if (c.stage === 'recovering' || c.stage === 'ready') return s
      if (!s.departments.pharmacy.built) {
        pushToast(s, 'A pharmacy is required to dispense and store treatment medicines.', 'bad')
        return s
      }
      const treatment = template.treatments.find((t) => t.id === action.treatmentId)
      if (!treatment) return s
      const check = canRunProcedure(s, c, treatment.dept, treatment.hours)
      if (!check.ok) {
        fail(s, check.reason)
        return s
      }
      const needsBed = treatment.days > 0
      if (needsBed && bedLoad(s) >= bedCapacity(s)) {
        pushToast(s, 'Every recovery bed is occupied. Discharge a recovered patient or build more wards.', 'bad')
        return s
      }
      if (!requireCash(s, treatment.cost, 'treatment materials')) return s
      charge(s, treatment.cost, `${treatment.name} materials`, 'Medical supplies')
      occupy(s, c, treatment.dept, treatment.hours)
      const chance = previewSuccess(s, c, treatment)
      const roll = Math.random() * 100
      const success = roll <= chance
      c.treatmentId = treatment.id
      c.treatmentStartedDay = s.day
      s.stats.procedures += 1
      if (treatment.dept === 'surgery') s.stats.surgeries += 1
      const pet = petOf(s, c)
      if (success) {
        c.stage = treatment.days > 0 ? 'recovering' : 'ready'
        c.daysLeft = treatment.days > 0 ? treatment.days + (c.severity === 3 ? 1 : 0) : 0
        c.notes.push(`${treatment.name}: completed successfully.`)
        pushToast(
          s,
          treatment.days > 0
            ? `${pet?.name ?? 'Patient'} is recovering. ${c.daysLeft} day(s) of observation planned.`
            : `${pet?.name ?? 'Patient'} is ready to go home.`,
          'good',
        )
        journal(s, `${pet?.name ?? 'Patient'} treated with ${treatment.name.toLowerCase()} — successful.`)
      } else {
        c.stage = 'complication'
        c.complications += 1
        c.daysLeft = 0
        c.notes.push(`${treatment.name}: the patient did not respond as hoped.`)
        s.welfare = clamp(s.welfare - 1.5, 0, 100)
        pushToast(s, `${pet?.name ?? 'Patient'} has not responded well. Review the plan and try again.`, 'bad')
        journal(s, `${pet?.name ?? 'Patient'} had a complication after ${treatment.name.toLowerCase()}.`)
      }
      return s
    }
    case 'PERFORM_SERVICE': {
      const c = s.cases.find((x) => x.id === action.caseId)
      if (!c || c.kind !== 'preventive' || !c.serviceId) return s
      const serviceId = c.serviceId
      const service = SERVICE_MAP[serviceId]
      const check = canRunProcedure(s, c, service.dept, service.hours)
      if (!check.ok) {
        fail(s, check.reason)
        return s
      }
      const pet = petOf(s, c)
      const client = clientOf(s, c)
      if (!pet || !client) return s
      occupy(s, c, service.dept, service.hours)
      const fee = s.prices[serviceId]
      earn(s, fee, `${service.name} — ${pet.name}`, 'Preventive care')
      const satisfaction = clamp(
        80 + ambience(s) * 0.25 + (client.relationship - 50) * 0.1 - (priceIndex(s) - 1) * 12,
        20,
        100,
      )
      client.visits += 1
      client.relationship = clamp(client.relationship + 2.5, 0, 100)
      client.budget = round(client.budget * 1.01)
      s.reputation = clamp(s.reputation + 0.35, 0, 100)
      if (serviceId === 'vaccination') s.stats.vaccinations += 1
      s.stats.satisfactionSum += satisfaction
      s.stats.satisfactionCount += 1
      if (satisfaction >= 95) s.stats.perfectCases += 1
      pet.history.unshift({
        id: uid('rec'),
        day: s.day,
        reason: service.name,
        diagnosis: 'Routine preventive care',
        treatment: service.name,
        outcome: 'recovered',
        vetName: deptStaff(s, service.dept)?.name ?? 'Clinic team',
        fee,
      })
      s.cases = s.cases.filter((x) => x.id !== c.id)
      pushToast(s, `${pet.name} finished ${service.name.toLowerCase()}. Fee ${fee} dollars.`, 'good')
      journal(s, `${pet.name} attended a ${service.name.toLowerCase()}. Owner satisfaction ${round(satisfaction)}%.`)
      checkAchievements(s)
      return s
    }
    case 'MONITOR': {
      const c = s.cases.find((x) => x.id === action.caseId)
      if (!c || (c.stage !== 'recovering' && c.stage !== 'complication')) return s
      if (c.monitoredDay === s.day) {
        pushToast(s, 'This patient has already had a wellness check today.', 'bad')
        return s
      }
      const check = canRunProcedure(s, c, 'recovery', 0.25)
      if (!check.ok) {
        fail(s, check.reason)
        return s
      }
      occupy(s, c, 'recovery', 0.25)
      c.monitoredDay = s.day
      c.notes.push('Wellness check: comfort, appetite and pain score reviewed.')
      s.welfare = clamp(s.welfare + 0.4, 0, 100)
      pushToast(s, 'Recovery monitored: comfort noted and pain plan adjusted.', 'good')
      return s
    }
    case 'DISCHARGE': {
      const c = s.cases.find((x) => x.id === action.caseId)
      const template = caseTemplate(c)
      const pet = c ? petOf(s, c) : undefined
      const client = c ? clientOf(s, c) : undefined
      if (!c || !pet || !client) return s
      if (c.stage !== 'ready' && c.stage !== 'complication') {
        pushToast(s, 'This patient is still recovering and cannot be discharged yet.', 'bad')
        return s
      }
      const treatment = treatmentOf(c)
      const fee = estimatedFee(s, c, treatment)
      const wait = s.clock - c.checkedInAt
      const patienceHours = 2 + client.patience * 0.75
      const monitoredChecks = c.notes.filter((n) => n.startsWith('Wellness check')).length
      const best = treatment?.best ?? false
      let satisfaction = 58
      satisfaction += Math.min(10, ambience(s) * 0.35)
      satisfaction += (client.relationship - 50) * 0.12
      satisfaction += c.triaged ? 4 : 0
      satisfaction += Math.min(8, monitoredChecks * 4)
      satisfaction += best ? 5 : 0
      satisfaction -= Math.max(0, wait - patienceHours) * 6
      satisfaction -= c.complications * 12
      satisfaction -= (priceIndex(s) - 1) * 12
      satisfaction -= s.markup * 0.25
      satisfaction += (s.welfare - 70) * 0.2
      if (fee > client.budget) satisfaction -= 14
      if (c.severity === 3 && !c.triaged) satisfaction -= 5
      satisfaction = clamp(round(satisfaction), 5, 100)

      earn(s, fee, `${treatment?.name ?? 'Treatment'} — ${pet.name}`, 'Treatment')
      if (fee > client.budget) {
        client.relationship = clamp(client.relationship - 6, 0, 100)
        client.notes.push(`Mentioned that day ${s.day}'s estimate was above their budget.`)
      }
      const recovering = c.stage === 'ready'
      if (recovering) s.stats.recovered += 1
      else s.stats.lost += 1
      s.stats.satisfactionSum += satisfaction
      s.stats.satisfactionCount += 1
      if (satisfaction >= 95) s.stats.perfectCases += 1
      if (satisfaction < 45) {
        s.stats.complaints += 1
        client.complaints += 1
      }
      client.visits += 1
      client.relationship = clamp(client.relationship + (satisfaction - 65) / 5, 0, 100)
      client.budget = round(client.budget * (1 + (satisfaction - 60) / 800))
      s.reputation = clamp(s.reputation + (satisfaction - 63) / 12, 0, 100)
      s.welfare = clamp(s.welfare + (recovering ? 0.3 : -0.6), 0, 100)
      pet.history.unshift({
        id: uid('rec'),
        day: s.day,
        reason: c.reason,
        diagnosis: template?.diagnosis ?? 'Undetermined',
        treatment: treatment?.name ?? 'Supportive care',
        outcome: recovering ? 'recovered' : 'complication',
        vetName: s.staff.find((m) => m.id === c.vetId)?.name ?? 'Clinic team',
        fee,
      })
      if (pet.history.length > 8) pet.history.length = 8
      c.notes.push(`Discharged at ${fmtHour(s.clock)}. Owner satisfaction ${satisfaction}%.`)
      s.cases = s.cases.filter((x) => x.id !== c.id)
      pushToast(
        s,
        `${pet.name} discharged. Owner satisfaction ${satisfaction}% — fee ${fee} dollars.`,
        satisfaction >= 60 ? 'good' : 'bad',
      )
      journal(
        s,
        `${pet.name} (${client.name}) discharged after ${template?.diagnosis ?? 'care'}. Satisfaction ${satisfaction}%, fee ${fee}.`,
      )
      checkAchievements(s)
      return s
    }
    case 'REFER': {
      const c = s.cases.find((x) => x.id === action.caseId)
      if (!c) return s
      const pet = petOf(s, c)
      const client = clientOf(s, c)
      const template = caseTemplate(c)
      if (pet) {
        pet.history.unshift({
          id: uid('rec'),
          day: s.day,
          reason: c.reason,
          diagnosis: template?.diagnosis ?? 'Referred before diagnosis',
          treatment: 'Referred to a specialist centre',
          outcome: 'referred',
          vetName: 'Clinic team',
          fee: 0,
        })
      }
      if (client) client.relationship = clamp(client.relationship - 3, 0, 100)
      s.stats.referred += 1
      s.reputation = clamp(s.reputation - 0.8, 0, 100)
      s.cases = s.cases.filter((x) => x.id !== c.id)
      pushToast(s, `${pet?.name ?? 'Patient'} referred. Honest limits protect welfare.`, 'info')
      journal(s, `${pet?.name ?? 'Patient'} referred to a specialist centre.`)
      return s
    }
    case 'FOLLOW_UP': {
      const pet = s.pets.find((p) => p.id === action.petId)
      if (!pet) return s
      const appointment: Appointment = {
        id: uid('appt'),
        petId: pet.id,
        ownerId: pet.ownerId,
        kind: 'preventive',
        serviceId: 'consult',
        reason: `Follow-up visit for ${pet.name}`,
        day: s.day + 7,
        hour: 10,
        urgency: 1,
        status: 'scheduled',
      }
      s.appointments.push(appointment)
      s.stats.followUps += 1
      const client = s.clients.find((cl) => cl.id === pet.ownerId)
      if (client) client.relationship = clamp(client.relationship + 2, 0, 100)
      pushToast(s, `Follow-up booked for ${pet.name} in 7 days.`, 'good')
      checkAchievements(s)
      return s
    }
    case 'BUY_DEPARTMENT': {
      const def = DEPT_MAP[action.deptId]
      const deptState = s.departments[action.deptId]
      if (!def || deptState.built) return s
      if (s.reputation < def.unlockRep) {
        pushToast(s, `${def.name} unlocks at reputation ${def.unlockRep}.`, 'bad')
        return s
      }
      const cost = round(def.cost * SIZES[s.setup.size].costMult)
      if (!requireCash(s, cost, def.name)) return s
      charge(s, cost, `Built ${def.short}`, 'Expansion')
      deptState.built = true
      deptState.level = Math.max(1, deptState.level)
      pushToast(s, `${def.name} is open for patients.`, 'good')
      journal(s, `Built the ${def.short} at a cost of ${cost}.`)
      checkAchievements(s)
      return s
    }
    case 'UPGRADE_DEPARTMENT': {
      const def = DEPT_MAP[action.deptId]
      const deptState = s.departments[action.deptId]
      if (!def || !deptState.built || deptState.level >= 3) return s
      const cost = round(def.upgrade[deptState.level - 1] * SIZES[s.setup.size].costMult)
      if (!requireCash(s, cost, `the ${def.short} upgrade`)) return s
      charge(s, cost, `${def.short} upgraded to level ${deptState.level + 1}`, 'Expansion')
      deptState.level += 1
      pushToast(s, `${def.short} upgraded to level ${deptState.level}. More capacity and efficiency.`, 'good')
      return s
    }
    case 'PLACE_ITEM': {
      const def = BUILD_MAP[action.defId]
      if (!def) return s
      if (s.reputation < def.unlockRep) {
        pushToast(s, `${def.name} unlocks at reputation ${def.unlockRep}.`, 'bad')
        return s
      }
      const placement = canPlaceItem(s, action.defId, action.x, action.y)
      if (!placement.ok) {
        pushToast(s, placement.reason ?? 'That item cannot go there.', 'bad')
        return s
      }
      if (!requireCash(s, def.cost, def.name)) return s
      charge(s, def.cost, `Purchased ${def.name}`, 'Equipment')
      s.items.push({ id: uid('item'), defId: def.id, x: action.x, y: action.y })
      pushToast(s, `${def.name} installed.`, 'good')
      return s
    }
    case 'REMOVE_ITEM': {
      const item = s.items.find((i) => i.id === action.placedId)
      if (!item) return s
      const def = BUILD_MAP[item.defId]
      const refund = def ? round(def.cost * 0.4) : 0
      s.items = s.items.filter((i) => i.id !== action.placedId)
      if (refund > 0) earn(s, refund, `Sold ${def?.name ?? 'equipment'}`, 'Equipment')
      pushToast(s, `${def?.name ?? 'Item'} removed. Refund ${refund} dollars.`, 'info')
      return s
    }
    case 'MOVE_ITEM': {
      const item = s.items.find((i) => i.id === action.placedId)
      if (!item) return s
      const def = BUILD_MAP[item.defId]
      if (!def) return s
      const others = s.items.filter((i) => i.id !== item.id)
      const collision = others.some((other) => {
        const otherDef = BUILD_MAP[other.defId]
        if (!otherDef) return false
        return (
          action.x < other.x + otherDef.w &&
          action.x + def.w > other.x &&
          action.y < other.y + otherDef.h &&
          action.y + def.h > other.y
        )
      })
      const outdoorStart = s.floor.rows - 2
      if (action.x < 0 || action.y < 0 || action.x + def.w > s.floor.cols || action.y + def.h > s.floor.rows) {
        pushToast(s, 'That spot is off the floor plan.', 'bad')
        return s
      }
      if (def.outdoor && action.y < outdoorStart) {
        pushToast(s, 'Outdoor items belong in the grass rows.', 'bad')
        return s
      }
      if (!def.outdoor && action.y + def.h > outdoorStart) {
        pushToast(s, 'Indoor items cannot stand in the outdoor area.', 'bad')
        return s
      }
      if (collision) {
        pushToast(s, 'Something is already there.', 'bad')
        return s
      }
      item.x = action.x
      item.y = action.y
      return s
    }
    case 'EXPAND_FLOOR': {
      const cost = round(2600 + (s.floor.cols - 14) * 180)
      if (!requireCash(s, cost, 'the building expansion')) return s
      if (s.floor.cols >= 30) {
        pushToast(s, 'The building has reached its maximum size.', 'bad')
        return s
      }
      charge(s, cost, 'Building expansion', 'Expansion')
      s.floor.cols = Math.min(30, s.floor.cols + 2)
      s.floor.rows = Math.min(16, s.floor.rows + 1)
      pushToast(s, 'The floor plan has been extended. Space for more equipment.', 'good')
      return s
    }
    case 'HIRE': {
      const applicant = s.applicants.find((a) => a.id === action.applicantId)
      if (!applicant) return s
      const fee = round(applicant.salary * 0.5)
      if (!requireCash(s, fee, 'the signing fee')) return s
      charge(s, fee, `Signing fee — ${applicant.name}`, 'Payroll')
      s.staff.push({ ...applicant, hiredDay: s.day })
      s.applicants = s.applicants.filter((a) => a.id !== action.applicantId)
      pushToast(s, `${applicant.name} joined the team as ${applicant.title.toLowerCase()}.`, 'good')
      journal(s, `Hired ${applicant.name} (${applicant.title}).`)
      checkAchievements(s)
      return s
    }
    case 'FIRE': {
      const member = s.staff.find((m) => m.id === action.staffId)
      if (!member) return s
      const severance = round(member.salary * 0.6)
      if (severance > s.money) {
        pushToast(s, 'You cannot cover the severance payment right now.', 'bad')
        return s
      }
      charge(s, severance, `Severance — ${member.name}`, 'Payroll')
      s.staff = s.staff.filter((m) => m.id !== action.staffId)
      s.staff.forEach((m) => {
        m.morale = clamp(m.morale - 3, 0, 100)
      })
      pushToast(s, `${member.name} left the clinic. The team feels the change.`, 'bad')
      journal(s, `${member.name} was let go; severance ${severance}.`)
      return s
    }
    case 'TRAIN': {
      const member = s.staff.find((m) => m.id === action.staffId)
      if (!member) return s
      if (member.trainingDays > 0) {
        pushToast(s, `${member.name} is already in training.`, 'bad')
        return s
      }
      const cost = round(280 + member.skill * 3)
      if (!requireCash(s, cost, 'the training course')) return s
      charge(s, cost, `Training — ${member.name}`, 'Training')
      member.trainingDays = 3
      member.morale = clamp(member.morale + 5, 0, 100)
      pushToast(s, `${member.name} starts a three-day clinical training course.`, 'good')
      return s
    }
    case 'PROMOTE': {
      const member = s.staff.find((m) => m.id === action.staffId)
      if (!member) return s
      const cost = 900
      if (!requireCash(s, cost, 'the promotion package')) return s
      charge(s, cost, `Promotion — ${member.name}`, 'Payroll')
      member.skill = clamp(member.skill + 7, 0, 100)
      member.salary = round(member.salary * 1.14)
      member.morale = clamp(member.morale + 12, 0, 100)
      if (!member.title.startsWith('Senior') && !member.title.startsWith('Head') && !member.title.startsWith('Lead')) {
        member.title = `Senior ${member.title.toLowerCase()}`
      }
      pushToast(s, `${member.name} promoted to ${member.title}.`, 'good')
      journal(s, `${member.name} promoted to ${member.title}.`)
      return s
    }
    case 'SET_SCHEDULE': {
      const member = s.staff.find((m) => m.id === action.staffId)
      if (!member) return s
      member.shift = action.shift
      member.offDays = action.offDays.slice(0, 2)
      pushToast(s, `Rota updated for ${member.name}.`, 'info')
      return s
    }
    case 'TEAM_LUNCH': {
      if (!requireCash(s, 220, 'the team lunch')) return s
      charge(s, 220, 'Team lunch', 'Morale')
      s.staff.forEach((m) => {
        m.morale = clamp(m.morale + 7, 0, 100)
      })
      pushToast(s, 'The team appreciates the lunch. Morale rises.', 'good')
      return s
    }
    case 'MARKETING': {
      if (!requireCash(s, 900, 'the marketing campaign')) return s
      charge(s, 900, 'Local marketing campaign', 'Marketing')
      s.marketingDays = Math.max(s.marketingDays, 0) + 5
      s.reputation = clamp(s.reputation + 0.5, 0, 100)
      pushToast(s, 'Campaign launched: more appointment requests for five days.', 'good')
      return s
    }
    case 'SET_PRICE': {
      s.prices[action.serviceId] = clamp(round(action.price), 10, 500)
      return s
    }
    case 'SET_MARKUP': {
      s.markup = clamp(round(action.markup), -20, 50)
      return s
    }
    case 'TOGGLE_RESCUE': {
      s.rescuePartner = !s.rescuePartner
      s.welfare = clamp(s.welfare + (s.rescuePartner ? 2 : -1), 0, 100)
      pushToast(
        s,
        s.rescuePartner ? 'Rescue partnership active. Expect welfare cases and grateful adopters.' : 'Rescue partnership ended.',
        s.rescuePartner ? 'good' : 'info',
      )
      return s
    }
    case 'OPEN_BRANCH': {
      const loc = LOCATION_MAP[action.locationId]
      if (!loc) return s
      if (s.reputation < loc.unlockRep) {
        pushToast(s, `${loc.name} unlocks at reputation ${loc.unlockRep}.`, 'bad')
        return s
      }
      const cost = 24000
      if (!requireCash(s, cost, 'the new branch')) return s
      if (s.branches.some((b) => b.locationId === loc.id)) {
        pushToast(s, 'You already operate in that location.', 'bad')
        return s
      }
      charge(s, cost, `Opened branch in ${loc.name}`, 'Expansion')
      s.branches.push({ id: uid('branch'), name: action.name || `${s.setup.clinicName} — ${loc.name}`, locationId: loc.id, openedDay: s.day })
      s.reputation = clamp(s.reputation + 1.5, 0, 100)
      pushToast(s, `${action.name || loc.name} is now part of your network.`, 'good')
      journal(s, `Opened a satellite clinic in ${loc.name}.`)
      checkAchievements(s)
      return s
    }
    case 'RESOLVE_EVENT': {
      const def = EVENTS.find((e) => e.id === s.pendingEvent)
      if (!def) return s
      const option = def.options[action.optionIndex]
      if (!option) return s
      if (option.money) {
        if (option.money < 0) {
          charge(s, Math.abs(option.money), `Event — ${def.title}`, 'Events')
        } else {
          earn(s, option.money, `Event — ${def.title}`, 'Events')
        }
      }
      if (option.reputation) s.reputation = clamp(s.reputation + option.reputation, 0, 100)
      if (option.welfare) s.welfare = clamp(s.welfare + option.welfare, 0, 100)
      if (option.morale) {
        s.staff.forEach((m) => {
          m.morale = clamp(m.morale + (option.morale ?? 0), 0, 100)
        })
      }
      if (option.spawnClients) {
        for (let i = 0; i < option.spawnClients; i += 1) {
          const result = makeRequest(s, s.day)
          if (!result) continue
          if (result.newClient) s.clients.push(result.newClient)
          if (result.newPet) s.pets.push(result.newPet)
          s.requests.push(result.request)
        }
      }
      if (option.spawnEmergency) {
        for (let i = 0; i < option.spawnEmergency; i += 1) {
          const result = makeRequest(s, s.day, { forceSeverity: 3, preventiveChance: 0 })
          if (!result) continue
          if (result.newClient) s.clients.push(result.newClient)
          if (result.newPet) s.pets.push(result.newPet)
          const appointment = makeAppointmentFromRequest(result.request, s.day)
          appointment.hour = Math.max(Math.ceil(s.clock + 0.5), 9)
          appointment.urgency = 3
          s.appointments.push(appointment)
        }
      }
      s.pendingEvent = null
      s.eventLog.unshift({ day: s.day, title: def.title, result: option.text })
      if (s.eventLog.length > 30) s.eventLog.length = 30
      journal(s, `${def.title}: ${option.text}`)
      pushToast(s, option.text, 'info')
      return s
    }
    case 'END_DAY': {
      if (s.pendingEvent) {
        pushToast(s, 'Resolve the current event before ending the day.', 'bad')
        return s
      }
      if (s.gameOver) return s
      const scenario = SCENARIO_MAP[s.setup.scenarioId]
      const difficulty = DIFFICULTIES[s.setup.difficulty]
      const loc = LOCATION_MAP[s.setup.locationId]
      const previousRep = s.reputation

      // Close the books for the day that just finished.
      s.history.push({
        day: s.day,
        revenue: round(s.dayRevenue),
        expenses: round(s.dayExpenses),
        balance: round(s.money),
        reputation: round(s.reputation),
        welfare: round(s.welfare),
        morale: round(avgMorale(s)),
        patients: s.cases.length,
      })
      if (s.history.length > 90) s.history.shift()

      // Release yesterday's procedure reservations before closing.
      for (const c of s.cases) c.occupied = undefined

      // Untreated patients leave overnight.
      const abandoned = s.cases.filter((c) => c.stage === 'waiting' && c.checkedInDay < s.day)
      for (const c of abandoned) {
        const client = clientOf(s, c)
        if (client) client.relationship = clamp(client.relationship - 8, 0, 100)
        s.stats.lost += 1
      }
      if (abandoned.length) {
        s.reputation = clamp(s.reputation - abandoned.length * 1.6, 0, 100)
        s.welfare = clamp(s.welfare - abandoned.length * 2, 0, 100)
        pushToast(s, `${abandoned.length} untreated patient(s) were taken elsewhere overnight.`, 'bad')
        journal(s, `${abandoned.length} untreated patient(s) left without care.`)
      }
      s.cases = s.cases.filter((c) => !(c.stage === 'waiting' && c.checkedInDay < s.day))

      // Missed appointments.
      const missed = s.appointments.filter((a) => a.status === 'scheduled' && a.day <= s.day)
      for (const appointment of missed) {
        const client = s.clients.find((cl) => cl.id === appointment.ownerId)
        if (client) client.relationship = clamp(client.relationship - 6, 0, 100)
      }
      if (missed.length) {
        s.reputation = clamp(s.reputation - missed.length * 0.5, 0, 100)
      }
      s.appointments = s.appointments.filter((a) => a.status === 'scheduled' && a.day >= s.day)
      s.requests = s.requests.filter((r) => r.expiresDay >= s.day + 1)

      // New day.
      s.day += 1
      s.clock = DAY_START
      s.dayRevenue = 0
      s.dayExpenses = 0

      // Recovery progresses.
      for (const c of s.cases) {
        if (c.stage === 'recovering') {
          c.daysLeft = Math.max(0, c.daysLeft - 1)
          if (c.daysLeft === 0) {
            c.stage = 'ready'
            const pet = petOf(s, c)
            c.notes.push('Recovery complete — ready for discharge.')
            if (pet) pushToast(s, `${pet.name} has recovered and is ready to go home.`, 'good')
          }
        }
      }

      // Staff training.
      for (const member of s.staff) {
        if (member.trainingDays > 0) {
          member.trainingDays -= 1
          if (member.trainingDays === 0) {
            member.skill = clamp(member.skill + 5, 0, 100)
            member.morale = clamp(member.morale + 4, 0, 100)
            pushToast(s, `${member.name} finished training. Skill improved.`, 'good')
          }
        }
      }

      // Applicant pool refresh weekly.
      if (s.day % 7 === 0) {
        const roles: StaffRole[] = ['veterinarian', 'nurse', 'technician', 'receptionist', 'assistant', 'groomer', 'lab', 'admin']
        s.applicants = Array.from({ length: 6 }, (_, i) =>
          makeStaff(roles[(i + s.day) % roles.length], difficulty.salaryMult, s.day),
        )
      }

      // New appointment requests.
      const demand = clamp(1.18 - priceIndex(s) * 0.18, 0.5, 1.15)
      const baseRequests = 1.6 + s.reputation / 42 + s.branches.length * 0.5
      let requestCount = clamp(
        round(baseRequests * (loc?.volume ?? 1) * difficulty.arrivalMult * demand * (s.marketingDays > 0 ? 1.4 : 1)),
        1,
        8,
      )
      if (scenario?.id === 'emergency') requestCount += 1
      for (let i = 0; i < requestCount; i += 1) {
        const result = makeRequest(s, s.day, { forceSeverity: scenario?.id === 'emergency' && i === 0 ? 3 : undefined })
        if (!result) continue
        if (result.newClient) s.clients.push(result.newClient)
        if (result.newPet) s.pets.push(result.newPet)
        s.requests.push(result.request)
      }

      // Rescue animals arrive occasionally.
      if (s.rescuePartner && Math.random() < 0.35) {
        const result = makeRequest(s, s.day, { preventiveChance: 0.15 })
        if (result) {
          if (result.newClient) s.clients.push(result.newClient)
          if (result.newPet) {
            result.newPet.rescued = true
            s.pets.push(result.newPet)
            result.request.note = 'Rescue animal — welfare check and treatment plan.'
          }
          s.requests.push(result.request)
        }
      }

      // Random event.
      if (Math.random() < difficulty.eventRate) {
        const eligible = EVENTS.filter(
          (e) => (e.minRep == null || s.reputation >= e.minRep) && (!e.requiresRescue || s.rescuePartner),
        )
        if (eligible.length) {
          s.pendingEvent = eligible[Math.floor(Math.random() * eligible.length)].id
        }
      }

      // Morale drift.
      const moraleTarget = clamp(
        60 + (s.reputation - 50) * 0.18 + (s.welfare - 70) * 0.15 + (s.cases.length <= s.staff.length * 2 ? 6 : -8),
        25,
        92,
      )
      const leavers: Staff[] = []
      for (const member of s.staff) {
        member.morale = clamp(member.morale + (moraleTarget - member.morale) * 0.16 + (Math.random() * 2 - 1), 0, 100)
        if (member.morale < 20 && Math.random() < 0.14) leavers.push(member)
      }
      if (leavers.length) {
        s.staff = s.staff.filter((m) => !leavers.includes(m))
        s.journal.unshift(`Day ${s.day} — ${leavers.map((m) => m.name).join(', ')} resigned from low morale.`)
        pushToast(s, `${leavers.map((m) => m.name).join(', ')} resigned. Morale needs attention.`, 'bad')
      }

      // Welfare drift.
      const crowding = Math.max(0, s.cases.length - s.staff.length * 1.5)
      const welfareTarget = clamp(84 + ambience(s) * 0.12 - crowding * 6, 25, 98)
      s.welfare = clamp(s.welfare + (welfareTarget - s.welfare) * 0.12 * difficulty.welfareDrift, 0, 100)
      s.reputation = clamp(s.reputation + (50 - s.reputation) * 0.004, 0, 100)
      if (s.welfare < 35) {
        s.reputation = clamp(s.reputation - 0.6, 0, 100)
        pushToast(s, 'Welfare standards are slipping. Improve housing and staffing.', 'bad')
      }

      s.marketingDays = Math.max(0, s.marketingDays - 1)

      // Monthly accounts.
      if (s.day % MONTH_LENGTH === 0) {
        for (const bill of monthlyBills(s)) {
          charge(s, bill.amount, `Monthly ${bill.label.toLowerCase()}`, bill.category)
        }
        journal(s, `Monthly accounts settled: ${round(totalMonthlyBills(s))} dollars in fixed costs.`)
        pushToast(s, 'Monthly salaries, rent and upkeep have been paid.', 'info')
        if (s.money < -1500) {
          s.gameOver = `The clinic ran out of money on day ${s.day}. Fixed costs outpaced income.`
        }
      }

      // Unlock notifications.
      for (const def of DEPARTMENTS) {
        if (previousRep < def.unlockRep && s.reputation >= def.unlockRep && !s.departments[def.id].built) {
          pushToast(s, `New department available: ${def.name}.`, 'good')
          journal(s, `${def.name} unlocked at reputation ${def.unlockRep}.`)
        }
      }

      checkAchievements(s)
      return s
    }
    default:
      return s
  }
}

export const ACHIEVEMENT_LIST: Achievement[] = ACHIEVEMENTS
export const ALL_TESTS = TESTS

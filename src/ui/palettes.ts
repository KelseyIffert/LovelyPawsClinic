export interface PaletteDef {
  id: string
  name: string
  accent: string
  deep: string
  soft: string
  wall: string
  floor: string
}

export const PALETTES: PaletteDef[] = [
  { id: 'seafoam', name: 'Seafoam & teal', accent: '#0f8a84', deep: '#0b6663', soft: '#e2f4f1', wall: '#eef7f4', floor: '#dfeee9' },
  { id: 'violet', name: 'Violet & slate', accent: '#6d5bd0', deep: '#5142a8', soft: '#ece9fb', wall: '#f2f0fb', floor: '#e6e3f4' },
  { id: 'lagoon', name: 'Lagoon blue', accent: '#16779c', deep: '#105c79', soft: '#e3f1f7', wall: '#edf5f9', floor: '#dcebf2' },
  { id: 'indigo', name: 'Indigo & blue', accent: '#3f5bb4', deep: '#31478e', soft: '#e8edfa', wall: '#eff2fb', floor: '#dfe5f4' },
]

export const PALETTE_MAP: Record<string, PaletteDef> = Object.fromEntries(PALETTES.map((p) => [p.id, p]))

export const EMBLEMS = [
  { id: 'paw', name: 'Paw' },
  { id: 'heart', name: 'Heart' },
  { id: 'cross', name: 'Medical cross' },
  { id: 'leaf', name: 'Leaf' },
  { id: 'shield', name: 'Shield' },
  { id: 'feather', name: 'Feather' },
]

export const SIGN_STYLES = [
  { id: 'modern', name: 'Modern', desc: 'Tight, lowercase wordmark' },
  { id: 'classic', name: 'Classic', desc: 'Wide serif lettering' },
  { id: 'playful', name: 'Playful', desc: 'Rounded, friendly type' },
]

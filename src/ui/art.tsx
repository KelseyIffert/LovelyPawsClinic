import type { ReactNode } from 'react'
import type { ArtKey, SpeciesId } from '../game/types'

const EYE = '#1b2440'
const NOSE = '#2b3350'

const DogArt = () => (
  <>
    <ellipse cx="40" cy="46" rx="23" ry="21" fill="#b07c5f" />
    <path d="M17 34c-5-9-3-19 4-20 6-1 10 8 11 17z" fill="#8d5e45" />
    <path d="M63 34c5-9 3-19-4-20-6-1-10 8-11 17z" fill="#8d5e45" />
    <ellipse cx="40" cy="55" rx="13" ry="10" fill="#f0dfd0" />
    <circle cx="32" cy="43" r="3.1" fill={EYE} />
    <circle cx="48" cy="43" r="3.1" fill={EYE} />
    <circle cx="32.8" cy="42" r="1" fill="#fff" />
    <circle cx="48.8" cy="42" r="1" fill="#fff" />
    <ellipse cx="40" cy="51" rx="4" ry="3" fill={NOSE} />
    <path d="M40 54v4M40 58c-2 3-6 2-7 0M40 58c2 3 6 2 7 0" stroke={NOSE} strokeWidth="1.6" fill="none" strokeLinecap="round" />
    <path d="M26 49c4 3 8 4 14 4" stroke="#d8b7a2" strokeWidth="2" fill="none" strokeLinecap="round" opacity=".7" />
  </>
)

const CatArt = () => (
  <>
    <path d="M20 34l-3-18 17 9z" fill="#6e7f9a" />
    <path d="M60 34l3-18-17 9z" fill="#6e7f9a" />
    <path d="M23 33l-2-12 11 6z" fill="#c9797b" opacity=".7" />
    <path d="M57 33l2-12-11 6z" fill="#c9797b" opacity=".7" />
    <ellipse cx="40" cy="47" rx="22" ry="20" fill="#7f91ab" />
    <path d="M40 24c-9 0-15 7-15 15" stroke="#93a5bd" strokeWidth="2" fill="none" opacity=".6" />
    <path d="M29 44c2-3 6-3 8 0M43 44c2-3 6-3 8 0" stroke={EYE} strokeWidth="2" fill="none" strokeLinecap="round" />
    <ellipse cx="33" cy="47" rx="3.2" ry="4" fill="#cfe0ea" />
    <ellipse cx="47" cy="47" rx="3.2" ry="4" fill="#cfe0ea" />
    <ellipse cx="33" cy="47" rx="1.3" ry="3.4" fill={EYE} />
    <ellipse cx="47" cy="47" rx="1.3" ry="3.4" fill={EYE} />
    <path d="M38 56h4l-2 3z" fill="#c9797b" />
    <path d="M40 59v3M40 62c-2 2-5 2-6 0M40 62c2 2 5 2 6 0" stroke={NOSE} strokeWidth="1.4" fill="none" strokeLinecap="round" />
    <path d="M20 51h12M48 51h12M21 57l11-2M48 55l11 2" stroke="#c9d6e4" strokeWidth="1.3" strokeLinecap="round" />
  </>
)

const RabbitArt = () => (
  <>
    <ellipse cx="31" cy="21" rx="7" ry="16" fill="#d7e2ea" transform="rotate(-8 31 21)" />
    <ellipse cx="50" cy="20" rx="7" ry="15" fill="#d7e2ea" transform="rotate(9 50 20)" />
    <ellipse cx="31" cy="22" rx="3.4" ry="11" fill="#c9797b" opacity=".55" transform="rotate(-8 31 22)" />
    <ellipse cx="50" cy="21" rx="3.4" ry="10.5" fill="#c9797b" opacity=".55" transform="rotate(9 50 21)" />
    <ellipse cx="40" cy="50" rx="21" ry="19" fill="#e4edf4" />
    <circle cx="33" cy="47" r="2.9" fill={EYE} />
    <circle cx="48" cy="47" r="2.9" fill={EYE} />
    <circle cx="33.8" cy="46" r="1" fill="#fff" />
    <circle cx="47.8" cy="46" r="1" fill="#fff" />
    <path d="M38 55h4l-2 2.6z" fill="#c9797b" />
    <path d="M40 58v3M36 62h8" stroke={NOSE} strokeWidth="1.4" strokeLinecap="round" />
    <path d="M24 53l6 2M24 58l6-1M56 53l-6 2M56 58l-6-1" stroke="#bccada" strokeWidth="1.3" strokeLinecap="round" />
  </>
)

const RodentArt = () => (
  <>
    <circle cx="22" cy="31" r="9" fill="#a9bdaf" />
    <circle cx="58" cy="31" r="9" fill="#a9bdaf" />
    <circle cx="22" cy="31" r="4.5" fill="#c9797b" opacity=".45" />
    <circle cx="58" cy="31" r="4.5" fill="#c9797b" opacity=".45" />
    <ellipse cx="40" cy="49" rx="23" ry="19" fill="#b9cdbe" />
    <circle cx="32" cy="45" r="3" fill={EYE} />
    <circle cx="48" cy="45" r="3" fill={EYE} />
    <circle cx="32.8" cy="44" r="1" fill="#fff" />
    <circle cx="48.8" cy="44" r="1" fill="#fff" />
    <ellipse cx="40" cy="54" rx="3.4" ry="2.8" fill="#c9797b" />
    <path d="M40 57v3M40 60c-2 1.5-4 1-5-.5M40 60c2 1.5 4 1 5-.5" stroke={NOSE} strokeWidth="1.3" fill="none" strokeLinecap="round" />
    <path d="M18 50l7 2M18 56l7-1M62 50l-7 2M62 56l-7-1" stroke="#93a99a" strokeWidth="1.3" strokeLinecap="round" />
  </>
)

const BirdArt = () => (
  <>
    <path d="M40 20c-12 0-20 10-20 22 0 12 9 20 20 20s20-8 20-20c0-12-8-22-20-22z" fill="#4fa7a6" />
    <path d="M47 23c4-8 11-9 14-5 2 4-1 9-7 11z" fill="#7dc4b6" />
    <circle cx="33" cy="42" r="7.5" fill="#e4f3f0" />
    <circle cx="34" cy="42" r="3.2" fill={EYE} />
    <circle cx="35" cy="41" r="1" fill="#fff" />
    <path d="M48 45l12 5-12 4z" fill="#d1a24a" />
    <path d="M47 45h12" stroke="#b78b3d" strokeWidth="1.2" />
    <path d="M28 60c6 4 18 4 24 0" stroke="#3b8a8a" strokeWidth="1.6" fill="none" strokeLinecap="round" />
    <path d="M22 50c-3 2-5 6-4 9" stroke="#358f8e" strokeWidth="1.6" fill="none" strokeLinecap="round" />
  </>
)

const ReptileArt = () => (
  <>
    <path d="M18 50c0-15 9-25 22-25h14c9 0 14 6 14 13 0 9-7 13-15 13H40c-6 0-9 4-9 9 0 3 2 5 5 5" fill="#6ea08a" stroke="#5a8a76" strokeWidth="1.5" />
    <path d="M30 30l4-8 4 8M43 27l4-8 4 8M56 30l5-6 2 8" fill="#8fbfa6" />
    <circle cx="55" cy="43" r="6" fill="#e6f2e9" />
    <ellipse cx="56" cy="43" rx="1.8" ry="4" fill={EYE} />
    <path d="M67 52c5 1 8 5 7 9" stroke="#6ea08a" strokeWidth="2" fill="none" strokeLinecap="round" />
    <path d="M34 58h14M36 64h16" stroke="#5a8a76" strokeWidth="1.4" strokeLinecap="round" opacity=".6" />
  </>
)

const FerretArt = () => (
  <>
    <ellipse cx="40" cy="46" rx="24" ry="18" fill="#a99bb8" />
    <ellipse cx="40" cy="53" rx="15" ry="11" fill="#f1eaf4" />
    <circle cx="23" cy="33" r="7" fill="#9586a6" />
    <circle cx="57" cy="33" r="7" fill="#9586a6" />
    <path d="M26 40c4 3 9 4 14 4s10-1 14-4" stroke="#6f627e" strokeWidth="4" fill="none" strokeLinecap="round" opacity=".55" />
    <circle cx="32" cy="42" r="2.8" fill={EYE} />
    <circle cx="48" cy="42" r="2.8" fill={EYE} />
    <ellipse cx="40" cy="50" rx="4" ry="3" fill={NOSE} />
    <path d="M40 53v4M40 57c-2 1.8-5 1-5-.6M40 57c2 1.8 5 1 5-.6" stroke={NOSE} strokeWidth="1.3" fill="none" strokeLinecap="round" />
    <path d="M22 48l8 2M22 54l8-1M58 48l-8 2M58 54l-8-1" stroke="#8d7fa0" strokeWidth="1.2" strokeLinecap="round" />
  </>
)

const HoofedArt = () => (
  <>
    <path d="M26 20l-8-9 3 16zM54 20l8-9-3 16z" fill="#7d8fa8" />
    <path d="M40 18c-11 0-17 9-17 22 0 14 6 26 17 26s17-12 17-26c0-13-6-22-17-22z" fill="#8899b0" />
    <path d="M40 20c-6 2-9 9-9 18 0 10 3 18 9 22 6-4 9-12 9-22 0-9-3-16-9-18z" fill="#a3b3c6" />
    <circle cx="31" cy="38" r="2.8" fill={EYE} />
    <circle cx="49" cy="38" r="2.8" fill={EYE} />
    <ellipse cx="35" cy="57" rx="2.4" ry="3.2" fill="#5f6f86" />
    <ellipse cx="45" cy="57" rx="2.4" ry="3.2" fill="#5f6f86" />
    <path d="M40 47v6" stroke="#6b7c95" strokeWidth="1.4" strokeLinecap="round" />
    <path d="M33 22c3-4 8-6 14-3" stroke="#6b7c95" strokeWidth="2" fill="none" strokeLinecap="round" opacity=".7" />
  </>
)

const ART: Record<ArtKey, () => JSX.Element> = {
  dog: DogArt,
  cat: CatArt,
  rabbit: RabbitArt,
  rodent: RodentArt,
  bird: BirdArt,
  reptile: ReptileArt,
  ferret: FerretArt,
  hoofed: HoofedArt,
}

const SPECIES_ART: Record<SpeciesId, ArtKey> = {
  dog: 'dog',
  cat: 'cat',
  rabbit: 'rabbit',
  guinea_pig: 'rodent',
  hamster: 'rodent',
  bird: 'bird',
  reptile: 'reptile',
  ferret: 'ferret',
  horse: 'hoofed',
  goat: 'hoofed',
  sheep: 'hoofed',
  pig: 'hoofed',
}

const ART_BG: Record<ArtKey, string> = {
  dog: '#f6ece5',
  cat: '#eaf0f7',
  rabbit: '#eef4f9',
  rodent: '#eef5f0',
  bird: '#e4f4f2',
  reptile: '#e9f2ec',
  ferret: '#f1edf6',
  hoofed: '#eaeff6',
}

export const AnimalArt = ({
  species,
  size = 64,
  rounded = true,
}: {
  species: SpeciesId
  size?: number
  rounded?: boolean
}) => {
  const art = SPECIES_ART[species] ?? 'dog'
  const Art = ART[art]
  return (
    <span
      className={`animal-art${rounded ? ' round' : ''}`}
      style={{ width: size, height: size, background: ART_BG[art] }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 80 80" width="100%" height="100%" role="img">
        <Art />
      </svg>
    </span>
  )
}

const SKIN = ['#f0d6c3', '#e2b99c', '#c99574', '#a86f4f', '#7f4f38', '#f4e2d3', '#b98a6a']
const HAIR = ['#2a3350', '#4a3b34', '#7a4a3a', '#9aa3b5', '#39465f', '#5b4a6b', '#2f4a44']
const SCRUB = ['#0f8a84', '#4a63b8', '#6d5bd0', '#2b7f9e', '#4b7d6f']

export const StaffAvatar = ({ seed, size = 48 }: { seed: number; size?: number }) => {
  const skin = SKIN[seed % SKIN.length]
  const hair = HAIR[(seed * 3 + 1) % HAIR.length]
  const scrub = SCRUB[(seed * 5 + 2) % SCRUB.length]
  const hairStyle = seed % 3
  return (
    <span className="staff-avatar" style={{ width: size, height: size }} aria-hidden="true">
      <svg viewBox="0 0 80 80" width="100%" height="100%">
        <rect width="80" height="80" rx="20" fill={scrub} opacity=".12" />
        <path d="M14 80c2-16 12-24 26-24s24 8 26 24z" fill={scrub} />
        <path d="M40 56l-7 10 7 14 7-14z" fill="#f4f7fb" opacity=".9" />
        <path d="M34 58c2 4 4 6 6 6s4-2 6-6" fill="none" stroke="#dfe8f2" strokeWidth="1.4" />
        <circle cx="40" cy="36" r="15" fill={skin} />
        {hairStyle === 0 && <path d="M25 34c0-11 7-16 15-16s15 5 15 16c-3-5-6-7-15-7s-12 2-15 7z" fill={hair} />}
        {hairStyle === 1 && (
          <path d="M24 36c-2-12 6-19 16-19s18 7 16 19c-2-8-6-11-16-11s-14 3-16 11z" fill={hair} />
        )}
        {hairStyle === 2 && (
          <>
            <path d="M24 38c-2-13 7-20 16-20s18 7 16 20c-3-9-7-12-16-12s-13 3-16 12z" fill={hair} />
            <path d="M55 34c4 3 5 8 3 12-2 3-4 2-4-1z" fill={hair} />
          </>
        )}
        <circle cx="34.5" cy="36" r="1.7" fill={EYE} />
        <circle cx="45.5" cy="36" r="1.7" fill={EYE} />
        <path d="M36 43c2 2 6 2 8 0" stroke="#a06a58" strokeWidth="1.6" fill="none" strokeLinecap="round" />
        <path d="M30 66c3 3 17 3 20 0" stroke="#e7eef6" strokeWidth="1.4" fill="none" />
        <circle cx="40" cy="70" r="2.4" fill="#e7eef6" opacity=".7" />
      </svg>
    </span>
  )
}

export const Emblem = ({ emblem, size = 34 }: { emblem: string; size?: number }) => {
  const glyph: Record<string, ReactNode> = {
    paw: (
      <>
        <ellipse cx="32" cy="40" rx="10" ry="8" />
        <circle cx="20" cy="28" r="4.4" />
        <circle cx="31" cy="22" r="4.6" />
        <circle cx="43" cy="22" r="4.6" />
        <circle cx="54" cy="28" r="4.4" />
      </>
    ),
    heart: <path d="M36 58S16 45 16 30a10 10 0 0 1 20-4 10 10 0 0 1 20 4c0 15-20 28-20 28z" />,
    cross: <path d="M30 16h12v14h14v12H42v14H30V42H16V30h14z" />,
    leaf: <path d="M56 16c-24 0-36 12-36 28 0 10 6 18 16 18 14 0 20-18 20-46zM20 60c6-16 16-26 28-32" fill="none" strokeWidth="5" />,
    shield: <path d="M36 14l20 8v16c0 14-10 22-20 26-10-4-20-12-20-26V22z" />,
    feather: <path d="M54 18c-18 0-30 12-30 28 0 6 3 10 8 14 2-16 10-28 24-34M26 58l-4 10" fill="none" strokeWidth="5" />,
  }
  return (
    <svg viewBox="0 0 72 72" width={size} height={size} fill="currentColor" stroke="currentColor" aria-hidden="true">
      {glyph[emblem] ?? glyph.paw}
    </svg>
  )
}

// ---------------------------------------------------------------------------
// Icons
// ---------------------------------------------------------------------------

const ICONS: Record<string, ReactNode> = {
  paw: (
    <>
      <ellipse cx="12" cy="15" rx="3.6" ry="3" />
      <ellipse cx="17" cy="11" rx="3.2" ry="2.8" />
      <ellipse cx="8" cy="11" rx="3.2" ry="2.8" />
      <path d="M12 18c3.6 0 6 2.2 6 5.2 0 2.2-1.8 3.4-3.6 3.4-.9 0-1.6-.3-2.4-.3s-1.5.3-2.4.3C7.8 26.6 6 25.4 6 23.2 6 20.2 8.4 18 12 18z" />
    </>
  ),
  heart: <path d="M12 20s-7-4.5-7-9a3.8 3.8 0 0 1 7-2 3.8 3.8 0 0 1 7 2c0 4.5-7 9-7 9z" />,
  stethoscope: (
    <>
      <path d="M6 4v5a4 4 0 0 0 8 0V4" />
      <path d="M10 13v3a5 5 0 0 0 10 0v-2" />
      <circle cx="20" cy="11" r="2.6" />
    </>
  ),
  pill: (
    <>
      <rect x="3" y="8" width="18" height="8" rx="4" transform="rotate(-40 12 12)" />
      <path d="M9.2 7.5l5.6 5.6" />
    </>
  ),
  bed: (
    <>
      <path d="M3 18V7M3 13h18v5M21 18v-5a3 3 0 0 0-3-3h-8v3" />
      <circle cx="7.5" cy="10" r="2" />
    </>
  ),
  cage: (
    <>
      <rect x="4" y="5" width="16" height="14" rx="2" />
      <path d="M8 5v14M12 5v14M16 5v14M4 12h16" />
    </>
  ),
  flask: <path d="M9 3h6M10 3v6L5 19a1.6 1.6 0 0 0 1.5 2h11A1.6 1.6 0 0 0 19 19l-5-10V3M7.5 14h9" />,
  scissors: (
    <>
      <circle cx="6" cy="18" r="2.6" />
      <circle cx="6" cy="6" r="2.6" />
      <path d="M8.2 7.6L20 18M8.2 16.4L20 6" />
    </>
  ),
  tooth: <path d="M12 3c3.5 0 6 2 6 5.5 0 3-1 4-1.6 7.5-.4 2.6-.6 5-2.4 5s-1.4-4-2-4-1.6 4-3 4-2-3-2.2-5C6.2 12.5 6 11 6 8.5 6 5 8.5 3 12 3z" />,
  xray: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M8 8v8M16 8v8M8 11h8M8 14h8" />
    </>
  ),
  lizard: (
    <>
      <path d="M4 16c1-4 4-6 8-6h4a4 4 0 0 0 0-8h-1" />
      <path d="M20 14c0 2-2 4-4 4" />
      <circle cx="16" cy="6" r=".8" />
    </>
  ),
  scalpel: <path d="M4 20l7-7M10 6l8 8-3 3-8-8zM14 3l7 7" />,
  pulse: <path d="M3 12h4l2-6 4 12 2-6h6" />,
  shield: <path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z" />,
  activity: <path d="M3 12h3l2 5 4-11 3 8 2-2h4" />,
  hoof: <path d="M5 20c-1-5 0-10 3-13 1-1 2 0 2 1.5V12h4V8.5C14 7 15 6 16 7c3 3 4 8 3 13z" />,
  table: (
    <>
      <rect x="3" y="6" width="18" height="5" rx="1.5" />
      <path d="M6 11v8M18 11v8" />
    </>
  ),
  monitor: (
    <>
      <rect x="3" y="4" width="18" height="12" rx="2" />
      <path d="M9 20h6M12 16v4M6 10h2l1.5-2 2 4 1.5-2h3" />
    </>
  ),
  microscope: <path d="M8 20h9M10 16h6M9 16a6 6 0 0 1 4-10M13 3l4 4M6 13l4 4" />,
  desk: (
    <>
      <path d="M3 9h18M4 9v11M20 9v11M8 9v4h8V9" />
      <path d="M12 3v6" />
    </>
  ),
  sofa: <path d="M4 11V8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v3M3 12a2 2 0 0 1 4 0v3h10v-3a2 2 0 0 1 4 0v6H3zM6 18v2M18 18v2" />,
  leaf: <path d="M20 4C10 4 4 10 4 17c0 2 1 3 3 3 7 0 13-6 13-16zM4 20C8 14 12 10 18 7" />,
  frame: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="1.5" />
      <path d="M8 15l3-4 2 2.5 2-3 3 4.5" />
      <circle cx="9" cy="9" r="1.2" />
    </>
  ),
  fish: <path d="M3 12s3-5 8-5 8 5 8 5-3 5-8 5-8-5-8-5zM19 12l2-3v6z" />,
  cup: <path d="M5 7h12v8a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4zM17 9h2a2 2 0 0 1 0 4h-2M5 3h10" />,
  window: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="1.5" />
      <path d="M12 4v16M4 12h16" />
    </>
  ),
  fence: <path d="M4 20V8l3-3 3 3v12M14 20V8l3-3 3 3v12M4 12h16M4 16h16" />,
  flag: <path d="M6 21V4M6 4h11l-2 4 2 4H6" />,
  bench: <path d="M3 13h18M5 13V9h14v4M6 13v5M18 13v5M8 9V6M16 9V6" />,
  tree: (
    <>
      <path d="M12 3c4 0 7 3 7 6 2 0 2 4 0 5H5c-2-1-2-5 0-5 0-3 3-6 7-6z" />
      <path d="M12 14v7M9 21h6" />
    </>
  ),
  wrench: <path d="M15 3a5 5 0 0 0-4 8L4 18a2 2 0 0 0 3 3l7-7a5 5 0 0 0 5-7l-3 3-3-1-1-3z" />,
  mask: <path d="M4 8c5-2 11-2 16 0v5c0 4-3 7-8 7s-8-3-8-7zM4 11h5M15 11h5" />,
  megaphone: <path d="M4 10v4l10 4V6zM14 9c3 0 5 1 5 3s-2 3-5 3M7 14v4" />,
  box: (
    <>
      <rect x="3" y="7" width="18" height="13" rx="1.5" />
      <path d="M3 7l3-4h12l3 4M12 7v13M8 11h2" />
    </>
  ),
  phone: (
    <>
      <rect x="7" y="2" width="10" height="20" rx="2.5" />
      <path d="M11 19h2" />
    </>
  ),
  camera: (
    <>
      <rect x="3" y="7" width="18" height="12" rx="2" />
      <circle cx="12" cy="13" r="3.4" />
      <path d="M8 7l1.5-2h5L16 7" />
    </>
  ),
  book: <path d="M4 5a2 2 0 0 1 2-2h12v18H6a2 2 0 0 1-2-2zM4 5v14M8 7h7M8 11h7" />,
  van: (
    <>
      <path d="M3 16V8h11l4 4h3v4M3 16h18" />
      <circle cx="7" cy="18" r="2" />
      <circle cx="17" cy="18" r="2" />
    </>
  ),
  users: (
    <>
      <circle cx="9" cy="8" r="3.2" />
      <path d="M3 20c0-4 2.6-6 6-6s6 2 6 6M16 5.5a3 3 0 0 1 0 5.6M17 14c2.5.6 4 2.6 4 6" />
    </>
  ),
  award: (
    <>
      <circle cx="12" cy="9" r="5.5" />
      <path d="M8.5 14L7 22l5-2.5L17 22l-1.5-8" />
    </>
  ),
  clipboard: (
    <>
      <rect x="5" y="4" width="14" height="17" rx="2" />
      <path d="M9 4V2.5h6V4M8 10h8M8 14h8M8 18h5" />
    </>
  ),
  coins: (
    <>
      <ellipse cx="9" cy="7" rx="5" ry="2.5" />
      <path d="M4 7v4c0 1.4 2.2 2.5 5 2.5s5-1.1 5-2.5V7M4 11v4c0 1.4 2.2 2.5 5 2.5M14 9c2.8 0 5 1.1 5 2.5v4c0 1.4-2.2 2.5-5 2.5" />
    </>
  ),
  chart: <path d="M4 20V4M4 20h16M8 17v-5M12 17V8M16 17v-8M20 17V6" />,
  calendar: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M3 10h18M8 3v4M16 3v4M8 14h2M14 14h2M8 17h2M14 17h2" />
    </>
  ),
  building: (
    <>
      <rect x="4" y="3" width="16" height="18" rx="1.5" />
      <path d="M8 7h2M14 7h2M8 11h2M14 11h2M8 15h2M14 15h2M10 21v-3h4v3" />
    </>
  ),
  trophy: <path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H4v2a4 4 0 0 0 4 4M16 6h4v2a4 4 0 0 1-4 4M12 14v4M8 21h8M9 18h6" />,
  save: (
    <>
      <path d="M4 4h13l3 3v13H4z" />
      <path d="M8 4v6h8V4M8 20v-6h8v6" />
    </>
  ),
  close: <path d="M6 6l12 12M18 6L6 18" />,
  plus: <path d="M12 5v14M5 12h14" />,
  minus: <path d="M5 12h14" />,
  check: <path d="M4 13l5 5L20 6" />,
  alert: <path d="M12 3l9 17H3zM12 9v5M12 17v.5" />,
  search: (
    <>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="M15.5 15.5L21 21" />
    </>
  ),
  trash: <path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6" />,
  arrowLeft: <path d="M20 12H4M10 6l-6 6 6 6" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  target: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="4.5" />
      <circle cx="12" cy="12" r="1" />
    </>
  ),
  droplet: <path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z" />,
  home: <path d="M4 11l8-7 8 7v9H4zM10 20v-6h4v6" />,
  grid: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
    </>
  ),
  spark: <path d="M12 3v6M12 15v6M3 12h6M15 12h6M6 6l3 3M15 15l3 3M18 6l-3 3M9 15l-3 3" />,
  arrowRight: <path d="M4 12h16M14 6l6 6-6 6" />,
  lock: (
    <>
      <rect x="5" y="10" width="14" height="10" rx="2" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3" />
    </>
  ),
  door: <path d="M5 21V4h14v17M9 21v-5h6v5M15 12h.5" />,
  sun: <circle cx="12" cy="12" r="4" />,
  moon: <path d="M20 14a8 8 0 1 1-10-11 6.5 6.5 0 0 0 10 11z" />,
}

export const Icon = ({ name, size = 18, className }: { name: string; size?: number; className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    width={size}
    height={size}
    fill="none"
    stroke="currentColor"
    strokeWidth={1.7}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    {ICONS[name] ?? ICONS.paw}
  </svg>
)

export const ClinicMark = ({ emblem, size = 40, soft = false }: { emblem: string; size?: number; soft?: boolean }) => (
  <span className={`clinic-mark${soft ? ' soft' : ''}`} style={{ width: size, height: size }}>
    <Emblem emblem={emblem} size={size * 0.68} />
  </span>
)

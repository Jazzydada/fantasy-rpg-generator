'use client'

import { motion } from 'framer-motion'
import {
  ShipWheel, Music, KeyRound, Shield, Sparkles,
  Swords, Hammer, Feather, Skull, Gem, Leaf, Compass,
} from 'lucide-react'
import { modifier } from '@/lib/generator'
import type { Character } from '@/lib/types'

// ─── Emblem icon — bottom wax-seal medallion only ─────────────────────────────
function getEmblemIcon(character: Character): React.ElementType {
  const cls = character.characterClass
  const spc = character.species
  const bg  = character.background

  if (cls === 'Barde')                              return Music
  if (cls === 'Slyngel')                            return KeyRound
  if (cls === 'Præst'   || cls === 'Paladin')       return Shield
  if (cls === 'Troldmand' || cls === 'Hekseridder') return Sparkles
  if (cls === 'Jæger'   || cls === 'Druide')        return Leaf
  if (cls === 'Kriger'  || cls === 'Munk')          return Swords
  if (spc.includes('Dværg'))                        return Hammer
  if (spc === 'Kenku')                              return Feather
  if (spc === 'Goblin')                             return Skull
  if (spc.includes('Halvling'))                     return Gem
  if (spc === 'Tiefling' || spc === 'Mørkalv')     return Sparkles
  if (spc === 'Drakbåren' || spc === 'Ork')        return Swords
  if (bg  === 'Sømand')                             return ShipWheel
  if (bg  === 'Folkehelt')                          return Compass
  if (bg  === 'Adelsperson')                        return Gem
  return ShipWheel
}

// ─── SVG noise data-URIs ───────────────────────────────────────────────────────
const NOISE_PANEL = `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.065'/%3E%3C/svg%3E")`
const NOISE_PARCH = `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.62' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.14'/%3E%3C/svg%3E")`
const NOISE_FIBER = `url("data:image/svg+xml,%3Csvg viewBox='0 0 400 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.02 0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.055'/%3E%3C/svg%3E")`

// ─── Ability score rows ───────────────────────────────────────────────────────
const ABILITY_ROWS = [
  { abbr: 'STR', key: 'strength'     as const },
  { abbr: 'DEX', key: 'dexterity'    as const },
  { abbr: 'CON', key: 'constitution' as const },
  { abbr: 'INT', key: 'intelligence' as const },
  { abbr: 'WIS', key: 'wisdom'       as const },
  { abbr: 'CHA', key: 'charisma'     as const },
]

// ─── Rich aged-parchment darkness ────────────────────────────────────────────
const PANEL_BG = [
  'radial-gradient(ellipse at   0%   0%, rgba(55,24,4,0.72) 0%, transparent 44%)',
  'radial-gradient(ellipse at 100%   0%, rgba(45,18,3,0.58) 0%, transparent 38%)',
  'radial-gradient(ellipse at   0% 100%, rgba(50,20,4,0.68) 0%, transparent 42%)',
  'radial-gradient(ellipse at 100% 100%, rgba(42,16,3,0.62) 0%, transparent 40%)',
  'radial-gradient(ellipse at  20%  8%,  rgba(68,32,7,0.55) 0%, transparent 50%)',
  'radial-gradient(ellipse at  85% 94%,  rgba(44,18,4,0.50) 0%, transparent 46%)',
  'radial-gradient(ellipse at  70% 22%,  rgba(58,26,5,0.28) 0%, transparent 36%)',
  'radial-gradient(ellipse at  15% 70%,  rgba(48,20,4,0.30) 0%, transparent 38%)',
  'linear-gradient(168deg, #1f1608 0%, #160e06 38%, #0d0904 72%, #090703 100%)',
].join(',')

// ─── Sub-components ───────────────────────────────────────────────────────────

/** Ornamental section-header rule: ─── LABEL ─── */
function SectionRule({ label }: { label: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6, margin: '8px 0 6px' }}>
      <div style={{ flex: 1, height: 1, background: 'linear-gradient(to right, transparent, rgba(160,110,40,0.45))' }} />
      <span
        className="font-cinzel"
        style={{ fontSize: '0.4rem', letterSpacing: '0.26em', color: 'rgba(201,168,76,0.50)', whiteSpace: 'nowrap' }}
      >
        {label}
      </span>
      <div style={{ flex: 1, height: 1, background: 'linear-gradient(to left, transparent, rgba(160,110,40,0.45))' }} />
    </div>
  )
}

/** Single info line — label:value pair */
function InfoLine({ label, value, indent = false }: { label: string; value: string; indent?: boolean }) {
  return (
    <div
      className={`flex gap-1 ${indent ? 'pl-2' : ''}`}
      style={{ fontSize: '0.63rem', lineHeight: 1.5 }}
    >
      {label && (
        <span className="font-cinzel font-semibold shrink-0" style={{ color: '#c9a84c' }}>
          {label}:
        </span>
      )}
      <span style={{ color: '#deccaa' }}>{value}</span>
    </div>
  )
}

/** One RPG trait — framed box with ornamental label, no Lucide icon */
function TraitBox({
  label,
  text,
  first = false,
}: {
  label: string
  text: string
  first?: boolean
}) {
  return (
    <div
      style={{
        border: '1px solid rgba(160,110,40,0.24)',
        padding: '5px 8px 6px',
        marginTop: first ? 0 : 5,
        background: 'rgba(0,0,0,0.18)',
        boxShadow: 'inset 0 0 10px rgba(0,0,0,0.25)',
        position: 'relative',
      }}
    >
      {/* Inner inset line */}
      <div style={{
        position: 'absolute', inset: 2,
        border: '1px solid rgba(160,110,40,0.08)',
        pointerEvents: 'none',
      }} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 3 }}>
        <span style={{ color: '#c9a84c', fontSize: '0.6rem', lineHeight: 1 }}>◆</span>
        <span
          className="font-cinzel"
          style={{ fontSize: '0.42rem', letterSpacing: '0.22em', color: '#c9a84c' }}
        >
          {label}
        </span>
      </div>
      <p
        className="font-crimson italic"
        style={{ fontSize: '0.67rem', color: '#cfc0a4', lineHeight: 1.58, margin: 0 }}
      >
        {text}
      </p>
    </div>
  )
}

// ─── Main component ───────────────────────────────────────────────────────────
interface Props { character: Character | null; isGenerating: boolean }

export default function CharacterSheet({ character, isGenerating }: Props) {
  if (isGenerating) {
    return (
      <div className="h-full flex flex-col items-center justify-center gap-3"
        style={{ background: PANEL_BG }}>
        <div className="font-cinzel text-xs tracking-widest animate-pulse"
          style={{ color: 'rgba(201,168,76,0.4)' }}>
          Konsulterer skæbnen…
        </div>
        <div className="flex gap-1.5">
          {[0, 1, 2].map(i => (
            <div key={i} className="w-1.5 h-1.5 rounded-full animate-bounce"
              style={{ background: 'rgba(201,168,76,0.35)', animationDelay: `${i * 0.15}s` }} />
          ))}
        </div>
      </div>
    )
  }

  if (!character) {
    return (
      <div className="h-full flex flex-col items-center justify-center gap-2"
        style={{ background: PANEL_BG }}>
        <span style={{ fontSize: '2rem', opacity: 0.15 }}>⚔</span>
        <p className="font-cinzel text-center px-4"
          style={{ color: 'rgba(201,168,76,0.3)', fontSize: '0.63rem', letterSpacing: '0.08em', lineHeight: 1.6 }}>
          Generér en karakter<br />for at begynde
        </p>
      </div>
    )
  }

  const scores       = character.abilityScores
  const highestScore = Math.max(...Object.values(scores))
  const EmblemIcon   = getEmblemIcon(character)

  return (
    <motion.div
      key={character.id}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="h-full overflow-hidden"
      style={{ background: PANEL_BG, position: 'relative' }}
    >
      {/* Texture layers */}
      <div className="absolute inset-0 pointer-events-none" style={{ backgroundImage: NOISE_PANEL, zIndex: 0 }} />
      <div className="absolute inset-0 pointer-events-none" style={{
        backgroundImage: NOISE_FIBER, backgroundSize: '400px 200px',
        mixBlendMode: 'overlay', opacity: 0.55, zIndex: 0,
      }} />

      {/* Scanned-page edge vignettes */}
      <div className="absolute inset-0 pointer-events-none" style={{
        zIndex: 0,
        background: [
          'radial-gradient(ellipse at 50%   0%, transparent 38%, rgba(0,0,0,0.32) 100%)',
          'radial-gradient(ellipse at 50% 100%, transparent 38%, rgba(0,0,0,0.38) 100%)',
          'radial-gradient(ellipse at  0%  50%, transparent 30%, rgba(0,0,0,0.22) 100%)',
        ].join(','),
      }} />

      {/* Right-edge fade — blends parchment into portrait */}
      <div className="absolute pointer-events-none" style={{
        top: 0, right: 0, width: '40%', height: '100%', zIndex: 1,
        background: 'linear-gradient(to right, transparent, rgba(9,5,2,0.62))',
      }} />

      {/* ── Content ───────────────────────────────────────────────────────── */}
      <div className="relative flex flex-col p-3 pb-2" style={{ zIndex: 2, height: '100%' }}>

        {/* ── Name block ─────────────────────────────────────────────────── */}
        <div className="text-center" style={{ marginBottom: 2, paddingTop: 4 }}>
          {/* Top ornament */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 3 }}>
            <div style={{ flex: 1, height: 1, background: 'linear-gradient(to right, transparent, rgba(160,110,40,0.40))' }} />
            <span style={{ fontSize: '0.55rem', color: 'rgba(160,110,40,0.45)' }}>✦</span>
            <div style={{ flex: 1, height: 1, background: 'linear-gradient(to left, transparent, rgba(160,110,40,0.40))' }} />
          </div>
          <h1
            className="font-cinzel-decorative font-bold uppercase leading-tight"
            style={{
              fontSize: 'clamp(0.6rem, 1.6vw, 0.96rem)',
              color: '#ecdcb4',
              textShadow: '0 1px 10px rgba(0,0,0,0.95)',
              letterSpacing: '0.05em',
              wordBreak: 'break-word',
              hyphens: 'auto',
            }}
          >
            {character.name}
          </h1>
          <p className="font-cinzel" style={{ fontSize: '0.5rem', color: 'rgba(201,168,76,0.55)', letterSpacing: '0.1em', marginTop: 2 }}>
            {character.species} · {character.characterClass}
          </p>
          {/* Bottom ornament */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 3 }}>
            <div style={{ flex: 1, height: 1, background: 'linear-gradient(to right, transparent, rgba(160,110,40,0.35))' }} />
            <span style={{ fontSize: '0.4rem', color: 'rgba(160,110,40,0.35)', letterSpacing: '0.15em' }}>◆ ◆ ◆</span>
            <div style={{ flex: 1, height: 1, background: 'linear-gradient(to left, transparent, rgba(160,110,40,0.35))' }} />
          </div>
        </div>

        {/* ── Info — framed box ──────────────────────────────────────────── */}
        <SectionRule label="GRUNDTRÆK" />
        <div className="relative" style={{
          border: '1px solid rgba(148,98,28,0.50)',
          background: 'rgba(7,4,2,0.70)',
          boxShadow: [
            'inset 0 0 22px rgba(0,0,0,0.72)',
            'inset 0 1px 0 rgba(201,168,76,0.04)',
            '0 2px 8px rgba(0,0,0,0.45)',
          ].join(','),
          padding: '6px 8px 7px',
          marginBottom: 2,
        }}>
          <div style={{ position: 'absolute', inset: 3, border: '1px solid rgba(148,98,28,0.11)', pointerEvents: 'none' }} />
          <div style={{ position: 'absolute', inset: 0, backgroundImage: NOISE_PANEL, opacity: 0.60, pointerEvents: 'none' }} />
          <div className="relative" style={{ zIndex: 1 }}>
            <InfoLine label="Art"          value={character.species} />
            <InfoLine label="Klasse"       value={`${character.characterClass} · ${character.hitDie} · ${character.primaryAbility}`} />
            <InfoLine label="Baggrund"     value={character.background} />
            <InfoLine label=""             value={character.racialBonus} indent />
            <InfoLine label="Sindstilling" value={character.alignment} />
          </div>
        </div>

        {/* ── Ability scores ─────────────────────────────────────────────── */}
        <SectionRule label="EVNEPOINT" />
        <div className="relative" style={{
          overflow: 'hidden',
          marginBottom: 8,
          background: [
            // Coffee stains
            'radial-gradient(ellipse at 22% 65%, rgba(98,56,12,0.30)  0%, transparent 36%)',
            'radial-gradient(ellipse at 78% 20%, rgba(80,42,8,0.26)   0%, transparent 32%)',
            'radial-gradient(ellipse at 55% 88%, rgba(70,34,6,0.22)   0%, transparent 28%)',
            'radial-gradient(ellipse at 65% 52%, rgba(55,28,5,0.16)   0%, transparent 24%)',
            'radial-gradient(ellipse at 38% 12%, rgba(88,48,10,0.20)  0%, transparent 30%)',
            // Corner wear
            'radial-gradient(ellipse at   0%   0%, rgba(18,7,1,0.68)  0%, transparent 42%)',
            'radial-gradient(ellipse at 100%   0%, rgba(16,6,1,0.60)  0%, transparent 38%)',
            'radial-gradient(ellipse at 100% 100%, rgba(20,9,1,0.70)  0%, transparent 42%)',
            'radial-gradient(ellipse at   0% 100%, rgba(18,7,1,0.68)  0%, transparent 42%)',
            // Parchment base
            'linear-gradient(148deg, #a47234 0%, #c28e4c 14%, #ba8840 30%, #c89a54 50%, #b58238 66%, #be8c4a 82%, #ae7c3c 100%)',
          ].join(','),
          padding: '8px 10px 9px',
          border: '1px solid rgba(78,44,7,0.65)',
          boxShadow: [
            'inset 0 0 18px rgba(0,0,0,0.45)',
            'inset 0 1px 0 rgba(255,228,140,0.08)',
            '0 3px 10px rgba(0,0,0,0.60)',
          ].join(','),
        }}>
          {/* Paper fold crease */}
          <div style={{
            position: 'absolute', left: 0, right: 0, top: '48%', height: 1, zIndex: 1, pointerEvents: 'none',
            background: 'linear-gradient(to right, transparent 5%, rgba(58,26,4,0.16) 25%, rgba(68,30,5,0.22) 50%, rgba(58,26,4,0.14) 75%, transparent 95%)',
          }} />
          <div style={{ position: 'absolute', inset: 0, zIndex: 2, pointerEvents: 'none', backgroundImage: NOISE_PARCH, backgroundSize: '200px 200px', mixBlendMode: 'overlay' }} />
          <div style={{ position: 'relative', zIndex: 3 }}>
            {ABILITY_ROWS.map(({ abbr, key }) => {
              const score = scores[key]
              const mod   = modifier(score)
              const hi    = score === highestScore
              return (
                <div key={abbr} style={{
                  display: 'grid',
                  gridTemplateColumns: '2.4rem 1.8rem 2.5rem',
                  alignItems: 'center',
                  marginBottom: 1,
                }}>
                  <span className="font-cinzel font-bold" style={{ fontSize: '0.62rem', letterSpacing: '0.06em', color: hi ? '#3a1800' : '#3c2010' }}>
                    {abbr}
                  </span>
                  <span className="font-cinzel font-bold" style={{ fontSize: '0.73rem', textAlign: 'right', color: hi ? '#170500' : '#231408' }}>
                    {score}
                  </span>
                  <span className="font-crimson" style={{ fontSize: '0.68rem', textAlign: 'right', color: 'rgba(34,16,4,0.65)' }}>
                    ({mod})
                  </span>
                </div>
              )
            })}
          </div>
        </div>

        {/* ── Character traits — framed boxes, no Lucide icons ───────────── */}
        <SectionRule label="KARAKTERTRÆK" />
        <div>
          <TraitBox label="PERSONLIGHEDSTRÆK" text={character.personalityTrait} first />
          <TraitBox label="IDEAL"              text={character.ideal} />
          <TraitBox label="BÅND"               text={character.bond} />
          <TraitBox label="FEJL"               text={character.flaw} />
        </div>

        {/* ── Companion ─────────────────────────────────────────────────── */}
        {character.companion && (
          <div style={{ marginTop: 6 }}>
            <SectionRule label="LEDSAGER" />
            <p className="font-crimson italic" style={{ fontSize: '0.65rem', color: '#c9b07a', lineHeight: 1.5 }}>
              {character.companion}
            </p>
          </div>
        )}

        {/* ── Wax-seal emblem — bottom of panel ──────────────────────────── */}
        <div className="flex flex-col items-center" style={{ marginTop: 'auto', paddingTop: 8, paddingBottom: 4 }}>
          {/* Small ornamental rule above seal */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 5, width: '100%', marginBottom: 8 }}>
            <div style={{ flex: 1, height: 1, background: 'linear-gradient(to right, transparent, rgba(160,110,40,0.30))' }} />
            <span style={{ fontSize: '0.4rem', color: 'rgba(160,110,40,0.30)', letterSpacing: '0.2em' }}>✦ ✦ ✦</span>
            <div style={{ flex: 1, height: 1, background: 'linear-gradient(to left, transparent, rgba(160,110,40,0.30))' }} />
          </div>

          {/* Wax seal medallion */}
          <div style={{
            position: 'relative',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            width: 60, height: 60,
            borderRadius: '50%',
            background: [
              'radial-gradient(ellipse at 35% 28%, rgba(255,200,110,0.22) 0%, transparent 44%)',
              'radial-gradient(ellipse at 50% 50%, #b87830 0%, #9a6020 38%, #7c4214 66%, #5e2c08 100%)',
            ].join(','),
            border: '2px solid rgba(48,20,3,0.85)',
            boxShadow: [
              'inset 0 2px 6px rgba(255,210,110,0.16)',
              'inset 0 -3px 10px rgba(0,0,0,0.60)',
              '0 5px 22px rgba(0,0,0,0.90)',
              '0 0 12px rgba(130,65,8,0.20)',
            ].join(','),
          }}>
            {/* Engraved outer ring */}
            <div style={{
              position: 'absolute', inset: 3, borderRadius: '50%',
              border: '1px solid rgba(32,12,2,0.55)',
              boxShadow: 'inset 0 1px 2px rgba(255,195,90,0.08)',
            }} />
            {/* Inner ring */}
            <div style={{ position: 'absolute', inset: 7, borderRadius: '50%', border: '1px solid rgba(32,12,2,0.32)' }} />
            {/* Grain on seal face */}
            <div style={{
              position: 'absolute', inset: 0, borderRadius: '50%',
              backgroundImage: NOISE_PARCH, backgroundSize: '100px 100px',
              mixBlendMode: 'overlay', opacity: 0.65, pointerEvents: 'none',
            }} />
            <EmblemIcon
              size={23}
              strokeWidth={1.15}
              style={{
                color: 'rgba(16,6,1,0.85)',
                position: 'relative', zIndex: 1,
                filter: 'drop-shadow(0 1px 1px rgba(255,195,80,0.12))',
              }}
            />
          </div>

          {/* Level badge below seal */}
          <div className="font-cinzel" style={{
            marginTop: 5,
            fontSize: '0.38rem',
            letterSpacing: '0.22em',
            color: 'rgba(201,168,76,0.30)',
          }}>
            NIVEAU {character.level}
          </div>
        </div>

      </div>
    </motion.div>
  )
}

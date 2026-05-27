'use client'

import { motion } from 'framer-motion'
import {
  Compass, Leaf, Anchor, Coins,
  ShipWheel, Music, KeyRound, Shield, Sparkles,
  Swords, Hammer, Feather, Skull, Gem,
} from 'lucide-react'
import { modifier } from '@/lib/generator'
import type { Character } from '@/lib/types'

// ─── Character emblem — picks the right icon per class / species / background ─
function getCharacterEmblem(character: Character): React.ElementType {
  const cls = character.characterClass
  const spc = character.species
  const bg  = character.background

  if (cls === 'Barde')                                return Music
  if (cls === 'Slyngel')                              return KeyRound
  if (cls === 'Præst'  || cls === 'Paladin')          return Shield
  if (cls === 'Troldmand' || cls === 'Hekseridder')   return Sparkles
  if (cls === 'Jæger'  || cls === 'Druide')           return Leaf
  if (cls === 'Kriger' || cls === 'Munk')             return Swords

  if (spc.includes('Dværg'))                          return Hammer
  if (spc === 'Kenku')                                return Feather
  if (spc === 'Goblin')                               return Skull
  if (spc.includes('Halvling'))                       return Gem
  if (spc === 'Tiefling' || spc === 'Mørkalv')       return Sparkles
  if (spc === 'Drakbåren' || spc === 'Ork')          return Swords

  if (bg === 'Sømand')                                return ShipWheel
  if (bg === 'Folkehelt')                             return Compass
  if (bg === 'Adelsperson')                           return Gem

  return ShipWheel
}

// ─── SVG noise data-URIs ───────────────────────────────────────────────────────
// Panel grain — fine aged-paper dust
const NOISE_PANEL = `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.065'/%3E%3C/svg%3E")`
// Parchment grain — coarser, for the stat/info boxes
const NOISE_PARCH = `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.62' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.14'/%3E%3C/svg%3E")`
// Paper fiber — directional streaks like real aged laid paper
const NOISE_FIBER = `url("data:image/svg+xml,%3Csvg viewBox='0 0 400 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.02 0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.055'/%3E%3C/svg%3E")`

// ─── Data ─────────────────────────────────────────────────────────────────────
const ABILITY_ROWS = [
  { abbr: 'STR', key: 'strength'     as const },
  { abbr: 'DEX', key: 'dexterity'    as const },
  { abbr: 'CON', key: 'constitution' as const },
  { abbr: 'INT', key: 'intelligence' as const },
  { abbr: 'WIS', key: 'wisdom'       as const },
  { abbr: 'CHA', key: 'charisma'     as const },
]

// ─── Sub-components ───────────────────────────────────────────────────────────
function InfoLine({ label, value, indent = false }: { label: string; value: string; indent?: boolean }) {
  return (
    <div
      className={`flex gap-1 ${indent ? 'pl-2' : ''}`}
      style={{ fontSize: '0.65rem', lineHeight: 1.5 }}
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

function TraitRow({
  icon: Icon,
  label,
  text,
  isFirst = false,
}: {
  icon: React.ElementType
  label: string
  text: string
  isFirst?: boolean
}) {
  return (
    <div>
      {/* Thin separator above every trait except the first */}
      {!isFirst && (
        <div style={{
          height: 1,
          margin: '9px 0 11px',
          background: 'linear-gradient(to right, rgba(160,110,40,0.28) 0%, rgba(160,110,40,0.04) 100%)',
        }} />
      )}
      <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
        <Icon
          strokeWidth={1.4}
          style={{
            width: 25, height: 25,
            color: '#d6b56d',
            opacity: 0.88,
            flexShrink: 0,
            marginTop: 1,
          }}
        />
        <div style={{ minWidth: 0 }}>
          <h3
            className="font-cinzel uppercase"
            style={{ fontSize: '0.48rem', letterSpacing: '0.17em', color: '#d6b56d', marginBottom: 3 }}
          >
            {label}
          </h3>
          <p
            className="font-crimson"
            style={{ fontSize: '0.66rem', color: '#d0bc8e', lineHeight: 1.55 }}
          >
            {text}
          </p>
        </div>
      </div>
    </div>
  )
}

// ─── Main component ───────────────────────────────────────────────────────────
interface Props {
  character: Character | null
  isGenerating: boolean
}

// Rich aged-parchment darkness: uneven ink blotches, deep corner wear, paper variation
const PANEL_BG = [
  // Heavy corner aging
  'radial-gradient(ellipse at   0%   0%, rgba(55,24,4,0.72) 0%, transparent 44%)',
  'radial-gradient(ellipse at 100%   0%, rgba(45,18,3,0.58) 0%, transparent 38%)',
  'radial-gradient(ellipse at   0% 100%, rgba(50,20,4,0.68) 0%, transparent 42%)',
  'radial-gradient(ellipse at 100% 100%, rgba(42,16,3,0.62) 0%, transparent 40%)',
  // Mid-panel ink variation and aged blotches
  'radial-gradient(ellipse at 20%  8%,  rgba(68,32,7,0.55)  0%, transparent 50%)',
  'radial-gradient(ellipse at 85% 94%,  rgba(44,18,4,0.50)  0%, transparent 46%)',
  'radial-gradient(ellipse at 70% 22%,  rgba(58,26,5,0.28)  0%, transparent 36%)',
  'radial-gradient(ellipse at 15% 70%,  rgba(48,20,4,0.30)  0%, transparent 38%)',
  // Base — deep aged-ink darkness
  'linear-gradient(168deg, #1f1608 0%, #160e06 38%, #0d0904 72%, #090703 100%)',
].join(',')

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
  const EmblemIcon   = getCharacterEmblem(character)

  return (
    <motion.div
      key={character.id}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="h-full overflow-hidden"
      style={{ background: PANEL_BG, position: 'relative' }}
    >
      {/* Panel noise grain */}
      <div className="absolute inset-0 pointer-events-none"
        style={{ backgroundImage: NOISE_PANEL, zIndex: 0 }} />

      {/* Paper fiber — faint horizontal streaks like real aged laid paper */}
      <div className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: NOISE_FIBER, backgroundSize: '400px 200px',
          mixBlendMode: 'overlay', opacity: 0.55, zIndex: 0,
        }} />

      {/* Scanned-page inner vignette — deeper darkness at edges and top/bottom */}
      <div className="absolute inset-0 pointer-events-none" style={{
        zIndex: 0,
        background: [
          'radial-gradient(ellipse at 50%   0%, transparent 38%, rgba(0,0,0,0.32) 100%)',
          'radial-gradient(ellipse at 50% 100%, transparent 38%, rgba(0,0,0,0.38) 100%)',
          'radial-gradient(ellipse at  0%  50%, transparent 30%, rgba(0,0,0,0.22) 100%)',
        ].join(','),
      }} />

      {/* Soft right-edge fade — masks the torn clip boundary */}
      <div className="absolute pointer-events-none"
        style={{
          top: 0, right: 0, width: '40%', height: '100%', zIndex: 1,
          background: 'linear-gradient(to right, transparent, rgba(9,5,2,0.58))',
        }} />

      {/* ── Content column ──────────────────────────────────────────────────── */}
      <div className="relative flex flex-col p-3" style={{ zIndex: 2, height: '100%' }}>

        {/* ── Name ───────────────────────────────────────────────────────────── */}
        <div className="text-center mb-3 pt-0.5">
          <h1
            className="font-cinzel-decorative font-bold uppercase leading-tight"
            style={{
              fontSize: 'clamp(0.68rem, 1.75vw, 1.02rem)',
              color: '#ecdcb4',
              textShadow: '0 1px 10px rgba(0,0,0,0.95)',
              letterSpacing: '0.04em',
              wordBreak: 'break-word',
            }}
          >
            {character.name}
          </h1>
          <p className="font-cinzel mt-0.5"
            style={{ fontSize: '0.53rem', color: 'rgba(201,168,76,0.6)', letterSpacing: '0.1em' }}>
            — {character.species} · {character.characterClass} —
          </p>
        </div>

        {/* ── Info — framed box ───────────────────────────────────────────────── */}
        <div className="relative mb-3" style={{
          border: '1px solid rgba(148,98,28,0.50)',
          background: 'rgba(7,4,2,0.68)',
          boxShadow: [
            'inset 0 0 22px rgba(0,0,0,0.72)',
            'inset 0 1px 0 rgba(201,168,76,0.04)',
            '0 2px 8px rgba(0,0,0,0.42)',
          ].join(','),
          padding: '8px 10px 9px',
        }}>
          {/* Inner accent line */}
          <div style={{
            position: 'absolute', inset: 3,
            border: '1px solid rgba(148,98,28,0.11)',
            pointerEvents: 'none',
          }} />
          {/* Worn texture overlay */}
          <div style={{
            position: 'absolute', inset: 0, backgroundImage: NOISE_PANEL,
            opacity: 0.60, pointerEvents: 'none',
          }} />
          <div className="relative" style={{ zIndex: 1 }}>
            <InfoLine label="Art"          value={character.species} />
            <InfoLine label="Klasse"       value={`${character.characterClass} · ${character.hitDie} · ${character.primaryAbility}`} />
            <InfoLine label="Baggrund"     value={character.background} />
            <InfoLine label=""             value={character.racialBonus} indent />
            <InfoLine label="Sindstilling" value={character.alignment} />
          </div>
        </div>

        {/* ── Ability scores — stained old parchment ──────────────────────────── */}
        <div className="relative mb-5" style={{
          overflow: 'hidden',
          background: [
            // Coffee stain blotches — irregular age spots
            'radial-gradient(ellipse at 22% 65%, rgba(98,56,12,0.28)  0%, transparent 36%)',
            'radial-gradient(ellipse at 78% 20%, rgba(80,42,8,0.24)   0%, transparent 32%)',
            'radial-gradient(ellipse at 55% 88%, rgba(70,34,6,0.20)   0%, transparent 28%)',
            'radial-gradient(ellipse at 65% 52%, rgba(55,28,5,0.15)   0%, transparent 24%)',
            'radial-gradient(ellipse at 38% 12%, rgba(88,48,10,0.18)  0%, transparent 30%)',
            // Heavy corner wear
            'radial-gradient(ellipse at   0%   0%, rgba(18,7,1,0.68)  0%, transparent 42%)',
            'radial-gradient(ellipse at 100%   0%, rgba(16,6,1,0.60)  0%, transparent 38%)',
            'radial-gradient(ellipse at 100% 100%, rgba(20,9,1,0.70)  0%, transparent 42%)',
            'radial-gradient(ellipse at   0% 100%, rgba(18,7,1,0.68)  0%, transparent 42%)',
            // Aged uneven parchment base — warm ochre, not flat yellow
            'linear-gradient(148deg, #a47234 0%, #c28e4c 14%, #ba8840 30%, #c89a54 50%, #b58238 66%, #be8c4a 82%, #ae7c3c 100%)',
          ].join(','),
          padding: '9px 11px 10px',
          border: '1px solid rgba(78,44,7,0.65)',
          boxShadow: [
            'inset 0 0 18px rgba(0,0,0,0.45)',
            'inset 0 1px 0 rgba(255,228,140,0.08)',
            'inset 0 -1px 0 rgba(0,0,0,0.25)',
            '0 3px 8px rgba(0,0,0,0.58)',
            '0 1px 0 rgba(0,0,0,0.32)',
          ].join(','),
        }}>
          {/* Subtle fold crease across the middle — aged paper */}
          <div style={{
            position: 'absolute', left: 0, right: 0, top: '48%', height: 1,
            zIndex: 1, pointerEvents: 'none',
            background: 'linear-gradient(to right, transparent 5%, rgba(58,26,4,0.14) 22%, rgba(68,30,5,0.20) 50%, rgba(58,26,4,0.12) 78%, transparent 95%)',
          }} />
          {/* Parchment grain */}
          <div style={{
            position: 'absolute', inset: 0, zIndex: 2, pointerEvents: 'none',
            backgroundImage: NOISE_PARCH, backgroundSize: '200px 200px',
            mixBlendMode: 'overlay',
          }} />
          {/* Content */}
          <div style={{ position: 'relative', zIndex: 3 }}>
            <p className="font-cinzel text-center" style={{
              fontSize: '0.54rem', letterSpacing: '0.2em',
              color: 'rgba(34,14,2,0.80)', marginBottom: 7,
            }}>
              — EVNEPOINT —
            </p>
            {ABILITY_ROWS.map(({ abbr, key }) => {
              const score = scores[key]
              const mod   = modifier(score)
              const hi    = score === highestScore
              return (
                <div key={abbr} style={{
                  display: 'grid', alignItems: 'center',
                  gridTemplateColumns: '2.4rem 1.8rem 2.5rem',
                  marginBottom: 2,
                }}>
                  <span className="font-cinzel font-bold" style={{
                    fontSize: '0.64rem', letterSpacing: '0.06em',
                    color: hi ? '#3a1800' : '#3c2010',
                  }}>
                    {abbr}
                  </span>
                  <span className="font-cinzel font-bold" style={{
                    fontSize: '0.74rem', textAlign: 'right',
                    color: hi ? '#170500' : '#231408',
                  }}>
                    {score}
                  </span>
                  <span className="font-crimson" style={{
                    fontSize: '0.68rem', textAlign: 'right',
                    color: 'rgba(34,16,4,0.65)',
                  }}>
                    ( {mod} )
                  </span>
                </div>
              )
            })}
          </div>
        </div>

        {/* ── Traits ─────────────────────────────────────────────────────────── */}
        <div>
          <TraitRow icon={Compass} label="Personlighedstræk" text={character.personalityTrait} isFirst />
          <TraitRow icon={Leaf}    label="Ideal"              text={character.ideal} />
          <TraitRow icon={Anchor}  label="Bånd"               text={character.bond} />
          <TraitRow icon={Coins}   label="Fejl"               text={character.flaw} />
        </div>

        {/* ── Companion ──────────────────────────────────────────────────────── */}
        {character.companion && (
          <div style={{ marginTop: 10 }}>
            <div style={{
              height: 1, marginBottom: 5,
              background: 'linear-gradient(to right, rgba(160,110,40,0.32) 0%, rgba(160,110,40,0.06) 100%)',
            }} />
            <p className="font-cinzel" style={{ fontSize: '0.5rem', color: 'rgba(201,168,76,0.38)', letterSpacing: '0.12em' }}>
              LEDSAGER
            </p>
            <p className="font-crimson italic" style={{ fontSize: '0.66rem', color: '#c9b07a', lineHeight: 1.5 }}>
              {character.companion}
            </p>
          </div>
        )}

        {/* ── Wax-seal emblem medallion ───────────────────────────────────────── */}
        <div className="flex justify-center" style={{ marginTop: 'auto', paddingTop: 10, paddingBottom: 4 }}>
          <div style={{
            position: 'relative',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            width: 58, height: 58,
            borderRadius: '50%',
            background: [
              // Highlight catch — upper-left glint on wax
              'radial-gradient(ellipse at 35% 28%, rgba(255,200,110,0.20) 0%, transparent 44%)',
              // Wax depth — deep amber seal coloring
              'radial-gradient(ellipse at 50% 50%, #b87830 0%, #9a6020 40%, #7c4214 68%, #5e2c08 100%)',
            ].join(','),
            border: '2px solid rgba(50,22,3,0.82)',
            boxShadow: [
              'inset 0 2px 6px rgba(255,210,110,0.16)',
              'inset 0 -3px 10px rgba(0,0,0,0.58)',
              '0 5px 20px rgba(0,0,0,0.88)',
              '0 0 10px rgba(140,70,8,0.18)',
            ].join(','),
          }}>
            {/* Outer engraved rim */}
            <div style={{
              position: 'absolute', inset: 3, borderRadius: '50%',
              border: '1px solid rgba(35,14,2,0.52)',
              boxShadow: 'inset 0 1px 2px rgba(255,195,90,0.08)',
            }} />
            {/* Inner seal ring */}
            <div style={{
              position: 'absolute', inset: 7, borderRadius: '50%',
              border: '1px solid rgba(35,14,2,0.32)',
            }} />
            {/* Grain texture on seal face */}
            <div style={{
              position: 'absolute', inset: 0, borderRadius: '50%',
              backgroundImage: NOISE_PARCH, backgroundSize: '100px 100px',
              mixBlendMode: 'overlay', opacity: 0.65, pointerEvents: 'none',
            }} />
            <EmblemIcon
              size={22}
              strokeWidth={1.2}
              style={{
                color: 'rgba(18,7,1,0.82)',
                position: 'relative', zIndex: 1,
                filter: 'drop-shadow(0 1px 1px rgba(255,195,80,0.10))',
              }}
            />
          </div>
        </div>

      </div>
    </motion.div>
  )
}

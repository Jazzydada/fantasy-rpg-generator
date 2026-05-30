'use client'

import { motion } from 'framer-motion'
import {
  Anchor, BookOpen, Coins, Compass, Feather, Gem, Hammer, KeyRound,
  Leaf, Music, Shield, Skull, Sparkles, Swords,
} from 'lucide-react'
import { modifier } from '@/lib/generator'
import type { Character } from '@/lib/types'

const NOISE_DARK = `url("data:image/svg+xml,%3Csvg viewBox='0 0 220 220' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='5' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.09'/%3E%3C/svg%3E")`
const NOISE_PARCH = `url("data:image/svg+xml,%3Csvg viewBox='0 0 260 260' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.52' numOctaves='5' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.18'/%3E%3C/svg%3E")`
const FIBERS = `url("data:image/svg+xml,%3Csvg viewBox='0 0 500 260' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='f'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.018 0.72' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23f)' opacity='0.08'/%3E%3C/svg%3E")`

const PANEL_BG = [
  'radial-gradient(ellipse at 0% 0%, rgba(88,44,9,0.70) 0%, transparent 48%)',
  'radial-gradient(ellipse at 90% 4%, rgba(54,26,6,0.58) 0%, transparent 42%)',
  'radial-gradient(ellipse at 4% 96%, rgba(64,30,6,0.64) 0%, transparent 45%)',
  'radial-gradient(ellipse at 52% 52%, rgba(30,15,4,0.40) 0%, transparent 62%)',
  'linear-gradient(172deg, #271c0e 0%, #1c1309 36%, #110b05 74%, #0a0604 100%)',
].join(',')

const ABILITY_ROWS = [
  { abbr: 'STR', key: 'strength' as const },
  { abbr: 'DEX', key: 'dexterity' as const },
  { abbr: 'CON', key: 'constitution' as const },
  { abbr: 'INT', key: 'intelligence' as const },
  { abbr: 'WIS', key: 'wisdom' as const },
  { abbr: 'CHA', key: 'charisma' as const },
]

type IconType = React.ElementType
type IconProps = { size?: number; strokeWidth?: number; style?: React.CSSProperties }

// Custom illustrated sailing-ship medallion — matches the reference design
// for Sømand backgrounds. Built to drop into the same Icon slot as Lucide.
function ShipSvg({ size = 28, strokeWidth = 1.25, style }: IconProps) {
  return (
    <svg
      width={size} height={size} viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth={strokeWidth}
      strokeLinecap="round" strokeLinejoin="round"
      xmlns="http://www.w3.org/2000/svg" style={style}
    >
      {/* Mast */}
      <line x1="12" y1="3.5" x2="12" y2="16" />
      {/* Top sail */}
      <path d="M12 5 L16.5 10 L12 11 Z" fill="currentColor" fillOpacity="0.9" />
      {/* Main sail */}
      <path d="M7.5 8 L7.5 14 L12 15 L12 7 Z" fill="currentColor" fillOpacity="0.65" />
      {/* Crossbar */}
      <line x1="8" y1="8" x2="16.5" y2="8" strokeWidth={Math.max(0.6, strokeWidth * 0.6)} />
      {/* Hull */}
      <path d="M4.5 16 Q5 19 7 20 L17 20 Q19 19 19.5 16 Z" fill="currentColor" />
      {/* Waves */}
      <path d="M3 21.4 Q6 19.9 9 21.4 T15 21.4 T21 21.4" />
      <path d="M2 22.6 Q5 21.4 8 22.6 T14 22.6 T20 22.6 T22 22.6" strokeWidth={Math.max(0.5, strokeWidth * 0.55)} opacity="0.7" />
    </svg>
  )
}

function getEmblemIcon(character: Character): IconType {
  const cls = character.characterClass
  const spc = character.species
  const bg = character.background
  if (bg === 'Sømand') return ShipSvg
  if (cls === 'Barde') return Music
  if (cls === 'Slyngel') return KeyRound
  if (cls === 'Præst' || cls === 'Paladin') return Shield
  if (cls === 'Troldmand' || cls === 'Hekseridder') return Sparkles
  if (cls === 'Jæger' || cls === 'Druide') return Leaf
  if (cls === 'Kriger' || cls === 'Munk') return Swords
  if (spc.includes('Dværg')) return Hammer
  if (spc === 'Kenku') return Feather
  if (spc === 'Goblin') return Skull
  if (spc.includes('Halvling')) return Gem
  return Compass
}

const TRAIT_ICON: Record<string, IconType> = {
  PERSONLIGHEDSTRÆK: Compass,
  IDEAL:             Leaf,
  BÅND:              Anchor,
  FEJL:              Coins,
}
function traitIcon(label: string): IconType {
  return TRAIT_ICON[label] ?? BookOpen
}

function scaleName(name: string) {
  if (name.length > 20) return 'clamp(0.72rem, 1.85vw, 1.02rem)'
  if (name.length > 15) return 'clamp(0.82rem, 2.05vw, 1.15rem)'
  return 'clamp(0.95rem, 2.35vw, 1.34rem)'
}

// Sub-title under the name: "Skovsalv · Præst" or "Halvling (Stouthjerte) · Hekseridder".
// Long combinations would wrap and look broken — shrink font + letter-spacing
// + decorative lines so it always fits one line in the narrow side panel.
function scaleSubtitle(species: string, characterClass: string) {
  const total = species.length + characterClass.length
  if (total > 30) return { fontSize: 'clamp(0.40rem, 0.86vw, 0.50rem)', letterSpacing: '0.06em', lineWidth: 8 }
  if (total > 22) return { fontSize: 'clamp(0.44rem, 0.96vw, 0.55rem)', letterSpacing: '0.09em', lineWidth: 12 }
  return                  { fontSize: 'clamp(0.48rem, 1.08vw, 0.62rem)', letterSpacing: '0.13em', lineWidth: 18 }
}

function Rule({ label }: { label?: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 7, margin: '7px 0 6px' }}>
      <span style={{ flex: 1, height: 1, background: 'linear-gradient(to right, transparent, rgba(181,136,65,0.42))' }} />
      {label && <span className="font-cinzel" style={{ color: 'rgba(214,183,112,0.56)', letterSpacing: '0.24em', fontSize: '0.43rem', whiteSpace: 'nowrap' }}>{label}</span>}
      <span style={{ flex: 1, height: 1, background: 'linear-gradient(to left, transparent, rgba(181,136,65,0.42))' }} />
    </div>
  )
}

function InfoLine({ label, value, indent = false }: { label: string; value: string; indent?: boolean }) {
  return (
    <div style={{ display: 'flex', gap: 3, paddingLeft: indent ? 9 : 0, fontSize: 'clamp(0.52rem, 1.17vw, 0.68rem)', lineHeight: 1.48 }}>
      {label && <span className="font-cinzel" style={{ flexShrink: 0, color: '#d0ad5d', fontWeight: 700 }}>{label}:</span>}
      <span className="font-crimson" style={{ color: '#e0d0ae' }}>{value}</span>
    </div>
  )
}

function FramedInfo({ character }: { character: Character }) {
  return (
    <div
      style={{
        position: 'relative',
        marginTop: 7,
        padding: '8px 8px 8px',
        border: '1px solid rgba(151,107,50,0.52)',
        background: 'rgba(9,6,3,0.55)',
        boxShadow: 'inset 0 0 18px rgba(0,0,0,0.72), 0 1px 7px rgba(0,0,0,0.5)',
      }}
    >
      <div style={{ position: 'absolute', inset: 3, border: '1px solid rgba(151,107,50,0.13)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', inset: 0, backgroundImage: NOISE_DARK, opacity: 0.65, pointerEvents: 'none' }} />
      <div style={{ position: 'relative', zIndex: 1 }}>
        <InfoLine label="Art (Species)" value={character.species} />
        <InfoLine label="Klasse" value={`${character.characterClass} (${character.hitDie}, ${character.primaryAbility})`} />
        <InfoLine label="Baggrund" value={character.background} />
        <InfoLine label="" value={character.racialBonus} indent />
        <InfoLine label="Sindsindstilling" value={character.alignment} />
      </div>
    </div>
  )
}

function AbilityBox({ character }: { character: Character }) {
  const scores = character.abilityScores
  const highest = Math.max(...Object.values(scores))
  return (
    <div
      style={{
        position: 'relative',
        overflow: 'hidden',
        marginTop: 8,
        marginBottom: 14,
        padding: '9px 12px 10px',
        border: '1px solid rgba(56,32,9,0.75)',
        background: [
          'radial-gradient(ellipse at 20% 22%, rgba(108,64,18,0.31) 0%, transparent 36%)',
          'radial-gradient(ellipse at 72% 72%, rgba(85,45,10,0.24) 0%, transparent 34%)',
          'radial-gradient(ellipse at 48% 8%, rgba(255,214,135,0.18) 0%, transparent 40%)',
          'radial-gradient(ellipse at 0% 0%, rgba(38,17,4,0.55) 0%, transparent 45%)',
          'radial-gradient(ellipse at 100% 100%, rgba(36,15,3,0.56) 0%, transparent 46%)',
          'linear-gradient(145deg, #d2b07b 0%, #c19355 30%, #dfbe83 54%, #b88345 100%)',
        ].join(','),
        boxShadow: 'inset 0 0 22px rgba(50,20,2,0.34), 0 4px 10px rgba(0,0,0,0.5)',
      }}
    >
      <div style={{ position: 'absolute', inset: 0, backgroundImage: `${NOISE_PARCH}, ${FIBERS}`, backgroundSize: '260px 260px, 500px 260px', mixBlendMode: 'multiply', opacity: 0.68 }} />
      <div style={{ position: 'absolute', inset: 4, border: '1px solid rgba(72,40,10,0.16)' }} />
      {/* Corner ornaments — old illustrated map feel */}
      <span style={{ position: 'absolute', top: 2, left: 3,  fontSize: '0.42rem', color: 'rgba(48,23,7,0.52)', pointerEvents: 'none', lineHeight: 1 }}>✦</span>
      <span style={{ position: 'absolute', top: 2, right: 3, fontSize: '0.42rem', color: 'rgba(48,23,7,0.52)', pointerEvents: 'none', lineHeight: 1 }}>✦</span>
      <span style={{ position: 'absolute', bottom: 2, left: 3,  fontSize: '0.42rem', color: 'rgba(48,23,7,0.52)', pointerEvents: 'none', lineHeight: 1 }}>✦</span>
      <span style={{ position: 'absolute', bottom: 2, right: 3, fontSize: '0.42rem', color: 'rgba(48,23,7,0.52)', pointerEvents: 'none', lineHeight: 1 }}>✦</span>
      {/* Dark-ink header — must contrast against the parchment-gold background */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 7, margin: '4px 0 5px', position: 'relative', zIndex: 1 }}>
        <span style={{ flex: 1, height: 1, background: 'linear-gradient(to right, transparent, rgba(48,22,6,0.40))' }} />
        <span className="font-cinzel" style={{ color: 'rgba(30,12,2,0.82)', letterSpacing: '0.26em', fontSize: '0.43rem', whiteSpace: 'nowrap' }}>EVNEPOINT</span>
        <span style={{ flex: 1, height: 1, background: 'linear-gradient(to left, transparent, rgba(48,22,6,0.40))' }} />
      </div>
      <div style={{ position: 'relative', zIndex: 1, padding: '0 3px 1px' }}>
        {ABILITY_ROWS.map(({ abbr, key }) => {
          const score = scores[key]
          const hi = score === highest
          const mod = modifier(score)
          // Format with spaces to match reference: "+1" → "( + 1 )"
          const modFormatted = `( ${mod[0]} ${mod.slice(1)} )`
          return (
            <div key={abbr} style={{ display: 'grid', gridTemplateColumns: '2.45rem 1.65rem 2.85rem', alignItems: 'center', marginBottom: 1 }}>
              <span className="font-cinzel" style={{ fontSize: 'clamp(0.66rem, 1.38vw, 0.82rem)', fontWeight: 700, letterSpacing: '0.05em', color: hi ? '#1d0b01' : '#3d210d' }}>{abbr}</span>
              <span className="font-cinzel" style={{ fontSize: 'clamp(0.74rem, 1.55vw, 0.93rem)', fontWeight: 700, textAlign: 'right', color: '#1f0e05' }}>{score}</span>
              <span className="font-crimson" style={{ fontSize: 'clamp(0.66rem, 1.35vw, 0.82rem)', textAlign: 'right', color: 'rgba(33,15,4,0.76)' }}>{modFormatted}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function TraitRow({ label, text }: { label: string; text: string }) {
  const Icon = traitIcon(label)
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '27px 1fr', columnGap: 8, marginTop: 9, alignItems: 'start' }}>
      <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 3 }}>
        <Icon size={22} strokeWidth={1.55} style={{ color: '#d6b56d', opacity: 0.86, filter: 'drop-shadow(0 1px 1px rgba(0,0,0,0.7))' }} />
      </div>
      <div style={{ minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
          <h3 className="font-cinzel" style={{ color: '#d7bd83', fontSize: 'clamp(0.50rem, 1.07vw, 0.63rem)', lineHeight: 1, letterSpacing: '0.08em', fontWeight: 700 }}>{label}</h3>
          <span style={{ flex: 1, height: 1, background: 'linear-gradient(to right, rgba(181,136,65,0.42), transparent)' }} />
        </div>
        <p className="font-crimson" style={{ color: '#e1d2b2', fontSize: 'clamp(0.56rem, 1.18vw, 0.70rem)', lineHeight: 1.34, margin: 0 }}>{text}</p>
      </div>
    </div>
  )
}

// A single framed container for all four character-trait rows.
// The double inner border + corner ornaments give the "tapestry placard" feel
// from the reference designs rather than bare unframed rows.
function TraitsPanel({ character }: { character: Character }) {
  const orn: React.CSSProperties = {
    position: 'absolute', fontSize: '0.44rem', color: 'rgba(171,127,55,0.58)',
    lineHeight: 1, pointerEvents: 'none',
  }
  return (
    <div style={{
      position: 'relative',
      marginTop: 7,
      border: '1px solid rgba(151,107,50,0.54)',
      background: 'rgba(7,4,2,0.48)',
      boxShadow: 'inset 0 0 22px rgba(0,0,0,0.70), 0 2px 8px rgba(0,0,0,0.50)',
      padding: '2px 9px 8px',
    }}>
      {/* Inner border — tapestry double-frame */}
      <div style={{ position: 'absolute', inset: 4, border: '1px solid rgba(151,107,50,0.18)', pointerEvents: 'none' }} />
      {/* Paper texture */}
      <div style={{ position: 'absolute', inset: 0, backgroundImage: NOISE_DARK, opacity: 0.68, pointerEvents: 'none' }} />
      {/* Corner ornaments */}
      <span style={{ ...orn, top: 1, left: 2 }}>✦</span>
      <span style={{ ...orn, top: 1, right: 2 }}>✦</span>
      <span style={{ ...orn, bottom: 1, left: 2 }}>✦</span>
      <span style={{ ...orn, bottom: 1, right: 2 }}>✦</span>
      <div style={{ position: 'relative', zIndex: 1 }}>
        <TraitRow label="PERSONLIGHEDSTRÆK" text={character.personalityTrait} />
        <TraitRow label="IDEAL" text={character.ideal} />
        <TraitRow label="BÅND" text={character.bond} />
        <TraitRow label="FEJL" text={character.flaw} />
      </div>
    </div>
  )
}

function Emblem({ character, pushToBottom = true }: { character: Character; pushToBottom?: boolean }) {
  const Icon = getEmblemIcon(character)
  return (
    <div style={{ display: 'flex', justifyContent: 'center', marginTop: pushToBottom ? 'auto' : 16, paddingBottom: 12, paddingTop: 14 }}>
      <div style={{
        position: 'relative', width: 88, height: 88, borderRadius: '50%',
        display: 'grid', placeItems: 'center',
        background: [
          'radial-gradient(circle at 34% 28%, rgba(255,226,166,0.45) 0%, transparent 38%)',
          'radial-gradient(circle at 50% 56%, #d8b774 0%, #bd914d 42%, #7b4b1d 100%)',
        ].join(','),
        border: '2px solid rgba(46,22,5,0.82)',
        boxShadow: 'inset 0 2px 9px rgba(255,222,150,0.20), inset 0 -6px 18px rgba(0,0,0,0.55), 0 6px 24px rgba(0,0,0,0.95)',
      }}>
        {/* Decorative concentric rings — gives the engraved wax-seal feel */}
        <div style={{ position: 'absolute', inset: 6, borderRadius: '50%', border: '1px solid rgba(48,23,7,0.48)' }} />
        <div style={{ position: 'absolute', inset: 12, borderRadius: '50%', border: '1px solid rgba(48,23,7,0.28)' }} />
        <div style={{ position: 'absolute', inset: 18, borderRadius: '50%', border: '0.6px dashed rgba(48,23,7,0.22)' }} />
        <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', backgroundImage: NOISE_PARCH, mixBlendMode: 'multiply', opacity: 0.55 }} />
        <Icon size={38} strokeWidth={1.25} style={{ color: '#241003', filter: 'drop-shadow(0 1px 0 rgba(255,216,142,0.22))' }} />
      </div>
    </div>
  )
}

interface Props { character: Character | null; isGenerating: boolean; layout?: 'panel' | 'stacked' }

export default function CharacterSheet({ character, isGenerating, layout = 'panel' }: Props) {
  const isStacked = layout === 'stacked'
  if (isGenerating || !character) {
    return (
      <div
        className={isStacked ? 'w-full py-12 flex flex-col items-center justify-center gap-3' : 'h-full flex flex-col items-center justify-center gap-3'}
        style={{ background: PANEL_BG }}
      >
        <Compass size={34} style={{ color: 'rgba(201,168,76,0.18)' }} />
        <div className="font-cinzel text-xs tracking-widest animate-pulse" style={{ color: 'rgba(201,168,76,0.38)' }}>
          {isGenerating ? 'Konsulterer skæbnen…' : 'Generér en karakter'}
        </div>
      </div>
    )
  }

  return (
    <motion.div key={character.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.45 }} className={isStacked ? 'w-full' : 'h-full overflow-hidden'} style={{ position: 'relative', background: PANEL_BG }}>
      <div style={{ position: 'absolute', inset: 0, backgroundImage: `${NOISE_DARK}, ${FIBERS}`, backgroundSize: '220px 220px, 500px 260px', opacity: 0.92, pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', background: [
        'linear-gradient(to right, rgba(255,220,150,0.04), transparent 28%)',
        'radial-gradient(ellipse at 50% 0%, transparent 35%, rgba(0,0,0,0.28) 100%)',
        'radial-gradient(ellipse at 50% 100%, transparent 42%, rgba(0,0,0,0.42) 100%)',
      ].join(',') }} />

      <div style={{ position: 'relative', zIndex: 2, height: isStacked ? 'auto' : '100%', display: 'flex', flexDirection: 'column', padding: isStacked ? '20px 20px 16px' : '17px 15px 10px 15px' }}>
        <div style={{ textAlign: 'center', paddingTop: 2 }}>
          <h1 className="font-cinzel-decorative uppercase" style={{ color: '#efe0bd', textShadow: '0 1px 9px rgba(0,0,0,0.96)', fontWeight: 900, fontSize: scaleName(character.name), letterSpacing: '0.045em', lineHeight: 0.96, wordBreak: 'break-word' }}>
            {character.name}
          </h1>
          {(() => {
            const sub = scaleSubtitle(character.species, character.characterClass)
            return (
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, justifyContent: 'center', marginTop: 7 }}>
                <span style={{ width: sub.lineWidth, height: 1, background: 'rgba(201,168,76,0.43)', flexShrink: 0 }} />
                <p className="font-cinzel" style={{ color: 'rgba(211,181,113,0.58)', letterSpacing: sub.letterSpacing, fontSize: sub.fontSize, margin: 0, whiteSpace: 'nowrap' }}>
                  {character.species} · {character.characterClass}
                </p>
                <span style={{ width: sub.lineWidth, height: 1, background: 'rgba(201,168,76,0.43)', flexShrink: 0 }} />
              </div>
            )
          })()}
        </div>

        <FramedInfo character={character} />
        <AbilityBox character={character} />

        <TraitsPanel character={character} />

        {character.companion && (
          <div style={{ marginTop: 16 }}>
            <Rule />
            <p className="font-cinzel" style={{ color: 'rgba(201,168,76,0.37)', fontSize: 'clamp(0.45rem, 1vw, 0.58rem)', letterSpacing: '0.14em', marginBottom: 3 }}>LEDSAGER</p>
            <p className="font-crimson italic" style={{ color: '#d7c28c', fontSize: 'clamp(0.55rem, 1.17vw, 0.7rem)', lineHeight: 1.34, margin: 0 }}>{character.companion}</p>
          </div>
        )}

        <Emblem character={character} pushToBottom={!isStacked} />
      </div>
    </motion.div>
  )
}

'use client'

import { forwardRef } from 'react'
import { motion } from 'framer-motion'
import CharacterSheet from './CharacterSheet'
import PortraitPanel from './PortraitPanel'
import type { Character } from '@/lib/types'

// ─── Torn-parchment right edge ────────────────────────────────────────────────
// Very subtle: 97–100 % variation (~6–8 px on a 217 px panel).
// Reads as aged paper, not a saw-tooth.
const TORN_PATH = [
  '0% 0%', '97% 0%',
  '98.5% 4%',   '97%   8%',
  '99.5% 13%',  '97.5% 18%',
  '100%  23%',  '98%   27%',
  '97%   32%',  '99%   37%',
  '98.5% 42%',  '97%   46%',
  '100%  51%',  '98%   56%',
  '97.5% 61%',  '99.5% 66%',
  '97%   71%',  '98.5% 76%',
  '100%  80%',  '97.5% 85%',
  '99%   89%',  '97%   93%',
  '98.5% 97%',  '100%  100%',
  '0% 100%',
].join(', ')

// ─── Global film grain ────────────────────────────────────────────────────────
const GLOBAL_GRAIN = `url("data:image/svg+xml,%3Csvg viewBox='0 0 512 512' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.68' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23g)' opacity='0.06'/%3E%3C/svg%3E")`

interface Props {
  character: Character | null
  imageUrl: string | null
  isGenerating: boolean
  isLoadingImage: boolean
  onImageLoad: () => void
  onZoom: () => void
}

const CharacterCard = forwardRef<HTMLDivElement, Props>(function CharacterCard(
  { character, imageUrl, isGenerating, isLoadingImage, onImageLoad, onZoom },
  ref
) {
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      className="w-full"
      style={{
        position: 'relative',
        maxWidth: 700,
        aspectRatio: '3 / 4',   // 700×933 px — fits viewport, image crops cleanly
        overflow: 'hidden',
        background: '#0a0806',
        boxShadow: [
          '0 0 0 1px rgba(201,168,76,0.22)',
          '0 12px 60px rgba(0,0,0,0.95)',
          '0 0 100px rgba(0,0,0,0.7)',
        ].join(','),
      }}
    >
      {/* ── Full-bleed portrait — object-right ensures character (right side) always shows ── */}
      <div style={{ position: 'absolute', inset: 0, zIndex: 1 }}>
        <PortraitPanel
          key={imageUrl ?? 'empty'}
          character={character}
          imageUrl={imageUrl}
          isLoadingImage={isLoadingImage}
          onImageLoad={onImageLoad}
          onZoom={onZoom}
        />
      </div>

      {/* ── Left blend — darkens portrait left edge for smooth merge with parchment ── */}
      <div style={{
        position: 'absolute', top: 0, left: 0,
        width: '55%', height: '100%',
        background: 'linear-gradient(to right, rgba(7,4,1,0.94) 0%, rgba(7,4,1,0.62) 28%, rgba(7,4,1,0.16) 65%, transparent 100%)',
        zIndex: 5, pointerEvents: 'none',
      }} />

      {/* ── Parchment panel — subtle torn right edge ──────────────────────────── */}
      <div style={{
        position: 'absolute', top: 0, left: 0,
        width: '31%', height: '100%',
        zIndex: 10,
        clipPath: `polygon(${TORN_PATH})`,
        // Soft shadow only — not tracing the torn edge too harshly
        filter: 'drop-shadow(3px 0 8px rgba(0,0,0,0.55))',
      }}>
        <CharacterSheet character={character} isGenerating={isGenerating} />
      </div>

      {/* ── Bottom appearance plaque ──────────────────────────────────────────── */}
      {character && !isGenerating && (
        <div style={{
          position: 'absolute', bottom: 0, left: '29%', right: 0, zIndex: 8,
          padding: '44px 18px 14px',
          background: 'linear-gradient(to top, rgba(0,0,0,0.94) 0%, rgba(0,0,0,0.62) 55%, transparent 100%)',
          pointerEvents: 'none',
        }}>
          <p className="font-cinzel text-center leading-snug" style={{
            fontSize: 'clamp(0.44rem, 1.05vw, 0.62rem)',
            color: 'rgba(201,168,76,0.68)',
            letterSpacing: '0.06em',
          }}>
            <span style={{ color: 'rgba(201,168,76,0.35)' }}>Udseende · </span>
            {character.appearance}
          </p>
        </div>
      )}

      {/* ── Outer gold frame ──────────────────────────────────────────────────── */}
      <div style={{
        position: 'absolute', inset: 0, zIndex: 20, pointerEvents: 'none',
        border: '1px solid rgba(201,168,76,0.18)',
        boxShadow: 'inset 0 0 60px rgba(0,0,0,0.22)',
      }} />

      {/* ── Film grain — printed sourcebook texture ───────────────────────────── */}
      <div style={{
        position: 'absolute', inset: 0, zIndex: 22, pointerEvents: 'none',
        backgroundImage: GLOBAL_GRAIN, backgroundSize: '512px 512px',
        mixBlendMode: 'overlay', opacity: 0.55,
      }} />

      {/* ── Perimeter vignette + chromatic dirt ───────────────────────────────── */}
      <div style={{
        position: 'absolute', inset: 0, zIndex: 23, pointerEvents: 'none',
        background: [
          'radial-gradient(ellipse at 12% 8%,  rgba(90,44,6,0.09)  0%, transparent 38%)',
          'radial-gradient(ellipse at 88% 92%, rgba(6,5,16,0.08)   0%, transparent 36%)',
          'radial-gradient(ellipse at 50% 50%, transparent 28%, rgba(0,0,0,0.18) 75%, rgba(0,0,0,0.44) 100%)',
        ].join(','),
      }} />
    </motion.div>
  )
})

export default CharacterCard

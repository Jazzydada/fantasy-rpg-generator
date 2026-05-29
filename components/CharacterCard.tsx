'use client'

import { forwardRef, memo } from 'react'
import { motion } from 'framer-motion'
import CharacterSheet from './CharacterSheet'
import PortraitPanel from './PortraitPanel'
import type { Character } from '@/lib/types'

// ─── SVG/CSS constants ───────────────────────────────────────────────────────
const GLOBAL_GRAIN = `url("data:image/svg+xml,%3Csvg viewBox='0 0 512 512' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.72' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23g)' opacity='0.07'/%3E%3C/svg%3E")`

const RAGGED_EDGE = `url("data:image/svg+xml,%3Csvg preserveAspectRatio='none' viewBox='0 0 54 1000' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.055 0.32' numOctaves='4' seed='8'/%3E%3CfeDisplacementMap in='SourceGraphic' scale='12'/%3E%3C/filter%3E%3Cpath filter='url(%23n)' fill='%230c0904' d='M0 0 C20 18 13 38 28 61 C40 82 11 97 30 124 C45 145 17 166 31 191 C47 219 15 238 27 269 C39 299 12 326 30 358 C43 384 18 416 29 449 C42 486 13 510 31 548 C45 584 17 612 29 645 C40 681 10 707 30 742 C45 772 17 802 31 836 C45 873 12 904 29 938 C39 963 21 982 38 1000 L0 1000 Z'/%3E%3C/svg%3E")`

const SHADOW = [
  '0 0 0 1px rgba(201,168,76,0.28)',
  '0 18px 70px rgba(0,0,0,0.95)',
  '0 0 110px rgba(0,0,0,0.72)',
].join(',')

const VIGNETTE = [
  'radial-gradient(ellipse at 10% 5%, rgba(96,52,12,0.08) 0%, transparent 38%)',
  'radial-gradient(ellipse at 92% 94%, rgba(0,0,0,0.12) 0%, transparent 36%)',
  'radial-gradient(ellipse at 50% 50%, transparent 34%, rgba(0,0,0,0.17) 76%, rgba(0,0,0,0.44) 100%)',
].join(',')

// ─── Reusable overlay primitives (no per-render style-object churn) ─────────
const grainStyle: React.CSSProperties = {
  position: 'absolute', inset: 0, pointerEvents: 'none',
  backgroundImage: GLOBAL_GRAIN, backgroundSize: '512px 512px',
  mixBlendMode: 'overlay', opacity: 0.58,
}
const vignetteStyle: React.CSSProperties = {
  position: 'absolute', inset: 0, pointerEvents: 'none', background: VIGNETTE,
}
const borderStyle: React.CSSProperties = {
  position: 'absolute', inset: 0, pointerEvents: 'none',
  border: '1px solid rgba(201,168,76,0.24)',
  boxShadow: 'inset 0 0 80px rgba(0,0,0,0.22)',
}

function GrainOverlay({ zIndex }: { zIndex: number }) {
  return <div style={{ ...grainStyle, zIndex }} />
}
function VignetteOverlay({ zIndex }: { zIndex: number }) {
  return <div style={{ ...vignetteStyle, zIndex }} />
}
function CardBorder({ zIndex }: { zIndex: number }) {
  return <div style={{ ...borderStyle, zIndex }} />
}

const appearanceLabelStyle: React.CSSProperties = { color: 'rgba(201,168,76,0.45)' }
const appearanceTextStyle: React.CSSProperties = {
  fontSize: 'clamp(0.46rem, 1vw, 0.62rem)',
  color: 'rgba(218,195,145,0.78)',
  letterSpacing: '0.055em',
}
function AppearanceLine({ text }: { text: string }) {
  return (
    <p className="font-cinzel text-center leading-snug" style={appearanceTextStyle}>
      <span style={appearanceLabelStyle}>Udseende: </span>
      {text}
    </p>
  )
}

interface Props {
  character: Character | null
  imageUrl: string | null
  isGenerating: boolean
  isLoadingImage: boolean
  imageStartedAt: number | null
  quality: 'fast' | 'high'
  onImageLoad: () => void
  onZoom: () => void
}

// NOTE: Both layouts are rendered; CSS hides the inactive one at the breakpoint.
// Yes, this means PortraitPanel mounts twice and both fire the img preloader,
// but modern browsers coalesce in-flight requests for the same URL, and our
// proxy sets `Cache-Control: immutable` so the second hit is cache-only.
// The benefit is zero hydration mismatch and no flash-of-wrong-layout on
// first paint — a worthwhile trade for a character generator.
const CharacterCard = forwardRef<HTMLDivElement, Props>(function CharacterCard(
  { character, imageUrl, isGenerating, isLoadingImage, imageStartedAt, quality, onImageLoad, onZoom },
  ref,
) {
  const portraitProps = {
    character, imageUrl, isLoadingImage, imageStartedAt, quality, onImageLoad, onZoom,
  }

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: 'easeOut' }}
      className="w-full"
      style={{ position: 'relative', maxWidth: 760 }}
    >

      {/* ── MOBILE layout (< md) ─────────────────────────────────────────── */}
      <div
        className="md:hidden"
        style={{ position: 'relative', background: '#0a0806', boxShadow: SHADOW, overflow: 'hidden' }}
      >
        <div style={{ position: 'relative', aspectRatio: '3 / 4', overflow: 'hidden' }}>
          <PortraitPanel key={imageUrl ?? 'empty'} {...portraitProps} />
          <GrainOverlay zIndex={22} />
          <VignetteOverlay zIndex={23} />
        </div>

        {character && !isGenerating && (
          <div style={{
            padding: '9px 20px 10px',
            background: 'rgba(8,5,2,0.95)',
            borderTop: '1px solid rgba(201,168,76,0.18)',
            borderBottom: '1px solid rgba(201,168,76,0.18)',
          }}>
            <AppearanceLine text={character.appearance} />
          </div>
        )}

        <CharacterSheet character={character} isGenerating={isGenerating} layout="stacked" />

        <CardBorder zIndex={30} />
      </div>

      {/* ── DESKTOP layout (≥ md) ────────────────────────────────────────── */}
      <div
        className="hidden md:block"
        style={{
          position: 'relative',
          aspectRatio: '4 / 5',
          overflow: 'hidden',
          background: '#0a0806',
          boxShadow: SHADOW,
        }}
      >
        <div style={{ position: 'absolute', inset: 0, zIndex: 1 }}>
          <PortraitPanel key={imageUrl ?? 'empty'} {...portraitProps} />
        </div>

        {/* Shadow under the sheet area so generated art behaves like background art */}
        <div style={{
          position: 'absolute', top: 0, left: 0, width: '49%', height: '100%',
          zIndex: 5, pointerEvents: 'none',
          background: 'linear-gradient(to right, rgba(4,3,1,0.92) 0%, rgba(4,3,1,0.74) 37%, rgba(4,3,1,0.16) 82%, transparent 100%)',
        }} />

        {/* Left printed sheet */}
        <div style={{
          position: 'absolute', top: 0, left: 0, width: '32.5%', height: '100%',
          zIndex: 10,
          filter: 'drop-shadow(7px 0 12px rgba(0,0,0,0.55))',
        }}>
          <CharacterSheet character={character} isGenerating={isGenerating} />
        </div>

        {/* Organic torn transition */}
        <div aria-hidden style={{
          position: 'absolute', top: -2, bottom: -2, left: '30.2%', width: '5.2%',
          zIndex: 11, pointerEvents: 'none',
          backgroundImage: RAGGED_EDGE,
          backgroundRepeat: 'no-repeat',
          backgroundSize: '100% 100%',
          opacity: 0.96,
        }} />

        {/* Bottom appearance plaque */}
        {character && !isGenerating && (
          <div style={{
            position: 'absolute', bottom: 0, left: '32.5%', right: 0,
            zIndex: 8, padding: '54px 22px 15px',
            background: 'linear-gradient(to top, rgba(0,0,0,0.94) 0%, rgba(0,0,0,0.58) 54%, transparent 100%)',
            pointerEvents: 'none',
          }}>
            <div style={{
              width: '72%', margin: '0 auto',
              border: '1px solid rgba(201,168,76,0.18)',
              background: 'rgba(8,5,2,0.52)',
              padding: '4px 10px 5px',
              boxShadow: 'inset 0 0 12px rgba(0,0,0,0.45)',
            }}>
              <AppearanceLine text={character.appearance} />
            </div>
          </div>
        )}

        <CardBorder zIndex={20} />
        <GrainOverlay zIndex={22} />
        <VignetteOverlay zIndex={23} />
      </div>

    </motion.div>
  )
})

export default memo(CharacterCard)

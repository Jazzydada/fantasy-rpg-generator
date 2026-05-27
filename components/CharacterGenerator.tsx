'use client'

import { useState, useRef, useCallback } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import type { Character } from '@/lib/types'
import { generateCharacter } from '@/lib/generator'
import { getPollinationsUrl, getCachedImageUrl, cacheImageUrl, makeCacheKey } from '@/lib/imagePrompt'
import { saveCharacter, deleteCharacter, loadSavedCharacters } from '@/lib/storage'
import ParticleBackground from './ParticleBackground'
import ControlBar from './ControlBar'
import CharacterCard from './CharacterCard'
import SavedCharactersPanel from './SavedCharactersPanel'
import PortraitZoomModal from './PortraitZoomModal'

export default function CharacterGenerator() {
  const [character, setCharacter] = useState<Character | null>(null)
  const [imageUrl, setImageUrl] = useState<string | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [isLoadingImage, setIsLoadingImage] = useState(false)
  const [showSaved, setShowSaved] = useState(false)
  const [showZoom, setShowZoom] = useState(false)
  const [exportingPng, setExportingPng] = useState(false)
  const [exportingPdf, setExportingPdf] = useState(false)
  const [savedCharacters, setSavedCharacters] = useState<Character[]>(() => loadSavedCharacters())
  const [saveFlash, setSaveFlash] = useState(false)
  const [quality, setQuality] = useState<'fast' | 'high'>('fast')
  const cardRef = useRef<HTMLDivElement>(null)
  // Stores the { key, url } of the currently-loading image so we can commit it
  // to the module-level cache once it successfully loads.
  const pendingCache = useRef<{ key: string; url: string } | null>(null)

  // Stable callback — caches the URL on successful load then clears loading state.
  const handleImageLoad = useCallback(() => {
    if (pendingCache.current) {
      cacheImageUrl(pendingCache.current.key, pendingCache.current.url)
      pendingCache.current = null
    }
    setIsLoadingImage(false)
  }, [])

  const handleGenerate = useCallback(async () => {
    if (isGenerating) return
    setIsGenerating(true)
    await new Promise(r => setTimeout(r, 180))
    const newChar = generateCharacter()
    setCharacter(newChar)
    setIsGenerating(false)

    // Check cache first — reuse the same portrait if we already loaded it.
    const cacheKey = makeCacheKey(newChar.imagePrompt, quality)
    const cached = getCachedImageUrl(cacheKey)
    if (cached) {
      setImageUrl(cached)
      setIsLoadingImage(false)
    } else {
      setIsLoadingImage(true)
      setImageUrl(null)
      setTimeout(() => {
        const url = getPollinationsUrl(newChar.imagePrompt, quality)
        pendingCache.current = { key: cacheKey, url }
        setImageUrl(url)
      }, 50)
    }
  }, [isGenerating, quality])

  const handleRegenerateImage = useCallback(() => {
    if (!character || isLoadingImage) return
    // "Nyt portræt" always fetches a fresh image (new seed) — no cache check.
    setIsLoadingImage(true)
    setImageUrl(null)
    setTimeout(() => {
      const url = getPollinationsUrl(character.imagePrompt, quality)
      pendingCache.current = { key: makeCacheKey(character.imagePrompt, quality), url }
      setImageUrl(url)
    }, 50)
  }, [character, isLoadingImage, quality])

  const handleExportPng = useCallback(async () => {
    if (!cardRef.current || !character || exportingPng) return
    setExportingPng(true)
    try {
      const html2canvas = (await import('html2canvas')).default
      const canvas = await html2canvas(cardRef.current, {
        scale: 2, backgroundColor: '#0d0b07', useCORS: true, allowTaint: false, logging: false,
      })
      const link = document.createElement('a')
      link.download = `${character.name.replace(/\s+/g, '-').toLowerCase()}-karakterkort.png`
      link.href = canvas.toDataURL('image/png')
      link.click()
    } catch (err) {
      console.error('PNG eksport fejlede:', err)
    } finally {
      setExportingPng(false)
    }
  }, [character, exportingPng])

  const handleExportPdf = useCallback(async () => {
    if (!cardRef.current || !character || exportingPdf) return
    setExportingPdf(true)
    try {
      const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
        import('html2canvas'),
        import('jspdf'),
      ])
      const canvas = await html2canvas(cardRef.current, {
        scale: 2, backgroundColor: '#0d0b07', useCORS: true, allowTaint: false, logging: false,
      })
      const imgData = canvas.toDataURL('image/png')
      const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' })
      const pw = pdf.internal.pageSize.getWidth()
      const ph = pdf.internal.pageSize.getHeight()
      const ratio = Math.min(pw / canvas.width, ph / canvas.height)
      const iw = canvas.width * ratio
      const ih = canvas.height * ratio
      pdf.addImage(imgData, 'PNG', (pw - iw) / 2, (ph - ih) / 2, iw, ih)
      pdf.save(`${character.name.replace(/\s+/g, '-').toLowerCase()}-karakterkort.pdf`)
    } catch (err) {
      console.error('PDF eksport fejlede:', err)
    } finally {
      setExportingPdf(false)
    }
  }, [character, exportingPdf])

  const handleSave = useCallback(() => {
    if (!character) return
    const updated = saveCharacter({ ...character, imageUrl: imageUrl ?? undefined })
    setSavedCharacters(updated)
    setSaveFlash(true)
    setTimeout(() => setSaveFlash(false), 1400)
  }, [character, imageUrl])

  const handleDelete = useCallback((id: string) => {
    setSavedCharacters(deleteCharacter(id))
  }, [])

  const handleLoad = useCallback((char: Character) => {
    setCharacter(char)
    setImageUrl(char.imageUrl ?? null)
    setIsLoadingImage(!!char.imageUrl === false) // loading only if there's no saved URL
    setShowSaved(false)
  }, [])

  return (
    <div className="relative min-h-screen overflow-x-hidden" style={{ background: '#0d0b07' }}>
      <ParticleBackground />

      {/* Top atmosphere */}
      <div className="absolute top-0 inset-x-0 h-72 pointer-events-none" style={{
        background: 'radial-gradient(ellipse at 50% -10%, rgba(201,168,76,0.07) 0%, transparent 65%)',
        zIndex: 1,
      }} />

      <div className="relative z-10 flex flex-col min-h-screen">

        {/* ── Header ─────────────────────────────────────────────────────── */}
        <header className="pt-8 pb-1 text-center px-4">
          <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9 }}>
            <div className="flex items-center justify-center gap-4 mb-3">
              <div className="h-px w-16 md:w-28" style={{ background: 'linear-gradient(to right, transparent, rgba(201,168,76,0.45))' }} />
              <span className="font-cinzel text-xs" style={{ color: 'rgba(201,168,76,0.45)', letterSpacing: '0.2em' }}>⚔ ✦ ⚔</span>
              <div className="h-px w-16 md:w-28" style={{ background: 'linear-gradient(to left, transparent, rgba(201,168,76,0.45))' }} />
            </div>

            <h1
              className="font-cinzel-decorative font-bold uppercase"
              style={{
                fontSize: 'clamp(1.1rem, 4vw, 2rem)',
                color: '#d4af37',
                textShadow: '0 0 40px rgba(201,168,76,0.25), 0 2px 4px rgba(0,0,0,0.9)',
                letterSpacing: '0.18em',
              }}
            >
              Heltenes Krønike
            </h1>
            <p className="font-crimson italic mt-1 tracking-wide" style={{ fontSize: '0.85rem', color: 'rgba(201,168,76,0.38)' }}>
              Fantasi Karaktergenerator
            </p>

            <div className="flex items-center justify-center gap-4 mt-3">
              <div className="h-px w-20 md:w-36" style={{ background: 'linear-gradient(to right, transparent, rgba(201,168,76,0.25))' }} />
              <span className="font-cinzel text-xs" style={{ color: 'rgba(201,168,76,0.25)' }}>✦</span>
              <div className="h-px w-20 md:w-36" style={{ background: 'linear-gradient(to left, transparent, rgba(201,168,76,0.25))' }} />
            </div>
          </motion.div>
        </header>

        {/* ── Save flash notification ─────────────────────────────────────── */}
        <AnimatePresence>
          {saveFlash && (
            <motion.div
              initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }}
              className="fixed top-4 left-1/2 -translate-x-1/2 z-50 px-4 py-2"
              style={{ background: 'rgba(13,11,7,0.97)', border: '1px solid rgba(201,168,76,0.45)', boxShadow: '0 0 20px rgba(201,168,76,0.15)' }}
            >
              <span className="font-cinzel tracking-widest" style={{ fontSize: '0.65rem', color: '#d4af37' }}>
                ✦ Karakter gemt
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Controls ─────────────────────────────────────────────────────── */}
        <ControlBar
          onGenerate={handleGenerate}
          onRegenerateImage={handleRegenerateImage}
          onExport={handleExportPng}
          onExportPdf={handleExportPdf}
          onSave={handleSave}
          onShowSaved={() => setShowSaved(true)}
          isGenerating={isGenerating}
          isLoadingImage={isLoadingImage}
          exportingPng={exportingPng}
          exportingPdf={exportingPdf}
          hasCharacter={!!character}
          savedCount={savedCharacters.length}
          quality={quality}
          onQualityChange={setQuality}
        />

        {/* ── Card ─────────────────────────────────────────────────────────── */}
        <main className="flex-1 flex items-start justify-center px-4 pb-10">
          <CharacterCard
            ref={cardRef}
            character={character}
            imageUrl={imageUrl}
            isGenerating={isGenerating}
            isLoadingImage={isLoadingImage}
            onImageLoad={handleImageLoad}
            onZoom={() => setShowZoom(true)}
          />
        </main>

        {/* ── Footer ─────────────────────────────────────────────────────────── */}
        <footer className="py-4 text-center">
          <p className="font-cinzel uppercase tracking-widest" style={{ fontSize: '0.5rem', color: 'rgba(201,168,76,0.15)' }}>
            Portrætter genereret af Pollinations.ai · Kan tage op til 30 sekunder
          </p>
        </footer>
      </div>

      {/* ── Saved panel ───────────────────────────────────────────────────── */}
      <AnimatePresence>
        {showSaved && (
          <SavedCharactersPanel
            characters={savedCharacters}
            onLoad={handleLoad}
            onDelete={handleDelete}
            onClose={() => setShowSaved(false)}
          />
        )}
      </AnimatePresence>

      {/* ── Zoom modal ────────────────────────────────────────────────────── */}
      <AnimatePresence>
        {showZoom && character && imageUrl && (
          <PortraitZoomModal character={character} imageUrl={imageUrl} onClose={() => setShowZoom(false)} />
        )}
      </AnimatePresence>
    </div>
  )
}

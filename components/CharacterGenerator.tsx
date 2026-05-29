'use client'

import { useState, useRef, useCallback } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import type { Character } from '@/lib/types'
import { generateCharacter } from '@/lib/generator'
import {
  generateImagePrompt,
  generateOpenAIPrompt,
  getPollinationsUrl,
  getCachedImageUrl,
  cacheImageUrl,
  makeCacheKey,
  type PromptInput,
} from '@/lib/imagePrompt'
import { saveCharacter, deleteCharacter, loadSavedCharacters } from '@/lib/storage'
import ParticleBackground from './ParticleBackground'
import ControlBar from './ControlBar'
import CharacterCard from './CharacterCard'
import SavedCharactersPanel from './SavedCharactersPanel'
import PortraitZoomModal from './PortraitZoomModal'

// Build the PromptInput from a generated Character
function toPromptInput(char: Character): PromptInput {
  return {
    name:           char.name,
    species:        char.species,
    characterClass: char.characterClass,
    background:     char.background,
    alignment:      char.alignment,
    appearance:     char.appearance,
    inventoryItem:  char.inventoryItem,
    artStyle:       char.artStyle,
  }
}

// ─── OpenAI image generation ─────────────────────────────────────────────────
// Calls our /api/portrait POST endpoint which proxies to DALL-E 3.
// Returns the CDN URL of the generated image.
async function fetchOpenAIImage(prompt: string): Promise<string> {
  const res = await fetch('/api/portrait', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt, provider: 'openai' }),
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({})) as Record<string, unknown>
    throw new Error((body.error as string) ?? `HTTP ${res.status}`)
  }
  const data = await res.json() as { url: string }
  return data.url
}

export default function CharacterGenerator() {
  const [character,      setCharacter]      = useState<Character | null>(null)
  const [imageUrl,       setImageUrl]       = useState<string | null>(null)
  const [isGenerating,   setIsGenerating]   = useState(false)
  const [isLoadingImage, setIsLoadingImage] = useState(false)
  const [imageStartedAt, setImageStartedAt] = useState<number | null>(null)
  const [imageError,     setImageError]     = useState<string | null>(null)
  const [exportMessage,  setExportMessage]  = useState<string | null>(null)
  const [showSaved,      setShowSaved]      = useState(false)
  const [showZoom,       setShowZoom]       = useState(false)
  const [exportingPng,   setExportingPng]   = useState(false)
  const [exportingPdf,   setExportingPdf]   = useState(false)
  const [savedCharacters, setSavedCharacters] = useState<Character[]>(() => loadSavedCharacters())
  const [saveFlash,      setSaveFlash]      = useState(false)
  const [quality,        setQuality]        = useState<'fast' | 'high'>('fast')

  const cardRef      = useRef<HTMLDivElement>(null)
  const pendingCache = useRef<{ key: string; url: string } | null>(null)

  // Committed on successful Pollinations image load
  const handleImageLoad = useCallback(() => {
    if (pendingCache.current) {
      cacheImageUrl(pendingCache.current.key, pendingCache.current.url)
      pendingCache.current = null
    }
    setIsLoadingImage(false)
    setImageStartedAt(null)
    setImageError(null)
  }, [])

  // ─── Trigger image for a given character ─────────────────────────────────
  const triggerImage = useCallback(async (char: Character, q: 'fast' | 'high', forceNew = false) => {
    setIsLoadingImage(true)
    setImageStartedAt(Date.now())
    // Keep the old portrait visible until the new one is ready, but remount the loader/preloader.
    // This makes long image generations feel intentional instead of broken.
    setImageError(null)

    if (q === 'high') {
      // ── OpenAI DALL-E 3 path ──────────────────────────────────────────
      try {
        const prompt = generateOpenAIPrompt(toPromptInput(char))
        const url    = await fetchOpenAIImage(prompt)
        setImageUrl(url)
        setIsLoadingImage(false)
        setImageStartedAt(null)
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Fejl'
        console.error('[OpenAI portrait]', msg)
        setImageError(msg)
        setIsLoadingImage(false)
        setImageStartedAt(null)
      }
    } else {
      // ── Pollinations path (Sana model) ────────────────────────────────
      const cacheKey = makeCacheKey(char.imagePrompt, q)
      const cached   = forceNew ? undefined : getCachedImageUrl(cacheKey)
      if (cached) {
        setImageUrl(cached)
        setIsLoadingImage(false)
        setImageStartedAt(null)
        return
      }
      // Small delay so the loading animation renders before the URL sets
      setTimeout(() => {
        const url = getPollinationsUrl(char.imagePrompt, q, forceNew, char.name)
        pendingCache.current = { key: cacheKey, url }
        setImageUrl(url)
      }, 50)
    }
  }, [])

  const handleGenerate = useCallback(async () => {
    if (isGenerating) return
    setIsGenerating(true)
    await new Promise(r => setTimeout(r, 180))
    const newChar = generateCharacter()
    // Attach the Pollinations prompt to the character (used for cache key + fast mode)
    newChar.imagePrompt = generateImagePrompt(toPromptInput(newChar))
    setCharacter(newChar)
    setIsGenerating(false)
    await triggerImage(newChar, quality)
  }, [isGenerating, quality, triggerImage])

  const handleRegenerateImage = useCallback(async () => {
    if (!character || isLoadingImage) return
    await triggerImage(character, quality, true)
  }, [character, isLoadingImage, quality, triggerImage])

  const handleExportPng = useCallback(async () => {
    if (!cardRef.current || !character || exportingPng) return
    if (isLoadingImage) {
      setExportMessage('Vent til portrættet er færdigt før PNG eksport')
      setTimeout(() => setExportMessage(null), 2600)
      return
    }
    setExportingPng(true)
    try {
      const html2canvas = (await import('html2canvas')).default
      const canvas = await html2canvas(cardRef.current, {
        scale: 2,
        backgroundColor: '#0d0b07',
        useCORS: true,
        allowTaint: false,
        imageTimeout: 30_000,
        logging: false,
      })
      const link = document.createElement('a')
      link.download = `${character.name.replace(/\s+/g, '-').toLowerCase()}-karakterkort.png`
      link.href = canvas.toDataURL('image/png')
      link.click()
      setExportMessage('PNG gemt')
      setTimeout(() => setExportMessage(null), 1800)
    } catch (err) {
      console.error('PNG eksport fejlede:', err)
      setExportMessage('PNG eksport fejlede — prøv igen')
      setTimeout(() => setExportMessage(null), 3200)
    } finally {
      setExportingPng(false)
    }
  }, [character, exportingPng, isLoadingImage])

  const handleExportPdf = useCallback(async () => {
    if (!cardRef.current || !character || exportingPdf) return
    if (isLoadingImage) {
      setExportMessage('Vent til portrættet er færdigt før PDF eksport')
      setTimeout(() => setExportMessage(null), 2600)
      return
    }
    setExportingPdf(true)
    try {
      const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
        import('html2canvas'),
        import('jspdf'),
      ])
      const canvas = await html2canvas(cardRef.current, {
        scale: 2,
        backgroundColor: '#0d0b07',
        useCORS: true,
        allowTaint: false,
        imageTimeout: 30_000,
        logging: false,
      })
      const imgData = canvas.toDataURL('image/png')
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
      const pw = pdf.internal.pageSize.getWidth()
      const ph = pdf.internal.pageSize.getHeight()
      const ratio = Math.min(pw / canvas.width, ph / canvas.height)
      const iw = canvas.width * ratio
      const ih = canvas.height * ratio
      pdf.addImage(imgData, 'PNG', (pw - iw) / 2, (ph - ih) / 2, iw, ih)
      pdf.save(`${character.name.replace(/\s+/g, '-').toLowerCase()}-karakterkort.pdf`)
      setExportMessage('PDF gemt')
      setTimeout(() => setExportMessage(null), 1800)
    } catch (err) {
      console.error('PDF eksport fejlede:', err)
      setExportMessage('PDF eksport fejlede — prøv igen')
      setTimeout(() => setExportMessage(null), 3200)
    } finally {
      setExportingPdf(false)
    }
  }, [character, exportingPdf, isLoadingImage])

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
    setIsLoadingImage(false)
    setShowSaved(false)
  }, [])

  // Stable identity callbacks for child memo to work correctly
  const handleShowSaved   = useCallback(() => setShowSaved(true),   [])
  const handleHideSaved   = useCallback(() => setShowSaved(false),  [])
  const handleShowZoom    = useCallback(() => setShowZoom(true),    [])
  const handleHideZoom    = useCallback(() => setShowZoom(false),   [])

  return (
    <div className="relative min-h-screen overflow-x-hidden" style={{ background: '#0d0b07' }}>
      <ParticleBackground />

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
            <h1 className="font-cinzel-decorative font-bold uppercase" style={{
              fontSize: 'clamp(1.1rem, 4vw, 2rem)',
              color: '#d4af37',
              textShadow: '0 0 40px rgba(201,168,76,0.25), 0 2px 4px rgba(0,0,0,0.9)',
              letterSpacing: '0.18em',
            }}>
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

        {/* ── Save flash ─────────────────────────────────────────────────── */}
        <AnimatePresence>
          {(saveFlash || exportMessage) && (
            <motion.div
              initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }}
              className="fixed top-4 left-1/2 -translate-x-1/2 z-50 px-4 py-2"
              style={{ background: 'rgba(13,11,7,0.97)', border: '1px solid rgba(201,168,76,0.45)', boxShadow: '0 0 20px rgba(201,168,76,0.15)' }}
            >
              <span className="font-cinzel tracking-widest" style={{ fontSize: '0.65rem', color: '#d4af37' }}>
                {exportMessage ? `✦ ${exportMessage}` : '✦ Karakter gemt'}
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Image error toast ──────────────────────────────────────────── */}
        <AnimatePresence>
          {imageError && (
            <motion.div
              initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }}
              className="fixed top-4 left-1/2 -translate-x-1/2 z-50 px-4 py-2 max-w-xs text-center"
              style={{ background: 'rgba(13,11,7,0.97)', border: '1px solid rgba(180,60,40,0.55)', boxShadow: '0 0 20px rgba(180,60,40,0.10)' }}
            >
              <span className="font-cinzel tracking-wide" style={{ fontSize: '0.6rem', color: 'rgba(220,120,100,0.9)' }}>
                OpenAI: {imageError}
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
          onShowSaved={handleShowSaved}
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
            imageStartedAt={imageStartedAt}
            quality={quality}
            onImageLoad={handleImageLoad}
            onZoom={handleShowZoom}
          />
        </main>

        {/* ── Footer ─────────────────────────────────────────────────────────── */}
        <footer className="py-4 text-center">
          <p className="font-cinzel uppercase tracking-widest" style={{ fontSize: '0.5rem', color: 'rgba(201,168,76,0.15)' }}>
            Portrætter: Pollinations.ai (hurtig) · OpenAI DALL-E 3 (premium)
          </p>
        </footer>
      </div>

      {/* ── Saved panel ────────────────────────────────────────────────────── */}
      <AnimatePresence>
        {showSaved && (
          <SavedCharactersPanel
            characters={savedCharacters}
            onLoad={handleLoad}
            onDelete={handleDelete}
            onClose={handleHideSaved}
          />
        )}
      </AnimatePresence>

      {/* ── Zoom modal ─────────────────────────────────────────────────────── */}
      <AnimatePresence>
        {showZoom && character && imageUrl && (
          <PortraitZoomModal character={character} imageUrl={imageUrl} onClose={handleHideZoom} />
        )}
      </AnimatePresence>
    </div>
  )
}

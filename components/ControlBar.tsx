'use client'

import { memo } from 'react'
import { motion } from 'framer-motion'
import { Wand2, Image, Download, Bookmark, BookOpen, Loader2, FileText } from 'lucide-react'

interface Props {
  onGenerate: () => void
  onRegenerateImage: () => void
  onExport: () => void
  onExportPdf: () => void
  onSave: () => void
  onShowSaved: () => void
  isGenerating: boolean
  isLoadingImage: boolean
  exportingPng: boolean
  exportingPdf: boolean
  hasCharacter: boolean
  savedCount: number
  quality: 'fast' | 'high'
  onQualityChange: (q: 'fast' | 'high') => void
}

interface BtnProps {
  onClick: () => void
  disabled?: boolean
  loading?: boolean
  icon: React.ReactNode
  label: string
  primary?: boolean
  title?: string
}

function Btn({ onClick, disabled, loading, icon, label, primary, title }: BtnProps) {
  return (
    <motion.button
      whileHover={disabled ? {} : { scale: 1.04, y: -1 }}
      whileTap={disabled ? {} : { scale: 0.96 }}
      onClick={onClick}
      disabled={disabled || loading}
      title={title}
      className="relative flex items-center gap-1.5 px-3 py-1.5 font-cinzel tracking-widest uppercase transition-colors"
      style={{
        fontSize: '0.6rem',
        background: primary
          ? 'linear-gradient(135deg, rgba(201,168,76,0.18), rgba(160,110,20,0.22))'
          : 'rgba(13,11,7,0.85)',
        border: `1px solid ${primary ? 'rgba(201,168,76,0.55)' : 'rgba(201,168,76,0.2)'}`,
        color: disabled
          ? 'rgba(201,168,76,0.25)'
          : primary
            ? '#d4af37'
            : 'rgba(201,168,76,0.6)',
        boxShadow: primary && !disabled
          ? '0 0 10px rgba(201,168,76,0.1), inset 0 1px 0 rgba(201,168,76,0.08)'
          : 'none',
        cursor: disabled || loading ? 'not-allowed' : 'pointer',
        backdropFilter: 'blur(6px)',
        letterSpacing: '0.14em',
      }}
    >
      {loading
        ? <Loader2 size={11} className="animate-spin" />
        : <span style={{ opacity: 0.85 }}>{icon}</span>
      }
      <span className="hidden sm:inline">{label}</span>
    </motion.button>
  )
}

function ControlBar({
  onGenerate, onRegenerateImage, onExport, onExportPdf, onSave, onShowSaved,
  isGenerating, isLoadingImage, exportingPng, exportingPdf, hasCharacter, savedCount,
  quality, onQualityChange,
}: Props) {
  return (
    <div className="relative z-10 flex flex-wrap items-center justify-center gap-2 px-4 py-3 mb-4">
      <div className="absolute top-0 inset-x-12 h-px"
        style={{ background: 'linear-gradient(to right, transparent, rgba(201,168,76,0.18), transparent)' }} />

      <Btn onClick={onGenerate}          disabled={isLoadingImage} loading={isGenerating}    icon={<Wand2 size={11} />}    label="Generér"        primary title="Generér ny karakter" />
      <Btn onClick={onRegenerateImage}   disabled={!hasCharacter}  loading={isLoadingImage}  icon={<Image size={11} />}    label="Nyt portræt"    title="Generér nyt portræt" />

      {/* Quality toggle */}
      <div
        className="flex items-center"
        style={{
          border: '1px solid rgba(201,168,76,0.2)',
          background: 'rgba(13,11,7,0.85)',
          backdropFilter: 'blur(6px)',
          overflow: 'hidden',
        }}
      >
        {(['fast', 'high'] as const).map((q) => (
          <button
            key={q}
            onClick={() => onQualityChange(q)}
            className="px-2.5 py-1.5 font-cinzel tracking-widest uppercase transition-colors"
            style={{
              fontSize: '0.6rem',
              letterSpacing: '0.14em',
              color: quality === q ? '#d4af37' : 'rgba(201,168,76,0.35)',
              background: quality === q
                ? 'linear-gradient(135deg, rgba(201,168,76,0.18), rgba(160,110,20,0.22))'
                : 'transparent',
              borderRight: q === 'fast' ? '1px solid rgba(201,168,76,0.15)' : undefined,
              cursor: 'pointer',
            }}
            title={q === 'fast' ? 'Pollinations · Hurtig preview — figur kan stå centreret' : 'OpenAI DALL-E 3 · Premium — figur positioneres korrekt til højre · kræver OPENAI_API_KEY'}
          >
            {q === 'fast' ? 'Pollinations' : 'OpenAI'}
          </button>
        ))}
      </div>

      <Btn onClick={onExport}            disabled={!hasCharacter || isLoadingImage}  loading={exportingPng}    icon={<Download size={11} />} label="PNG"  title="Gem som PNG" />
      <Btn onClick={onExportPdf}         disabled={!hasCharacter || isLoadingImage}  loading={exportingPdf}    icon={<FileText size={11} />} label="PDF"  title="Gem som PDF" />
      <Btn onClick={onSave}              disabled={!hasCharacter}                            icon={<Bookmark size={11} />} label="Gem"            title="Gem karakter" />
      <Btn onClick={onShowSaved}                                                             icon={<BookOpen size={11} />}
        label={savedCount > 0 ? `Samling (${savedCount})` : 'Samling'} title="Vis gemte karakterer" />

      <div className="absolute bottom-0 inset-x-12 h-px"
        style={{ background: 'linear-gradient(to right, transparent, rgba(201,168,76,0.18), transparent)' }} />
    </div>
  )
}

export default memo(ControlBar)

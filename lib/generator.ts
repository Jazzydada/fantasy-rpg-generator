import {
  RACES, CLASSES, BACKGROUNDS, ALIGNMENTS, ART_STYLES,
  NAMES, PERSONALITY_TRAITS, IDEALS, BONDS, FLAWS,
  APPEARANCE_DETAILS, INVENTORY_ITEMS, COMPANIONS, ADVENTURE_HOOKS,
  CLASS_ACCENT_COLORS, CLASS_INFO, RACIAL_BONUSES,
} from './characterData'
import { generateImagePrompt } from './imagePrompt'
import type { Character, AbilityScores } from './types'

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

function roll(sides: number): number {
  return Math.floor(Math.random() * sides) + 1
}

function rollAbilityScore(): number {
  const rolls = [roll(6), roll(6), roll(6), roll(6)]
  rolls.sort((a, b) => a - b)
  rolls.shift()
  return rolls.reduce((a, b) => a + b, 0)
}

function getNameForRace(race: string): string {
  // Try exact match first, then fall back to base race
  const pool = NAMES[race] ?? NAMES['Menneske']
  return `${pick(pool.first)} ${pick(pool.last)}`
}

function getTraitForClass(map: Record<string, string[]>, cls: string): string {
  return pick(map[cls] ?? map['Kriger'])
}

export function generateCharacter(): Character {
  const species = pick(RACES)
  const characterClass = pick(CLASSES)
  const background = pick(BACKGROUNDS)
  const alignment = pick(ALIGNMENTS)
  const level = roll(6) + 1

  const abilityScores: AbilityScores = {
    strength: rollAbilityScore(),
    dexterity: rollAbilityScore(),
    constitution: rollAbilityScore(),
    intelligence: rollAbilityScore(),
    wisdom: rollAbilityScore(),
    charisma: rollAbilityScore(),
  }

  const name = getNameForRace(species)
  const personalityTrait = getTraitForClass(PERSONALITY_TRAITS, characterClass)
  const ideal = getTraitForClass(IDEALS, characterClass)
  const bond = getTraitForClass(BONDS, characterClass)
  const flaw = getTraitForClass(FLAWS, characterClass)
  const inventoryItem = pick(INVENTORY_ITEMS)
  const companion = pick(COMPANIONS)
  const artStyle = pick([...ART_STYLES])

  // Get appearance for base race
  const baseRace = species.replace(/ \(.*\)$/, '')
  const appearancePool = APPEARANCE_DETAILS[species] ?? APPEARANCE_DETAILS[baseRace] ?? APPEARANCE_DETAILS['Menneske']
  const appearance = pick(appearancePool)

  const hooks = [pick(ADVENTURE_HOOKS), pick(ADVENTURE_HOOKS)].filter(
    (h, i, arr) => arr.indexOf(h) === i
  ).slice(0, 2)

  const classInfo = CLASS_INFO[characterClass] ?? { hitDie: 'd8', primaryAbility: 'Styrke' }
  const racialBonus = RACIAL_BONUSES[species] ?? '+1 alle evner'

  const imagePrompt = generateImagePrompt({
    name, species, characterClass, background, alignment, appearance, inventoryItem, artStyle,
  })

  return {
    id: `char_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    name,
    species,
    characterClass,
    background,
    alignment,
    level,
    abilityScores,
    personalityTrait,
    ideal,
    bond,
    flaw,
    appearance,
    inventoryItem,
    companion,
    imagePrompt,
    artStyle,
    adventureHooks: hooks,
    createdAt: new Date().toISOString(),
    accentColor: CLASS_ACCENT_COLORS[characterClass] ?? '#0d0b07',
    racialBonus,
    hitDie: classInfo.hitDie,
    primaryAbility: classInfo.primaryAbility,
  }
}

export function modifier(score: number): string {
  const mod = Math.floor((score - 10) / 2)
  return mod >= 0 ? `+${mod}` : `${mod}`
}

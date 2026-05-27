export interface AbilityScores {
  strength: number
  dexterity: number
  constitution: number
  intelligence: number
  wisdom: number
  charisma: number
}

export interface Character {
  id: string
  name: string
  species: string
  characterClass: string
  background: string
  alignment: string
  level: number
  abilityScores: AbilityScores
  personalityTrait: string
  ideal: string
  bond: string
  flaw: string
  appearance: string
  inventoryItem: string
  companion: string | null
  imagePrompt: string
  imageUrl?: string
  artStyle: string
  adventureHooks: string[]
  createdAt: string
  accentColor: string
  racialBonus: string
  hitDie: string
  primaryAbility: string
}

export type ArtStyle = 'painterly' | 'dark' | 'heroic' | 'gritty' | 'ethereal'

// ─── In-session URL cache ────────────────────────────────────────────────────
const _urlCache = new Map<string, string>()

export function getCachedImageUrl(key: string): string | undefined {
  return _urlCache.get(key)
}

export function cacheImageUrl(key: string, url: string): void {
  _urlCache.set(key, url)
}

export function makeCacheKey(prompt: string, quality: 'fast' | 'high'): string {
  return `${prompt}:${quality}`
}

// ─── Lookup tables ───────────────────────────────────────────────────────────
const RACE_EN: Record<string, string> = {
  'Menneske':              'human',
  'Halvling (Lyshjerte)':  'halfling, short stature, large hairy feet, curly hair',
  'Halvling (Stouthjerte)':'stout halfling, short and stocky, curly hair, barefoot',
  'Halvling (Lurende)':    'halfling, lithe and nimble, sharp eyes',
  'Højalv':                'high elf, tall and slender, pointed ears, ethereal beauty, silver hair',
  'Skovsalv':              'wood elf, lithe, pointed ears, amber eyes, forest-touched',
  'Mørkalv':               'dark elf drow, obsidian skin, stark white hair, glowing red eyes',
  'Halvt-Alv':             'half-elf, slightly pointed ears, human warmth, mixed heritage',
  'Bjergdværg':            'mountain dwarf, broad and muscular, elaborate braided beard, stone-grey eyes',
  'Bakkedværg':            'hill dwarf, short and stout, impressive braided beard, ruddy cheeks',
  'Stengnome':             'rock gnome, tiny, wild hair, large round eyes, tinkering gadgets',
  'Skovgnome':             'forest gnome, tiny, earth-toned clothing, friendly face',
  'Tiefling':              'tiefling, curved horns, patterned dark skin, long tail, slit pupils',
  'Drakbåren':             'dragonborn, scaled skin, draconic snout, imposing warrior stance',
  'Kenku':                 'kenku, crow-like humanoid, glossy black feathers, sharp curved beak, intelligent eyes',
  'Ork':                   'orc, grey-green skin, prominent lower tusks, heavily muscled',
  'Goblin':                'goblin, small and wiry, large bat-like ears, wide mischievous yellow eyes',
}

const CLASS_EN: Record<string, string> = {
  'Slyngel':     'rogue in dark supple leather armor, twin daggers at belt, deep hood, nimble stance',
  'Barde':       'bard in colorful doublet with gold trim, lute on back, wide-brimmed feathered hat',
  'Kriger':      'fighter in battle-worn plate armor, hand on sword pommel, campaign-scarred, powerful stance',
  'Troldmand':   'wizard in deep blue robes etched with arcane sigils, ornate staff, spellbook at hip',
  'Præst':       'cleric in embossed holy armor with divine symbols, holy shield, radiant aura',
  'Jæger':       'ranger in forest-green leather armor, longbow across back, quiver at hip, weathered cloak',
  'Paladin':     'paladin in gleaming silver plate with golden holy engravings, greatsword, divine light',
  'Hekseridder': 'warlock in dark flowing robes with eldritch sigils, pact weapon raised, swirling void energy',
  'Munk':        'monk in simple flowing robes, bare feet, combat stance, ki energy glowing at fists',
  'Druide':      'druid in bark-and-leaf armor, gnarled wooden staff, nature magic spiraling around hands',
}

const STYLE_EN: Record<string, string> = {
  'painterly': 'photorealistic painterly style, masterwork fantasy illustration, oil painting, artstation',
  'dark':      'dark gothic fantasy, dramatic shadows, sinister undertones, chiaroscuro lighting',
  'heroic':    'heroic fantasy, epic cinematic composition, golden rim light, divine volumetric rays',
  'gritty':    'gritty realism, battle-worn, muted earthy palette, dark fantasy realism',
  'ethereal':  'ethereal luminous glow, otherworldly beauty, soft magical light, painterly',
}

const BACKGROUND_SCENE_EN: Record<string, string> = {
  'Akolytt':          'ancient stone temple with candles and incense smoke',
  'Kriminel':         'rain-soaked cobblestone alley at night, lantern glow',
  'Folkehelt':        'rolling countryside at dusk, warm golden light',
  'Adelsperson':      'opulent stone hall with tapestries and firelight',
  'Naturbarn':        'wild untamed mountain wilderness, stormy sky',
  'Lærde':            'massive ancient library with floating candles and drifting dust motes',
  'Soldat':           'ruined battlefield with smoke and glowing embers',
  'Eneboer':          'isolated mountain cave with moonlight streaming through a crack',
  'Sømand':           'storm-tossed ship deck with crashing waves and sea spray',
  'Underholder':      'dimly lit tavern stage with warm amber firelight',
  'Håndværker':       'workshop filled with masterwork tools and crafted goods',
  'Charlatan':        'crowded market square at twilight torchlight',
  'Gadebarn':         'dark rainy cobblestone street, distant gas lamp glow',
  'Hjemsøgt':         'shadowy graveyard with wisps of supernatural mist',
  'Fremmed Rejsende': 'exotic crossroads with foreign banners and desert dust',
  'Ridder':           'castle courtyard at dawn, banners flying in the wind',
  'Spion':            'shadowed rooftop overlooking a torchlit medieval city',
  'Byens Dusørjæger': 'smoke-filled back alley, pursuit scene',
}

export interface PromptInput {
  name: string
  species: string
  characterClass: string
  background: string
  alignment: string
  appearance: string
  inventoryItem: string
  artStyle: string
}

// ─── Pollinations prompt (SANA model) ────────────────────────────────────────
// Critical: character on RIGHT, dark atmospheric space on LEFT for parchment overlay
export function generateImagePrompt(input: PromptInput): string {
  const { species, characterClass, background, artStyle } = input
  const raceDesc  = RACE_EN[species]          ?? 'fantasy humanoid'
  const classDesc = CLASS_EN[characterClass]  ?? 'adventurer'
  const styleDesc = STYLE_EN[artStyle]        ?? STYLE_EN['painterly']
  const sceneDesc = BACKGROUND_SCENE_EN[background] ?? 'dramatic fantasy environment'

  return [
    'vertical fantasy RPG character portrait, 2:3 aspect ratio',
    // ── Composition rule — must appear early so the model prioritises it ──
    'COMPOSITION: character body on the RIGHT side of image occupying right 60 percent of frame, full body head-to-feet',
    'LEFT 35 percent of image is intentionally dark atmospheric background fog and shadow with no character present',
    raceDesc,
    classDesc,
    sceneDesc,
    styleDesc,
    'storybook realism, lived-in costume detail, environmental storytelling, grounded realism',
    'highly detailed face, detailed hands, ultra detailed cloth folds, realistic weathering, layered garments',
    'dramatic rim lighting, natural volumetric shadow, sharp character focus',
    'atmospheric environmental depth, rich cinematic background',
    'ultra detailed realistic painterly D&D sourcebook illustration',
    'premium fantasy RPG concept art, no text, no UI, no border, no watermarks',
  ].join(', ')
}

// ─── OpenAI DALL-E 3 prompt — explicit composition instructions ───────────────
export function generateOpenAIPrompt(input: PromptInput): string {
  const { species, characterClass, background, artStyle } = input
  const raceDesc  = RACE_EN[species]          ?? 'fantasy humanoid'
  const classDesc = CLASS_EN[characterClass]  ?? 'adventurer'
  const styleDesc = STYLE_EN[artStyle]        ?? STYLE_EN['painterly']
  const sceneDesc = BACKGROUND_SCENE_EN[background] ?? 'dramatic fantasy environment'

  return (
    `A vertical 2:3 fantasy RPG character portrait poster of a ${raceDesc} ${classDesc}. ` +
    `Setting: ${sceneDesc}. Style: ${styleDesc}. ` +
    `STRICT COMPOSITION: The character stands on the RIGHT side — their body fills the rightmost 60% of the frame from head to toe. ` +
    `The LEFT 35% of the image contains only atmospheric background: dark fog, shadow, environmental depth — absolutely no part of the character overlaps the left 35%. ` +
    `Full body visible, natural confident stance. ` +
    `Ultra detailed painterly D&D sourcebook illustration. ` +
    `Cinematic rim lighting. Highly detailed costume, weathered textures, realistic skin. ` +
    `No text, no UI, no watermarks, no modern objects.`
  )
}

// ─── URL builders ─────────────────────────────────────────────────────────────
export function getPollinationsUrl(prompt: string, quality: 'fast' | 'high' = 'fast'): string {
  const size = quality === 'high'
    ? { width: 1024, height: 1536 }
    : { width: 768,  height: 1152 }
  const encoded = encodeURIComponent(prompt)
  const seed = Date.now()
  const directUrl = `https://image.pollinations.ai/prompt/${encoded}?width=${size.width}&height=${size.height}&nologo=true&seed=${seed}&model=sana`
  // Proxy through our API route to avoid ERR_BLOCKED_BY_ORB in sandboxed browsers
  return `/api/portrait?url=${encodeURIComponent(directUrl)}`
}

// ─── In-session URL cache (LRU, bounded) ────────────────────────────────────
// Map preserves insertion order, so re-inserting on access bumps the key
// to "most recently used". When the cap is reached, the oldest entry is evicted.
const _urlCache = new Map<string, string>()
const MAX_CACHE_ENTRIES = 50

export function getCachedImageUrl(key: string): string | undefined {
  const url = _urlCache.get(key)
  if (url !== undefined) {
    _urlCache.delete(key)
    _urlCache.set(key, url)
  }
  return url
}

export function cacheImageUrl(key: string, url: string): void {
  if (_urlCache.has(key)) {
    _urlCache.delete(key)
  } else if (_urlCache.size >= MAX_CACHE_ENTRIES) {
    const oldest = _urlCache.keys().next().value
    if (oldest !== undefined) _urlCache.delete(oldest)
  }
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
  const { name, species, characterClass, background, appearance, inventoryItem, artStyle } = input
  const raceDesc  = RACE_EN[species]          ?? 'fantasy humanoid'
  const classDesc = CLASS_EN[characterClass]  ?? 'adventurer with layered fantasy clothing'
  const styleDesc = STYLE_EN[artStyle]        ?? STYLE_EN['painterly']
  const sceneDesc = BACKGROUND_SCENE_EN[background] ?? 'detailed cinematic fantasy environment'

  return [
    'vertical premium fantasy RPG sourcebook poster art, 4:5 composition, full body character illustration',
    `subject: ${name}, ${raceDesc}, ${classDesc}`,
    `setting: ${sceneDesc}`,
    `appearance detail: ${appearance}`,
    `signature object: ${inventoryItem}`,
    'IMPORTANT COMPOSITION: character stands naturally on the RIGHT two thirds of the frame, full body visible head to feet, boots visible, expressive hands visible',
    'LEFT third of the image must remain darker atmospheric environment and shadow, suitable for a parchment character sheet overlay, no face in the left third',
    'natural asymmetrical stance, believable posture, not a centered studio portrait, environmental storytelling',
    'lived-in costume design, layered garments, weathered leather, embroidered cloth, tiny metal fittings, worn straps, props, pouches, scuffs and patina',
    'highly detailed face, detailed hands, realistic anatomy, rich cloth folds, realistic materials, cinematic natural light, atmospheric depth',
    'storybook realism, grounded dark fantasy, premium Dungeons and Dragons sourcebook illustration, realistic painterly finish',
    styleDesc,
    'sharp focus, elegant fantasy art, no text, no letters, no UI, no frame, no border, no watermark, no logo',
  ].join(', ')
}

export function generateOpenAIPrompt(input: PromptInput): string {
  const { name, species, characterClass, background, appearance, inventoryItem, artStyle } = input
  const raceDesc  = RACE_EN[species]          ?? 'fantasy humanoid'
  const classDesc = CLASS_EN[characterClass]  ?? 'adventurer with layered fantasy clothing'
  const styleDesc = STYLE_EN[artStyle]        ?? STYLE_EN['painterly']
  const sceneDesc = BACKGROUND_SCENE_EN[background] ?? 'detailed cinematic fantasy environment'

  return (
    `Create a vertical 4:5 premium fantasy RPG sourcebook poster illustration of ${name}, a ${raceDesc} ${classDesc}. ` +
    `Setting: ${sceneDesc}. Appearance detail: ${appearance}. Signature object: ${inventoryItem}. Style: ${styleDesc}. ` +
    `STRICT LAYOUT: the character must stand on the right two thirds of the image, visible from head to feet, boots and hands visible. ` +
    `The left third must be mostly darker atmospheric background, shadow, fog, architecture or landscape only, with no important character anatomy there, because a parchment character sheet will cover it. ` +
    `Make it feel like a finished D&D sourcebook painting, not a studio headshot: natural asymmetrical pose, environmental storytelling, lived-in costume layers, weathered leather, embroidered cloth, metal fittings, pouches, scuffs and patina. ` +
    `Use cinematic natural light, realistic materials, rich depth, highly detailed face and hands, realistic painterly finish. ` +
    `No text, no letters, no UI, no frame, no watermark, no modern objects.`
  )
}

export function getPollinationsUrl(prompt: string, quality: 'fast' | 'high' = 'fast', forceNew = false, name?: string): string {
  const size = quality === 'high'
    ? { width: 1024, height: 1280 }
    : { width: 768,  height: 960 }
  const encoded = encodeURIComponent(prompt)
  const seed = `${Date.now()}-${Math.floor(Math.random() * 1_000_000)}`
  const directUrl = `https://image.pollinations.ai/prompt/${encoded}?width=${size.width}&height=${size.height}&nologo=true&seed=${seed}&model=sana&enhance=false&safe=true&cache=${forceNew ? 'false' : 'true'}`
  const filename = name
    ? encodeURIComponent(name.replace(/\s+/g, '-').toLowerCase() + '.jpg')
    : 'portrait.jpg'
  return `/api/portrait?url=${encodeURIComponent(directUrl)}&filename=${filename}`
}

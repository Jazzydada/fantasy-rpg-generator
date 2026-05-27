// ─── In-session URL cache ────────────────────────────────────────────────────
// Keyed by `${imagePrompt}:${quality}`. Persists across re-renders, cleared on
// hard page reload. Prevents re-requesting the same portrait unnecessarily.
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
  'Menneske': 'human',
  'Halvling (Lyshjerte)': 'halfling, short stature, large hairy feet, curly hair',
  'Halvling (Stouthjerte)': 'stout halfling, short and stocky, curly hair, barefoot',
  'Halvling (Lurende)': 'halfling, lithe and nimble, sharp eyes',
  'Højalv': 'high elf, tall and slender, pointed ears, ethereal beauty, silver hair',
  'Skovsalv': 'wood elf, lithe, pointed ears, amber eyes, forest-touched',
  'Mørkalv': 'dark elf drow, obsidian skin, stark white hair, glowing red eyes',
  'Halvt-Alv': 'half-elf, slightly pointed ears, human warmth, mixed heritage',
  'Bjergdværg': 'mountain dwarf, broad and muscular, elaborate braided beard, stone-grey eyes',
  'Bakkedværg': 'hill dwarf, short and stout, impressive braided beard, ruddy cheeks',
  'Stengnome': 'rock gnome, tiny, wild hair, large round eyes, tinkering gadgets',
  'Skovgnome': 'forest gnome, tiny, earth-toned clothing, friendly face',
  'Tiefling': 'tiefling, curved horns, patterned dark skin, long tail, slit pupils',
  'Drakbåren': 'dragonborn, scaled skin, draconic snout, imposing warrior stance',
  'Kenku': 'kenku, crow-like humanoid, glossy black feathers, sharp curved beak, intelligent eyes',
  'Ork': 'orc, grey-green skin, prominent lower tusks, heavily muscled',
  'Goblin': 'goblin, small and wiry, large bat-like ears, wide mischievous yellow eyes',
}

const CLASS_EN: Record<string, string> = {
  'Slyngel': 'rogue wearing dark supple leather armor, twin daggers at belt, deep hood, nimble stance',
  'Barde': 'bard wearing colorful doublet with gold trim, lute on back, wide-brimmed feathered hat, expressive gestures',
  'Kriger': 'fighter wearing battle-worn plate armor, hand resting on sword pommel, campaign-scarred, powerful stance',
  'Troldmand': 'wizard wearing deep blue robes etched with arcane sigils, ornate staff, spellbook at hip, fingers crackling with arcane energy',
  'Præst': 'cleric wearing embossed holy armor engraved with divine symbols, holy shield, radiant aura around gauntlets',
  'Jæger': 'ranger in forest-green leather armor, longbow across back, quiver at hip, weathered ranger cloak',
  'Paladin': 'paladin in gleaming silver plate armor with golden holy engravings, greatsword, divine light emanating from gauntlets',
  'Hekseridder': 'warlock in dark flowing robes covered in eldritch sigils, pact weapon raised, swirling void energy',
  'Munk': 'monk wearing simple flowing robes, bare feet, combat stance, inner ki energy glowing at fists',
  'Druide': 'druid wearing druidic bark-and-leaf armor, gnarled wooden staff, nature magic spiraling around hands',
}

const STYLE_EN: Record<string, string> = {
  'painterly': 'photorealistic painterly style, masterwork fantasy illustration, oil painting, artstation trending',
  'dark': 'dark gothic fantasy, deep dramatic shadows, sinister undertones, chiaroscuro',
  'heroic': 'heroic fantasy, epic cinematic composition, golden rim light, divine volumetric rays',
  'gritty': 'gritty realism, battle-worn, muted earthy palette, dark fantasy realism',
  'ethereal': 'ethereal luminous glow, otherworldly beauty, soft magical light, painterly',
}

const BACKGROUND_SCENE_EN: Record<string, string> = {
  'Akolytt': 'ancient stone temple with candles and incense smoke',
  'Kriminel': 'rain-soaked cobblestone alley at night, lantern glow',
  'Folkehelt': 'rolling countryside at dusk, warm golden light',
  'Adelsperson': 'opulent stone hall with tapestries and firelight',
  'Naturbarn': 'wild untamed mountain wilderness, stormy sky',
  'Lærde': 'massive ancient library with floating candles and drifting dust motes',
  'Soldat': 'ruined battlefield with smoke and glowing embers drifting',
  'Eneboer': 'isolated mountain cave with moonlight streaming through a crack',
  'Sømand': 'storm-tossed ship deck with crashing waves and sea spray',
  'Underholder': 'dimly lit tavern stage with warm amber firelight',
  'Håndværker': 'workshop filled with masterwork tools and crafted goods',
  'Charlatan': 'crowded market square at twilight torchlight',
  'Gadebarn': 'dark rainy cobblestone street, distant gas lamp glow',
  'Hjemsøgt': 'shadowy graveyard with wisps of supernatural mist',
  'Fremmed Rejsende': 'exotic crossroads with foreign banners and desert dust',
  'Ridder': 'castle courtyard at dawn, banners flying in the wind',
  'Spion': 'shadowed rooftop overlooking a torchlit medieval city',
  'Byens Dusørjæger': 'smoke-filled back alley, pursuit scene',
}

interface PromptInput {
  name: string
  species: string
  characterClass: string
  background: string
  alignment: string
  appearance: string
  inventoryItem: string
  artStyle: string
}

export function generateImagePrompt(input: PromptInput): string {
  const { species, characterClass, background, artStyle } = input
  const raceDesc = RACE_EN[species] ?? 'fantasy humanoid'
  const classDesc = CLASS_EN[characterClass] ?? 'adventurer gear'
  const styleDesc = STYLE_EN[artStyle] ?? STYLE_EN['painterly']
  const sceneDesc = BACKGROUND_SCENE_EN[background] ?? 'dramatic fantasy environment'

  return [
    'vertical portrait fantasy poster composition',
    'full body character in natural relaxed stance, slightly off-center, complete figure visible from head to feet',
    'left quarter of image is atmospheric shadow for parchment overlay',
    raceDesc,
    classDesc,
    sceneDesc,
    styleDesc,
    'storybook realism, believable fantasy photography, natural cinematic composition, lived-in costume detail, environmental storytelling, grounded realism',
    'highly detailed face with expressive features, subtle imperfections, detailed hands and fingers',
    'intricate costume embroidery and textile detail, layered armor and fabric',
    'ultra detailed textures, intricate cloth folds, realistic weathering, layered garments, realistic skin pores, cinematic atmospheric depth',
    'ultra detailed realistic painterly D&D sourcebook illustration',
    'dramatic rim lighting and natural volumetric shadow, sharp character focus',
    'atmospheric environmental depth, rich cinematic background',
    'premium fantasy RPG concept art quality, realistic painterly finish',
    'no text, no UI, no border, no frame, no watermarks, no modern items',
  ].join(', ')
}

export function getPollinationsUrl(prompt: string, quality: 'fast' | 'high' = 'fast'): string {
  const size = quality === 'high'
    ? { width: 1024, height: 1536 }
    : { width: 768, height: 1152 }
  const encoded = encodeURIComponent(prompt)
  const seed = Date.now()
  const directUrl = `https://image.pollinations.ai/prompt/${encoded}?width=${size.width}&height=${size.height}&nologo=true&seed=${seed}&model=sana`
  // Proxy through our API route to avoid ERR_BLOCKED_BY_ORB in sandboxed browsers
  return `/api/portrait?url=${encodeURIComponent(directUrl)}`
}

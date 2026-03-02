export type UnitCategory = 'volume' | 'weight' | 'count'

interface UnitDef {
  category: UnitCategory
  /** Multiply quantity by this to normalize to oz (volume/weight) or raw count. */
  factor: number
}

// Each entry maps a unit string → its category and normalization factor
export const UNIT_DEFS: Record<string, UnitDef> = {
  // ── Volume → fluid oz ───────────────────────────────────────────
  'oz':          { category: 'volume', factor: 1 },
  'fl oz':       { category: 'volume', factor: 1 },
  'fluid oz':    { category: 'volume', factor: 1 },
  'cup':         { category: 'volume', factor: 8 },
  'cups':        { category: 'volume', factor: 8 },
  'tbsp':        { category: 'volume', factor: 0.5 },
  'tablespoon':  { category: 'volume', factor: 0.5 },
  'tablespoons': { category: 'volume', factor: 0.5 },
  'tsp':         { category: 'volume', factor: 1 / 6 },
  'teaspoon':    { category: 'volume', factor: 1 / 6 },
  'teaspoons':   { category: 'volume', factor: 1 / 6 },
  'pint':        { category: 'volume', factor: 16 },
  'pints':       { category: 'volume', factor: 16 },
  'quart':       { category: 'volume', factor: 32 },
  'quarts':      { category: 'volume', factor: 32 },
  'gallon':      { category: 'volume', factor: 128 },
  'gallons':     { category: 'volume', factor: 128 },

  // ── Weight → oz ─────────────────────────────────────────────────
  'lb':        { category: 'weight', factor: 16 },
  'lbs':       { category: 'weight', factor: 16 },
  'pound':     { category: 'weight', factor: 16 },
  'pounds':    { category: 'weight', factor: 16 },
  'g':         { category: 'weight', factor: 0.035274 },
  'gram':      { category: 'weight', factor: 0.035274 },
  'grams':     { category: 'weight', factor: 0.035274 },
  'kg':        { category: 'weight', factor: 35.274 },
  'kilogram':  { category: 'weight', factor: 35.274 },
  'kilograms': { category: 'weight', factor: 35.274 },

  // ── Count ────────────────────────────────────────────────────────
  'count':  { category: 'count', factor: 1 },
  'whole':  { category: 'count', factor: 1 },
  'clove':  { category: 'count', factor: 1 },
  'cloves': { category: 'count', factor: 1 },
  'slice':  { category: 'count', factor: 1 },
  'slices': { category: 'count', factor: 1 },
  'stick':  { category: 'count', factor: 1 },
  'sticks': { category: 'count', factor: 1 },
  'piece':  { category: 'count', factor: 1 },
  'pieces': { category: 'count', factor: 1 },
}

/** Convert a quantity from one unit to another. Returns null if units are incompatible. */
export function convertUnit(quantity: number, fromUnit: string, toUnit: string): number | null {
  const from = UNIT_DEFS[fromUnit.toLowerCase().trim()]
  const to   = UNIT_DEFS[toUnit.toLowerCase().trim()]
  if (!from || !to)                return null
  if (from.category !== to.category) return null
  return (quantity * from.factor) / to.factor
}

/** Parse "1/2", "1 1/2", "2.5", or "3" to a number. */
export function parseFraction(str: string): number {
  str = str.trim()
  const mixed  = str.match(/^(\d+)\s+(\d+)\/(\d+)$/)
  if (mixed)  return parseInt(mixed[1]) + parseInt(mixed[2]) / parseInt(mixed[3])
  const simple = str.match(/^(\d+)\/(\d+)$/)
  if (simple) return parseInt(simple[1]) / parseInt(simple[2])
  return parseFloat(str) || 0
}

export interface ParsedIngredient {
  quantity: number
  unit: string   // key from UNIT_DEFS, or 'count' as fallback
  name: string
  raw: string
}

// Units sorted longest-first so "tablespoon" won't be shadowed by "table"
const SORTED_UNITS = Object.keys(UNIT_DEFS).sort((a, b) => b.length - a.length)

const PREP_SUFFIXES =
  /\s+(chopped|diced|minced|sliced|grated|shredded|halved|quartered|peeled|crushed|beaten|melted|softened|cooked|raw|dried|fresh|frozen|canned|optional|thinly|finely|roughly)(\s+\w+)?$/i

/**
 * Parse a full recipe ingredient line into its components.
 *
 * "2 cups all-purpose flour"         → { quantity: 2,   unit: 'cups',  name: 'all-purpose flour' }
 * "1/2 lb ground beef"               → { quantity: 0.5, unit: 'lb',    name: 'ground beef'       }
 * "3 large eggs"                     → { quantity: 3,   unit: 'count', name: 'eggs'              }
 * "1 onion, diced"                   → { quantity: 1,   unit: 'count', name: 'onion'             }
 */
export function parseIngredientLine(line: string): ParsedIngredient {
  const raw = line
  // Lowercase + strip parenthetical notes like "(optional)"
  line = line.toLowerCase().replace(/\s*\([^)]*\)/g, '').trim()

  // Extract leading quantity  ("2", "1/2", "1 1/2")
  const qMatch = line.match(/^(\d+\s+\d+\/\d+|\d+\/\d+|\d+\.?\d*)\s*/)
  let quantity = 1
  let rest = line
  if (qMatch) {
    quantity = parseFraction(qMatch[1])
    rest = line.slice(qMatch[0].length).trim()
  }

  // Try to match a known unit at the start of the remaining string
  let unit = 'count'
  let name = rest
  for (const u of SORTED_UNITS) {
    const regex = new RegExp(`^${u}\\b`, 'i')
    if (regex.test(rest)) {
      unit = u
      name = rest.slice(u.length).replace(/^\s+/, '').trim()
      break
    }
  }

  // Strip adjectives like "large", "whole", "fresh" before the noun
  name = name.replace(/^(large|medium|small|whole|fresh|frozen|dried|canned|boneless|skinless|lean|extra-lean|extra lean)\s+/gi, '')
  // Strip "of" connector
  name = name.replace(/^of\s+/i, '')
  // Strip prep notes after comma / semicolon
  name = name.replace(/[,;].*$/, '').trim()
  // Strip trailing prep adjectives
  name = name.replace(PREP_SUFFIXES, '').trim()

  return { quantity, unit, name, raw }
}

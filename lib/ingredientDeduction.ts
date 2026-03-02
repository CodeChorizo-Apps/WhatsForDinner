import { INGREDIENT_STANDARDS, type StandardKey } from '@/lib/standardUnits'
import { parseIngredientLine, convertUnit } from '@/lib/unitConversion'
import type { Ingredient, Recipe } from '@/lib/types'

// ─── Types ────────────────────────────────────────────────────────────────────

export type DeductionActionType = 'remove' | 'update' | 'low_stock'

export interface DeductionAction {
  ingredientId:    string
  ingredientName:  string
  action:          DeductionActionType
  previousQuantity?: number
  newQuantity?:    number
  unit?:           string
  reason:          string
  /** User can flip this to skip the action before confirming. */
  kept:            boolean
}

export interface DeductionSummary {
  recipeTitle: string
  actions:     DeductionAction[]
  /** Recipe ingredient lines that had no pantry match — shown as informational. */
  untracked:   string[]
}

// ─── Ingredient → Standard Key mapping ───────────────────────────────────────

/**
 * Maps lowercase ingredient name fragments → INGREDIENT_STANDARDS keys.
 * More specific entries should come first when order matters.
 */
const NAME_TO_STANDARD: Record<string, StandardKey> = {
  // Chicken
  'chicken breast':                      'CHICKEN_BREAST',
  'chicken breasts':                     'CHICKEN_BREAST',
  'boneless chicken breast':             'CHICKEN_BREAST',
  'boneless skinless chicken breast':    'CHICKEN_BREAST',
  'chicken':                             'CHICKEN_BREAST',

  // Beef
  'ground beef':   'GROUND_BEEF',
  'beef':          'GROUND_BEEF',
  'hamburger':     'GROUND_BEEF',

  // Bacon
  'bacon':         'BACON',
  'bacon strip':   'BACON',
  'bacon strips':  'BACON',

  // Dairy
  'milk':          'MILK',
  'whole milk':    'MILK',
  'skim milk':     'MILK',
  '2% milk':       'MILK',
  'egg':           'EGGS',
  'eggs':          'EGGS',
  'butter':        'BUTTER',
  'unsalted butter': 'BUTTER',
  'salted butter': 'BUTTER',

  // Produce
  'onion':         'ONION',
  'onions':        'ONION',
  'yellow onion':  'ONION',
  'white onion':   'ONION',
  'red onion':     'ONION',
  'garlic':        'GARLIC',
  'garlic clove':  'GARLIC',
  'garlic cloves': 'GARLIC',
  'spinach':       'SPINACH_BAG',
  'baby spinach':  'SPINACH_BAG',

  // Pantry
  'flour':               'FLOUR',
  'all-purpose flour':   'FLOUR',
  'all purpose flour':   'FLOUR',
  'chicken broth':       'CHICKEN_BROTH',
  'chicken stock':       'CHICKEN_BROTH',
  'vegetable broth':     'CHICKEN_BROTH',
}

/** Find the INGREDIENT_STANDARDS key for an ingredient name. */
export function findStandardKey(name: string): StandardKey | null {
  const lower = name.toLowerCase().trim()

  // Exact match
  if (NAME_TO_STANDARD[lower]) return NAME_TO_STANDARD[lower]

  // Substring match (longest fragment wins to avoid false positives)
  let best: StandardKey | null = null
  let bestLen = 0
  for (const [fragment, key] of Object.entries(NAME_TO_STANDARD)) {
    if ((lower.includes(fragment) || fragment.includes(lower)) && fragment.length > bestLen) {
      best = key
      bestLen = fragment.length
    }
  }
  return best
}

// ─── Pantry matching ─────────────────────────────────────────────────────────

function findPantryMatch(parsedName: string, ingredients: Ingredient[]): Ingredient | null {
  const lower = parsedName.toLowerCase().trim()
  // 1. Exact
  let match = ingredients.find(i => i.name.toLowerCase() === lower)
  if (match) return match
  // 2. Pantry name inside recipe name  ("chicken" in "chicken breast")
  match = ingredients.find(i => lower.includes(i.name.toLowerCase()))
  if (match) return match
  // 3. Recipe name inside pantry name
  match = ingredients.find(i => i.name.toLowerCase().includes(lower))
  if (match) return match
  return null
}

// ─── Core deduction logic ─────────────────────────────────────────────────────

/**
 * Pure function — reads recipe + pantry state, returns a DeductionSummary.
 * No state is mutated here; the store's applyDeductions() does that.
 */
export function processRecipeDeductions(recipe: Recipe, ingredients: Ingredient[]): DeductionSummary {
  const actionsMap = new Map<string, DeductionAction>()
  const untracked: string[] = []

  for (const line of recipe.usedIngredients) {
    const parsed      = parseIngredientLine(line)
    const standardKey = findStandardKey(parsed.name)
    const pantryItem  = findPantryMatch(parsed.name, ingredients)

    // Not in user's pantry — nothing to deduct
    if (!pantryItem) continue

    // ── No standard definition: fall back to single-use removal ──────────────
    if (!standardKey) {
      if (pantryItem.singleUse) {
        actionsMap.set(pantryItem.id, {
          ingredientId:   pantryItem.id,
          ingredientName: pantryItem.name,
          action:         'remove',
          reason:         'Single-use ingredient',
          kept:           false,
        })
      } else {
        untracked.push(parsed.name)
      }
      continue
    }

    const standard    = INGREDIENT_STANDARDS[standardKey]
    const currentQty  = pantryItem.quantity ?? standard.size   // default = 1 full standard pack

    // Convert the recipe's stated amount into the standard's unit
    let recipeAmt = parsed.quantity
    if (parsed.unit !== standard.unit) {
      const converted = convertUnit(parsed.quantity, parsed.unit, standard.unit)
      if (converted !== null) recipeAmt = converted
      // If units are incompatible (e.g. 'count' recipe vs 'oz' standard) keep raw quantity
    }

    let action: DeductionAction

    if (standard.type === 'depletable') {
      // ── 80 % Rule ─────────────────────────────────────────────────────────
      const usageRatio = recipeAmt / standard.size
      const threshold  = (standard as { threshold: number }).threshold

      if (usageRatio >= threshold) {
        action = {
          ingredientId:    pantryItem.id,
          ingredientName:  pantryItem.name,
          action:          'remove',
          previousQuantity: currentQty,
          unit:            standard.unit,
          reason:          `Uses ${Math.round(usageRatio * 100)}% of the pack — marked as finished`,
          kept:            false,
        }
      } else {
        const newQty = Math.max(0, currentQty - recipeAmt)
        action = {
          ingredientId:    pantryItem.id,
          ingredientName:  pantryItem.name,
          action:          'update',
          previousQuantity: currentQty,
          newQuantity:     newQty,
          unit:            standard.unit,
          reason:          `Used ${recipeAmt.toFixed(1)} ${standard.unit}`,
          kept:            false,
        }
      }
    } else {
      // ── Staple: subtract & check low-stock threshold ──────────────────────
      const lowStockAmt = standard.size * (standard as { lowStock: number }).lowStock
      const newQty      = Math.max(0, currentQty - recipeAmt)
      const actionType: DeductionActionType =
        newQty <= 0            ? 'remove'    :
        newQty <= lowStockAmt  ? 'low_stock' : 'update'

      action = {
        ingredientId:    pantryItem.id,
        ingredientName:  pantryItem.name,
        action:          actionType,
        previousQuantity: currentQty,
        newQuantity:     actionType === 'remove' ? 0 : newQty,
        unit:            standard.unit,
        reason:
          actionType === 'remove'    ? 'Fully depleted' :
          actionType === 'low_stock' ? `Running low — ${newQty.toFixed(1)} ${standard.unit} left` :
                                       `Used ${recipeAmt.toFixed(1)} ${standard.unit}`,
        kept: false,
      }
    }

    // If the same pantry item appears in multiple recipe lines, keep the most severe action
    const existing = actionsMap.get(pantryItem.id)
    if (!existing) {
      actionsMap.set(pantryItem.id, action)
    } else {
      const severity: Record<DeductionActionType, number> = { remove: 3, low_stock: 2, update: 1 }
      if (severity[action.action] > severity[existing.action]) {
        actionsMap.set(pantryItem.id, action)
      }
    }
  }

  return {
    recipeTitle: recipe.title,
    actions:     Array.from(actionsMap.values()),
    untracked,
  }
}

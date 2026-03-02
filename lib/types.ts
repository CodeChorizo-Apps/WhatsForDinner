export interface ShoppingListItem {
  id: string
  name: string
  checked: boolean
}

export interface Ingredient {
  /** Stable unique id used for React keys. Deduplication still uses name. */
  id: string
  name: string
  category: "pantry" | "fridge"
  /** Fallback removal flag for items not covered by INGREDIENT_STANDARDS. */
  singleUse?: boolean
  /** How much is currently in stock, in `unit` below. Defaults to standard pack size if unset. */
  quantity?: number
  /** Storage unit matching the INGREDIENT_STANDARDS unit (oz, cup, count, etc.). */
  unit?: string
  /** Flagged true when a staple falls below its lowStock threshold. */
  lowStock?: boolean
}

export interface MockRecipe {
  id: string
  title: string
  description: string
  image: string
  cookTime: string
  servings: number
  /** All ingredient names this recipe needs, lowercase and trimmed. */
  ingredients: string[]
}

export interface Recipe extends Omit<MockRecipe, "ingredients"> {
  usedIngredients: string[]
  missingIngredients: string[]
  /** Equals usedIngredients.length — number of user ingredients matched. */
  matchScore: number
  /** URL of the original recipe page for linking out. */
  sourceUrl?: string
}

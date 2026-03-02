import type { Ingredient, MockRecipe, Recipe } from "@/lib/types"

const MAX_RESULTS = 6

/**
 * Converts all mock recipes to Recipe objects with match info computed
 * against the user's current ingredients. Shows every recipe (no filter).
 */
export function browseRecipes(
  allRecipes: MockRecipe[],
  userIngredients: Ingredient[],
): Recipe[] {
  const normalizedUser = userIngredients.map((i) => i.name.toLowerCase().trim())

  return allRecipes.map((recipe): Recipe => {
    const used: string[] = []
    const missing: string[] = []

    for (const ing of recipe.ingredients) {
      const normalized = ing.toLowerCase().trim()
      const matched = normalizedUser.some(
        (u) => normalized.includes(u) || u.includes(normalized),
      )
      matched ? used.push(ing) : missing.push(ing)
    }

    return {
      id: recipe.id,
      title: recipe.title,
      description: recipe.description,
      image: recipe.image,
      cookTime: recipe.cookTime,
      servings: recipe.servings,
      usedIngredients: used,
      missingIngredients: missing,
      matchScore: used.length,
    }
  })
}

/**
 * Matches user ingredients against a list of mock recipes.
 * Uses bidirectional substring matching so "olive" matches "olive oil" and vice versa.
 * Returns recipes with at least 1 matching ingredient, sorted by match score (desc),
 * capped at MAX_RESULTS.
 */
export function matchRecipes(
  userIngredients: Ingredient[],
  allRecipes: MockRecipe[],
): Recipe[] {
  const normalizedUser = userIngredients.map((i) => i.name.toLowerCase().trim())

  return allRecipes
    .map((recipe): Recipe & { matchScore: number } => {
      const used: string[] = []
      const missing: string[] = []

      for (const ing of recipe.ingredients) {
        const normalized = ing.toLowerCase().trim()
        const matched = normalizedUser.some(
          (u) => normalized.includes(u) || u.includes(normalized),
        )
        if (matched) {
          used.push(ing)
        } else {
          missing.push(ing)
        }
      }

      return {
        id: recipe.id,
        title: recipe.title,
        description: recipe.description,
        image: recipe.image,
        cookTime: recipe.cookTime,
        servings: recipe.servings,
        usedIngredients: used,
        missingIngredients: missing,
        matchScore: used.length,
      }
    })
    .filter((r) => r.matchScore >= 1)
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, MAX_RESULTS)
}

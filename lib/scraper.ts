import type { Recipe } from "@/lib/types"

const EDAMAM_APP_ID = process.env.EDAMAM_APP_ID!
const EDAMAM_APP_KEY = process.env.EDAMAM_APP_KEY!

// Ingredients so universally on hand that they shouldn't affect search queries
// or appear in the "missing" list on recipe cards.
const PANTRY_STAPLES = new Set([
  // Water & cooking basics
  "water", "salt", "sea salt", "kosher salt", "table salt",
  "pepper", "black pepper", "ground black pepper", "white pepper",
  "oil", "olive oil", "extra virgin olive oil", "vegetable oil", "canola oil", "cooking oil",
  // Aromatics
  "garlic", "garlic cloves", "garlic powder", "garlic salt", "minced garlic",
  "onion", "yellow onion", "white onion", "red onion", "onion powder",
  // Spices
  "paprika", "smoked paprika",
  "cumin", "ground cumin",
  "oregano", "dried oregano",
  "thyme", "dried thyme",
  "rosemary", "dried rosemary",
  "basil", "dried basil",
  "parsley", "dried parsley",
  "bay leaf", "bay leaves",
  "red pepper flakes", "crushed red pepper",
  "cayenne", "cayenne pepper",
  "chili powder",
  "cinnamon", "ground cinnamon",
  "nutmeg", "ground nutmeg",
  "ground ginger",
  // Baking
  "sugar", "granulated sugar", "white sugar", "brown sugar",
  "flour", "all-purpose flour",
  "baking soda", "baking powder",
  "vanilla", "vanilla extract",
  // Other universals
  "butter", "unsalted butter", "salted butter",
  "vinegar", "white vinegar", "apple cider vinegar",
])

/** Exact match against the staples set — used for user ingredient names. */
function isStapleName(name: string): boolean {
  return PANTRY_STAPLES.has(name.toLowerCase().trim())
}

/**
 * Word-boundary match against the staples set — used for Edamam ingredient lines
 * which include quantities and descriptors (e.g. "2 tsp kosher salt, to taste").
 */
function isStapleLine(line: string): boolean {
  const lower = line.toLowerCase()
  for (const staple of PANTRY_STAPLES) {
    const idx = lower.indexOf(staple)
    if (idx === -1) continue
    const before = idx === 0 || /\W/.test(lower[idx - 1])
    const after = idx + staple.length >= lower.length || /\W/.test(lower[idx + staple.length])
    if (before && after) return true
  }
  return false
}
const BASE_URL = "https://api.edamam.com/api/recipes/v2"

// Only recipes from these domains will be shown.
// Any site not on this list is silently dropped.
const ALLOWED_DOMAINS = new Set([
  // Tier 1 — large, reliable, great structured data
  "allrecipes.com",
  "foodnetwork.com",
  "simplyrecipes.com",
  "seriouseats.com",
  "epicurious.com",
  "tasteofhome.com",
  "thekitchn.com",
  // Tier 2 — large, generally work well
  "bonappetit.com",
  "food52.com",
  "bbcgoodfood.com",
  "delish.com",
  "marthastewart.com",
  "jamieoliver.com",
])

function isAllowedUrl(url: string): boolean {
  try {
    const hostname = new URL(url).hostname.replace(/^www\./, "")
    return ALLOWED_DOMAINS.has(hostname)
  } catch {
    return false // malformed URL — drop it
  }
}

interface EdamamIngredient {
  text: string
  food: string
}

interface EdamamRecipe {
  uri: string
  label: string
  image?: string
  url: string
  yield: number
  totalTime: number
  cuisineType?: string[]
  ingredientLines: string[]
  ingredients: EdamamIngredient[]
}

interface EdamamHit {
  recipe: EdamamRecipe
  _links: { self: { href: string } }
}

interface EdamamResponse {
  hits: EdamamHit[]
  count: number
  _links?: { next?: { href: string } }
}

function matchIngredients(
  recipeIngredients: string[],
  userIngredients: string[],
): { used: string[]; missing: string[] } {
  const normalized = userIngredients.map((i) => i.toLowerCase().trim())
  const used: string[] = []
  const missing: string[] = []

  for (const ing of recipeIngredients) {
    if (isStapleLine(ing)) continue
    const lower = ing.toLowerCase()
    const matched = normalized.some((u) => lower.includes(u) || u.includes(lower))
    matched ? used.push(ing) : missing.push(ing)
  }

  return { used, missing }
}

function mapHitToRecipe(hit: EdamamHit, userIngredients: string[]): Recipe {
  const r = hit.recipe
  const { used, missing } = matchIngredients(r.ingredientLines, userIngredients)
  const cookTime = r.totalTime > 0 ? `${r.totalTime} min` : "—"
  const id = r.uri.split("#recipe_")[1] ?? r.uri

  return {
    id,
    title: r.label,
    description: r.cuisineType
      ? r.cuisineType.map((c) => c[0].toUpperCase() + c.slice(1)).join(", ")
      : "",
    image: r.image ?? "",
    cookTime,
    servings: Math.round(r.yield ?? 0),
    usedIngredients: used,
    missingIngredients: missing,
    matchScore: used.length,
    sourceUrl: r.url,
  }
}

async function fetchFromEdamam(
  query: string,
  from: number,
  to: number,
): Promise<EdamamResponse> {
  const params = new URLSearchParams({
    type: "public",
    q: query,
    app_id: EDAMAM_APP_ID,
    app_key: EDAMAM_APP_KEY,
    from: String(from),
    to: String(to),
  })

  const res = await fetch(`${BASE_URL}?${params}`)
  if (!res.ok) throw new Error(`Edamam API error: ${res.status}`)
  return res.json()
}

// Extra results fetched beyond the target to account for blocked domains.
const FETCH_BUFFER = 6

export async function scrapeRecipes(
  userIngredients: string[],
  maxResults = 6,
): Promise<Recipe[]> {
  if (userIngredients.length === 0) return []

  const searchIngredients = userIngredients.filter((i) => !isStapleName(i))
  const query = searchIngredients.length > 0 ? searchIngredients.join(" ") : "dinner"
  const data = await fetchFromEdamam(query, 0, maxResults + FETCH_BUFFER)

  return data.hits
    .filter((hit) => isAllowedUrl(hit.recipe.url))
    .slice(0, maxResults)
    .map((hit) => mapHitToRecipe(hit, userIngredients))
}

export async function browseAllRecipes(
  userIngredients: string[] = [],
  offset = 0,
  limit = 10,
): Promise<{ recipes: Recipe[]; hasMore: boolean }> {
  const searchIngredients = userIngredients.filter((i) => !isStapleName(i))
  const query = searchIngredients.length > 0 ? searchIngredients.join(" ") : "dinner"

  try {
    const data = await fetchFromEdamam(query, offset, offset + limit + FETCH_BUFFER)
    const recipes = data.hits
      .filter((hit) => isAllowedUrl(hit.recipe.url))
      .slice(0, limit)
      .map((hit) => mapHitToRecipe(hit, userIngredients))
    const hasMore = offset + limit < data.count
    return { recipes, hasMore }
  } catch {
    return { recipes: [], hasMore: false }
  }
}

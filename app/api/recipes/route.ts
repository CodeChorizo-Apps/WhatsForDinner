import { NextRequest, NextResponse } from "next/server"
import { scrapeRecipes } from "@/lib/scraper"

export async function GET(request: NextRequest) {
  const ingredients = request.nextUrl.searchParams.get("ingredients")
  if (!ingredients) {
    return NextResponse.json({ error: "ingredients query param required" }, { status: 400 })
  }

  const userIngredients = ingredients
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)

  if (userIngredients.length === 0) {
    return NextResponse.json({ error: "no valid ingredients provided" }, { status: 400 })
  }

  try {
    const recipes = await scrapeRecipes(userIngredients)
    return NextResponse.json(recipes)
  } catch (e) {
    console.error("[/api/recipes] Edamam error:", e)
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Failed to fetch recipes" },
      { status: 502 },
    )
  }
}

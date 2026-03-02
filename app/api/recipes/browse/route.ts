import { type NextRequest, NextResponse } from "next/server"
import { browseAllRecipes } from "@/lib/scraper"

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl

  const ingredients = searchParams.get("ingredients")
  const userIngredients = ingredients
    ? ingredients.split(",").map((s) => s.trim()).filter(Boolean)
    : []

  const offset = Math.max(0, parseInt(searchParams.get("offset") ?? "0", 10))
  const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") ?? "10", 10)))

  const result = await browseAllRecipes(userIngredients, offset, limit)
  return NextResponse.json(result)
}

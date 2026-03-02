import { NextRequest, NextResponse } from "next/server"
import * as cheerio from "cheerio"

export interface RecipeDetails {
  ingredients:  string[]
  instructions: string[]
}

// Recursively extract steps from recipeInstructions, which can be:
//   - a string
//   - a HowToStep { "@type": "HowToStep", "text": "..." }
//   - a HowToSection { "@type": "HowToSection", itemListElement: [...] }
function parseInstructions(raw: unknown): string[] {
  if (!raw) return []
  if (typeof raw === "string") return [raw.trim()].filter(Boolean)
  if (!Array.isArray(raw)) return []

  const steps: string[] = []
  for (const item of raw) {
    if (typeof item === "string") {
      steps.push(item.trim())
    } else if (item && typeof item === "object") {
      const obj = item as Record<string, unknown>
      const type = obj["@type"]
      if (type === "HowToSection" && Array.isArray(obj.itemListElement)) {
        steps.push(...parseInstructions(obj.itemListElement))
      } else if (typeof obj.text === "string") {
        steps.push(obj.text.trim())
      }
    }
  }
  return steps.filter(Boolean)
}

function extractFromJsonLd(html: string): RecipeDetails | null {
  const $ = cheerio.load(html)
  let result: RecipeDetails | null = null

  $('script[type="application/ld+json"]').each((_, el) => {
    if (result) return
    try {
      const raw = $(el).html()
      if (!raw) return
      const data = JSON.parse(raw)

      // Graph can be an array, an @graph object, or a single recipe object
      const candidates: unknown[] = Array.isArray(data)
        ? data
        : data["@graph"]
        ? (data["@graph"] as unknown[])
        : [data]

      for (const item of candidates) {
        if (!item || typeof item !== "object") continue
        const obj = item as Record<string, unknown>
        const types = Array.isArray(obj["@type"]) ? obj["@type"] : [obj["@type"]]

        if (types.includes("Recipe")) {
          result = {
            ingredients: Array.isArray(obj.recipeIngredient)
              ? (obj.recipeIngredient as unknown[]).map((s) => String(s).trim()).filter(Boolean)
              : [],
            instructions: parseInstructions(obj.recipeInstructions),
          }
          break
        }
      }
    } catch {
      // malformed JSON-LD — skip
    }
  })

  return result
}

export async function GET(request: NextRequest) {
  const url = request.nextUrl.searchParams.get("url")
  if (!url) {
    return NextResponse.json({ error: "url param required" }, { status: 400 })
  }

  try {
    const res = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
        Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9",
      },
      // Cache scraped pages for 1 hour server-side
      next: { revalidate: 3600 },
    })

    if (!res.ok) {
      return NextResponse.json({ error: `Source returned ${res.status}` }, { status: 502 })
    }

    const html = await res.text()
    const details = extractFromJsonLd(html)

    if (!details) {
      return NextResponse.json({ error: "No structured recipe data found on this page" }, { status: 422 })
    }

    return NextResponse.json(details, {
      headers: { "Cache-Control": "public, max-age=3600, s-maxage=3600" },
    })
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Failed to fetch recipe page" },
      { status: 500 },
    )
  }
}

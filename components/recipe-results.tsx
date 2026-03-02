"use client"

import { ChefHat } from "lucide-react"
import type { Recipe } from "@/lib/types"
import { RecipeGrid } from "@/components/recipe-grid"
import { RecipeSkeletonGrid } from "@/components/recipe-skeleton"

interface RecipeResultsProps {
  recipes: Recipe[]
  hasGenerated: boolean
  isLoading?: boolean
}

export function RecipeResults({ recipes, hasGenerated, isLoading }: RecipeResultsProps) {
  // Priority 1: show skeleton while generating
  if (isLoading) {
    return (
      <section aria-labelledby="results-heading" className="flex flex-col gap-7">
        <div className="flex items-center justify-between">
          <h2 id="results-heading" className="font-serif text-3xl text-foreground">
            Recipe Ideas
          </h2>
          <span className="flex items-center gap-2 text-sm text-muted-foreground animate-pulse">
            <span className="inline-block size-1.5 rounded-full bg-primary animate-pulse" aria-hidden="true" />
            Finding recipes…
          </span>
        </div>
        <RecipeSkeletonGrid />
      </section>
    )
  }

  // Priority 2: nothing generated yet
  if (!hasGenerated) {
    return null
  }

  // Priority 3: generated but no ingredient matches
  if (recipes.length === 0) {
    return (
      <section aria-labelledby="results-heading" className="py-20 text-center">
        <h2 id="results-heading" className="sr-only">Recipe Results</h2>
        <div className="flex flex-col items-center gap-5">
          <div className="flex items-center justify-center size-16 rounded-2xl bg-muted/70 border border-border/50">
            <ChefHat className="size-7 text-muted-foreground/60" aria-hidden="true" />
          </div>
          <div className="flex flex-col gap-1.5 max-w-xs">
            <p className="font-serif text-xl text-foreground">No recipes found</p>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Try adding more ingredients to discover something delicious.
            </p>
          </div>
        </div>
      </section>
    )
  }

  // Priority 4: show matched recipes
  return (
    <section
      aria-labelledby="results-heading"
      className="flex flex-col gap-7 animate-fade-up"
    >
      <div className="flex items-center justify-between">
        <h2 id="results-heading" className="font-serif text-3xl text-foreground">
          Recipe Ideas
        </h2>
        <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-foreground bg-muted/80 border border-border/60 px-3 py-1.5 rounded-full">
          {recipes.length} {recipes.length === 1 ? "recipe" : "recipes"}
        </span>
      </div>

      <RecipeGrid recipes={recipes} />
    </section>
  )
}

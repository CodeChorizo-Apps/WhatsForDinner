"use client"

import Image from "next/image"
import { Heart, Clock, Users, UtensilsCrossed, CookingPot } from "lucide-react"
import type { Recipe } from "@/lib/types"
import { useAppStore } from "@/lib/store"
import { toast } from "sonner"
import { RecipeDetailSheet } from "@/components/recipe-detail-sheet"

interface RecipeCardProps {
  recipe: Recipe
}

export function RecipeCard({ recipe }: RecipeCardProps) {
  const { isRecipeSaved, saveRecipe, unsaveRecipe } = useAppStore()
  const saved = isRecipeSaved(recipe.id)

  function toggleSaved(e: React.MouseEvent) {
    e.preventDefault()
    e.stopPropagation()
    if (saved) {
      unsaveRecipe(recipe.id)
      toast("Recipe removed")
    } else {
      saveRecipe(recipe)
      toast.success("Recipe saved")
    }
  }

  const cardVisual = (
    <div className="group relative flex flex-col overflow-hidden rounded-2xl bg-card border border-border/55 h-full transition-all duration-300 hover:shadow-xl hover:shadow-foreground/6 hover:-translate-y-0.5 cursor-pointer">

      {/* Image area */}
      <div className="relative aspect-[4/3] overflow-hidden bg-muted/40 shrink-0">
        {recipe.image ? (
          <>
            <Image
              src={recipe.image}
              alt={recipe.title}
              fill
              className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
              sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
            />
            <div
              className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent"
              aria-hidden="true"
            />
            <div className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded-full bg-black/45 backdrop-blur-sm px-2.5 py-1 text-white text-xs font-medium">
              <Clock className="size-3" aria-hidden="true" />
              {recipe.cookTime}
            </div>
          </>
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-secondary/40">
            <UtensilsCrossed className="size-10 text-muted-foreground/30" aria-hidden="true" />
          </div>
        )}

        {/* Save button */}
        <button
          type="button"
          onClick={toggleSaved}
          className="
            absolute top-3 right-3
            flex items-center justify-center size-9 rounded-full
            bg-background/92 backdrop-blur-sm shadow-md shadow-black/12
            hover:bg-background hover:scale-110 active:scale-95
            transition-all duration-200
          "
          aria-label={saved ? "Unsave recipe" : "Save recipe"}
        >
          <Heart
            className={`size-4 transition-all duration-200 ${saved ? "fill-primary text-primary" : "text-foreground/65"}`}
            aria-hidden="true"
          />
        </button>
      </div>

      {/* Text content */}
      <div className="flex flex-col gap-3 p-5 flex-1">
        <div>
          <h3 className="font-serif text-[1.1rem] leading-snug text-card-foreground mb-1.5">
            {recipe.title}
          </h3>
          <p className="text-sm text-muted-foreground leading-relaxed line-clamp-2">
            {recipe.description}
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          {!recipe.image && (
            <span className="flex items-center gap-1.5">
              <Clock className="size-3.5" aria-hidden="true" />
              {recipe.cookTime}
            </span>
          )}
          <span className="flex items-center gap-1.5">
            <Users className="size-3.5" aria-hidden="true" />
            {recipe.servings} servings
          </span>
        </div>

        <div className="flex flex-col gap-2 mt-auto pt-1">
          {recipe.usedIngredients.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {recipe.usedIngredients.map((ing, i) => (
                <span
                  key={`used-${i}`}
                  className="text-xs px-2.5 py-0.5 rounded-full bg-primary/10 border border-primary/18 text-primary font-medium"
                >
                  {ing}
                </span>
              ))}
            </div>
          )}
          {recipe.missingIngredients.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs text-muted-foreground/65">Need:</span>
              {recipe.missingIngredients.slice(0, 4).map((ing, i) => (
                <span
                  key={`missing-${i}`}
                  className="text-xs px-2.5 py-0.5 rounded-full border border-border/80 text-muted-foreground"
                >
                  {ing}
                </span>
              ))}
              {recipe.missingIngredients.length > 4 && (
                <span className="text-xs px-2.5 py-0.5 rounded-full border border-border/80 text-muted-foreground/60">
                  +{recipe.missingIngredients.length - 4} more
                </span>
              )}
            </div>
          )}
        </div>

        {/* Match score bar */}
        {(() => {
          const total = recipe.usedIngredients.length + recipe.missingIngredients.length
          if (total === 0) return null
          const pct = Math.round((recipe.usedIngredients.length / total) * 100)
          return (
            <div className="pt-2 border-t border-border/40">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[10px] font-semibold text-muted-foreground">
                  {recipe.usedIngredients.length}/{total} ingredients matched
                </span>
                <span className="text-[10px] font-semibold text-primary">{pct}%</span>
              </div>
              <div className="h-1 rounded-full bg-muted overflow-hidden">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-500"
                  style={{ width: `${pct}%` }}
                  aria-hidden="true"
                />
              </div>
            </div>
          )
        })()}
      </div>
    </div>
  )

  return (
    <RecipeDetailSheet
      recipe={recipe}
      trigger={
        <div className="h-full" role="button" tabIndex={0} aria-label={`View details for ${recipe.title}`}>
          {cardVisual}
        </div>
      }
    />
  )
}

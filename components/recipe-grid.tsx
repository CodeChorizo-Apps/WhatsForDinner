import { RecipeCard } from "@/components/recipe-card"
import type { Recipe } from "@/lib/types"

interface RecipeGridProps {
  recipes: Recipe[]
}

export function RecipeGrid({ recipes }: RecipeGridProps) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {recipes.map((recipe, i) => (
        <div
          key={recipe.id}
          className="animate-fade-up h-full"
          style={{ animationDelay: `${i * 55}ms` }}
        >
          <RecipeCard recipe={recipe} />
        </div>
      ))}
    </div>
  )
}

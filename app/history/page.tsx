"use client"

import { History, Clock } from "lucide-react"
import { useAppStore } from "@/lib/store"
import { RecipeGrid } from "@/components/recipe-grid"

export default function HistoryPage() {
  const { recentRecipes, clearRecentRecipes } = useAppStore()

  return (
    <div className="grain-overlay min-h-screen bg-background">
      <main className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-12">

        {/* Page header */}
        <div className="flex flex-col gap-1.5 mb-10">
          <div className="flex items-center gap-2.5">
            <div className="flex items-center justify-center size-8 rounded-xl bg-primary/12 text-primary">
              <History className="size-4" />
            </div>
            <h1 className="font-serif text-3xl md:text-4xl text-foreground">Recently Viewed</h1>
          </div>
          <p className="text-sm text-muted-foreground pl-[42px]">
            Recipes you&apos;ve opened recently
          </p>
        </div>

        {recentRecipes.length > 0 ? (
          <div className="flex flex-col gap-7">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-foreground bg-muted/80 border border-border/60 px-3 py-1.5 rounded-full">
                {recentRecipes.length} {recentRecipes.length === 1 ? "recipe" : "recipes"}
              </span>
              <button
                type="button"
                onClick={clearRecentRecipes}
                className="text-xs text-muted-foreground hover:text-foreground transition-colors duration-200"
              >
                Clear history
              </button>
            </div>
            <RecipeGrid recipes={recentRecipes} />
          </div>
        ) : (
          <div className="py-24 flex flex-col items-center text-center gap-8">
            <div className="relative flex items-center justify-center" aria-hidden="true">
              <div className="absolute size-36 rounded-full border-2 border-dashed border-primary/18" />
              <div className="absolute size-24 rounded-full bg-primary/6" />
              <div className="absolute size-20 rounded-full border border-primary/12" />
              <div className="relative flex items-center justify-center size-16">
                <Clock className="size-8 text-primary/40" />
              </div>
              <div className="absolute size-2 rounded-full bg-primary/30 top-3 right-8" />
              <div className="absolute size-1.5 rounded-full bg-primary/20 bottom-4 right-4" />
              <div className="absolute size-1 rounded-full bg-primary/15 bottom-5 left-7" />
            </div>

            <div className="max-w-xs flex flex-col gap-2.5">
              <p className="font-serif text-2xl text-foreground leading-snug">
                Nothing here{" "}
                <span className="text-primary italic">yet</span>
              </p>
              <p className="text-sm text-muted-foreground leading-relaxed text-pretty">
                Recipes you open will appear here so you can find them again easily.
              </p>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}

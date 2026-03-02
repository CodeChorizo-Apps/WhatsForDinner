"use client"

import { useState, useEffect, useMemo, useRef } from "react"
import { BookOpen, Search, X, ChevronDown } from "lucide-react"
import { useAppStore } from "@/lib/store"
import { RecipeGrid } from "@/components/recipe-grid"
import { RecipeSkeletonGrid } from "@/components/recipe-skeleton"
import type { Recipe } from "@/lib/types"

const PAGE_SIZE = 10

type SortKey =
  | "best-match"
  | "quickest"
  | "longest"
  | "fewest-missing"
  | "a-z"
  | "z-a"

function parseCookTime(str: string): number {
  if (!str || str === "—") return Infinity
  const hours = parseInt(str.match(/(\d+)\s*hr/)?.[1] ?? "0")
  const mins  = parseInt(str.match(/(\d+)\s*min/)?.[1] ?? "0")
  return hours * 60 + mins
}

function sortRecipes(recipes: Recipe[], sort: SortKey): Recipe[] {
  return [...recipes].sort((a, b) => {
    switch (sort) {
      case "best-match":     return b.matchScore - a.matchScore
      case "quickest":       return parseCookTime(a.cookTime) - parseCookTime(b.cookTime)
      case "longest":        return parseCookTime(b.cookTime) - parseCookTime(a.cookTime)
      case "fewest-missing": return a.missingIngredients.length - b.missingIngredients.length
      case "a-z":            return a.title.localeCompare(b.title)
      case "z-a":            return b.title.localeCompare(a.title)
      default:               return 0
    }
  })
}

const SORT_OPTIONS: { key: SortKey; label: string; requiresIngredients?: boolean }[] = [
  { key: "best-match",      label: "Best Match",      requiresIngredients: true },
  { key: "fewest-missing",  label: "Fewest Missing",  requiresIngredients: true },
  { key: "quickest",        label: "Quickest" },
  { key: "longest",         label: "Longest" },
  { key: "a-z",             label: "A → Z" },
  { key: "z-a",             label: "Z → A" },
]

export default function RecipesPage() {
  const { ingredients } = useAppStore()
  const hasIngredients = ingredients.length > 0

  const [recipes, setRecipes] = useState<Recipe[]>([])
  const [offset, setOffset] = useState(0)
  const [hasMore, setHasMore] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [query, setQuery] = useState("")
  const [sort, setSort] = useState<SortKey>("a-z")

  const ingredientsKey = ingredients.map((i) => i.name).join(",")
  const prevIngredientsKey = useRef(ingredientsKey)

  // When ingredients are added/removed, switch to a sensible default sort
  useEffect(() => {
    setSort(hasIngredients ? "best-match" : "a-z")
  }, [hasIngredients])

  function buildUrl(currentOffset: number) {
    const params = new URLSearchParams({ offset: String(currentOffset), limit: String(PAGE_SIZE) })
    if (ingredientsKey) params.set("ingredients", ingredientsKey)
    return `/api/recipes/browse?${params}`
  }

  // Initial load / reload when ingredients change
  useEffect(() => {
    const controller = new AbortController()
    setIsLoading(true)
    setError(null)
    setRecipes([])
    setOffset(0)
    prevIngredientsKey.current = ingredientsKey

    fetch(buildUrl(0), { signal: controller.signal })
      .then((res) => res.json())
      .then(({ recipes: batch, hasMore: more }) => {
        setRecipes(batch)
        setHasMore(more)
        setOffset(PAGE_SIZE)
      })
      .catch((e) => {
        if (e instanceof Error && e.name === "AbortError") return
        setError("Could not load recipes. Please try again.")
      })
      .finally(() => setIsLoading(false))

    return () => controller.abort()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ingredientsKey])

  function loadMore() {
    setIsLoadingMore(true)
    fetch(buildUrl(offset))
      .then((res) => res.json())
      .then(({ recipes: batch, hasMore: more }) => {
        setRecipes((prev) => [...prev, ...batch])
        setHasMore(more)
        setOffset((prev) => prev + PAGE_SIZE)
      })
      .catch(() => setError("Could not load more recipes. Please try again."))
      .finally(() => setIsLoadingMore(false))
  }

  const displayRecipes = useMemo(() => {
    const q = query.toLowerCase().trim()
    const base = q
      ? recipes.filter(
          (r) =>
            r.title.toLowerCase().includes(q) ||
            r.description.toLowerCase().includes(q) ||
            r.usedIngredients.some((i) => i.toLowerCase().includes(q)) ||
            r.missingIngredients.some((i) => i.toLowerCase().includes(q)),
        )
      : recipes
    return sortRecipes(base, sort)
  }, [recipes, query, sort])

  const visibleSortOptions = SORT_OPTIONS.filter(
    (o) => !o.requiresIngredients || hasIngredients,
  )

  return (
    <div className="grain-overlay min-h-screen bg-background">
      <main className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-12">

        {/* Page header */}
        <div className="flex flex-col gap-1.5 mb-10">
          <div className="flex items-center gap-2.5">
            <div className="flex items-center justify-center size-8 rounded-xl bg-primary/12 text-primary">
              <BookOpen className="size-4" />
            </div>
            <h1 className="font-serif text-3xl md:text-4xl text-foreground">Recipes</h1>
          </div>
          <p className="text-sm text-muted-foreground pl-[42px]">
            {hasIngredients ? "Matched to your pantry" : "Browse our full recipe catalog"}
          </p>
        </div>

        {/* Initial loading skeleton */}
        {isLoading && (
          <div className="flex flex-col gap-7">
            <div className="flex items-center gap-2 text-sm text-muted-foreground animate-pulse">
              <span className="inline-block size-1.5 rounded-full bg-primary animate-pulse" aria-hidden="true" />
              Loading recipes…
            </div>
            <RecipeSkeletonGrid />
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="rounded-2xl border border-destructive/25 bg-destructive/5 px-5 py-4 text-center">
            <p className="text-sm text-destructive">{error}</p>
          </div>
        )}

        {/* Results */}
        {!isLoading && !error && (
          <>
            {/* Search bar */}
            <div className="relative mb-4">
              <Search
                className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-muted-foreground/50 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search loaded recipes by name or ingredient…"
                className="
                  w-full h-12 pl-11 pr-11 rounded-2xl
                  border border-border/80 bg-card
                  font-sans text-sm text-foreground
                  placeholder:text-muted-foreground/50
                  outline-none transition-all duration-200
                  focus:border-primary/50 focus:ring-2 focus:ring-primary/15
                "
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="
                    absolute right-3.5 top-1/2 -translate-y-1/2
                    flex items-center justify-center size-6 rounded-full
                    text-muted-foreground/50 hover:text-foreground hover:bg-muted/50
                    transition-colors duration-150
                  "
                >
                  <X className="size-3.5" />
                </button>
              )}
            </div>

            {/* Sort pills */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-6 scrollbar-none">
              <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-muted-foreground/60 shrink-0 pr-1">
                Sort
              </span>
              {visibleSortOptions.map((option) => (
                <button
                  key={option.key}
                  type="button"
                  onClick={() => setSort(option.key)}
                  className={`
                    shrink-0 h-8 px-3.5 rounded-full text-xs font-semibold
                    border transition-all duration-200
                    ${sort === option.key
                      ? "bg-primary text-primary-foreground border-primary shadow-sm"
                      : "bg-card text-muted-foreground border-border/70 hover:border-primary/40 hover:text-foreground"
                    }
                  `}
                >
                  {option.label}
                </button>
              ))}
            </div>

            {/* Count row */}
            <div className="flex items-center justify-between mb-6">
              <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-foreground bg-muted/80 border border-border/60 px-3 py-1.5 rounded-full">
                {query ? `${displayRecipes.length} found` : `${recipes.length} loaded`}
              </span>
              {hasIngredients && (
                <span className="text-xs text-muted-foreground">
                  <span className="font-semibold text-primary">{ingredients.length}</span>{" "}
                  ingredient{ingredients.length !== 1 ? "s" : ""} in pantry
                </span>
              )}
            </div>

            {displayRecipes.length > 0 ? (
              <div className="flex flex-col gap-10">
                <RecipeGrid recipes={displayRecipes} />

                {/* Load more */}
                {!query && hasMore && (
                  <div className="flex justify-center">
                    <button
                      type="button"
                      onClick={loadMore}
                      disabled={isLoadingMore}
                      className="
                        inline-flex items-center gap-2 h-11 px-7 rounded-xl
                        border border-border/80 bg-card
                        font-sans text-sm font-medium text-foreground
                        transition-all duration-200
                        hover:border-primary/40 hover:bg-primary/5 hover:text-primary
                        disabled:opacity-50 disabled:cursor-not-allowed
                      "
                    >
                      {isLoadingMore ? (
                        <>
                          <span className="size-3.5 rounded-full border-2 border-primary/30 border-t-primary animate-spin" aria-hidden="true" />
                          Loading…
                        </>
                      ) : (
                        <>
                          <ChevronDown className="size-4" aria-hidden="true" />
                          Load more recipes
                        </>
                      )}
                    </button>
                  </div>
                )}

                {!query && !hasMore && recipes.length > 0 && (
                  <p className="text-center text-xs text-muted-foreground/50 pb-4">
                    You've reached the end
                  </p>
                )}
              </div>
            ) : (
              <div className="py-20 text-center flex flex-col items-center gap-4">
                <Search className="size-9 text-muted-foreground/30" aria-hidden="true" />
                <div className="flex flex-col gap-1.5 max-w-xs">
                  <p className="font-serif text-xl text-foreground">No results</p>
                  <p className="text-sm text-muted-foreground">Try a different search term.</p>
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  )
}

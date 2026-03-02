"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import {
  Heart, Clock, Users, UtensilsCrossed, CheckCircle2, Circle,
  CookingPot, ExternalLink, ChefHat, AlertCircle,
} from "lucide-react"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { DeductionSummaryDialog } from "@/components/deduction-summary"
import { processRecipeDeductions, type DeductionSummary } from "@/lib/ingredientDeduction"
import type { Recipe } from "@/lib/types"
import type { RecipeDetails } from "@/app/api/recipe-details/route"
import { useAppStore } from "@/lib/store"
import { toast } from "sonner"

// ─── Skeleton ─────────────────────────────────────────────────────────────────

function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-lg bg-muted/60 ${className}`} />
}

function InstructionsSkeleton() {
  return (
    <div className="flex flex-col gap-3">
      {[80, 100, 65, 90, 75].map((w, i) => (
        <div key={i} className="flex gap-3 items-start">
          <Skeleton className="size-6 rounded-full shrink-0 mt-0.5" />
          <div className="flex-1 flex flex-col gap-1.5">
            <Skeleton className={`h-4`} style={{ width: `${w}%` }} />
            {i % 2 === 0 && <Skeleton className="h-4 w-1/2" />}
          </div>
        </div>
      ))}
    </div>
  )
}

// ─── Detail panel content ──────────────────────────────────────────────────────

interface DetailPanelProps {
  recipe: Recipe
  details: RecipeDetails | null
  detailsError: string | null
  detailsLoading: boolean
  saved: boolean
  onToggleSaved: () => void
  onMadeThis: () => void
}

function DetailPanel({
  recipe, details, detailsError, detailsLoading, saved, onToggleSaved, onMadeThis,
}: DetailPanelProps) {
  const sourceDomain = recipe.sourceUrl
    ? new URL(recipe.sourceUrl).hostname.replace(/^www\./, "")
    : null

  return (
    <div className="flex flex-col h-full overflow-y-auto">

      {/* ── Hero image ───────────────────────────────────────────── */}
      <div className="relative aspect-[4/3] w-full shrink-0 bg-secondary/40 overflow-hidden">
        {recipe.image ? (
          <>
            <Image src={recipe.image} alt={recipe.title} fill className="object-cover" sizes="448px" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" aria-hidden="true" />
            <div className="absolute bottom-3 left-4 flex items-center gap-1.5 rounded-full bg-black/45 backdrop-blur-sm px-2.5 py-1 text-white text-xs font-medium">
              <Clock className="size-3" aria-hidden="true" />
              {recipe.cookTime}
            </div>
          </>
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <UtensilsCrossed className="size-14 text-muted-foreground/25" aria-hidden="true" />
          </div>
        )}

        {/* Save */}
        <button
          type="button"
          onClick={onToggleSaved}
          aria-label={saved ? "Unsave recipe" : "Save recipe"}
          className="absolute top-4 right-4 flex items-center justify-center size-9 rounded-full bg-background/92 backdrop-blur-sm shadow-md shadow-black/12 hover:bg-background hover:scale-110 active:scale-95 transition-all duration-200"
        >
          <Heart className={`size-4 transition-all duration-200 ${saved ? "fill-primary text-primary" : "text-foreground/65"}`} aria-hidden="true" />
        </button>
      </div>

      {/* ── Body ────────────────────────────────────────────────── */}
      <div className="flex flex-col gap-6 p-6 flex-1">

        {/* Title & meta */}
        <div className="flex flex-col gap-2">
          <h2 className="font-serif text-2xl leading-snug text-foreground">{recipe.title}</h2>
          {recipe.description && (
            <p className="text-sm text-muted-foreground">{recipe.description}</p>
          )}
          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground pt-1">
            {recipe.cookTime !== "—" && (
              <span className="flex items-center gap-1.5">
                <Clock className="size-3.5 text-primary/70" aria-hidden="true" />
                {recipe.cookTime}
              </span>
            )}
            {recipe.servings > 0 && (
              <span className="flex items-center gap-1.5">
                <Users className="size-3.5 text-primary/70" aria-hidden="true" />
                {recipe.servings} servings
              </span>
            )}
          </div>
        </div>

        <div className="h-px bg-border/50" aria-hidden="true" />

        {/* ── Pantry match ─────────────────────────────────────── */}
        {(recipe.usedIngredients.length > 0 || recipe.missingIngredients.length > 0) && (
          <>
            <div className="flex flex-col gap-4">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.24em] text-muted-foreground">
                Your Pantry Match
              </h3>

              {recipe.usedIngredients.length > 0 && (
                <div className="flex flex-col gap-1.5">
                  <p className="text-xs font-semibold text-primary/80 uppercase tracking-wide">You have</p>
                  <ul className="flex flex-col gap-1.5">
                    {recipe.usedIngredients.map((ing, i) => (
                      <li key={`used-${i}`} className="flex items-start gap-2.5 text-sm text-foreground">
                        <CheckCircle2 className="size-4 text-primary shrink-0 mt-0.5" aria-hidden="true" />
                        {ing}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {recipe.missingIngredients.length > 0 && (
                <div className="flex flex-col gap-1.5">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Still need</p>
                  <ul className="flex flex-col gap-1.5">
                    {recipe.missingIngredients.map((ing, i) => (
                      <li key={`missing-${i}`} className="flex items-start gap-2.5 text-sm text-muted-foreground">
                        <Circle className="size-4 shrink-0 text-border mt-0.5" aria-hidden="true" />
                        {ing}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
            <div className="h-px bg-border/50" aria-hidden="true" />
          </>
        )}

        {/* ── Full ingredients (from scraper) ──────────────────── */}
        <div className="flex flex-col gap-3">
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.24em] text-muted-foreground">
            All Ingredients
          </h3>

          {detailsLoading && (
            <div className="flex flex-col gap-2">
              {[55, 70, 45, 80, 60].map((w, i) => (
                <Skeleton key={i} className="h-4" style={{ width: `${w}%` }} />
              ))}
            </div>
          )}

          {!detailsLoading && details?.ingredients && details.ingredients.length > 0 && (
            <ul className="flex flex-col gap-2">
              {details.ingredients.map((ing, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm text-foreground">
                  <span className="size-1.5 rounded-full bg-primary/60 shrink-0 mt-2" aria-hidden="true" />
                  {ing}
                </li>
              ))}
            </ul>
          )}

          {!detailsLoading && detailsError && (
            <div className="flex items-start gap-2 text-sm text-muted-foreground">
              <AlertCircle className="size-4 shrink-0 mt-0.5 text-muted-foreground/50" aria-hidden="true" />
              <span>Full ingredient list unavailable — <a href={recipe.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-foreground transition-colors">view on {sourceDomain}</a>.</span>
            </div>
          )}
        </div>

        <div className="h-px bg-border/50" aria-hidden="true" />

        {/* ── Instructions (from scraper) ───────────────────────── */}
        <div className="flex flex-col gap-4">
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.24em] text-muted-foreground">
            Instructions
          </h3>

          {detailsLoading && <InstructionsSkeleton />}

          {!detailsLoading && details?.instructions && details.instructions.length > 0 && (
            <ol className="flex flex-col gap-5">
              {details.instructions.map((step, i) => (
                <li key={i} className="flex items-start gap-3.5">
                  <span className="flex items-center justify-center size-6 rounded-full bg-primary/10 text-primary text-[11px] font-bold shrink-0 mt-0.5">
                    {i + 1}
                  </span>
                  <p className="text-sm text-foreground leading-relaxed pt-0.5">{step}</p>
                </li>
              ))}
            </ol>
          )}

          {!detailsLoading && !detailsError && (!details?.instructions || details.instructions.length === 0) && (
            <div className="flex items-start gap-2.5 p-4 rounded-xl bg-muted/40 border border-border/40">
              <ChefHat className="size-4 shrink-0 mt-0.5 text-muted-foreground/60" aria-hidden="true" />
              <p className="text-sm text-muted-foreground leading-relaxed">
                Instructions aren't available in-app for this recipe.{" "}
                {recipe.sourceUrl && (
                  <a href={recipe.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-foreground transition-colors">
                    View on {sourceDomain}
                  </a>
                )}
              </p>
            </div>
          )}

          {!detailsLoading && detailsError && (
            <div className="flex items-start gap-2.5 p-4 rounded-xl bg-muted/40 border border-border/40">
              <AlertCircle className="size-4 shrink-0 mt-0.5 text-muted-foreground/50" aria-hidden="true" />
              <p className="text-sm text-muted-foreground leading-relaxed">
                Couldn't load instructions — the site may block automated requests.{" "}
                {recipe.sourceUrl && (
                  <a href={recipe.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-foreground transition-colors">
                    View full recipe on {sourceDomain}
                  </a>
                )}
              </p>
            </div>
          )}
        </div>

        {/* ── Actions ───────────────────────────────────────────── */}
        <div className="flex flex-col gap-2.5 pt-2">
          {recipe.sourceUrl && (
            <a
              href={recipe.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 w-full h-11 rounded-xl border border-border/70 text-sm font-medium text-muted-foreground hover:text-foreground hover:border-border hover:bg-muted/40 transition-all duration-200"
            >
              <ExternalLink className="size-4" aria-hidden="true" />
              View on {sourceDomain}
            </a>
          )}
          <button
            type="button"
            onClick={onMadeThis}
            className="inline-flex items-center justify-center gap-2.5 w-full h-11 rounded-xl bg-primary/10 border border-primary/20 text-primary text-sm font-medium hover:bg-primary/18 transition-colors duration-200"
          >
            <CookingPot className="size-4" aria-hidden="true" />
            I made this
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── Public component ─────────────────────────────────────────────────────────

interface RecipeDetailSheetProps {
  recipe: Recipe
  trigger: React.ReactNode
}

export function RecipeDetailSheet({ recipe, trigger }: RecipeDetailSheetProps) {
  const { isRecipeSaved, saveRecipe, unsaveRecipe, addRecentRecipe, ingredients } = useAppStore()
  const saved = isRecipeSaved(recipe.id)

  const [open, setOpen]                   = useState(false)
  const [details, setDetails]             = useState<RecipeDetails | null>(null)
  const [detailsLoading, setDetailsLoading] = useState(false)
  const [detailsError, setDetailsError]   = useState<string | null>(null)
  const [deductionSummary, setDeductionSummary] = useState<DeductionSummary | null>(null)
  const [deductionOpen, setDeductionOpen] = useState(false)

  // Fetch full details when sheet opens (once per recipe)
  useEffect(() => {
    if (!open || !recipe.sourceUrl || details || detailsLoading) return
    setDetailsLoading(true)
    setDetailsError(null)

    fetch(`/api/recipe-details?url=${encodeURIComponent(recipe.sourceUrl)}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.error) throw new Error(data.error)
        setDetails(data as RecipeDetails)
      })
      .catch((e: Error) => setDetailsError(e.message))
      .finally(() => setDetailsLoading(false))
  }, [open, recipe.sourceUrl, details, detailsLoading])

  function handleOpenChange(v: boolean) {
    setOpen(v)
    if (v) addRecentRecipe(recipe)
  }

  function handleToggleSaved() {
    if (saved) {
      unsaveRecipe(recipe.id)
      toast("Recipe removed")
    } else {
      saveRecipe(recipe)
      toast.success("Recipe saved")
    }
  }

  function handleMadeThis() {
    if (recipe.usedIngredients.length === 0) {
      toast("No matched ingredients to deduct.")
      return
    }
    const summary = processRecipeDeductions(recipe, ingredients)
    if (summary.actions.length === 0 && summary.untracked.length === 0) {
      toast("No pantry items matched this recipe.")
      return
    }
    setDeductionSummary(summary)
    setDeductionOpen(true)
  }

  return (
    <>
      <Sheet open={open} onOpenChange={handleOpenChange}>
        <SheetTrigger asChild>{trigger}</SheetTrigger>
        <SheetContent
          side="right"
          className="w-full sm:max-w-lg p-0 bg-background border-l border-border/60 overflow-hidden"
        >
          <DetailPanel
            recipe={recipe}
            details={details}
            detailsError={detailsError}
            detailsLoading={detailsLoading}
            saved={saved}
            onToggleSaved={handleToggleSaved}
            onMadeThis={handleMadeThis}
          />
        </SheetContent>
      </Sheet>

      {deductionSummary && (
        <DeductionSummaryDialog
          summary={deductionSummary}
          open={deductionOpen}
          onOpenChange={setDeductionOpen}
        />
      )}
    </>
  )
}

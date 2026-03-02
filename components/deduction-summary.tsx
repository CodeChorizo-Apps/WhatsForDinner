"use client"

import { useState } from "react"
import { Trash2, AlertTriangle, RefreshCw, Info } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { useAppStore } from "@/lib/store"
import type { DeductionSummary, DeductionAction, DeductionActionType } from "@/lib/ingredientDeduction"
import { toast } from "sonner"

interface Props {
  summary: DeductionSummary
  open: boolean
  onOpenChange: (open: boolean) => void
}

const ACTION_META: Record<DeductionActionType, { icon: React.ElementType; color: string; label: string }> = {
  remove:    { icon: Trash2,         color: "text-destructive",          label: "Remove"    },
  low_stock: { icon: AlertTriangle,  color: "text-amber-500",            label: "Low stock" },
  update:    { icon: RefreshCw,      color: "text-primary",              label: "Update"    },
}

export function DeductionSummaryDialog({ summary, open, onOpenChange }: Props) {
  const { applyDeductions } = useAppStore()
  const [actions, setActions] = useState<DeductionAction[]>(summary.actions)

  function toggleKept(id: string) {
    setActions((prev) => prev.map((a) => a.ingredientId === id ? { ...a, kept: !a.kept } : a))
  }

  function handleConfirm() {
    applyDeductions({ ...summary, actions })

    const applied  = actions.filter((a) => !a.kept)
    const removed  = applied.filter((a) => a.action === "remove").map((a) => a.ingredientName)
    const lowStock = applied.filter((a) => a.action === "low_stock").map((a) => a.ingredientName)
    const updated  = applied.filter((a) => a.action === "update").map((a) => a.ingredientName)

    const parts: string[] = []
    if (removed.length)  parts.push(`Removed ${removed.join(", ")}`)
    if (lowStock.length) parts.push(`Flagged low: ${lowStock.join(", ")}`)
    if (updated.length)  parts.push(`Updated ${updated.join(", ")}`)

    if (parts.length) {
      toast.success("Pantry updated", { description: parts.join(" · ") })
    } else {
      toast("No changes applied")
    }
    onOpenChange(false)
  }

  const activeCount = actions.filter((a) => !a.kept).length

  // Build a human-readable summary sentence
  const removed  = actions.filter((a) => !a.kept && a.action === "remove").map((a) => a.ingredientName)
  const lowStock = actions.filter((a) => !a.kept && a.action === "low_stock").map((a) => a.ingredientName)
  const updated  = actions.filter((a) => !a.kept && a.action === "update").map((a) => a.ingredientName)

  const summaryParts: string[] = []
  if (removed.length)  summaryParts.push(`removed **${removed.join(", ")}**`)
  if (updated.length)  summaryParts.push(`updated **${updated.join(", ")}**`)
  if (lowStock.length) summaryParts.push(`flagged **${lowStock.join(", ")}** as low stock`)

  const summaryText = summaryParts.length
    ? `We've ${summaryParts.join(" and ")}. Does this look right?`
    : "No pantry changes to apply."

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md gap-0 p-0 overflow-hidden">
        <DialogHeader className="px-6 pt-6 pb-4 border-b border-border/50">
          <DialogTitle className="font-serif text-xl">Pantry Update</DialogTitle>
          <p className="text-sm text-muted-foreground leading-relaxed mt-1">
            Based on{" "}
            <span className="font-medium text-foreground">{summary.recipeTitle}</span>
          </p>
        </DialogHeader>

        <div className="px-6 py-4 flex flex-col gap-3">
          {/* Summary sentence */}
          {activeCount > 0 && (
            <p className="text-sm text-foreground/80 leading-relaxed">
              {summaryText.split(/\*\*(.+?)\*\*/g).map((part, i) =>
                i % 2 === 1
                  ? <strong key={i} className="text-foreground">{part}</strong>
                  : part
              )}
            </p>
          )}

          {/* Action list */}
          <div className="flex flex-col gap-2 max-h-64 overflow-y-auto -mx-1 px-1">
            {actions.map((action) => {
              const meta = ACTION_META[action.action]
              const Icon = meta.icon
              return (
                <div
                  key={action.ingredientId}
                  className={`
                    flex items-start justify-between gap-3 p-3 rounded-xl border
                    transition-all duration-200
                    ${action.kept
                      ? "opacity-45 bg-muted/20 border-border/30"
                      : "bg-card border-border/60"
                    }
                  `}
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    <Icon className={`size-4 shrink-0 mt-0.5 ${meta.color}`} aria-hidden="true" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground leading-snug">
                        {action.ingredientName}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">{action.reason}</p>
                      {action.newQuantity !== undefined && action.action !== "remove" && (
                        <p className="text-xs text-muted-foreground/70 mt-0.5">
                          {action.previousQuantity?.toFixed(1)} → {action.newQuantity.toFixed(1)} {action.unit}
                        </p>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleKept(action.ingredientId)}
                    className={`
                      shrink-0 text-xs font-semibold px-3 py-1.5 rounded-lg
                      border transition-all duration-200
                      ${action.kept
                        ? "bg-primary/10 text-primary border-primary/25"
                        : "bg-muted/60 text-muted-foreground border-border/50 hover:border-border"
                      }
                    `}
                  >
                    {action.kept ? "Kept" : "Keep"}
                  </button>
                </div>
              )
            })}
          </div>

          {/* Untracked items notice */}
          {summary.untracked.length > 0 && (
            <div className="flex items-start gap-2 p-3 rounded-xl bg-muted/40 border border-border/40">
              <Info className="size-3.5 mt-0.5 shrink-0 text-muted-foreground/60" />
              <p className="text-xs text-muted-foreground/70 leading-relaxed">
                Not tracked:{" "}
                <span className="text-muted-foreground">{summary.untracked.join(", ")}</span>
              </p>
            </div>
          )}
        </div>

        <DialogFooter className="px-6 pb-6 pt-2 flex gap-2">
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="
              flex-1 h-10 rounded-xl text-sm font-medium
              border border-border/70 text-muted-foreground
              hover:bg-muted/50 transition-colors duration-200
            "
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={activeCount === 0}
            className="
              flex-1 h-10 rounded-xl text-sm font-medium
              bg-primary text-primary-foreground
              hover:bg-primary/90 transition-colors duration-200
              disabled:opacity-40 disabled:cursor-not-allowed
            "
          >
            Confirm{activeCount > 0 ? ` (${activeCount})` : ""}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

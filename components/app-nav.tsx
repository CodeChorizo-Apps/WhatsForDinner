"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useTheme } from "next-themes"
import { useEffect, useState } from "react"
import { ChefHat, ShoppingBasket, BookOpen, Heart, History, House, Sun, Moon } from "lucide-react"

const navItems = [
  { href: "/", label: "Home", Icon: House },
  { href: "/ingredients", label: "Ingredients", Icon: ShoppingBasket },
  { href: "/recipes", label: "Recipes", Icon: BookOpen },
  { href: "/saved", label: "Saved", Icon: Heart },
  { href: "/history", label: "History", Icon: History },
] as const

export function AppNav() {
  const pathname = usePathname()
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  function isActive(href: string) {
    return href === "/" ? pathname === "/" : pathname.startsWith(href)
  }

  return (
    <>
      {/* ── Desktop left sidebar ────────────────────────── */}
      <nav
        aria-label="Main navigation"
        className="hidden md:flex flex-col fixed left-0 top-0 h-full w-[72px] z-40
                   bg-card border-r border-border/60 py-7 items-center gap-1"
      >
        {/* Wordmark icon */}
        <div className="mb-5 flex items-center justify-center size-9 rounded-xl bg-primary/12 text-primary" aria-hidden="true">
          <ChefHat className="size-[18px]" />
        </div>

        {navItems.map(({ href, label, Icon }) => {
          const active = isActive(href)
          return (
            <Link
              key={href}
              href={href}
              aria-label={label}
              aria-current={active ? "page" : undefined}
              className={`
                relative flex flex-col items-center gap-1.5 w-[56px] py-2.5 rounded-xl
                transition-all duration-200
                ${active
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                }
              `}
            >
              <Icon className="size-[18px]" aria-hidden="true" />
              <span className="text-[10px] font-semibold tracking-wide">{label}</span>
            </Link>
          )
        })}

        {/* Theme toggle — pinned to bottom */}
        {mounted && (
          <button
            type="button"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            className="
              mt-auto flex flex-col items-center gap-1.5 w-[56px] py-2.5 rounded-xl
              text-muted-foreground hover:bg-muted/60 hover:text-foreground
              transition-all duration-200
            "
          >
            {theme === "dark"
              ? <Sun className="size-[18px]" aria-hidden="true" />
              : <Moon className="size-[18px]" aria-hidden="true" />
            }
            <span className="text-[10px] font-semibold tracking-wide">Theme</span>
          </button>
        )}
      </nav>

      {/* ── Mobile bottom tab bar ───────────────────────── */}
      <nav
        aria-label="Main navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40
                   bg-card/95 backdrop-blur-md border-t border-border/60
                   flex safe-area-inset-bottom"
      >
        {navItems.map(({ href, label, Icon }) => {
          const active = isActive(href)
          return (
            <Link
              key={href}
              href={href}
              aria-label={label}
              aria-current={active ? "page" : undefined}
              className={`
                relative flex-1 flex flex-col items-center gap-1 py-3
                transition-colors duration-200
                ${active ? "text-primary" : "text-muted-foreground"}
              `}
            >
              <Icon className="size-5" aria-hidden="true" />
              <span className="text-[10px] font-semibold">{label}</span>
            </Link>
          )
        })}

        {/* Theme toggle */}
        {mounted && (
          <button
            type="button"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            className="flex-1 flex flex-col items-center gap-1 py-3 text-muted-foreground transition-colors duration-200"
          >
            {theme === "dark"
              ? <Sun className="size-5" aria-hidden="true" />
              : <Moon className="size-5" aria-hidden="true" />
            }
            <span className="text-[10px] font-semibold">Theme</span>
          </button>
        )}
      </nav>
    </>
  )
}

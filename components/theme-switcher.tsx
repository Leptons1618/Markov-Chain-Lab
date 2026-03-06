"use client"

import * as React from "react"
import { Moon, Sun, Monitor, Sparkles, Palette } from "lucide-react"
import { useTheme } from "next-themes"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { applyThemeDocumentClasses, appearanceThemes, type AppearanceTheme } from "@/lib/appearance"

export function ThemeSwitcher() {
  const { theme, resolvedTheme, setTheme } = useTheme()
  const [mounted, setMounted] = React.useState(false)

  React.useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return (
      <Button variant="ghost" size="icon" className="cursor-pointer">
        <Sun className="h-5 w-5" />
      </Button>
    )
  }

  const getThemeIcon = (themeName: AppearanceTheme) => {
    switch (themeName) {
      case "light":
        return <Sun className="mr-2 h-4 w-4" />
      case "dark":
        return <Moon className="mr-2 h-4 w-4" />
      case "dracula":
        return <Sparkles className="mr-2 h-4 w-4" />
      case "dawn":
      case "ocean":
        return <Palette className="mr-2 h-4 w-4" />
      default:
        return <Monitor className="mr-2 h-4 w-4" />
    }
  }

  const handleThemeChange = (newTheme: AppearanceTheme) => {
    setTheme(newTheme)
    applyThemeDocumentClasses(newTheme, resolvedTheme === "light" ? "light" : "dark")
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="cursor-pointer">
          <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0 dracula-theme:-rotate-90 dracula-theme:scale-0" />
          <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
          <Sparkles className="absolute h-5 w-5 rotate-90 scale-0 transition-all dracula-theme:rotate-0 dracula-theme:scale-100" />
          <span className="sr-only">Toggle theme</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>Appearance</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {appearanceThemes.map((themeOption) => (
          <DropdownMenuItem key={themeOption.id} onClick={() => handleThemeChange(themeOption.id)} className="cursor-pointer">
            {getThemeIcon(themeOption.id)}
            <span>{themeOption.label}</span>
            {theme === themeOption.id && <span className="ml-auto">✓</span>}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

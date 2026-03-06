import type React from "react"
import type { Metadata } from "next"
import { Inter, JetBrains_Mono } from "next/font/google"
import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { AuthProvider } from "@/components/auth/auth-provider"
import { Toaster } from "sonner"

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-jetbrains-mono",
})

export const metadata: Metadata = {
  title: "MarkovLearn | Interactive Markov Chains Learning Platform",
  description:
    "Master Markov chains and advanced mathematics through interactive visualizations, step-by-step tutorials, and hands-on tools.",
  icons: {
    icon: "/logo-icon.svg",
    apple: "/logo-icon.svg",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`antialiased`} suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  const theme = localStorage.getItem('theme');
                  if (!theme) {
                    // Set dracula as default if no theme is set
                    document.documentElement.classList.add('dark', 'dracula-theme');
                  } else if (theme === 'dracula') {
                    document.documentElement.classList.add('dark', 'dracula-theme');
                  } else if (theme === 'dawn') {
                    document.documentElement.classList.add('light', 'dawn-theme');
                  } else if (theme === 'ocean') {
                    document.documentElement.classList.add('dark', 'ocean-theme');
                  } else if (theme === 'dark') {
                    document.documentElement.classList.add('dark');
                  } else if (theme === 'light') {
                    document.documentElement.classList.add('light');
                  }

                  const rawSettings = localStorage.getItem('markov-user-settings');
                  if (rawSettings) {
                    const settings = JSON.parse(rawSettings);
                    if (settings.workspaceDensity) {
                      document.documentElement.dataset.uiDensity = settings.workspaceDensity;
                    }
                    if (settings.reduceMotion) {
                      document.documentElement.classList.add('reduced-motion');
                    }
                  }
                } catch (e) {}
              })();
            `,
          }}
        />
      </head>
      <body className={`font-sans ${inter.variable} ${jetbrainsMono.variable}`}>
        <ThemeProvider attribute="class" defaultTheme="dracula" enableSystem disableTransitionOnChange>
          <AuthProvider>
            {children}
            <Toaster 
              position="top-right" 
              richColors 
              closeButton
              toastOptions={{
                classNames: {
                  toast: "group toast group-[.toaster]:bg-background group-[.toaster]:text-foreground group-[.toaster]:border-border group-[.toaster]:shadow-lg",
                  description: "group-[.toast]:text-muted-foreground",
                  actionButton: "group-[.toast]:bg-primary group-[.toast]:text-primary-foreground",
                  cancelButton: "group-[.toast]:bg-muted group-[.toast]:text-muted-foreground",
                },
              }}
            />
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}

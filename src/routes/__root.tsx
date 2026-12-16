import type { ReactNode } from 'react'
import {
  createRootRoute,
  HeadContent,
  Link,
  Outlet,
  Scripts,
} from '@tanstack/react-router'
import { Providers } from '@/components/Providers'
import '@/globals.css'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'Horarios' },
      { name: 'description', content: 'Creador de horarios by paolo' },
    ],
    links: [{ rel: 'icon', href: '/favicon.ico' }],
  }),
  component: RootComponent,
  shellComponent: RootDocument,
  notFoundComponent: NotFound,
})

function RootComponent() {
  return (
    <Providers>
      <Outlet />
    </Providers>
  )
}

function RootDocument({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="es" suppressHydrationWarning data-vibrant-palette="true">
      <head>
        <HeadContent />
      </head>
      <body className="antialiased" suppressHydrationWarning>
        {children}
        <Scripts />
      </body>
    </html>
  )
}

function NotFound() {
  return (
    <main className="min-h-screen bg-gray-50 dark:bg-background flex flex-col items-center justify-center gap-4 p-6 text-center text-foreground">
      <h1 className="text-3xl font-bold">Página no encontrada</h1>
      <p className="text-muted">La carrera o página que buscas no existe.</p>
      <Link to="/" className="rounded-xl bg-accent px-4 py-2 font-semibold text-white">
        Volver al inicio
      </Link>
    </main>
  )
}

import './styles/global.css'

import type { ReactNode } from 'react'
import { Links, Meta, Scripts, ScrollRestoration } from 'react-router'

import { ASSEMBLE_BOOT_SCRIPT } from '@/shared/lib/motion'

import { RootLayout } from './layout/RootLayout'

/** HTML document shell, rendered at build time for every pre-rendered route. */
export function Layout({ children }: { children: ReactNode }) {
  return (
    // The boot script may add a class to <html> before hydration.
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#000000" />
        <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
        <script dangerouslySetInnerHTML={{ __html: ASSEMBLE_BOOT_SCRIPT }} />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  )
}

export default RootLayout

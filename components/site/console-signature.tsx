'use client'

import { useEffect } from 'react'

/** ASCII signature + hiring pitch for anyone who opens DevTools. */
export function ConsoleSignature() {
  useEffect(() => {
    const art = [
      '   _                       __         ',
      '  (_)_  ______  ____ _____/ /__ _   __',
      ' / / / / /_  / / __ `/ __  / _ \\ | / /',
      '/ / /_/ / / /_/ /_/ / /_/ /  __/ |/ / ',
      '/_/\\__, / /___/\\__,_/\\__,_/\\___/|___/  ',
      '  /____/                              ',
    ].join('\n')

    // eslint-disable-next-line no-console
    console.log(
      `%c${art}\n%cРаз уж вы здесь — значит, вам тоже интересно, как всё устроено.\n%cПишите: jyza3063@gmail.com`,
      'color: #e8a33d; font-family: monospace; font-size: 12px;',
      'color: inherit; font-size: 12px;',
      'color: #e8a33d; font-size: 12px; font-weight: bold;',
    )
  }, [])

  return null
}

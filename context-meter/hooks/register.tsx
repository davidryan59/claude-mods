import type { Register } from 'claude-code'

import type { Fill } from '../types'

const fillRef = { plugin: 'context-meter', key: 'fill' } as const
const tickRef = { plugin: 'context-meter', key: 'tick' } as const

const MINUTE = 60_000

// The minute timer; at most one runs, however often the session starts.
let ticker: { cancel: () => void } | undefined

// 83k, 400k, 1M: whole thousands below a million.
function short(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`
  if (n >= 1000) return `${Math.round(n / 1000)}k`
  return `${n}`
}

// The maximum is the compaction window where the engine has one, else the model's window.
function toFill(tokens: number | undefined, window: number, compactAt: number | undefined, expiresAt: number | undefined): Fill {
  return {
    tokens: tokens ?? 0,
    window: compactAt && compactAt > 0 ? compactAt : window,
    cacheExpiresAt: expiresAt ?? null,
  }
}

// Greys: the figures in a mid grey, their labels darker.
const DATA_GREY = '#8c8c8c'
const LABEL_GREY = '#707070'

type CacheLine = { label: string; figure: string }

// Whole minutes left, rounded up, so "1 min" shows until the cache is gone.
function cacheLine(expiresAt: number | null, now: number): CacheLine {
  if (expiresAt === null) return { label: 'cache', figure: 'not started' }
  const left = expiresAt - now
  if (left <= 0) return { label: 'cache', figure: 'expired' }
  return { label: 'cache expiry in', figure: `${Math.ceil(left / MINUTE)} min` }
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const result = await next(e)
    const { context, promptCache } = await $.session.usage()
    const compactAt = await $.session.usage({ breakdown: 'summary' }).then(
      u => u.context.breakdown?.rawMaxTokens,
      () => undefined,
    )
    const value = toFill(context.tokens, context.window, compactAt, promptCache?.expiresAt)
    await $.state.set(fillRef, value)

    // A write each minute redraws the band, so the minutes count down while idle.
    ticker?.cancel()
    ticker = $.clock.every(MINUTE, () => {
      void $.clock.now().then(now => $.state.set(tickRef, now))
    })
    return result
  })

  on('session.measure', async ($, e, next) => {
    const compactAt = await $.session.usage({ breakdown: 'summary' }).then(
      u => u.context.breakdown?.rawMaxTokens,
      () => undefined,
    )
    const value = toFill(e.context.tokens, e.context.window, compactAt, e.promptCache?.expiresAt)
    await $.state.set(fillRef, value)
    return next(e)
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const { value: f = null } = await $.state.get(fillRef)
    await $.state.get(tickRef)
    if (e.props.hasSurvey || f === null || f.window <= 0) return next(e)

    const now = await $.clock.now()
    const cache = cacheLine(f.cacheExpiresAt, now)
    const { Box, Text } = $.ui.resolve(e)
    return (
      <Box flexDirection="row" gap={4}>
        <Text color={LABEL_GREY}>
          context <Text color={DATA_GREY}>{short(f.tokens)} / {short(f.window)}</Text>
        </Text>
        <Text color={LABEL_GREY}>
          {cache.label} <Text color={DATA_GREY}>{cache.figure}</Text>
        </Text>
      </Box>
    )
  })
}

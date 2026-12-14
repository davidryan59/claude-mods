export type Fill = { tokens: number; window: number; cacheExpiresAt: number | null }

declare module 'claude-code' {
  interface PluginState {
    'context-meter': { fill: Fill | null; tick: number }
  }
}

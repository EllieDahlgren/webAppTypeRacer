import { useEffect, useState } from 'react'
import type { Player } from '../types/typing'

interface BotConfig {
  id: string
  name: string
  targetWpm: number
}

const BOT_CONFIGS: BotConfig[] = [
  { id: 'bot-1', name: 'Slowpoke', targetWpm: 30 },
  { id: 'bot-2', name: 'Steady', targetWpm: 50 },
  { id: 'bot-3', name: 'Speedy', targetWpm: 80 },
]

const TICK_MS = 200

export function useBots(passageLength: number, running: boolean): Player[] {
  const [players, setPlayers] = useState<Player[]>(() =>
    BOT_CONFIGS.map((b) => ({ id: b.id, name: b.name, progress: 0, wpm: 0 })),
  )

  useEffect(() => {
    if (!running) return
    const id = setInterval(() => {
      setPlayers((prev) =>
        prev.map((p) => {
          const config = BOT_CONFIGS.find((b) => b.id === p.id)
          if (!config || p.progress >= 1) return p
          // chars per tick = WPM * 5 chars / 60 sec * tick length
          const charsPerTick = (config.targetWpm * 5 * (TICK_MS / 1000)) / 60
          const jitter = 0.7 + Math.random() * 0.6 // makes bots feel less robotic
          const progress = Math.min(p.progress + (charsPerTick * jitter) / passageLength, 1)
          return { ...p, progress, wpm: config.targetWpm }
        }),
      )
    }, TICK_MS)
    return () => clearInterval(id)
  }, [running, passageLength])

  return players
}
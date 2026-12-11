import type { Quality } from '../engine/renderer'

export type UserPreferences = {
  sensitivity: number
  adsSensitivity: number
  fieldOfView: number
  quality: Quality
  invertY: boolean
  muted: boolean
  volume: number
  muteEmoteBubbles: boolean
}

export const DEFAULT_PREFERENCES: UserPreferences = {
  sensitivity: 1,
  adsSensitivity: 0.75,
  fieldOfView: 78,
  quality: 'medium',
  invertY: false,
  muted: false,
  volume: 0.8,
  muteEmoteBubbles: false,
}

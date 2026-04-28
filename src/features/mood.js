// ==================== 心情可视化 ====================
import { MOODS } from '../state.js';

export function getCurrentMood(state) {
  for (const mood of MOODS) {
    if (state.happiness >= mood.minHappy) return mood;
  }
  return MOODS[MOODS.length - 1];
}

export { MOODS };

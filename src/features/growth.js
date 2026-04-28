// ==================== 成长系统 ====================
import { GROWTH_STAGES } from '../state.js';

export function getGrowthStage(state) {
  if (!state || !state.birthTime) return GROWTH_STAGES[0];
  const ageHours = (Date.now() - state.birthTime) / (1000 * 60 * 60);
  if (ageHours < 1) return GROWTH_STAGES[0];
  if (ageHours < 3) return GROWTH_STAGES[1];
  if (ageHours < 10) return GROWTH_STAGES[2];
  if (ageHours < 24) return GROWTH_STAGES[3];
  return GROWTH_STAGES[4];
}

export function getAgeDisplay(state) {
  const ageHours = (Date.now() - state.birthTime) / (1000 * 60 * 60);
  if (ageHours < 1) return Math.floor(ageHours * 60) + '分钟';
  if (ageHours < 24) return Math.floor(ageHours) + '小时';
  return Math.floor(ageHours / 24) + '天';
}

export { GROWTH_STAGES };

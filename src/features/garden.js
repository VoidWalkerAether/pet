// ==================== 花园系统 ====================
import { FLOWER_TYPES } from '../state.js';

export function initGarden(state) {
  if (!state.garden) state.garden = { flowers: [] };
}

export function plantFlower(flowerId, state, saveState, addDiaryEntry, setSpeech, voice, playHappy) {
  if (!state.garden) state.garden = { flowers: [] };
  const flower = FLOWER_TYPES.find(f => f.id === flowerId);
  if (!flower) return;
  state.garden.flowers.push({
    type: flower.id,
    plantedAt: Date.now(),
    x: 40 + state.garden.flowers.length * 25,
  });
  setSpeech('种下了' + flower.emoji + ' ' + flower.name + '！');
  voice.speak('种下了' + flower.name);
  playHappy();
  saveState();
  addDiaryEntry('种了一朵' + flower.name + ' ' + flower.emoji);
}

export { FLOWER_TYPES };

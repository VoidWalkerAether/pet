// ==================== 食物系统 ====================
import { FOODS } from '../state.js';

export { FOODS };

export function renderFoodPanel(state, selectedFood) {
  const grid = document.getElementById('foodGrid');
  grid.innerHTML = '';
  for (const [id, food] of Object.entries(FOODS)) {
    if (!state.unlocked.foods.includes(id)) continue;
    const btn = document.createElement('button');
    btn.className = 'food-btn' + (id === selectedFood ? ' selected' : '');
    btn.textContent = food.emoji + ' ' + food.name;
    btn.addEventListener('click', () => {
      window.game.selectedFood = id;
      renderFoodPanel(state, id);
      updateFoodInfo(id);
    });
    grid.appendChild(btn);
  }
  updateFoodInfo(selectedFood);
}

export function updateFoodInfo(selectedFood) {
  const food = FOODS[selectedFood];
  const state = window.game.state;
  if (!state.unlocked.foods.includes(selectedFood)) {
    document.getElementById('foodInfo').textContent = '🔒 此食物未解锁，去🏪商店购买吧！';
    return;
  }
  const parts = [];
  if (food.hunger > 0) parts.push('饥饿+' + food.hunger);
  if (food.happiness > 0) parts.push('开心+' + food.happiness);
  if (food.energy > 0) parts.push('精力+' + food.energy);
  document.getElementById('foodInfo').textContent = food.emoji + ' ' + food.name + '：' + parts.join('，');
}

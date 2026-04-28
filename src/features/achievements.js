// ==================== 成就系统 ====================
import { ACHIEVEMENTS } from '../state.js';

export function checkAchievements(state, onUnlock) {
  const unlocked = [];
  for (const ach of ACHIEVEMENTS) {
    if (!state.stats.unlockedAchievements.includes(ach.id) && ach.check(state)) {
      state.stats.unlockedAchievements.push(ach.id);
      unlocked.push(ach);
    }
  }
  if (unlocked.length > 0 && onUnlock) {
    onUnlock(unlocked);
  }
  return unlocked;
}

export function renderAchievementPanel() {
  const grid = document.getElementById('achieveGrid');
  if (!grid) return;
  grid.innerHTML = '';
  let count = 0;
  for (const ach of ACHIEVEMENTS) {
    const isUnlocked = window.game.state.stats.unlockedAchievements.includes(ach.id);
    if (isUnlocked) count++;
    const div = document.createElement('div');
    div.style.cssText = `background:${isUnlocked ? '#2d2d44' : '#1a1a2e'};border:1px solid ${isUnlocked ? '#f5c542' : '#333'};border-radius:8px;padding:8px;text-align:center;`;
    div.innerHTML = `<div style="font-size:20px;">${ach.emoji}</div><div style="color:#f5c542;font-size:11px;">${isUnlocked ? ach.name : '???'}</div><div style="color:#888;font-size:10px;">${ach.desc}</div>`;
    grid.appendChild(div);
  }
  const el = document.getElementById('achieveCount');
  if (el) el.textContent = `(${count}/${ACHIEVEMENTS.length})`;
}

export { ACHIEVEMENTS };

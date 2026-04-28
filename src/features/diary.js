// ==================== 日记系统 ====================
export function initDiary(state) {
  if (!state.diary) state.diary = { entries: [] };
}

export function addDiaryEntry(state, text) {
  const today = new Date().toLocaleDateString();
  const last = state.diary.entries.length > 0 ? state.diary.entries[state.diary.entries.length - 1] : null;
  if (last && last.date === today) {
    last.events.push(text);
  } else {
    state.diary.entries.push({ date: today, events: [text] });
  }
  if (state.diary.entries.length > 30) state.diary.entries = state.diary.entries.slice(-30);
}

export function renderDiary(state) {
  const container = document.getElementById('diaryContent');
  container.innerHTML = '';
  const entries = state.diary.entries.slice().reverse();
  if (entries.length === 0) {
    container.innerHTML = '<div style="color:#888;font-size:12px;padding:10px;">还没有日记，快和' + state.name + '互动吧！</div>';
    return;
  }
  for (const entry of entries) {
    const div = document.createElement('div');
    div.style.cssText = 'background:#2d2d44;border:1px solid #444;border-radius:8px;padding:8px;margin-bottom:6px;';
    div.innerHTML = `<div style="color:#f5c542;font-size:12px;font-weight:bold;margin-bottom:4px;">📅 ${entry.date}</div>` +
      entry.events.map(e => `<div style="color:#ccc;font-size:11px;">• ${e}</div>`).join('');
    container.appendChild(div);
  }
}

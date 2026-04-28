// ==================== 抓老鼠小游戏 ====================
export function initMiniGame() {
  return {
    active: false,
    timer: 30,
    mouse: { x: 0, y: 0, speed: 2 },
    caught: 0,
    speedMod: 1,
  };
}

export function startMiniGame(mg, setState, saveState, addDiaryEntry, playHappy, setSpeech, voice) {
  mg.active = true;
  mg.timer = 30;
  mg.caught = 0;
  mg.speedMod = 1 + mg.caught * 0.3;
  mg.mouse.x = 50 + Math.random() * 200;
  mg.mouse.y = 160 + Math.random() * 30;
  setSpeech('抓住老鼠！点击捕获！');
}

export function stopMiniGame(mg, updateUI) {
  mg.active = false;
  if (updateUI) updateUI();
}

export function updateMiniGame(dt, mg, state, saveState, addDiaryEntry, setSpeech, voice, playHappy) {
  if (!mg.active) return;
  mg.timer -= dt;
  if (mg.timer <= 0) {
    mg.active = false;
    setSpeech('时间到！抓到了' + mg.caught + '只老鼠');
    return;
  }
  // Move mouse
  mg.mouse.x += mg.mouse.speed * mg.speedMod * (Math.random() - 0.5) * 4;
  mg.mouse.y += mg.mouse.speed * mg.speedMod * (Math.random() - 0.5) * 2;
  mg.mouse.x = Math.max(20, Math.min(280, mg.mouse.x));
  mg.mouse.y = Math.max(140, Math.min(220, mg.mouse.y));
  // Randomly change direction
  if (Math.random() < 0.02) {
    mg.mouse.x = 50 + Math.random() * 200;
    mg.mouse.y = 160 + Math.random() * 30;
  }
}

export function tryCatchMouse(e, mg, canvas, state, saveState, addDiaryEntry, setSpeech, voice, playHappy, updateUI) {
  if (!mg.active) return false;
  const rect = canvas.getBoundingClientRect();
  const scaleX = 300 / rect.width;
  const scaleY = 240 / rect.height;
  const cx = (e.clientX - rect.left) * scaleX;
  const cy = (e.clientY - rect.top) * scaleY;
  const dist = Math.sqrt((cx - mg.mouse.x) ** 2 + (cy - mg.mouse.y) ** 2);
  if (dist < 20) {
    mg.caught++;
    state.coins = (state.coins || 0) + 5;
    state.happiness = Math.min(100, state.happiness + 10);
    state.stats.totalMouse = (state.stats.totalMouse || 0) + 1;
    mg.speedMod = 1 + mg.caught * 0.3;
    mg.mouse.x = 50 + Math.random() * 200;
    mg.mouse.y = 160 + Math.random() * 30;
    setSpeech('抓到一只！+5金币');
    voice.speak('抓到老鼠');
    playHappy();
    addDiaryEntry('抓到了一只老鼠，获得5金币！');
    updateUI();
    saveState();
    return true;
  }
  return false;
}

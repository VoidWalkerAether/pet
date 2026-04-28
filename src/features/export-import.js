// ==================== 数据导出/导入 ====================
export function exportData(state, setSpeech, voice) {
  try {
    const data = JSON.stringify(state, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const link = document.createElement('a');
    link.download = state.name + '_backup_' + new Date().toLocaleDateString() + '.json';
    link.href = URL.createObjectURL(blob);
    link.click();
    URL.revokeObjectURL(link.href);
    setSpeech('数据已导出！');
    voice.speak('数据已导出');
  } catch(e) {
    setSpeech('导出失败：' + e.message);
  }
}

export function importData(file, state, saveState, updateUI, setSpeech, voice, playHappy) {
  const reader = new FileReader();
  reader.onload = function(e) {
    try {
      const data = JSON.parse(e.target.result);
      if (data.name && data.hunger !== undefined) {
        state.name = data.name;
        state.hunger = data.hunger;
        state.happiness = data.happiness;
        state.energy = data.energy;
        state.birthTime = data.birthTime;
        state.coins = data.coins || 0;
        state.stats = data.stats || state.stats;
        state.unlocked = data.unlocked || state.unlocked;
        state.garden = data.garden || state.garden;
        state.diary = data.diary || state.diary;
        state.secondPet = data.secondPet || state.secondPet;
        state.weather = data.weather || state.weather;
        saveState();
        updateUI();
        setSpeech('数据已导入！欢迎回来，' + state.name + '！');
        voice.speak('数据已导入，欢迎回来');
        playHappy();
      } else {
        setSpeech('导入失败：无效的数据文件');
      }
    } catch(e) {
      setSpeech('导入失败：' + e.message);
    }
  };
  reader.readAsText(file);
}

export function triggerImport(state, saveState, updateUI, setSpeech, voice, playHappy) {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = '.json';
  input.addEventListener('change', (e) => {
    if (e.target.files.length > 0) importData(e.target.files[0], state, saveState, updateUI, setSpeech, voice, playHappy);
  });
  input.click();
}

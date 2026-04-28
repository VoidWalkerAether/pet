// ==================== 多宠物系统 ====================
export function initSecondPet(state) {
  if (!state.secondPet) state.secondPet = { type: null, name: '' };
  return state.secondPet;
}

export function adoptSecondPet(type, state, saveState, setSpeech, voice, playHappy, addDiaryEntry) {
  if (state.secondPet.type) {
    setSpeech('已经有小伙伴了~');
    return;
  }
  state.secondPet.type = type;
  state.secondPet.name = type === 'dog' ? '旺财' : '小兔';
  setSpeech('欢迎' + state.secondPet.name + '加入！');
  voice.speak('欢迎' + state.secondPet.name + '加入');
  playHappy();
  saveState();
  addDiaryEntry(state, '迎来了新朋友' + state.secondPet.name + '！');
}

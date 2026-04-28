// ==================== 状态管理 ====================
export const STORAGE_KEY = 'house_cat_pet_v5';

export const FOODS = {
  fish:        { name: '小鱼',   emoji: '🐟', color: '#4fc3f7', hunger: 20, happiness: 5,  energy: 0,  phrase: '好吃的小鱼！' },
  cat_food:    { name: '猫粮',   emoji: '🥣', color: '#8d6e63', hunger: 15, happiness: 0,  energy: 10, phrase: '营养的猫粮！' },
  snack:       { name: '零食',   emoji: '🍪', color: '#d4a373', hunger: 5,  happiness: 15, energy: 0,  phrase: '好香的零食！' },
  can:         { name: '罐头',   emoji: '🥫', color: '#e53935', hunger: 30, happiness: 10, energy: 5,  phrase: '美味的罐头！' },
  dried_fish:  { name: '小鱼干', emoji: '🐠', color: '#ffcc80', hunger: 12, happiness: 8,  energy: 3,  phrase: '香香的小鱼干！' },
  milk:        { name: '牛奶',   emoji: '🥛', color: '#fff9c4', hunger: 8,  happiness: 6,  energy: 12, phrase: '好喝的牛奶！' },
};

export const ACHIEVEMENTS = [
  { id: 'feed_1',      name: '初次喂食',     emoji: '🍽️', desc: '第一次喂食', check: s => s.stats.totalFeed >= 1 },
  { id: 'feed_10',     name: '喂食新手',     emoji: '🍽️', desc: '喂食10次',   check: s => s.stats.totalFeed >= 10 },
  { id: 'feed_50',     name: '喂食达人',     emoji: '🍽️', desc: '喂食50次',   check: s => s.stats.totalFeed >= 50 },
  { id: 'feed_100',    name: '喂食大师',     emoji: '🍽️', desc: '喂食100次',  check: s => s.stats.totalFeed >= 100 },
  { id: 'play_10',     name: '玩耍达人',     emoji: '🧶', desc: '玩耍10次',   check: s => s.stats.totalPlay >= 10 },
  { id: 'hug_10',      name: '抱抱达人',     emoji: '🤗', desc: '抱抱10次',   check: s => s.stats.totalHug >= 10 },
  { id: 'chase_10',    name: '追逐达人',     emoji: '🏃', desc: '追逐10次',   check: s => s.stats.totalChase >= 10 },
  { id: 'pet_20',      name: '摸猫达人',     emoji: '👋', desc: '摸猫20次',   check: s => s.stats.totalPet >= 20 },
  { id: 'happy_80',    name: '开心宝贝',     emoji: '😄', desc: '开心值80+',  check: s => s.happiness >= 80 },
  { id: 'garden_4',    name: '花园小匠',     emoji: '🌱', desc: '种4朵花',    check: s => (s.garden?.flowers || []).length >= 4 },
  { id: 'accessory_1', name: '外观时尚',     emoji: '🎀', desc: '购买配饰',   check: s => (s.unlocked?.accessories || []).length >= 1 },
  { id: 'food_all',    name: '收藏家',       emoji: '🌟', desc: '解锁全部食物', check: s => (s.unlocked?.foods || []).length >= 6 },
  { id: 'multi_pet',   name: '多宠家庭',     emoji: '🐾', desc: '领养第二宠',  check: s => !!s.secondPet?.type },
  { id: 'diary_5',     name: '日记达人',     emoji: '📖', desc: '5天日记',    check: s => (s.diary?.entries || []).length >= 5 },
  { id: 'mouse_5',     name: '抓鼠高手',     emoji: '🐭', desc: '抓5只老鼠',  check: s => s.stats.totalMouse >= 5 },
];

export const WEATHER_TYPES = [
  { id: 'sunny',  name: '晴天', emoji: '☀️', particles: 'sun',    happyMod: 5  },
  { id: 'rainy',  name: '雨天', emoji: '🌧️', particles: 'rain',   happyMod: -3 },
  { id: 'snowy',  name: '雪天', emoji: '❄️', particles: 'snow',   happyMod: 8  },
  { id: 'cloudy', name: '多云', emoji: '☁️', particles: 'cloud',  happyMod: 0  },
  { id: 'windy',  name: '大风', emoji: '💨', particles: 'wind',   happyMod: -5 },
];

export const FLOWER_TYPES = [
  { id: 'rose',      name: '玫瑰',     emoji: '🌹' },
  { id: 'sunflower', name: '向日葵',   emoji: '🌻' },
  { id: 'tulip',     name: '郁金香',   emoji: '🌷' },
  { id: 'daisy',     name: '雏菊',     emoji: '🌼' },
];

export const GROWTH_STAGES = [
  { id: 'kitten',  name: '幼猫',   emoji: '🐱', scale: 0.7, headRatio: 1.3, bodyRatio: 0.7, eyeSize: 1.3 },
  { id: 'young',   name: '小猫',   emoji: '🐈', scale: 0.85, headRatio: 1.15, bodyRatio: 0.85, eyeSize: 1.15 },
  { id: 'teen',    name: '少年',   emoji: '🐈', scale: 1.0, headRatio: 1.0, bodyRatio: 1.0, eyeSize: 1.0 },
  { id: 'adult',   name: '成年',   emoji: '🐈‍⬛', scale: 1.15, headRatio: 0.9, bodyRatio: 1.15, eyeSize: 0.9 },
  { id: 'mature',  name: '成熟',   emoji: '🦁', scale: 1.3, headRatio: 0.8, bodyRatio: 1.3, eyeSize: 0.8 },
];

export const MOODS = [
  { name: '狂喜', emoji: '🥰', minHappy: 90, breathAmp: 3, blinkInterval: 2000 },
  { name: '开心', emoji: '😊', minHappy: 60, breathAmp: 2, blinkInterval: 3000 },
  { name: '普通', emoji: '😐', minHappy: 40, breathAmp: 1.5, blinkInterval: 3500 },
  { name: '难过', emoji: '😢', minHappy: 20, breathAmp: 1, blinkInterval: 4000 },
  { name: '沮丧', emoji: '😞', minHappy: 0,  breathAmp: 0.8, blinkInterval: 5000 },
];

export function loadState() {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (data) {
      const parsed = JSON.parse(data);
      return parsed;
    }
  } catch(e) {}
  return null;
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch(e) {}
}

export function tickState(state, options) {
  const { isSleeping, catPosition, currentWeather, getGrowthStage } = options;
  if (!isSleeping) {
    state.hunger = Math.max(0, state.hunger - 5.0);
    state.happiness = Math.max(0, state.happiness - 0.8);
    state.energy = Math.max(0, state.energy - 1.5);
    if (catPosition === 'outside') {
      const w = WEATHER_TYPES[currentWeather];
      if (w.happyMod !== 0) state.happiness = Math.max(0, state.happiness + w.happyMod * 0.1);
    }
  } else {
    const recovery = catPosition === 'inside' ? 1.5 : 1;
    state.energy = Math.min(100, state.energy + recovery);
    state.hunger = Math.max(0, state.hunger - 0.2);
  }
}

// ==================== 入口：初始化 + 游戏循环 ====================
import { STORAGE_KEY, FOODS, loadState, saveState as saveStateFn } from './state.js';
import { W, H, CX, HEAD_Y, GROUND_Y } from './renderer.js';
import { drawCat, drawGirl, drawSleepingGirl, drawDog, drawInsideScene, drawOutsideScene,
  drawWeatherParticles, drawMouse, drawMiniGameUI, drawMoodBubble, drawGarden,
  drawYarnBall, drawFood, drawSleepingZzz, drawDrool } from './renderer.js';
import { getAudioCtx, playMeow, playPurr, playEat, playHappy, playSad, playAmbientNoise, stopAmbientNoise } from './audio.js';
import { getCurrentMood } from './features/mood.js';
import { getGrowthStage, getAgeDisplay } from './features/growth.js';
import { checkAchievements } from './features/achievements.js';
import { initMiniGame, startMiniGame, stopMiniGame, updateMiniGame, tryCatchMouse } from './features/minigame.js';
import { initGarden, plantFlower } from './features/garden.js';
import { openShop, closeShop, buyItem, renderShop } from './features/shop.js';
import { initDiary, addDiaryEntry, renderDiary } from './features/diary.js';
import { initSecondPet, adoptSecondPet } from './features/multi-pet.js';
import { exportData, triggerImport } from './features/export-import.js';
import { renderFoodPanel, updateFoodInfo } from './features/food.js';
import { renderAchievementPanel } from './features/achievements.js';
import { getCurrentWeather, updateWeather, initWeather } from './features/weather.js';

// ==================== 游戏状态 ====================
const defaultState = {
  name: '小橘', hunger: 80, happiness: 60, energy: 75,
  coins: 0, birthTime: Date.now(),
  stats: { totalFeed: 0, totalPlay: 0, totalHug: 0, totalChase: 0, totalPet: 0, totalMouse: 0, fedFoods: [], unlockedAchievements: [] },
  unlocked: { foods: ['fish'], accessories: [] },
  garden: { flowers: [] }, diary: { entries: [] },
  secondPet: { type: null, name: '' }, weather: 0,
};

let state = { ...defaultState };
const saved = loadState();
if (saved) {
  state = { ...defaultState, ...saved };
  state.stats = { ...defaultState.stats, ...(saved.stats || {}) };
  state.unlocked = { ...defaultState.unlocked, ...(saved.unlocked || {}) };
  state.garden = { ...defaultState.garden, ...(saved.garden || {}) };
  state.diary = { ...defaultState.diary, ...(saved.diary || {}) };
  state.secondPet = { ...defaultState.secondPet, ...(saved.secondPet || {}) };
}

function saveState() { saveStateFn(state); }

// ==================== 全局暴露（供模块和测试访问） ====================
let audioCtx = null;
window.audioCtx = null; // will be set on first getAudioCtx call
const origGetCtx = getAudioCtx;
function getAudioCtxExposed() {
  const ctx = origGetCtx();
  window.audioCtx = ctx;
  audioCtx = ctx;
  return ctx;
}
// Override the module's getAudioCtx with exposed version
// We'll call getAudioCtxExposed() instead

// ==================== 语音系统 ====================
const PHRASES = {
  greeting: ['你好呀！我是{name}~', '欢迎来到我的家！', '今天想和我玩什么呢？'],
  hungry: ['肚子好饿...', '想吃小鱼了~', '有吃的吗？'],
  happy_g: ['好开心呀！', '最喜欢主人了~', '喵呜~'],
  playing: ['好好玩！', '毛线球真有趣！', '再来一次！'],
  chasing: ['来追我呀~', '跑得好快！', '嘻嘻~'],
  hugging: ['好温暖~', '抱抱真舒服！', '喜欢被抱着~'],
  petting: ['呼噜呼噜...', '摸得好舒服~', '再摸摸~'],
  petting_inside: ['呼噜呼噜...床好舒服...'],
  angry: ['别碰我！', '哼！', '挠你！'],
  sleeping: ['呼噜呼噜...晚安...', '好困...', 'Zzz...'],
  going_inside: ['回房子里休息~', '回家啦~'],
  going_outside: ['出去玩啦！', '外面的世界真大！'],
  sleeping_wake: ['天亮啦！起床啦！', '好困...再睡会儿...'],
};

const VoiceManager = {
  enabled: true,
  speak(text) {
    if (!this.enabled || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.rate = 1.1; u.pitch = 1.3; u.volume = 0.8;
    const voices = window.speechSynthesis.getVoices();
    if (voices.length > 0) u.voice = voices[0];
    window.speechSynthesis.speak(u);
  },
  action(key) {
    const phrases = PHRASES[key];
    if (!phrases) return;
    const text = phrases[Math.floor(Math.random() * phrases.length)].replace('{name}', state.name);
    this.speak(text);
  },
};

// ==================== 动画状态 ====================
const anim = {
  frame: 0, breathPhase: 0, breathAmp: 2, blinkInterval: 3000,
  blinkTimer: 0, isBlinking: false, blinkDuration: 150,
  whiskerTwitch: { left: 2000, right: 2000, timer: 2000 },
  expression: 'happy', tailAngle: 0.3, tailVel: 0, tailTarget: 0.3,
  isAngry: false, angryTimer: 0, eatMotion: 0, playBounce: 0,
  zzzPhase: 0, droolY: 0, isSleeping: false,
};

let currentAction = 'idle';
let isSleeping = false;
let catPosition = 'outside';
let selectedFood = 'fish';
let currentWeather = state.weather || 0;
let actionTimeout = null;
let miniGame = initMiniGame();
let secondPet = initSecondPet(state);

// Walk & girl animation
let walkAnim = { active: false, direction: 'in', progress: 0, catX: CX, catScale: 1, girlX: 100, girlScale: 1 };
let girlAnim = { active: false, type: 'idle', progress: 0, duration: 3, girlX: 80, catX: CX, catLiftY: 0, girlY: GROUND_Y };
let wakeAnim = { active: false, progress: 0, duration: 3 };

// ==================== Canvas 设置 ====================
const canvas = document.getElementById('catCanvas');
canvas.width = W;
canvas.height = H;
canvas.style.width = '500px';
canvas.style.height = (500 * H / W) + 'px';
canvas.style.imageRendering = 'pixelated';
canvas.style.imageRendering = '-moz-crisp-edges';
const ctx = canvas.getContext('2d');
ctx.imageSmoothingEnabled = false;

// ==================== 游戏主循环 ====================
function render(ts) {
  const dt = anim.frame === 0 ? 0.016 : 1 / 60;
  anim.frame++;
  anim.breathPhase += dt * 1.5;

  const mood = getCurrentMood(state);
  anim.breathAmp = mood.breathAmp;
  anim.blinkInterval = mood.blinkInterval;

  anim.blinkTimer += dt * 1000;
  if (!anim.isBlinking && anim.blinkTimer > anim.blinkInterval + Math.random() * 1500) {
    anim.isBlinking = true; anim.blinkTimer = 0;
    setTimeout(() => { anim.isBlinking = false; }, anim.blinkDuration);
  }

  anim.whiskerTwitch.timer -= dt * 1000;
  if (anim.whiskerTwitch.timer <= 0) {
    anim.whiskerTwitch.left = anim.whiskerTwitch.timer = 2000 + Math.random() * 4000;
    anim.whiskerTwitch.right = anim.whiskerTwitch.timer;
  }

  anim.expression = getExpression();
  if (anim.isAngry) { anim.angryTimer -= dt * 1000; if (anim.angryTimer <= 0) anim.isAngry = false; }
  if (currentAction === 'eating') anim.eatMotion += dt * 4;
  if (currentAction === 'playing') anim.playBounce += dt * 3;
  if (isSleeping) { anim.zzzPhase += dt * 2; anim.droolY += dt * 0.5; }

  // Tail
  const targets = { idle: 0.3, eating: 0.8, playing: 1.2, sleepy: 0.1, angry: 1.8, chasing: 1.5, hugging: 0.5 };
  anim.tailTarget = targets[anim.expression] || 0.3;
  anim.tailVel += (anim.tailTarget - anim.tailAngle) * 0.04;
  anim.tailVel *= 0.9;
  anim.tailAngle += anim.tailVel;

  // Mini game
  updateMiniGame(dt, miniGame, state, saveState, addDiaryEntry, setSpeech, VoiceManager, playHappy);

  // Walk animation
  if (walkAnim.active) {
    walkAnim.progress += dt * 0.6;
    if (walkAnim.progress >= 1) { walkAnim.progress = 1; walkAnim.active = false; }
    const t = walkAnim.progress;
    if (walkAnim.direction === 'in') {
      walkAnim.catX = CX + t * 140; walkAnim.catScale = 1 - t * 0.7;
      walkAnim.girlX = 100 + t * 200; walkAnim.girlScale = 1 * (1 - t * 0.5);
    } else {
      walkAnim.catX = (CX + 140) - t * 140; walkAnim.catScale = 0.3 + t * 0.7;
      walkAnim.girlX = 300 - t * 200; walkAnim.girlScale = 1 * (0.5 + t * 0.5);
    }
  }

  // Girl interaction animation
  if (girlAnim.active) {
    girlAnim.progress += dt / girlAnim.duration;
    if (girlAnim.progress >= 1) { girlAnim.progress = 1; girlAnim.active = false; }
    const p = girlAnim.progress;
    if (girlAnim.type === 'chasing') {
      girlAnim.girlX = 80 + p * 200; girlAnim.girlY = GROUND_Y;
      girlAnim.catX = girlAnim.girlX + 50 + Math.sin(p * Math.PI * 4) * 10;
    } else if (girlAnim.type === 'hugging') {
      if (p < 0.3) {
        const t = p / 0.3;
        girlAnim.girlX = 80 + t * 100; girlAnim.girlY = GROUND_Y;
        girlAnim.catX = CX; girlAnim.catLiftY = 0;
      } else if (p < 0.7) {
        const t = (p - 0.3) / 0.4;
        girlAnim.girlX = 180; girlAnim.girlY = GROUND_Y + 10;
        girlAnim.catX = 190; girlAnim.catLiftY = -10 - t * 15 + Math.sin(t * Math.PI * 3) * 2;
      } else {
        const t = (p - 0.7) / 0.3;
        girlAnim.girlX = 180 - t * 100; girlAnim.girlY = GROUND_Y + 10 * (1 - t);
        girlAnim.catX = CX; girlAnim.catLiftY = -(1 - t) * 25;
      }
    }
  }

  if (wakeAnim.active) {
    wakeAnim.progress += dt / wakeAnim.duration;
    if (wakeAnim.progress >= 1) { wakeAnim.progress = 1; wakeAnim.active = false; }
  }

  // ==================== 渲染 ====================
  ctx.clearRect(0, 0, W, H);

  if (catPosition === 'inside') drawInsideScene(ctx, !isSleeping);
  else { drawOutsideScene(ctx); drawWeatherParticles(ctx, getCurrentWeather().id); }

  const showCat = !(walkAnim.active && walkAnim.progress > 0.9);
  if (showCat) {
    const walkX = walkAnim.active ? walkAnim.catX : undefined;
    const walkSc = walkAnim.active ? walkAnim.catScale : undefined;
    const gX = girlAnim.active ? girlAnim.catX : undefined;
    const liftY = girlAnim.active ? girlAnim.catLiftY : 0;

    if (catPosition === 'inside' && isSleeping && !wakeAnim.active) {
      // Sleeping inside
    } else if (catPosition === 'inside' && wakeAnim.active) {
      // Waking up
    } else if (catPosition === 'inside' && !isSleeping && !wakeAnim.active) {
      // Inside awake
    } else {
      // Outside
      drawCat(ctx, anim, state, gX || walkX, walkSc, liftY);
      if (walkAnim.active) drawGirl(ctx, walkAnim.girlX, GROUND_Y, 'running', 0);
      if (catPosition === 'outside' && !walkAnim.active) {
        let girlExpr = 'idle';
        if (girlAnim.active) girlExpr = girlAnim.type === 'chasing' ? 'running' : girlAnim.type === 'hugging' ? 'hugging' : 'idle';
        drawGirl(ctx, girlAnim.active ? girlAnim.girlX : 80, GROUND_Y, girlExpr, girlAnim.progress);
      }
      // Second pet
      if (secondPet.type === 'dog') drawDog(ctx, 140, GROUND_Y - 8, 0.7, anim);
      // Garden
      drawGarden(ctx, state.garden);
      // Food & yarn
      if (currentAction === 'eating') drawFood(ctx, selectedFood);
      if (currentAction === 'playing') drawYarnBall(ctx, anim);
      // Mini game
      drawMouse(ctx, miniGame);
      drawMiniGameUI(ctx, miniGame);
      // Mood bubble
      drawMoodBubble(ctx, mood);
    }
  }

  // Sleeping effects
  if (isSleeping) {
    drawDrool(ctx, catPosition, anim);
    drawSleepingZzz(ctx, catPosition, anim);
  }

  requestAnimationFrame(render);
}

function getExpression() {
  if (anim.isAngry) return 'angry';
  if (isSleeping) return 'sleepy';
  if (currentAction === 'eating') return 'eating';
  if (currentAction === 'playing') return 'playing';
  if (girlAnim.active && girlAnim.type === 'chasing') return 'chasing';
  if (girlAnim.active && girlAnim.type === 'hugging') return 'hugging';
  if (state.hunger < 20 || state.happiness < 20) return 'sad';
  return 'happy';
}

// ==================== UI 管理 ====================
function setSpeech(t) {
  document.getElementById('speech').textContent = t;
  setTimeout(() => { if (document.getElementById('speech').textContent === t) setSpeech(''); }, 5000);
}

function updateUI() {
  const s = Math.round(state.hunger), h = Math.round(state.happiness), e = Math.round(state.energy);
  document.getElementById('barHunger').style.width = s + '%';
  document.getElementById('barHappy').style.width = h + '%';
  document.getElementById('barEnergy').style.width = e + '%';
  document.getElementById('valHunger').textContent = s;
  document.getElementById('valHappy').textContent = h;
  document.getElementById('valEnergy').textContent = e;
  document.getElementById('valCoins').textContent = state.coins || 0;
  const mood = getCurrentMood(state);
  document.getElementById('valMood').textContent = mood.emoji + ' ' + mood.name;
  const stage = getGrowthStage(state);
  document.getElementById('catName').textContent = state.name + ' 🐱 ' + stage.emoji + ' (' + getAgeDisplay(state) + ')';

  const btnFeed = document.getElementById('btnFeed');
  const btnPlay = document.getElementById('btnPlay');
  const btnChase = document.getElementById('btnChase');
  const btnHug = document.getElementById('btnHug');
  const btnHouse = document.getElementById('btnHouse');

  if (catPosition === 'inside') {
    btnFeed.disabled = true; btnPlay.disabled = true;
    btnChase.disabled = true; btnHug.disabled = true;
    document.getElementById('btnMiniGame').disabled = true;
    document.getElementById('btnShop').disabled = true;
    const btnConfirmFeed = document.getElementById('btnConfirmFeed');
    if (btnConfirmFeed) btnConfirmFeed.style.display = 'none';
    document.getElementById('foodPanel').style.display = 'none';
    document.getElementById('achievePanel').style.display = 'none';
    document.getElementById('shopPanel').style.display = 'none';
    document.getElementById('gardenPanel').style.display = 'none';
    document.getElementById('diaryPanel').style.display = 'none';
    document.getElementById('btnGarden').disabled = true;
    document.getElementById('btnDiary').disabled = true;
    if (isSleeping) { btnHouse.textContent = '☀️ 叫醒'; }
    else if (wakeAnim.active) { btnHouse.textContent = '⏳ 起床中...'; btnHouse.disabled = true; setTimeout(() => btnHouse.disabled = false, 3000); }
    else { btnHouse.textContent = '🌳 出去玩'; btnHouse.disabled = false; }
    document.getElementById('locBadge').textContent = '🏠 在房子里';
  } else {
    btnFeed.disabled = false; btnPlay.disabled = false;
    btnChase.disabled = false; btnHug.disabled = false;
    document.getElementById('btnMiniGame').disabled = isSleeping;
    document.getElementById('btnShop').disabled = false;
    document.getElementById('btnGarden').disabled = false;
    document.getElementById('btnDiary').disabled = false;
    btnHouse.textContent = isSleeping ? '☀️ 叫醒' : '🏠 回房子';
    document.getElementById('locBadge').textContent = '🌙 在外面 ' + getCurrentWeather().emoji + ' ' + getCurrentWeather().name;
  }

  const btnConfirmFeed = document.getElementById('btnConfirmFeed');
  if (document.getElementById('foodPanel').style.display === 'block') {
    if (btnConfirmFeed) btnConfirmFeed.style.display = 'inline-block';
  } else {
    if (btnConfirmFeed) btnConfirmFeed.style.display = 'none';
  }
}

// ==================== 状态衰减 ====================
function tickState() {
  if (!isSleeping) {
    state.hunger = Math.max(0, state.hunger - 5.0);
    state.happiness = Math.max(0, state.happiness - 0.8);
    state.energy = Math.max(0, state.energy - 1.5);
    if (catPosition === 'outside') {
      const w = getCurrentWeather();
      if (w.happyMod !== 0) state.happiness = Math.max(0, state.happiness + w.happyMod * 0.1);
    }
  } else {
    const recovery = catPosition === 'inside' ? 1.5 : 1;
    state.energy = Math.min(100, state.energy + recovery);
    state.hunger = Math.max(0, state.hunger - 0.2);
  }
  updateUI(); saveState(); checkAutoVoice();

  const newStage = getGrowthStage(state);
  if (!state.lastGrowthStage || state.lastGrowthStage !== newStage.id) {
    state.lastGrowthStage = newStage.id;
    setSpeech(state.name + ' 长大了！现在是' + newStage.emoji + ' ' + newStage.name + '啦！');
    VoiceManager.speak(state.name + '长大了，现在是' + newStage.name + '啦！');
  }

  if (catPosition === 'outside') updateWeather((w) => { currentWeather = w; state.weather = w; }, saveState);
}

function checkAutoVoice() {
  // Auto voice based on state
}

// ==================== 玩家操作 ====================
function feedCat() {
  if (catPosition === 'inside') { setSpeech(state.name + '在房子里呢，叫它出来再喂吧~'); return; }
  if (isSleeping) { setSpeech(state.name + '在睡觉，别吵醒它~'); return; }
  const food = FOODS[selectedFood];
  state.hunger = Math.min(100, state.hunger + food.hunger);
  state.happiness = Math.min(100, state.happiness + food.happiness);
  state.energy = Math.min(100, state.energy + food.energy);
  state.stats.totalFeed++;
  if (!state.stats.fedFoods.includes(selectedFood)) state.stats.fedFoods.push(selectedFood);
  currentAction = 'eating'; VoiceManager.action(food.phrase); updateUI(); saveState();
  playEat();
  setTimeout(() => playMeow(), 800);
  clearTimeout(actionTimeout); actionTimeout = setTimeout(() => currentAction = 'idle', 2500);
  setTimeout(() => checkAchievements(state, (unlocked) => {
    for (const a of unlocked) { setSpeech('解锁成就：' + a.emoji + ' ' + a.name); VoiceManager.speak('解锁成就' + a.name); }
  }), 500);
  addDiaryEntry(state, '吃了' + food.emoji + ' ' + food.name + '，好开心！');
  saveState();
}

function petCat(e) {
  if (tryCatchMouse(e, miniGame, canvas, state, saveState, addDiaryEntry, setSpeech, VoiceManager, playHappy, updateUI)) return;

  if (isSleeping) {
    if (catPosition === 'inside') { setSpeech('呼噜呼噜...床好舒服...'); VoiceManager.action('petting_inside'); }
    else { setSpeech(state.name + '在睡觉，轻轻摸~'); }
    state.happiness = Math.min(100, state.happiness + 5); state.stats.totalPet++; updateUI(); saveState(); return;
  }

  const rect = canvas.getBoundingClientRect();
  const scaleX = W / rect.width;
  const scaleY = H / rect.height;
  const clickX = (e.clientX - rect.left) * scaleX;
  const clickY = (e.clientY - rect.top) * scaleY;

  const pawY = BODY_Y + 18;
  const pawLeftX = CX - 28;
  const pawRightX = CX + 28;

  if ((Math.abs(clickX - pawLeftX) < 12 && Math.abs(clickY - pawY) < 12) ||
      (Math.abs(clickX - pawRightX) < 12 && Math.abs(clickY - pawY) < 12)) {
    anim.isAngry = true; anim.angryTimer = 3000;
    state.happiness = Math.max(0, state.happiness - 15);
    VoiceManager.action('angry'); playMeow();
    setSpeech('别碰我的爪子！挠你！');
    updateUI(); saveState(); return;
  }

  state.happiness = Math.min(100, state.happiness + 10); state.stats.totalPet++; VoiceManager.action('petting'); updateUI(); saveState();
  playPurr();
  const heart = document.createElement('div');
  heart.className = 'heart-float';
  heart.textContent = ['❤️', '💕', '💖', '💗'][Math.floor(Math.random() * 4)];
  heart.style.left = (e.clientX - rect.left) + 'px'; heart.style.top = (e.clientY - rect.top) + 'px';
  document.getElementById('app').appendChild(heart); setTimeout(() => heart.remove(), 1200);
}

function playCat() {
  if (catPosition === 'inside') { setSpeech(state.name + '在房子里呢，叫它出来再玩吧~'); return; }
  if (isSleeping) { setSpeech(state.name + '在睡觉，让它休息吧~'); return; }
  if (state.energy < 15) { setSpeech(state.name + '太累了，不想玩了~'); return; }
  state.happiness = Math.min(100, state.happiness + 15); state.energy = Math.max(0, state.energy - 10);
  state.hunger = Math.max(0, state.hunger - 5); state.stats.totalPlay++;
  currentAction = 'playing'; VoiceManager.action('playing'); updateUI(); saveState();
  playHappy();
  clearTimeout(actionTimeout); actionTimeout = setTimeout(() => currentAction = 'idle', 3500);
  setTimeout(() => checkAchievements(state, (unlocked) => {
    for (const a of unlocked) { setSpeech('解锁成就：' + a.emoji + ' ' + a.name); VoiceManager.speak('解锁成就' + a.name); }
  }), 500);
  addDiaryEntry(state, '玩了一会儿毛线球，好开心！');
  saveState();
}

function chaseCat() {
  if (catPosition === 'inside' || isSleeping || walkAnim.active || girlAnim.active) return;
  if (state.energy < 15) { setSpeech(state.name + '太累了，跑不动了~'); return; }
  girlAnim = { active: true, type: 'chasing', progress: 0, duration: 4, girlX: 80, catX: CX, catLiftY: 0, girlY: GROUND_Y };
  state.happiness = Math.min(100, state.happiness + 20); state.energy = Math.max(0, state.energy - 10);
  state.stats.totalChase++; VoiceManager.speak('来追我呀~');
  setTimeout(() => VoiceManager.action('chasing'), 2000);
  updateUI(); saveState();
  setTimeout(() => { girlAnim.active = false; currentAction = 'idle'; }, 4000);
  setTimeout(() => checkAchievements(state, (unlocked) => {
    for (const a of unlocked) { setSpeech('解锁成就：' + a.emoji + ' ' + a.name); VoiceManager.speak('解锁成就' + a.name); }
  }), 500);
}

function hugCat() {
  if (catPosition === 'inside' || isSleeping || walkAnim.active || girlAnim.active) return;
  girlAnim = { active: true, type: 'hugging', progress: 0, duration: 3, girlX: 80, catX: CX, catLiftY: 0, girlY: GROUND_Y };
  state.happiness = Math.min(100, state.happiness + 15); state.stats.totalHug++;
  VoiceManager.speak('好可爱的小猫咪~'); playPurr();
  setTimeout(() => VoiceManager.action('hugging'), 1500);
  updateUI(); saveState();
  setTimeout(() => { girlAnim.active = false; currentAction = 'idle'; }, 3000);
  setTimeout(() => checkAchievements(state, (unlocked) => {
    for (const a of unlocked) { setSpeech('解锁成就：' + a.emoji + ' ' + a.name); VoiceManager.speak('解锁成就' + a.name); }
  }), 500);
  addDiaryEntry(state, '被小女孩抱起来了~好温暖！');
  saveState();
}

function toggleHouse() {
  if (walkAnim.active || girlAnim.active) return;
  if (catPosition === 'outside') {
    isSleeping = true; VoiceManager.action('going_inside'); updateUI(); saveState();
    walkAnim.active = true; walkAnim.direction = 'in'; walkAnim.progress = 0; walkAnim.catX = CX; walkAnim.catScale = 1;
    setTimeout(() => { catPosition = 'inside'; updateUI(); saveState(); }, 1400);
  } else {
    if (isSleeping && catPosition === 'inside') {
      if (wakeAnim.active) return;
      wakeAnim.active = true; wakeAnim.progress = 0;
      VoiceManager.action('sleeping_wake');
      setSpeech('天亮啦！起床啦！');
      updateUI();
      setTimeout(() => { isSleeping = false; wakeAnim.active = false; updateUI(); saveState(); }, 3000);
      return;
    }
    isSleeping = false; VoiceManager.action('going_outside'); catPosition = 'outside';
    walkAnim.active = true; walkAnim.direction = 'out'; walkAnim.progress = 0; walkAnim.catX = CX + 140; walkAnim.catScale = 0.3;
    updateUI(); saveState();
  }
}

// ==================== 面板管理 ====================
function toggleFoodPanel() {
  const panel = document.getElementById('foodPanel');
  if (panel.style.display === 'none' || !panel.style.display) {
    panel.style.display = 'block'; renderFoodPanel(state, selectedFood);
  } else { panel.style.display = 'none'; }
}

function toggleAchievementPanel() {
  const panel = document.getElementById('achievePanel');
  const foodPanel = document.getElementById('foodPanel');
  if (panel.style.display === 'none' || !panel.style.display) {
    foodPanel.style.display = 'none';
    document.getElementById('btnConfirmFeed').style.display = 'none';
    panel.style.display = 'block'; renderAchievementPanel();
  } else { panel.style.display = 'none'; }
}

function openGarden() {
  if (catPosition === 'inside') { setSpeech('在房子里种不了花~'); return; }
  document.getElementById('foodPanel').style.display = 'none';
  document.getElementById('achievePanel').style.display = 'none';
  document.getElementById('shopPanel').style.display = 'none';
  const panel = document.getElementById('gardenPanel');
  panel.style.display = 'block';
  const grid = document.getElementById('gardenGrid');
  grid.innerHTML = '';
  for (const flower of [
    { id: 'rose', name: '玫瑰', emoji: '🌹' },
    { id: 'sunflower', name: '向日葵', emoji: '🌻' },
    { id: 'tulip', name: '郁金香', emoji: '🌷' },
    { id: 'daisy', name: '雏菊', emoji: '🌼' },
  ]) {
    const btn = document.createElement('button');
    btn.className = 'food-btn';
    btn.textContent = flower.emoji + ' ' + flower.name;
    btn.addEventListener('click', () => { plantFlower(flower.id, state, saveState, addDiaryEntry, setSpeech, VoiceManager, playHappy); });
    grid.appendChild(btn);
  }
  document.getElementById('gardenInfo').textContent = '已种 ' + (state.garden.flowers || []).length + ' 朵花';
}

function closeGarden() { document.getElementById('gardenPanel').style.display = 'none'; }

function openDiaryPanel() {
  closeShop(); closeGarden();
  document.getElementById('foodPanel').style.display = 'none';
  document.getElementById('achievePanel').style.display = 'none';
  const panel = document.getElementById('diaryPanel');
  panel.style.display = 'block'; renderDiary(state);
}

function closeDiaryPanel() { document.getElementById('diaryPanel').style.display = 'none'; }

function takeScreenshot() {
  try {
    const link = document.createElement('a');
    link.download = state.name + '_' + new Date().toLocaleDateString() + '.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
    setSpeech('照片已保存！' + state.name + '真可爱~');
    VoiceManager.speak('照片已保存'); playHappy();
  } catch(e) { setSpeech('保存失败...'); }
}

// ==================== 改名 ====================
function renameCat() {
  const edit = document.getElementById('nameEdit'), input = document.getElementById('nameInput');
  if (edit.style.display === 'none' || !edit.style.display) { edit.style.display = 'block'; input.value = state.name; input.focus(); }
  else { edit.style.display = 'none'; }
}

function confirmRename() {
  const name = document.getElementById('nameInput').value.trim();
  if (name) { state.name = name; setSpeech('以后我就叫 ' + name + ' 啦！'); VoiceManager.speak('我叫' + name); updateUI(); saveState(); }
  document.getElementById('nameEdit').style.display = 'none';
}

// ==================== 初始化 ====================
initGarden(state);
initDiary(state);
initWeather(state);

window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices();
window.speechSynthesis.getVoices();

let audioEnabled = false;
function enableAudio() {
  if (audioEnabled) return;
  audioEnabled = true;
  try { getAudioCtxExposed(); } catch(e) {}
  window.speechSynthesis.cancel();
  VoiceManager.speak('你好！我是' + state.name + '！点我摸摸~');
}
document.addEventListener('click', enableAudio, { once: true });

// 按钮事件
document.getElementById('btnFeed').addEventListener('click', () => { audioEnabled = true; toggleFoodPanel(); });
document.getElementById('btnConfirmFeed').addEventListener('click', () => { audioEnabled = true; feedCat(); });
document.getElementById('btnPlay').addEventListener('click', () => { audioEnabled = true; playCat(); });
document.getElementById('btnChase').addEventListener('click', () => { audioEnabled = true; chaseCat(); });
document.getElementById('btnHug').addEventListener('click', () => { audioEnabled = true; hugCat(); });
document.getElementById('btnHouse').addEventListener('click', () => { audioEnabled = true; toggleHouse(); });
document.getElementById('btnAchieve').addEventListener('click', () => { audioEnabled = true; toggleAchievementPanel(); });
document.getElementById('btnMiniGame').addEventListener('click', () => {
  audioEnabled = true;
  if (miniGame.active) { stopMiniGame(miniGame, updateUI); } else { startMiniGame(miniGame, state, saveState, addDiaryEntry, playHappy, setSpeech, VoiceManager); }
});
document.getElementById('btnShop').addEventListener('click', () => { audioEnabled = true; openShop(renderShop); });
document.getElementById('btnGarden').addEventListener('click', () => { audioEnabled = true; openGarden(); });
document.getElementById('btnPhoto').addEventListener('click', () => { audioEnabled = true; takeScreenshot(); });
document.getElementById('btnDiary').addEventListener('click', () => { audioEnabled = true; openDiaryPanel(); });
document.getElementById('btnAdopt').addEventListener('click', () => {
  audioEnabled = true;
  if (secondPet.type) { setSpeech(secondPet.name + '正在陪你玩呢~'); }
  else { if (confirm('要领养旺财🐶吗？它会成为猫咪的好伙伴！（免费）')) { adoptSecondPet('dog', state, saveState, setSpeech, VoiceManager, playHappy, addDiaryEntry); } }
});
document.getElementById('btnExport').addEventListener('click', () => { audioEnabled = true; exportData(state, setSpeech, VoiceManager); });
document.getElementById('btnImport').addEventListener('click', () => { audioEnabled = true; triggerImport(state, saveState, updateUI, setSpeech, VoiceManager, playHappy); });
document.getElementById('shopGrid').addEventListener('click', (e) => {
  const btn = e.target.closest('.shop-btn');
  if (!btn || btn.disabled) return;
  buyItem(btn.dataset.id, state, saveState, updateUI, setSpeech, VoiceManager, playHappy, playSad);
});
document.getElementById('catName').addEventListener('click', () => { audioEnabled = true; renameCat(); });
document.getElementById('nameInput').addEventListener('keydown', e => { if (e.key === 'Enter') confirmRename(); });
canvas.addEventListener('click', (e) => { audioEnabled = true; petCat(e); });

// 游戏窗口对象
window.game = { state, selectedFood, anim, miniGame, secondPet };

setSpeech('你好！我是 ' + state.name + '！点我摸摸~');
updateUI();
requestAnimationFrame(render);
setInterval(tickState, 10000);

// ==================== 宠物商店 ====================
import { FOODS } from '../state.js';

export const SHOP_ITEMS = [
  { id: 's_fish',     name: '小鱼礼包',   emoji: '🐟', price: 10, type: 'food', desc: '解锁小鱼', foodId: 'fish' },
  { id: 's_catfood',  name: '猫粮礼包',   emoji: '🥣', price: 8,  type: 'food', desc: '解锁猫粮', foodId: 'cat_food' },
  { id: 's_snack',    name: '零食礼包',   emoji: '🍪', price: 12, type: 'food', desc: '解锁零食', foodId: 'snack' },
  { id: 's_can',      name: '罐头礼包',   emoji: '🥫', price: 20, type: 'food', desc: '解锁罐头', foodId: 'can' },
  { id: 's_dried',    name: '小鱼干礼包', emoji: '🐠', price: 15, type: 'food', desc: '解锁小鱼干', foodId: 'dried_fish' },
  { id: 's_milk',     name: '牛奶礼包',   emoji: '🥛', price: 10, type: 'food', desc: '解锁牛奶', foodId: 'milk' },
  { id: 's_collar',   name: '项圈',       emoji: '🎀', price: 50, type: 'accessory', desc: '给猫咪戴项圈' },
  { id: 's_hat',      name: '小帽子',     emoji: '🎩', price: 80, type: 'accessory', desc: '给猫咪戴帽子' },
];

let shopOpen = false;

export function openShop(renderShop) {
  shopOpen = true;
  renderShop();
}

export function closeShop() {
  shopOpen = false;
  document.getElementById('shopPanel').style.display = 'none';
}

export function isShopOpen() { return shopOpen; }

export function buyItem(itemId, state, saveState, updateUI, setSpeech, voice, playHappy, playSad) {
  const item = SHOP_ITEMS.find(i => i.id === itemId);
  if (!item) return;
  if (state.coins < item.price) {
    setSpeech('金币不够啊~需要' + item.price + '金币');
    voice.speak('金币不够');
    playSad();
    return;
  }
  if (item.type === 'food') {
    if (state.unlocked.foods.includes(item.foodId)) {
      setSpeech(item.name + '已经拥有啦！');
      return;
    }
    state.unlocked.foods.push(item.foodId);
  } else {
    if (state.unlocked.accessories.includes(item.id)) {
      setSpeech(item.name + '已经拥有啦！');
      return;
    }
    state.unlocked.accessories.push(item.id);
  }
  state.coins -= item.price;
  setSpeech('购买了' + item.emoji + ' ' + item.name + '！');
  voice.speak('购买了' + item.name);
  playHappy();
  updateUI(); saveState();
}

export function renderShop(stateOverride) {
  const state = stateOverride || window.game.state;
  const panel = document.getElementById('shopPanel');
  panel.style.display = 'block';
  const grid = document.getElementById('shopGrid');
  grid.innerHTML = '';
  for (const item of SHOP_ITEMS) {
    const owned = item.type === 'food'
      ? state.unlocked.foods.includes(item.foodId)
      : state.unlocked.accessories.includes(item.id);
    const canBuy = state.coins >= item.price && !owned;
    const div = document.createElement('div');
    div.style.cssText = `background:${owned ? '#1a3a1a' : '#2d2d44'};border:1px solid ${owned ? '#4ecdc4' : '#f5c542'};border-radius:8px;padding:10px;text-align:center;`;
    div.innerHTML = `
      <div style="font-size:22px;">${item.emoji}</div>
      <div style="color:#f5c542;font-size:12px;font-weight:bold;">${item.name}</div>
      <div style="color:#aaa;font-size:10px;">${item.desc}</div>
      <div style="color:${canBuy ? '#4ecdc4' : '#888'};font-size:11px;margin:4px 0;">💰 ${item.price}</div>
      <button class="shop-btn" data-id="${item.id}" ${!canBuy ? 'disabled' : ''} style="font-size:11px;padding:4px 8px;">
        ${owned ? '已拥有' : '购买'}
      </button>
    `;
    grid.appendChild(div);
  }
  const el = document.getElementById('shopCoins');
  if (el) el.textContent = '💰 ' + (state.coins || 0) + ' 金币';
}

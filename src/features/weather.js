// ==================== 天气系统 ====================
import { WEATHER_TYPES } from '../state.js';
import { playAmbientNoise, stopAmbientNoise } from '../audio.js';

let weatherTimer = null;
let currentWeather = 0;

export function initWeather(state) {
  currentWeather = state.weather || Math.floor(Math.random() * WEATHER_TYPES.length);
}

export function updateWeather(setWeather, saveState) {
  const now = Date.now();
  if (!weatherTimer || now - weatherTimer > 60000 + Math.random() * 120000) {
    const old = currentWeather;
    currentWeather = Math.floor(Math.random() * WEATHER_TYPES.length);
    if (old !== currentWeather) {
      setWeather(currentWeather);
      saveState();
    }
    weatherTimer = now;
  }
}

export function getCurrentWeather() {
  return WEATHER_TYPES[currentWeather];
}

export function getAllWeather() {
  return WEATHER_TYPES;
}

export { WEATHER_TYPES };

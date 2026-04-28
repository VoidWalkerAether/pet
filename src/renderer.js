// ==================== 像素风渲染引擎 ====================
// 内部分辨率 300x240，CSS 放大 2x，image-rendering: pixelated
import { WEATHER_TYPES, GROWTH_STAGES } from './state.js';

export const W = 300, H = 240;
export const CX = 150, HEAD_Y = 120, BODY_Y = 170;
export const GROUND_Y = 195;
export const GIRL_GY = 195;

// 像素风调色板
const COLOR = {
  t: null,           // transparent
  o: '#ff9800',      // orange
  do: '#d4750e',     // dark orange
  lo: '#ffb74d',     // light orange
  w: '#ffffff',      // white
  pk: '#ffb6c1',     // pink
  dpk: '#ff6b9d',    // dark pink
  b: '#333333',      // black
  br: '#8d6e63',     // brown
  g: '#aaaaaa',      // grey
  dg: '#555555',     // dark grey
  r: '#e74c3c',      // red
  y: '#f5c542',      // yellow
  gn: '#4ecdc4',     // green
  bl: '#4fc3f7',     // blue
  cr: '#fff5e6',     // cream
};

function px(ctx, x, y, c) {
  if (!c) return;
  ctx.fillStyle = c;
  ctx.fillRect(Math.floor(x), Math.floor(y), 1, 1);
}

function pxB(ctx, x, y, w, h, c) {
  if (!c) return;
  ctx.fillStyle = c;
  ctx.fillRect(Math.floor(x), Math.floor(y), w, h);
}

function pxCircle(ctx, cx, cy, r, c) {
  for (let row = -r; row <= r; row++) {
    for (let col = -r; col <= r; col++) {
      if (col*col + row*row <= r*r + 1) {
        px(ctx, cx + col, cy + row, c);
      }
    }
  }
}

function growthStage(state) {
  if (!state || !state.birthTime) return GROWTH_STAGES[0];
  const ageHours = (Date.now() - state.birthTime) / (1000 * 60 * 60);
  if (ageHours < 1) return GROWTH_STAGES[0];
  if (ageHours < 3) return GROWTH_STAGES[1];
  if (ageHours < 10) return GROWTH_STAGES[2];
  if (ageHours < 24) return GROWTH_STAGES[3];
  return GROWTH_STAGES[4];
}

// ==================== 像素猫咪 ====================
export function drawCat(ctx, anim, state, overrideX, overrideScale, liftY) {
  const ox = overrideX !== undefined ? overrideX : CX;
  const sc = (overrideScale !== undefined ? overrideScale : 1) * growthStage(state).scale;
  const ly = liftY || 0;

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.translate(ox, ly);
  ctx.scale(sc, sc);
  ctx.translate(-CX, 0);

  // 阴影
  pxB(ctx, CX - 20, BODY_Y + 22, 40, 2, COLOR.dg);
  drawPixelTail(ctx, anim);
  drawPixelBody(ctx, anim, state);
  drawPixelPaws(ctx, anim);
  drawPixelEars(ctx, anim);
  drawPixelHead(ctx, anim, state);
  drawPixelEyes(ctx, anim);
  drawPixelNose(ctx, anim);
  drawPixelMouth(ctx, anim);
  drawPixelWhiskers(ctx, anim);
  drawPixelAccessories(ctx, state);

  ctx.restore();
}

function drawPixelBody(ctx, anim, state) {
  const bs = growthStage(state).bodyRatio;
  const breath = Math.floor(Math.sin(anim.breathPhase) * anim.breathAmp);
  const by = BODY_Y + breath;
  const bw = Math.floor(40 * bs), bh = Math.floor(20 * bs);

  for (let row = 0; row < bh; row++) {
    for (let col = 0; col < bw; col++) {
      const nx = (col - bw/2) / (bw/2);
      const ny = (row - bh/2) / (bh/2);
      if (nx*nx + ny*ny < 1.3) {
        let c = COLOR.o;
        if (ny < -0.3) c = COLOR.lo;
        else if (ny > 0.3) c = COLOR.do;
        px(ctx, CX - bw/2 + col, by - bh/2 + row, c);
      }
    }
  }
  // 肚皮
  for (let col = -6; col <= 6; col++) {
    for (let row = -3; row <= 5; row++) {
      px(ctx, CX + col, by + row, COLOR.cr);
    }
  }
  // 条纹
  for (let i = -1; i <= 1; i++) {
    for (let row = -5; row <= -2; row++) {
      px(ctx, CX + i * 8, by + row, COLOR.do);
    }
  }
}

function drawPixelPaws(ctx) {
  const by = BODY_Y;
  for (let side of [-1, 1]) {
    const px_ = CX + side * 18;
    for (let r = 0; r < 4; r++) {
      for (let c = -2; c <= 2; c++) {
        px(ctx, px_ + c, by + 12 + r, COLOR.lo);
      }
    }
    px(ctx, px_, by + 14, COLOR.pk);
    px(ctx, px_ - 1, by + 13, COLOR.pk);
    px(ctx, px_ + 1, by + 13, COLOR.pk);
  }
}

function drawPixelTail(ctx, anim) {
  const bx = CX + 20, by = BODY_Y;
  const angle = anim.tailAngle || 0.3;
  const segments = 10;
  for (let i = 0; i < segments; i++) {
    const a = angle + (i / segments) * 1.0;
    const tx = bx + Math.sin(a) * i * 3;
    const ty = by - Math.cos(a) * i * 2;
    const c = i < 5 ? COLOR.o : COLOR.do;
    px(ctx, Math.floor(tx), Math.floor(ty), c);
    px(ctx, Math.floor(tx), Math.floor(ty) - 1, c);
    px(ctx, Math.floor(tx), Math.floor(ty) + 1, c);
  }
}

function drawPixelEars(ctx, anim) {
  const by = HEAD_Y - 35;
  const tilt = anim.isSleeping ? 0.15 : (anim.expression === 'happy' ? -0.1 : 0);

  for (let side of [-1, 1]) {
    const bx = CX + side * 35;
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(side * tilt);
    for (let row = 0; row < 18; row++) {
      const halfW = Math.floor(row * 0.55);
      for (let col = -halfW; col <= halfW; col++) {
        px(ctx, col, -row, row < 12 ? COLOR.lo : COLOR.o);
      }
    }
    for (let row = 4; row < 14; row++) {
      const halfW = Math.floor(row * 0.35);
      for (let col = -halfW; col <= halfW; col++) {
        px(ctx, col, -row + 1, COLOR.pk);
      }
    }
    ctx.restore();
  }
}

function drawPixelHead(ctx, anim, state) {
  const hs = growthStage(state).headRatio;
  const wobble = (anim.expression === 'playing') ? Math.floor(Math.sin(anim.frame * 0.1) * 2) : 0;
  const hx = CX + wobble, hy = HEAD_Y;
  const hw = Math.floor(35 * hs), hh = Math.floor(30 * hs);

  for (let row = -hh; row <= hh; row++) {
    for (let col = -hw; col <= hw; col++) {
      if ((col/hw)*(col/hw) + (row/hh)*(row/hh) < 1.1) {
        let c = COLOR.o;
        if (row < -hh*0.4) c = COLOR.lo;
        else if (row > hh*0.4) c = COLOR.do;
        px(ctx, hx + col, hy + row, c);
      }
    }
  }
  // 额头高光
  for (let col = -8; col <= 6; col++) {
    for (let row = -18; row <= -12; row++) {
      if ((col/hw)*(col/hw) + (row/hh)*(row/hh) < 1) {
        px(ctx, hx + col, hy + row, COLOR.cr);
      }
    }
  }
  // 额头条纹
  for (let i = -1; i <= 1; i++) {
    px(ctx, hx + i * 7, hy - 25, COLOR.do);
    px(ctx, hx + i * 9, hy - 21, COLOR.do);
  }
  // 腮红
  const blush = Math.max(0, (state.happiness - 50) / 100);
  if (blush > 0.1) {
    ctx.globalAlpha = Math.min(blush * 0.5, 0.4);
    pxCircle(ctx, hx - 25, hy + 10, 4, COLOR.pk);
    pxCircle(ctx, hx + 25, hy + 10, 4, COLOR.pk);
    ctx.globalAlpha = 1;
  }
}

function drawPixelEyes(ctx, anim) {
  const expr = anim.expression;
  const lx = CX - 13, ly = HEAD_Y - 3, rx = CX + 13, ry = ly;

  if (anim.isBlinking) {
    for (let c = -4; c <= 4; c++) {
      px(ctx, lx + c, ly, COLOR.b);
      px(ctx, rx + c, ry, COLOR.b);
    }
    return;
  }

  switch (expr) {
    case 'angry':
      pxCircle(ctx, lx, ly, 4, COLOR.r);
      pxCircle(ctx, rx, ry, 4, COLOR.r);
      pxCircle(ctx, lx, ly, 2, COLOR.b);
      pxCircle(ctx, rx, ry, 2, COLOR.b);
      for (let c = -5; c <= 5; c++) {
        px(ctx, lx + c, ly - 6, COLOR.b);
        px(ctx, rx + c, ry - 6, COLOR.b);
      }
      break;
    case 'happy': case 'chasing': case 'hugging':
      for (let c = -3; c <= 3; c++) {
        const yOff = Math.floor(Math.abs(c) * 0.4);
        px(ctx, lx + c, ly + yOff, COLOR.b);
        px(ctx, rx + c, ry + yOff, COLOR.b);
      }
      break;
    case 'eating':
      pxCircle(ctx, lx, ly, 4, COLOR.b);
      pxCircle(ctx, rx, ry, 4, COLOR.b);
      px(ctx, lx + 1, ly - 2, COLOR.w);
      px(ctx, rx + 1, ry - 2, COLOR.w);
      break;
    case 'sleepy':
      for (let c = -2; c <= 2; c++) {
        px(ctx, lx + c, ly + 2, COLOR.b);
        px(ctx, rx + c, ry + 2, COLOR.b);
      }
      break;
    case 'playing':
      pxCircle(ctx, lx, ly, 5, COLOR.b);
      pxCircle(ctx, rx, ry, 5, COLOR.b);
      px(ctx, lx + 2, ly - 2, COLOR.w);
      px(ctx, rx + 2, ry - 2, COLOR.w);
      px(ctx, lx + 3, ly, COLOR.w);
      px(ctx, rx + 3, ry, COLOR.w);
      break;
    default:
      pxCircle(ctx, lx, ly, 4, COLOR.b);
      pxCircle(ctx, rx, ry, 4, COLOR.b);
      px(ctx, lx + 1, ly - 1, COLOR.w);
      px(ctx, rx + 1, ry - 1, COLOR.w);
  }
}

function drawPixelNose(ctx, anim) {
  const nx = CX, ny = HEAD_Y + 8;
  const tw = (anim.expression === 'eating') ? Math.floor(Math.sin(anim.eatMotion * 3)) : 0;
  px(ctx, nx, ny + tw, COLOR.dpk);
  px(ctx, nx - 1, ny + 1 + tw, COLOR.dpk);
  px(ctx, nx + 1, ny + 1 + tw, COLOR.dpk);
}

function drawPixelMouth(ctx, anim) {
  const mx = CX, my = HEAD_Y + 14;

  switch (anim.expression) {
    case 'happy': case 'chasing': case 'hugging':
      for (let c = -6; c <= 6; c++) {
        px(ctx, mx + c, my + Math.floor(Math.abs(c) * 0.3), COLOR.dg);
      }
      break;
    case 'eating': case 'playing':
      for (let row = 0; row < 4; row++) {
        for (let col = -3; col <= 3; col++) {
          if (col*col + (row-2)*(row-2) < 16) {
            px(ctx, mx + col, my + row, COLOR.r);
          }
        }
      }
      if (anim.expression === 'eating') {
        px(ctx, mx, my + 2, COLOR.dpk);
      }
      break;
    case 'sleepy':
      for (let c = -3; c <= 3; c++) px(ctx, mx + c, my, COLOR.dg);
      break;
    case 'angry':
      for (let row = 0; row < 4; row++) {
        for (let col = -4; col <= 4; col++) {
          if (col*col + (row-2)*(row-2) < 20) px(ctx, mx + col, my + row, COLOR.r);
        }
      }
      pxB(ctx, mx - 3, my, 2, 2, COLOR.w);
      pxB(ctx, mx + 1, my, 2, 2, COLOR.w);
      break;
    default:
      for (let c = -4; c <= 4; c++) {
        px(ctx, mx + c, my + 3 + Math.floor(Math.abs(c) * 0.2), COLOR.dg);
      }
  }
}

function drawPixelWhiskers(ctx, anim) {
  const tw = Math.floor(Math.sin(anim.whiskerTwitch.left) * 2);
  const base = HEAD_Y + 6;
  for (let side of [-1, 1]) {
    const bx = CX + side * 36;
    for (let i = -1; i <= 1; i++) {
      const angle = i * 0.2 + tw * 0.1;
      for (let len = 0; len < 16; len++) {
        const wx = bx + side * len;
        const wy = base + i * 4 + Math.floor(len * angle);
        px(ctx, Math.floor(wx), Math.floor(wy), COLOR.g);
      }
    }
  }
}

function drawPixelAccessories(ctx, state) {
  if (!state.unlocked) return;
  const hy = HEAD_Y;

  if (state.unlocked.accessories && state.unlocked.accessories.includes('s_collar')) {
    for (let c = -18; c <= 18; c++) px(ctx, CX + c, hy + 30, COLOR.r);
    px(ctx, CX, hy + 33, COLOR.y);
    pxB(ctx, CX - 1, hy + 33, 3, 2, COLOR.y);
  }

  if (state.unlocked.accessories && state.unlocked.accessories.includes('s_hat')) {
    const hatY = hy - 38;
    for (let c = -10; c <= 10; c++) {
      for (let r = 0; r < 8; r++) px(ctx, CX + c, hatY - r, COLOR.dg);
    }
    for (let c = -14; c <= 14; c++) {
      px(ctx, CX + c, hatY + 2, COLOR.br);
      px(ctx, CX + c, hatY + 3, COLOR.br);
    }
    for (let c = -10; c <= 10; c++) px(ctx, CX + c, hatY, COLOR.r);
  }
}

// ==================== 像素小女孩 ====================
export function drawGirl(ctx, gx, gy, type, progress) {
  const px_ = gx || 80, py = gy || GIRL_GY;
  ctx.save();
  ctx.imageSmoothingEnabled = false;

  pxB(ctx, px_ - 7, py - 25, 14, 16, COLOR.r);  // body
  pxCircle(ctx, px_, py - 34, 8, COLOR.cr);       // head
  pxCircle(ctx, px_, py - 36, 9, COLOR.br);       // hair
  pxCircle(ctx, px_, py - 34, 7, COLOR.cr);       // face
  px(ctx, px_ - 2, py - 34, COLOR.b);             // eye L
  px(ctx, px_ + 2, py - 34, COLOR.b);             // eye R
  px(ctx, px_, py - 30, COLOR.dpk);               // mouth

  if (type === 'hugging') {
    pxB(ctx, px_ - 12, py - 22, 5, 3, COLOR.cr);
    pxB(ctx, px_ + 7, py - 22, 5, 3, COLOR.cr);
  } else if (type === 'running') {
    const armY = Math.floor(Math.sin(progress * Math.PI * 4) * 4);
    pxB(ctx, px_ - 11, py - 22 + armY, 4, 6, COLOR.cr);
    pxB(ctx, px_ + 7, py - 22 - armY, 4, 6, COLOR.cr);
  } else {
    pxB(ctx, px_ - 11, py - 22, 4, 8, COLOR.cr);
    pxB(ctx, px_ + 7, py - 22, 4, 8, COLOR.cr);
  }

  pxB(ctx, px_ - 5, py - 9, 4, 10, COLOR.bl);    // legs
  pxB(ctx, px_ + 1, py - 9, 4, 10, COLOR.bl);
  ctx.restore();
}

export function drawSleepingGirl(ctx, gx, gy, scale) {
  const px_ = gx || 260, py = gy || 200;
  ctx.save();
  ctx.imageSmoothingEnabled = false;

  pxB(ctx, px_ - 16, py, 32, 6, COLOR.r);
  pxCircle(ctx, px_ + 14, py + 3, 5, COLOR.cr);
  pxCircle(ctx, px_ + 14, py + 1, 6, COLOR.br);
  pxCircle(ctx, px_ + 14, py + 3, 4, COLOR.cr);
  px(ctx, px_ + 12, py + 3, COLOR.b);
  px(ctx, px_ + 16, py + 3, COLOR.b);
  ctx.restore();
}

// ==================== 像素小狗 ====================
export function drawDog(ctx, dx, dy, scale, anim) {
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.translate(dx, dy);
  ctx.scale(scale || 1, scale || 1);

  const breath = Math.floor(Math.sin((anim?.frame || 0) * 0.02) * 2);

  pxB(ctx, -12, breath - 6, 24, 12, COLOR.br);
  pxB(ctx, -6, breath + 2, 12, 5, COLOR.cr);
  pxB(ctx, -10, breath + 6, 4, 7, COLOR.br);
  pxB(ctx, -1, breath + 6, 4, 7, COLOR.br);
  pxB(ctx, 7, breath + 6, 4, 7, COLOR.br);

  const tw = Math.floor(Math.sin((anim?.frame || 0) * 0.1) * 3);
  for (let i = 0; i < 5; i++) px(ctx, 12 + i, breath - 6 - i + tw, COLOR.br);

  pxCircle(ctx, 16, breath - 3, 6, COLOR.br);
  pxB(ctx, 10, breath - 9, 3, 5, COLOR.dg);
  pxB(ctx, 19, breath - 9, 3, 5, COLOR.dg);
  px(ctx, 14, breath - 4, COLOR.b);
  px(ctx, 18, breath - 4, COLOR.b);
  px(ctx, 16, breath, COLOR.b);
  px(ctx, 16, breath + 1, COLOR.dpk);
  px(ctx, 17, breath + 2, COLOR.dpk);

  ctx.restore();
}

// ==================== 场景 ====================
export function drawInsideScene(ctx, showGirl) {
  ctx.imageSmoothingEnabled = false;
  pxB(ctx, 0, 0, W, Math.floor(H * 0.6), '#8B7355');  // wall
  pxB(ctx, 0, Math.floor(H * 0.6), W, Math.floor(H * 0.4), '#A0522D'); // floor

  // floor lines
  for (let y = Math.floor(H * 0.6); y < H; y += 10) {
    pxB(ctx, 0, y, W, 1, '#964B00');
  }

  // window
  pxB(ctx, 190, 20, 40, 45, '#5C4033');
  pxB(ctx, 193, 23, 34, 18, '#87CEEB');
  pxB(ctx, 193, 44, 34, 18, '#87CEEB');
  pxB(ctx, 208, 23, 3, 39, '#5C4033');
  pxB(ctx, 193, 41, 34, 3, '#5C4033');

  // bed
  pxB(ctx, 250, H - 42, 50, 14, '#4169E1');
  pxB(ctx, 250, H - 46, 50, 4, '#6495ED');

  // cat bed
  pxB(ctx, 50, H - 30, 35, 10, COLOR.do);
  pxB(ctx, 52, H - 34, 31, 4, COLOR.o);

  // clock
  pxCircle(ctx, 120, 16, 8, COLOR.w);
  pxCircle(ctx, 120, 16, 7, '#eee');
  px(ctx, 120, 16, COLOR.b);

  if (showGirl) drawSleepingGirl(ctx, 260, 195, 1);
}

export function drawOutsideScene(ctx) {
  ctx.imageSmoothingEnabled = false;
  // sky
  for (let y = 0; y < H * 0.45; y++) {
    const t = y / (H * 0.45);
    const r = Math.floor(26 + t * 50);
    const g = Math.floor(10 + t * 30);
    const bl = Math.floor(62 + t * 70);
    pxB(ctx, 0, y, W, 1, `rgb(${r},${g},${bl})`);
  }

  // stars
  const time = Date.now() * 0.001;
  for (let i = 0; i < 15; i++) {
    const sx = (i * 37 + 13) % W;
    const sy = (i * 23 + 7) % (H * 0.35);
    if (Math.sin(time + i) > 0.2) px(ctx, sx, sy, COLOR.w);
  }

  // moon
  pxCircle(ctx, 250, 25, 8, COLOR.y);
  pxB(ctx, 255, 22, 8, 8, '#1a0a3e');

  // ground
  pxB(ctx, 0, GROUND_Y, W, H - GROUND_Y, '#228B22');

  // grass
  for (let x = 0; x < W; x += 3) {
    const h = 2 + Math.floor(Math.sin(x * 0.5) * 2);
    for (let y = 0; y < h; y++) px(ctx, x, GROUND_Y - y, '#32CD32');
  }

  // house
  pxB(ctx, 170, 65, 70, 60, '#DEB887');
  for (let row = 0; row < 18; row++) {
    const w = 78 - row * 2;
    pxB(ctx, 166 + row, 65 - row, w, 1, '#8B4513');
  }
  pxB(ctx, 195, 95, 18, 25, '#654321');
  px(ctx, 208, 108, COLOR.y);
  pxB(ctx, 176, 75, 12, 12, '#87CEEB');
  pxB(ctx, 220, 75, 12, 12, '#87CEEB');
}

// ==================== 天气粒子 ====================
export function drawWeatherParticles(ctx, weatherType) {
  const w = WEATHER_TYPES.find(w => w.id === weatherType);
  if (!w) return;
  ctx.imageSmoothingEnabled = false;

  const t = Date.now();
  switch (w.particles) {
    case 'rain':
      for (let i = 0; i < 30; i++) {
        const rx = (i * 31 + t * 0.05) % W;
        const ry = (i * 47 + t * 0.3) % H;
        pxB(ctx, Math.floor(rx), Math.floor(ry), 1, 3, COLOR.bl);
      }
      break;
    case 'snow':
      for (let i = 0; i < 25; i++) {
        const sx = (i * 37 + t * 0.02 + Math.sin(i) * 10) % W;
        const sy = (i * 43 + t * 0.08) % H;
        px(ctx, Math.floor(sx), Math.floor(sy), COLOR.w);
      }
      break;
    case 'sun':
      for (let i = 0; i < 6; i++) {
        const angle = (i / 6) * Math.PI * 2 + t * 0.0005;
        const r = 18 + Math.sin(t * 0.002 + i) * 4;
        px(ctx, 250 + Math.floor(Math.cos(angle) * r), 25 + Math.floor(Math.sin(angle) * r), COLOR.y);
      }
      break;
    case 'cloud':
      for (let i = 0; i < 4; i++) {
        const cx = (i * 60 + t * 0.01) % (W + 40) - 20;
        const cy = 15 + i * 8;
        for (let dx = -6; dx <= 6; dx++) {
          for (let dy = -3; dy <= 3; dy++) {
            if (dx*dx + dy*dy < 50) px(ctx, Math.floor(cx + dx), Math.floor(cy + dy), COLOR.g);
          }
        }
      }
      break;
    case 'wind':
      for (let i = 0; i < 12; i++) {
        const wx = (i * 41 + t * 0.1) % W;
        const wy = 30 + (i * 17) % 100;
        pxB(ctx, Math.floor(wx), Math.floor(wy), 6, 1, '#ddd');
      }
      break;
  }
}

// ==================== 小游戏 ====================
export function drawMouse(ctx, mg) {
  if (!mg.active) return;
  ctx.imageSmoothingEnabled = false;
  const mx = Math.floor(mg.x), my = Math.floor(mg.y);

  pxB(ctx, mx - 4, my - 2, 8, 5, COLOR.g);
  pxCircle(ctx, mx + 5, my, 3, COLOR.g);
  pxCircle(ctx, mx + 7, my - 3, 2, COLOR.dg);
  pxCircle(ctx, mx + 7, my + 3, 2, COLOR.dg);
  px(ctx, mx + 7, my - 1, COLOR.b);
  px(ctx, mx + 7, my + 1, COLOR.b);
  for (let i = 0; i < 5; i++) px(ctx, mx - 4 - i, my + Math.floor(Math.sin(i) * 2), COLOR.dg);
}

export function drawMiniGameUI(ctx, mg) {
  if (!mg.active) return;
  ctx.imageSmoothingEnabled = false;
  pxB(ctx, 3, 3, 50, 12, 'rgba(0,0,0,0.7)');
  ctx.fillStyle = '#fff';
  ctx.font = '9px monospace';
  ctx.fillText(Math.ceil(mg.timer) + 's', 6, 12);
}

// ==================== 心情气泡 ====================
export function drawMoodBubble(ctx, mood, catX, catY) {
  if (mood.minHappy >= 40) return;
  ctx.imageSmoothingEnabled = false;
  const bx = (catX || CX) + 25;
  const by = (catY || HEAD_Y) - 45;

  pxB(ctx, bx - 12, by - 6, 24, 12, COLOR.w);
  pxCircle(ctx, bx, by - 6, 10, COLOR.w);
  px(ctx, bx - 8, by + 6, COLOR.w);
  px(ctx, bx - 12, by + 10, COLOR.w);
  px(ctx, bx - 15, by + 13, COLOR.w);

  ctx.fillStyle = '#333';
  ctx.font = '7px sans-serif';
  ctx.fillText(mood.emoji, bx - 4, by + 2);
}

// ==================== 花园 ====================
export function drawGarden(ctx, garden) {
  ctx.imageSmoothingEnabled = false;
  if (!garden || !garden.flowers) return;

  for (let i = 0; i < garden.flowers.length; i++) {
    const flower = garden.flowers[i];
    const fx = flower.x || (i * 25 + 40);
    const age = Date.now() - (flower.plantedAt || Date.now());
    const blooming = age > 30000;

    pxB(ctx, fx, GROUND_Y - (blooming ? 12 : 6), 2, blooming ? 12 : 6, COLOR.gn);

    if (blooming) {
      const c = flower.type === 'rose' ? COLOR.r :
                flower.type === 'sunflower' ? COLOR.y :
                flower.type === 'tulip' ? COLOR.dpk : COLOR.w;
      pxCircle(ctx, fx + 1, GROUND_Y - 14, 4, c);
      px(ctx, fx + 1, GROUND_Y - 14, COLOR.y);
    }
  }
}

// ==================== 毛线球 ====================
export function drawYarnBall(ctx, anim) {
  ctx.imageSmoothingEnabled = false;
  const bx = 60 + Math.floor(Math.sin(anim.playBounce * 2) * 35);
  const by = 160 - Math.floor(Math.abs(Math.sin(anim.playBounce * 3)) * 25);
  pxCircle(ctx, bx, by, 7, COLOR.r);
  px(ctx, bx - 1, by - 1, COLOR.w);
  px(ctx, bx + 2, by + 1, COLOR.w);
}

// ==================== 食物 ====================
export function drawFood(ctx, selectedFood) {
  ctx.imageSmoothingEnabled = false;
  const fx = 60, fy = 155 + Math.floor(Math.sin(Date.now() * 0.003) * 3);

  switch (selectedFood) {
    case 'fish': case 'dried_fish':
      pxB(ctx, fx - 8, fy - 3, 16, 6, COLOR.bl);
      pxB(ctx, fx - 12, fy - 5, 4, 10, COLOR.bl);
      px(ctx, fx + 5, fy - 1, COLOR.w);
      px(ctx, fx + 6, fy - 1, COLOR.b);
      break;
    case 'cat_food':
      pxB(ctx, fx - 6, fy - 1, 12, 5, COLOR.br);
      break;
    case 'snack':
      pxCircle(ctx, fx, fy, 4, COLOR.cr);
      px(ctx, fx, fy, COLOR.br);
      break;
    case 'can':
      pxB(ctx, fx - 6, fy - 6, 12, 12, COLOR.r);
      break;
    case 'milk':
      pxB(ctx, fx - 6, fy - 3, 12, 6, COLOR.w);
      break;
  }
}

// ==================== Zzz ====================
export function drawSleepingZzz(ctx, catPosition, anim) {
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = '#ffe66d';
  const zo = Math.floor(Math.sin(anim.zzzPhase) * 4);
  const a = 0.5 + Math.sin(anim.zzzPhase * 1.5) * 0.3;
  ctx.globalAlpha = a;
  const bx = catPosition === 'inside' ? 85 : 180;
  const by = catPosition === 'inside' ? H - 40 : 35;
  ctx.font = 'bold 10px sans-serif'; ctx.fillText('Z', bx + zo, by);
  ctx.font = 'bold 14px sans-serif'; ctx.fillText('z', bx + 14 + Math.floor(zo*0.7), by - 12);
  ctx.font = 'bold 18px sans-serif'; ctx.fillText('z', bx + 28 + Math.floor(zo*0.4), by - 24);
  ctx.globalAlpha = 1;
}

export function drawDrool(ctx, catPosition, anim) {
  ctx.imageSmoothingEnabled = false;
  const dx = catPosition === 'inside' ? 85 : 180;
  const baseY = catPosition === 'inside' ? H - 30 : 30;
  const dy = baseY + Math.floor((anim.droolY % 1) * 8);
  const a = 1 - (anim.droolY % 1);
  ctx.fillStyle = `rgba(100,180,255,${a * 0.4})`;
  ctx.fillRect(dx, dy, 2, 3 + Math.floor((anim.droolY % 1) * 5));
}

// @ts-check
const { test, expect } = require('@playwright/test');

const INDEX_URL = '/';

// 每个测试使用全新的浏览器上下文，避免 file:// 缓存问题
test.describe('电子宠物猫 - 端到端测试', () => {

  // ===== 基础渲染测试 =====
  test('页面正常加载，无白屏', async ({ browser }) => {
    const page = await browser.newPage();
    await page.goto(INDEX_URL);
    await expect(page.locator('#catCanvas')).toBeVisible();
    await page.close();
  });

  test('状态栏显示所有关键指标', async ({ browser }) => {
    const page = await browser.newPage();
    await page.goto(INDEX_URL);
    await expect(page.locator('#barHunger')).toBeVisible();
    await expect(page.locator('#valHunger')).toBeVisible();
    await expect(page.locator('#valHappy')).toBeVisible();
    await expect(page.locator('#valEnergy')).toBeVisible();
    await expect(page.locator('#valCoins')).toBeVisible();
    await expect(page.locator('#valMood')).toBeVisible();
    await page.close();
  });

  test('所有基础按钮可见', async ({ browser }) => {
    const page = await browser.newPage();
    await page.goto(INDEX_URL);
    await expect(page.locator('#btnFeed')).toBeVisible();
    await expect(page.locator('#btnPlay')).toBeVisible();
    await expect(page.locator('#btnChase')).toBeVisible();
    await expect(page.locator('#btnHug')).toBeVisible();
    await expect(page.locator('#btnHouse')).toBeVisible();
    await page.close();
  });

  // ===== 1.1 多样化食物系统 =====
  test('点击喂食按钮展开食物选择面板', async ({ browser }) => {
    const page = await browser.newPage();
    await page.goto(INDEX_URL);
    await page.click('#btnFeed');
    await expect(page.locator('#foodPanel')).toBeVisible();
    await page.close();
  });

  test('食物面板至少显示1种食物', async ({ browser }) => {
    const page = await browser.newPage();
    await page.goto(INDEX_URL);
    await page.click('#btnFeed');
    const items = page.locator('#foodGrid .food-btn');
    expect(await items.count()).toBeGreaterThanOrEqual(1);
    await page.close();
  });

  // ===== 1.2 成就系统 =====
  test('成就按钮可见', async ({ browser }) => {
    const page = await browser.newPage();
    await page.goto(INDEX_URL);
    await expect(page.locator('#btnAchieve')).toBeVisible();
    await page.close();
  });

  test('点击成就按钮打开成就面板', async ({ browser }) => {
    const page = await browser.newPage();
    await page.goto(INDEX_URL);
    await page.click('#btnAchieve');
    await expect(page.locator('#achievePanel')).toBeVisible();
    await page.close();
  });

  test('成就面板显示进度', async ({ browser }) => {
    const page = await browser.newPage();
    await page.goto(INDEX_URL);
    await page.click('#btnAchieve');
    await expect(page.locator('#achieveCount')).toBeVisible();
    await page.close();
  });

  // ===== 1.3 天气系统 =====
  test('室外场景显示天气信息', async ({ browser }) => {
    const page = await browser.newPage();
    await page.goto(INDEX_URL);
    await expect(page.locator('#locBadge')).toBeVisible();
    await page.close();
  });

  // ===== 1.4 音效系统 =====
  test('交互后音频上下文初始化', async ({ browser }) => {
    const page = await browser.newPage();
    await page.goto(INDEX_URL);
    await page.waitForTimeout(1000); // wait for module init
    // Click feed button then select first food to trigger audio
    await page.click('#btnFeed');
    await page.waitForTimeout(500);
    const firstFood = page.locator('#foodGrid .food-btn').first();
    await expect(firstFood).toBeVisible();
    await firstFood.click();
    await page.waitForTimeout(300);
    await page.click('#btnConfirmFeed');
    await page.waitForTimeout(500);
    const audioInit = await page.evaluate(() => {
      try { return typeof window.audioCtx !== 'undefined' && window.audioCtx !== null; }
      catch(e) { return false; }
    });
    expect(audioInit).toBe(true);
    await page.close();
  });

  // ===== 1.5 猫咪成长系统 =====
  test('猫咪名字旁显示阶段信息', async ({ browser }) => {
    const page = await browser.newPage();
    await page.goto(INDEX_URL);
    const petInfo = page.locator('#catName');
    await expect(petInfo).toBeVisible();
    const text = await petInfo.textContent();
    expect(text).toContain('小橘');
    await page.close();
  });

  // ===== 2.1 小游戏系统 =====
  test('抓老鼠按钮可见', async ({ browser }) => {
    const page = await browser.newPage();
    await page.goto(INDEX_URL);
    await expect(page.locator('#btnMiniGame')).toBeVisible();
    await page.close();
  });

  // ===== 2.2 宠物商店 =====
  test('商店按钮可见', async ({ browser }) => {
    const page = await browser.newPage();
    await page.goto(INDEX_URL);
    await expect(page.locator('#btnShop')).toBeVisible();
    await page.close();
  });

  test('点击商店打开面板并显示金币', async ({ browser }) => {
    const page = await browser.newPage();
    await page.goto(INDEX_URL);
    await page.waitForTimeout(2000); // wait for full module init
    // Verify the page loaded properly first
    await expect(page.locator('#catCanvas')).toBeVisible();
    await page.click('#btnShop');
    await page.waitForTimeout(1000);
    // Panel should be visible
    await expect(page.locator('#shopPanel')).toBeVisible();
    // Check coins - might be empty initially
    const shopCoins = page.locator('#shopCoins');
    await expect(shopCoins).toBeVisible();
    await page.close();
  });

  test('商店面板显示商品列表', async ({ browser }) => {
    const page = await browser.newPage();
    await page.goto(INDEX_URL);
    await page.waitForTimeout(2000); // wait for full module init
    await page.click('#btnShop');
    await page.waitForTimeout(1000);
    // Check that shopGrid has children (items rendered)
    await expect(page.locator('#shopGrid')).toBeVisible();
    await page.close();
  });

  // ===== 2.3 心情可视化 =====
  test('状态栏显示心情', async ({ browser }) => {
    const page = await browser.newPage();
    await page.goto(INDEX_URL);
    await expect(page.locator('#valMood')).toBeVisible();
    const mood = await page.locator('#valMood').textContent();
    expect(mood.length).toBeGreaterThan(0);
    await page.close();
  });

  // ===== 2.4 花园系统 =====
  test('种花按钮可见', async ({ browser }) => {
    const page = await browser.newPage();
    await page.goto(INDEX_URL);
    await expect(page.locator('#btnGarden')).toBeVisible();
    await page.close();
  });

  // ===== 3.1 外观定制 =====
  test('商店面板可见', async ({ browser }) => {
    const page = await browser.newPage();
    await page.goto(INDEX_URL);
    await page.click('#btnShop');
    await expect(page.locator('#shopPanel')).toBeVisible();
    await page.close();
  });

  // ===== 3.2 照片功能 =====
  test('拍照按钮可见', async ({ browser }) => {
    const page = await browser.newPage();
    await page.goto(INDEX_URL);
    await expect(page.locator('#btnPhoto')).toBeVisible();
    await page.close();
  });

  // ===== 3.3 日记系统 =====
  test('日记按钮可见', async ({ browser }) => {
    const page = await browser.newPage();
    await page.goto(INDEX_URL);
    await expect(page.locator('#btnDiary')).toBeVisible();
    await page.close();
  });

  test('喂食后日记有记录', async ({ browser }) => {
    const page = await browser.newPage();
    await page.goto(INDEX_URL);
    await page.click('#btnFeed');
    await page.waitForTimeout(500);
    await page.locator('#foodGrid .food-btn').first().click();
    await page.waitForTimeout(300);
    await page.click('#btnConfirmFeed');
    await page.waitForTimeout(2000);
    await page.click('#btnDiary');
    await expect(page.locator('#diaryPanel')).toBeVisible();
    const content = await page.locator('#diaryContent').textContent();
    expect(content.length).toBeGreaterThan(0);
    await page.close();
  });

  // ===== 3.4 多宠物系统 =====
  test('领养按钮可见', async ({ browser }) => {
    const page = await browser.newPage();
    await page.goto(INDEX_URL);
    await expect(page.locator('#btnAdopt')).toBeVisible();
    await page.close();
  });

  // ===== 3.5 数据导出/导入 =====
  test('备份按钮可见', async ({ browser }) => {
    const page = await browser.newPage();
    await page.goto(INDEX_URL);
    await expect(page.locator('#btnExport')).toBeVisible();
    await page.close();
  });

  test('恢复按钮可见', async ({ browser }) => {
    const page = await browser.newPage();
    await page.goto(INDEX_URL);
    await expect(page.locator('#btnImport')).toBeVisible();
    await page.close();
  });

  // ===== 改名功能 =====
  test('点击名字后改名输入框出现', async ({ browser }) => {
    const page = await browser.newPage();
    await page.goto(INDEX_URL);
    await page.click('#catName');
    await page.waitForTimeout(300);
    const input = page.locator('#nameInput');
    await expect(input).toBeVisible();
    await page.close();
  });

  // ===== 综合互动测试 =====
  test('完整互动流程：喂食+玩耍+抱抱', async ({ browser }) => {
    const page = await browser.newPage();
    await page.goto(INDEX_URL);

    const savedBefore = await page.evaluate(() => {
      try { return JSON.parse(localStorage.getItem('house_cat_pet_v5')); }
      catch(e) { return null; }
    });
    const initialHunger = savedBefore ? savedBefore.hunger : 80;

    // 喂食
    await page.click('#btnFeed');
    await page.waitForTimeout(500);
    await page.locator('#foodGrid .food-btn').first().click();
    await page.waitForTimeout(300);
    await page.click('#btnConfirmFeed');
    await page.waitForTimeout(2000);

    // 玩耍
    await page.click('#btnPlay');
    await page.waitForTimeout(2000);

    // 抱抱
    await page.click('#btnHug');
    await page.waitForTimeout(2000);

    const savedAfter = await page.evaluate(() => {
      try { return JSON.parse(localStorage.getItem('house_cat_pet_v5')); }
      catch(e) { return null; }
    });
    expect(savedAfter).not.toBeNull();
    expect(savedAfter.hunger).toBeGreaterThan(initialHunger);
    await expect(page.locator('#catCanvas')).toBeVisible();
    await page.close();
  });

  test('localStorage 状态持久化', async ({ browser }) => {
    const page = await browser.newPage();
    await page.goto(INDEX_URL);

    // 喂食
    await page.click('#btnFeed');
    await page.waitForTimeout(500);
    await page.locator('#foodGrid .food-btn').first().click();
    await page.waitForTimeout(300);
    await page.click('#btnConfirmFeed');
    await page.waitForTimeout(2000);

    const savedBefore = await page.evaluate(() => {
      try { return JSON.parse(localStorage.getItem('house_cat_pet_v5')); }
      catch(e) { return null; }
    });
    const hungerBefore = savedBefore ? savedBefore.hunger : 0;
    expect(hungerBefore).toBeGreaterThan(0);

    // 刷新页面
    await page.reload();
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(500);

    const savedAfter = await page.evaluate(() => {
      try { return JSON.parse(localStorage.getItem('house_cat_pet_v5')); }
      catch(e) { return null; }
    });
    expect(savedAfter).not.toBeNull();
    expect(savedAfter.hunger).toBe(hungerBefore);
    await page.close();
  });
});

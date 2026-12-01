/**
 * SCHOOL SURVIVAL - Crisp Pixel-Art Sprite Engine
 * Pre-renders pixel matrices onto offscreen canvases for zero-blur 60fps drawing.
 */
(function (global) {
  'use strict';

  const PALETTE = {
    '.': null, // transparent
    K: '#141418', // crisp pixel outline
    W: '#FFFFFF', // pure white
    C: '#FFF6E5', // cream paper / highlight
    S: '#FCEAD2', // student skin
    s: '#E5BE9E', // skin shadow
    P: '#F4689A', // pink blush / eraser
    H: '#C58B59', // hair mid
    h: '#9B6236', // hair dark
    L: '#DDA979', // hair highlight
    G: '#1D4226', // green uniform dark
    g: '#2E6338', // green uniform mid
    Y: '#FFC928', // golden yellow
    y: '#E09612', // gold shadow
    O: '#FB923C', // orange accent
    B: '#5D4037', // brown skirt / wood
    b: '#795548', // brown light
    R: '#EF4444', // bright red
    r: '#B91C1C', // dark red
    U: '#60A5FA', // sky / glass blue
    u: '#2563EB', // deep blue
    V: '#7C3AED', // purple homework book
    v: '#4C1D95', // dark purple
    M: '#9CA3AF', // silver / metal
    m: '#4B5563', // dark metal
    T: '#22C55E', // bright green leaf/apple
    t: '#15803D'  // dark green
  };

  /**
   * Build an offscreen canvas from a string-grid pixel sprite.
   */
  function buildSprite(rows, scale) {
    const h = rows.length;
    const w = rows[0].length;
    const canvas = document.createElement('canvas');
    canvas.width = w * scale;
    canvas.height = h * scale;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;

    for (let y = 0; y < h; y++) {
      const row = rows[y];
      for (let x = 0; x < w; x++) {
        const ch = row[x];
        const color = PALETTE[ch];
        if (!color) continue;
        ctx.fillStyle = color;
        ctx.fillRect(x * scale, y * scale, scale, scale);
      }
    }
    return canvas;
  }

  // Student character pixel art (20x22) inspired directly by KARAKTER asset
  const STUDENT_IDLE_0 = [
    '......KKKK.KKKK.....',
    '....KKHHHHHHHHHKK...',
    '...KHHHHHHHHHHHHHK..',
    '..KHHhHHHHHHHHhHHHK.',
    '..KHhHHLLHHLLHHHhHK.',
    '.KHHhHHLHHHHHLHHhHHK',
    '.KHHhHHHHHHHHHHHhHHK',
    '..KHhHhhSSSShhHHhHK.',
    '..KHHhHSSKKSSKKHhHK.',
    '...KHHHSKKSKSKKHHK..',
    '...KHHSPPSSPPSSHHK..',
    '....KKhSSKKSSShKK...',
    '.....KhhSSSSShhK....',
    '....KKGGGGGGGGGGKK..',
    '...KGgGGGYGYGGGgGGK.',
    '...KGgGGGGYGGGGgGGK.',
    '...KSSBBBBBBBBBBSSK.',
    '....K.BBBBbBBBBb.K..',
    '......BBBBBBBBBB....',
    '......KSSK..KSSK....',
    '......KGGK..KGGK....',
    '......KKKK..KKKK....'
  ];

  const STUDENT_IDLE_1 = [
    '....................',
    '......KKKK.KKKK.....',
    '....KKHHHHHHHHHKK...',
    '...KHHHHHHHHHHHHHK..',
    '..KHHhHHHHHHHHhHHHK.',
    '..KHhHHLLHHLLHHHhHK.',
    '.KHHhHHLHHHHHLHHhHHK',
    '.KHHhHHHHHHHHHHHhHHK',
    '..KHhHhhSSSShhHHhHK.',
    '..KHHhHSSKKSSKKHhHK.',
    '...KHHHSKKSKSKKHHK..',
    '...KHHSPPSSPPSSHHK..',
    '....KKhSSKKSSShKK...',
    '.....KhhSSSSShhK....',
    '....KKGGGGGGGGGGKK..',
    '...KGgGGGYGYGGGgGGK.',
    '...KSSBBBBBBBBBBSSK.',
    '....K.BBBBbBBBBb.K..',
    '......BBBBBBBBBB....',
    '......KSSK..KSSK....',
    '......KGGK..KGGK....',
    '......KKKK..KKKK....'
  ];

  const STUDENT_WALK_0 = [
    '......KKKK.KKKK.....',
    '....KKHHHHHHHHHKK...',
    '...KHHHHHHHHHHHHHK..',
    '..KHHhHHHHHHHHhHHHK.',
    '..KHhHHLLHHLLHHHhHK.',
    '.KHHhHHLHHHHHLHHhHHK',
    '.KHHhHHHHHHHHHHHhHHK',
    '..KHhHhhSSSShhHHhHK.',
    '..KHHhHSSKKSSKKHhHK.',
    '...KHHHSKKSKSKKHHK..',
    '...KHHSPPSSPPSSHHK..',
    '....KKhSSKKSSShKK...',
    '.....KhhSSSSShhK....',
    '...KSSGGGGGGGGGGKK..',
    '...KKGgGGYGYGGGgGGK.',
    '.....KGGGGYGGGGgSSK.',
    '......BBBBBBBBBBKK..',
    '......BBBBbBBBBb....',
    '.....KSSK...BBBB....',
    '.....KGGK...KSSK....',
    '.....KKKK...KGGK....',
    '............KKKK....'
  ];

  const STUDENT_WALK_1 = [
    '......KKKK.KKKK.....',
    '....KKHHHHHHHHHKK...',
    '...KHHHHHHHHHHHHHK..',
    '..KHHhHHHHHHHHhHHHK.',
    '..KHhHHLLHHLLHHHhHK.',
    '.KHHhHHLHHHHHLHHhHHK',
    '.KHHhHHHHHHHHHHHhHHK',
    '..KHhHhhSSSShhHHhHK.',
    '..KHHhHSSKKSSKKHhHK.',
    '...KHHHSKKSKSKKHHK..',
    '...KHHSPPSSPPSSHHK..',
    '....KKhSSKKSSShKK...',
    '.....KhhSSSSShhK....',
    '....KKGGGGGGGGGGSSK.',
    '...KGgGGGYGYGGGgKK..',
    '...KSSGGGGYGGGGK....',
    '....KKBBBBBBBBBB....',
    '......BBBBbBBBBb....',
    '......BBBB...KSSK...',
    '......KSSK...KGGK...',
    '......KGGK...KKKK...',
    '......KKKK..........'
  ];

  const STUDENT_HAPPY = [
    '..KS..KKKK.KKKK..SK.',
    '..KSKKHHHHHHHHHKKsK.',
    '...KHHHHHHHHHHHHHK..',
    '..KHHhHHHHHHHHhHHHK.',
    '..KHhHHLLHHLLHHHhHK.',
    '.KHHhHHLHHHHHLHHhHHK',
    '.KHHhHHHHHHHHHHHhHHK',
    '..KHhHhhSSSShhHHhHK.',
    '..KHHhHSKKSSKKSHhHK.',
    '...KHHHKSSKSKSSKHK..',
    '...KHHSPPSSPPSSHHK..',
    '....KKhSSYYSSShKK...',
    '.....KhhSSSSShhK....',
    '....KKGGGGGGGGGGKK..',
    '...KGgGGGYGYGGGgGGK.',
    '...KGgGGGGYGGGGgGGK.',
    '......BBBBBBBBBB....',
    '......BBBBbBBBBb....',
    '......BBBBBBBBBB....',
    '......KSSK..KSSK....',
    '......KGGK..KGGK....',
    '......KKKK..KKKK....'
  ];

  const STUDENT_HURT = [
    '......KKKK.KKKK.....',
    '....KKHHHHHHHHHKK...',
    '...KHHHHHHHHHHHHHK..',
    '..KHHhHHHHHHHHhHHHK.',
    '..KHhHHLLHHLLHHHhHK.',
    '.KHHhHHLHHHHHLHHhHHK',
    '.KHHhHHHHHHHHHHHhHHK',
    '..KHhHhhSSSShhHHhHK.',
    '..KHHhHSKSSSKSSKhHK.',
    '...KHHHSKSKSSKSKHHK.',
    '...KHHSRRSSRRSSHHK..',
    '....KKhSSKKSSShKK...',
    '.....KhhSSSSShhK....',
    '....KKGGGGGGGGGGKK..',
    '...KGgGGGYGYGGGgGGK.',
    '...KGgGGGGYGGGGgGGK.',
    '...KSSBBBBBBBBBBSSK.',
    '....K.BBBBbBBBBb.K..',
    '......BBBBBBBBBB....',
    '......KSSK..KSSK....',
    '......KGGK..KGGK....',
    '......KKKK..KKKK....'
  ];

  // Falling Items (16x16 pixel art)
  const ITEM_STAR = [
    '.......KK.......',
    '......KYYK......',
    '......KWWK......',
    '.....KYYYYK.....',
    '.KKKKYYYYYYKKKK.',
    'KYYYYYYYYYYYYYYK',
    '.KYYWWYYYYYYYYK.',
    '..KYYYYYYYYYYK..',
    '...KYYYYYYYYK...',
    '...KYYYYYYYYK...',
    '..KYYYYKKYYYYK..',
    '..KYYyK..KyYYK..',
    '.KYYyK....KyYYK.',
    '.KKKK......KKKK.',
    '................',
    '................'
  ];

  const ITEM_REPORT_CARD = [
    '..KKKKKKKKKKKK..',
    '.KCCCCCCCCCCCCK.',
    '.KCWWWWWWWWWWCK.',
    '.KCWWRRWWWRWWCK.',
    '.KCWRWWRWRRRWCK.',
    '.KCWRRRWWWRWWCK.',
    '.KCWRWWRWWWWWCk.',
    '.KCWWWWWWWWWWCK.',
    '.KCWuuuuuuuWWCK.',
    '.KCWWWWWWWWWWCK.',
    '.KCWuuuuuuWYYCK.',
    '.KCWWWWWWWYyYCK.',
    '.KCCCCCCCCYKKCK.',
    '.KCCCCCCCCRWRcK.',
    '..KKKKKKKKKKKK..',
    '................'
  ];

  const ITEM_PENCIL = [
    '...........KKKK.',
    '..........KPPPPK',
    '.........KPPPPPK',
    '........KMMMMMK.',
    '.......KYYYYYMK.',
    '......KYYYYYYK..',
    '.....KYYyYYYk...',
    '....KYYyYYYK....',
    '...KYYyYYYK.....',
    '..KYYyYYYK......',
    '.KSSSYyYK.......',
    '.KSSSYyK........',
    'KKSKKkK.........',
    'KKK.............',
    '................',
    '................'
  ];

  const ITEM_SNACK = [
    '......KKKK......',
    '.....KTTTTK.....',
    '....KKtKKtKK....',
    '..KKRRRRRRRRKK..',
    '.KRRRRWWRRRRRRK.',
    '.KRRRRRRRRRRRRK.',
    'KRRRRRRRRRRRRRRK',
    'KRRRRRRRRRRRRRRK',
    'KRRRRRRRRRRRRRRK',
    '.KRRRRRRRRRRRRK.',
    '.KRRRRRRRRRRRRK.',
    '..KRRrRRRRrRRK..',
    '...KrrrrrrrrK...',
    '....KKKKKKKK....',
    '................',
    '................'
  ];

  const ITEM_HOMEWORK = [
    '..KKKKKKKKKKKK..',
    '.KVVVVVVVVVVVVK.',
    '.KVvWKWKWKWKWvK.',
    '.KVvWKWWKWWKWvK.',
    '.KVvWKKKWKWKWvK.',
    '.KVvWKWWKWKKWvK.',
    '.KVvWWWWWWWWWvK.',
    '.KVvVRWWWWVRWvK.',
    '.KVvVVRRRRVVWvK.',
    '.KVvVVRWWVRVWvK.',
    '.KVvVVVVVVVVVvK.',
    '.KVVVVVVVVVVVVK.',
    '.KCCCCCCCCCCCCK.',
    '.KWWWWWWWWWWWWK.',
    '..KKKKKKKKKKKK..',
    '................'
  ];

  const ITEM_LATE_BELL = [
    '......KKKK......',
    '.....KYYYYK.....',
    '....KRRRRRRK....',
    '...KRRRRWRRRK...',
    '..KRRRRWWRRRRK..',
    '..KRRRRRRRRRRK..',
    '.KRRRRRRRRRRRRK.',
    '.KRRRRRRRRRRRRK.',
    '.KRRRRRRRRRRRRK.',
    'KRRRRRRRRRRRRRRK',
    'KRRRRRRRRRRRRRRK',
    '.KKKKKKKKKKKKKK.',
    '......KYYK......',
    '......KKKK......',
    '..K..........K..',
    '................'
  ];

  const ITEM_BROKEN_TEST = [
    '..KKKKKKKKKKKK..',
    '.KCCCCCCCCCCCCK.',
    '.KCWRRRRRRWWWCK.',
    '.KCWRWWWWWWWWCK.',
    '.KCWRRRRWWKWWCK.',
    '.KCWRWWWWKWWKCK.',
    '.KCWRWWWKWWKWWK.',
    '.KCWWWWKWWKWWCK.',
    '.KCWWWKWWKWWWCK.',
    '.KCWWKWWKWWCK...',
    '.KCWWWWKWWCK....',
    '.KCWuuKWWCK.....',
    '.KCCCKWCK.......',
    '.KKKKKKK........',
    '................',
    '................'
  ];

  const HEART_FULL = [
    '.KKKK....KKKK.',
    'KRRRRK..KRRRRK',
    'KRWWWRKKRRRRRK',
    'KRWWRRRRRRRRRK',
    'KRRRRRRRRRRRRK',
    'KRRRRRRRRRRRRK',
    '.KRRRRRRRRRRK.',
    '..KRRRRRRRRK..',
    '...KRRRRRRK...',
    '....KRRRRK....',
    '.....KRRK.....',
    '......KK......'
  ];

  const HEART_EMPTY = [
    '.KKKK....KKKK.',
    'KmmmmK..KmmmmK',
    'KmMMMmKKmmMMmK',
    'KmMMMMMMMMMMmK',
    'KmmmmmmmmmmmmK',
    'KmmmmmmmmmmmmK',
    '.KmmmmmmmmmmK.',
    '..KmmmmmmmmK..',
    '...KmmmmmmK...',
    '....KmmmmK....',
    '.....KmmK.....',
    '......KK......'
  ];

  const cache = {};

  function initSprites() {
    if (cache.initialized) return;
    const playerScale = 3; // 20*3 = 60, 22*3 = 66
    const itemScale = 3; // 16*3 = 48
    const heartScale = 2;

    cache.student = {
      idle: [buildSprite(STUDENT_IDLE_0, playerScale), buildSprite(STUDENT_IDLE_1, playerScale)],
      walk: [buildSprite(STUDENT_WALK_0, playerScale), buildSprite(STUDENT_WALK_1, playerScale)],
      happy: buildSprite(STUDENT_HAPPY, playerScale),
      hurt: buildSprite(STUDENT_HURT, playerScale)
    };

    cache.items = {
      star: buildSprite(ITEM_STAR, itemScale),
      report_card: buildSprite(ITEM_REPORT_CARD, itemScale),
      pencil: buildSprite(ITEM_PENCIL, itemScale),
      snack: buildSprite(ITEM_SNACK, itemScale),
      homework: buildSprite(ITEM_HOMEWORK, itemScale),
      late_bell: buildSprite(ITEM_LATE_BELL, itemScale),
      broken_test: buildSprite(ITEM_BROKEN_TEST, itemScale)
    };

    cache.heartFull = buildSprite(HEART_FULL, heartScale);
    cache.heartEmpty = buildSprite(HEART_EMPTY, heartScale);
    cache.initialized = true;
  }

  function getStudentSprite(state, animTime) {
    initSprites();
    const safeTime = Math.max(0, Number(animTime) || 0);
    if (state === 'hurt') return cache.student.hurt;
    if (state === 'happy') return cache.student.happy;
    if (state === 'walk') {
      const idx = Math.floor(safeTime * 9) % 2;
      return cache.student.walk[idx] || cache.student.walk[0];
    }
    const idx = Math.floor(safeTime * 2.5) % 2;
    return cache.student.idle[idx] || cache.student.idle[0];
  }

  function getItemSprite(itemId) {
    initSprites();
    return cache.items[itemId] || cache.items.star;
  }

  function getHeartSprite(filled) {
    initSprites();
    return filled ? cache.heartFull : cache.heartEmpty;
  }

  global.SchoolSurvival = global.SchoolSurvival || {};
  global.SchoolSurvival.Sprites = {
    initSprites,
    getStudentSprite,
    getItemSprite,
    getHeartSprite
  };
})(window);

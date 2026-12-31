(() => {
  'use strict';

  /* ---------- Constants & World Data ---------- */
  const WORLD_WIDTH = 3600;
  const WALK_SPEED = 195;
  const JOG_SPEED = 320;
  const AUTO_WALK_SPEED = 118;
  const JUMP_VELOCITY = 510;
  const GRAVITY = 1350;
  const SIGN_TRIGGER_DIST = 148;
  const STAR_RESPAWN_MS = 12000;
  const MAX_DT = 0.05;

  const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const CRITTER_FRAMES = {
    snail: ['assets/world/critter-snail-1.png', 'assets/world/critter-snail-2.png'],
    bee: ['assets/world/critter-bee-1.png', 'assets/world/critter-bee-2.png'],
    frog: ['assets/world/critter-frog-1.png', 'assets/world/critter-frog-2.png'],
  };

  const BIOME_KEYS = ['meadow', 'desert', 'snow', 'autumn'];

  /* ---------- Bilingual i18n (EN / VI, zero-tracking local detection) ---------- */
  const LANG_STORAGE_KEY = 'calm_world_lang';

  const I18N = {
    vi: {
      pageTitle: 'Dạo bước yên bình — Thế giới 2D thư giãn',
      stageAria: 'Thế giới 2D cuộn ngang yên bình',
      playerAlt: 'Nhân vật đang dạo bước',
      brand: 'Dạo bước yên bình',
      timeNavAria: 'Chọn khung giờ',
      timeDawn: 'Bình minh',
      timeSunset: 'Hoàng hôn',
      timeNight: 'Đêm trăng',
      auto: 'Tự dạo',
      autoTitle: 'Tự động đi dạo nhẹ nhàng',
      sound: 'Âm thanh',
      breathe: 'Nhịp thở',
      letGo: 'Buông bỏ',
      dim: 'Dịu mắt',
      dimTitle: 'Chế độ dịu mắt',
      supportAria: 'Thông tin hỗ trợ',
      closeAria: 'Đóng',
      audioAria: 'Điều chỉnh âm thanh nền',
      audioTitle: 'Âm thanh thiên nhiên',
      mute: 'Tắt tiếng',
      unmute: 'Bật tiếng',
      sliderWind: 'Gió nhẹ',
      sliderRain: 'Mưa khẽ',
      sliderWaves: 'Sóng xa',
      sliderPad: 'Nền ấm',
      audioNote: 'Chạm vào các ngôi sao dọc đường để nghe tiếng chuông gió rất khẽ.',
      breathAria: 'Vòng tròn nhịp thở',
      breathTitle: 'Nhịp thở nhẹ',
      breathPatternsAria: 'Chọn nhịp thở',
      breathDesc446: 'Hít vào 4s · Giữ nhẹ 4s · Thở ra 6s',
      breathDesc46: 'Hít vào 4s · Thở ra 6s',
      breathReady: 'Sẵn sàng',
      breathInhale: 'Hít vào...',
      breathHold: 'Giữ nhẹ...',
      breathExhale: 'Thở ra...',
      breathStart: 'Bắt đầu',
      breathPause: 'Tạm dừng',
      releaseAria: 'Buông bỏ nỗi nặng lòng',
      releaseTitle: 'Buông bỏ',
      releaseDesc: 'Viết ra điều đang làm bạn nặng lòng, rồi thả nó bay tan lên bầu trời.',
      releasePlaceholder: 'Hôm nay có điều gì khiến bạn mệt mỏi...',
      releaseInputAria: 'Nội dung muốn buông bỏ',
      releaseSubmit: 'Gửi lên trời',
      releaseSent: 'Đã gửi đi nhẹ nhàng.',
      releasePrivacy: 'Riêng tư tuyệt đối: không lưu lại, không gửi đi đâu cả.',
      supportTitle: 'Nếu bạn cần ai đó lắng nghe',
      supportDesc: 'Trang này chỉ là một khoảng nghỉ nhỏ để bạn thở chậm lại. Khi cảm xúc trở nên quá nặng nề, bạn không cần phải tự chịu đựng một mình.',
      supportItem1: 'Nhắn tin hoặc gọi cho một người bạn, người thân mà bạn tin tưởng.',
      supportItem2: 'Chia sẻ với bác sĩ hoặc chuyên gia tâm lý gần bạn.',
      supportItem3: 'Nếu đang ở trong tình huống khẩn cấp, hãy liên hệ đường dây hỗ trợ khủng hoảng hoặc cơ sở y tế địa phương ngay lúc này.',
      keyHint: '← → / A D: dạo bước · Shift: chạy nhẹ · Space: nhảy · S: nghỉ',
      biomeNavAria: 'Chọn vùng đất',
      biomeMeadow: 'Thảo nguyên',
      biomeDesert: 'Sa mạc',
      biomeSnow: 'Núi tuyết',
      biomeAutumn: 'Rừng thu',
      touchNavAria: 'Điều khiển chạm',
      touchLeftAria: 'Đi sang trái',
      touchRightAria: 'Đi sang phải',
      touchRestAria: 'Ngồi nghỉ',
      touchJumpAria: 'Nhảy nhẹ',
      signposts: {
        meadow: [
          'Bạn không cần phải ổn ngay lúc này.',
          'Có những ngày chỉ cần thở qua được cũng đã là rất nhiều rồi.',
          'Cứ đi chậm thôi, chẳng ai giục bạn đâu.',
          'Mệt thì ngồi nghỉ một chút dưới tán cây nhé.',
          'Không cần phải mạnh mẽ suốt cả ngày.',
          'Chỉ cần đi qua hôm nay thôi là đủ rồi.',
          'Bạn không nợ ai một nụ cười gượng gạo cả.',
          'Cứ để mọi thứ trôi qua nhẹ nhàng như mây nhé.',
        ],
        desert: [
          'Khoảng trống rộng rãi cũng có thể dịu dàng với bạn.',
          'Đi qua những ngày khô ráo vẫn có quyền chậm lại.',
          'Không cần tìm ốc đảo ngay lập tức, cứ đi từng bước nhỏ.',
          'Hơi ấm ở đây đủ nhẹ để bạn ngồi xuống nghỉ ngơi.',
          'Cát vẫn giữ dấu chân rất khẽ, rồi gió sẽ san bằng.',
          'Không ai bắt bạn phải đi nhanh hơn hơi thở của mình.',
          'Một chút yên tĩnh giữa trời rộng cũng đủ làm lòng nhẹ đi.',
          'Chỉ cần ở đây lúc này, chưa cần lo đến cuối đường.',
        ],
        snow: [
          'Im lặng không có nghĩa là trống rỗng, đôi khi chỉ là nghỉ ngơi.',
          'Cả ngọn núi cũng cho phép mình ngủ yên dưới lớp tuyết trắng.',
          'Hít một hơi thật khẽ, giữ ấm cho lòng mình trước đã.',
          'Bạn không cần phải rực rỡ trong những ngày thấy lạnh.',
          'Tuyết rơi rất chậm, chẳng vội vàng chạm đất.',
          'Nếu hôm nay chỉ muốn ngồi yên nhìn trời, như vậy cũng ổn.',
          'Mọi thứ ồn ào có thể tạm đặt xuống bên ngoài khoảng trắng này.',
          'Chậm thôi, từng dấu chân trên tuyết đều đáng được trân trọng.',
        ],
        autumn: [
          'Chiếc lá buông tay khỏi cành chẳng vì nó yếu đuối.',
          'Có những điều đã đến lúc được đặt xuống nhẹ nhàng.',
          'Đổi mùa không phải là mất đi, chỉ là bớt nặng lòng hơn thôi.',
          'Cứ để những chuyện cũ rơi chậm như lá vàng ngoài kia.',
          'Bạn không cần phải giữ chặt mọi thứ đã làm mình mỏi mệt.',
          'Chiều thu vẫn ấm ngay cả khi trời bắt đầu se lạnh.',
          'Thở ra một hơi dài, cho phép mình tha thứ cho hôm qua.',
          'Chẳng sao đâu nếu hôm nay bạn chỉ muốn buông bớt một chút.',
        ],
      },
    },
    en: {
      pageTitle: 'Peaceful Walk — Calm 2D World',
      stageAria: 'Calm side-scrolling 2D world',
      playerAlt: 'Walking character',
      brand: 'Peaceful Walk',
      timeNavAria: 'Choose time of day',
      timeDawn: 'Dawn',
      timeSunset: 'Sunset',
      timeNight: 'Moonlight',
      auto: 'Auto',
      autoTitle: 'Walk forward gently on its own',
      sound: 'Sound',
      breathe: 'Breathe',
      letGo: 'Let go',
      dim: 'Dim',
      dimTitle: 'Warm eye-comfort tint',
      supportAria: 'Support resources',
      closeAria: 'Close',
      audioAria: 'Ambient sound mixer',
      audioTitle: 'Ambient sound',
      mute: 'Mute',
      unmute: 'Unmute',
      sliderWind: 'Soft wind',
      sliderRain: 'Light rain',
      sliderWaves: 'Distant waves',
      sliderPad: 'Warm drone',
      audioNote: 'Walk through the floating stars for a very soft wind chime.',
      breathAria: 'Breathing guide',
      breathTitle: 'Gentle breathing',
      breathPatternsAria: 'Choose breathing pattern',
      breathDesc446: 'Inhale 4s · Hold gently 4s · Exhale 6s',
      breathDesc46: 'Inhale 4s · Exhale 6s',
      breathReady: 'Ready',
      breathInhale: 'Breathe in...',
      breathHold: 'Hold gently...',
      breathExhale: 'Breathe out...',
      breathStart: 'Start',
      breathPause: 'Pause',
      releaseAria: 'Let go of a heavy thought',
      releaseTitle: 'Let go',
      releaseDesc: 'Write down whatever feels heavy, then let it drift away into the sky.',
      releasePlaceholder: 'What is weighing on you today...',
      releaseInputAria: 'Thought you want to let go of',
      releaseSubmit: 'Release',
      releaseSent: 'Let go gently.',
      releasePrivacy: 'Completely private: nothing is saved or sent anywhere.',
      supportTitle: 'If you need someone to listen',
      supportDesc: 'This page is just a quiet pause to slow your breathing. When things feel too heavy, you do not have to carry them alone.',
      supportItem1: 'Text or call a friend or family member you trust.',
      supportItem2: 'Talk with a doctor or mental health professional near you.',
      supportItem3: 'If you are in immediate distress or danger, please reach out to a local crisis line or emergency care right now.',
      keyHint: '← → / A D: walk · Shift: jog · Space: jump · S: rest',
      biomeNavAria: 'Choose landscape',
      biomeMeadow: 'Meadow',
      biomeDesert: 'Desert',
      biomeSnow: 'Snow',
      biomeAutumn: 'Autumn',
      touchNavAria: 'Touch controls',
      touchLeftAria: 'Walk left',
      touchRightAria: 'Walk right',
      touchRestAria: 'Sit and rest',
      touchJumpAria: 'Gentle jump',
      signposts: {
        meadow: [
          'You do not have to be okay right now.',
          'Some days, simply breathing through them is already enough.',
          'Take your time. Nobody is rushing you here.',
          'If you are tired, sit under the trees for a while.',
          'You do not need to stay strong every hour of the day.',
          'Making it through today is plenty.',
          'You do not owe anyone a forced smile.',
          'Let things drift by lightly, like clouds overhead.',
        ],
        desert: [
          'Wide open quiet can be gentle too.',
          'On dry, difficult days, you are still allowed to slow down.',
          'You do not need to find the oasis right away. Just small steps.',
          'The warmth here is soft enough to sit down and rest in.',
          'The sand holds footprints lightly, and the wind smooths them out.',
          'Nobody requires you to move faster than your own breath.',
          'A little stillness under an open sky can lighten the chest.',
          'Just be here for this moment; the far horizon can wait.',
        ],
        snow: [
          'Quiet does not mean empty. Sometimes it is simply rest.',
          'Even the mountains let themselves sleep under the snow.',
          'Take a soft breath and keep yourself warm first.',
          'You do not have to shine brightly on cold days.',
          'Snow falls slowly, in no hurry to reach the ground.',
          'If all you can do today is sit still and watch the sky, that is okay.',
          'You can set the noise down outside this quiet stretch of white.',
          'Slowly now. Every step through the snow still counts.',
        ],
        autumn: [
          'A leaf does not let go of its branch because it is weak.',
          'Some things are simply ready to be set down gently.',
          'Changing seasons is not losing everything — it can be carrying less.',
          'Let old worries fall slowly, like leaves outside.',
          'You do not have to keep holding everything that wears you out.',
          'An autumn afternoon still holds warmth even when the air turns cool.',
          'Exhale slowly and give yourself permission to leave yesterday behind.',
          'It is alright if today is just about carrying a little less.',
        ],
      },
    },
  };

  function detectInitialLang() {
    try {
      const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
      if (saved === 'vi' || saved === 'en') return saved;
    } catch (_) {
      // Private browsing or blocked storage — continue silently
    }

    const locales = Array.isArray(navigator.languages) && navigator.languages.length
      ? navigator.languages
      : [navigator.language || ''];
    if (locales.some((loc) => typeof loc === 'string' && loc.toLowerCase().startsWith('vi'))) {
      return 'vi';
    }

    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (tz === 'Asia/Ho_Chi_Minh' || tz === 'Asia/Saigon') {
        return 'vi';
      }
    } catch (_) {
      // Intl unavailable — fall through to English
    }

    return 'en';
  }

  let currentLang = detectInitialLang();

  function t(key) {
    return (I18N[currentLang] && I18N[currentLang][key]) || I18N.en[key] || key;
  }

  const SIGNPOSTS = [
    { x: 340 },
    { x: 780 },
    { x: 1240 },
    { x: 1690 },
    { x: 2140 },
    { x: 2590 },
    { x: 3030 },
    { x: 3430 },
  ];

  // Background far trees (0.64x parallax)
  const FAR_TREES = [
    { x: 120, w: 68, h: 148 },
    { x: 540, w: 62, h: 134 },
    { x: 960, w: 72, h: 156 },
    { x: 1420, w: 64, h: 138 },
    { x: 1860, w: 74, h: 160 },
    { x: 2300, w: 60, h: 130 },
    { x: 2740, w: 70, h: 152 },
    { x: 3200, w: 66, h: 144 },
  ];

  // Ground props sitting flush on the grass top edge (with AO shadow width)
  const MID_PROPS = [
    { type: 'tree', x: 220, w: 94, h: 204, ao: 66 },
    { type: 'bush', x: 460, w: 108, h: 108, ao: 88 },
    { type: 'flower', x: 560, w: 48, h: 48, ao: 34 },
    { type: 'tree', x: 900, w: 86, h: 186, ao: 60 },
    { type: 'bush', x: 1080, w: 96, h: 96, ao: 78 },
    { type: 'flower', x: 1155, w: 44, h: 44, ao: 30 },
    { type: 'tree', x: 1520, w: 94, h: 204, ao: 66 },
    { type: 'bush', x: 1790, w: 116, h: 116, ao: 92 },
    { type: 'flower', x: 1900, w: 48, h: 48, ao: 34 },
    { type: 'tree', x: 2270, w: 88, h: 191, ao: 62 },
    { type: 'bush', x: 2430, w: 104, h: 104, ao: 84 },
    { type: 'flower', x: 2515, w: 46, h: 46, ao: 32 },
    { type: 'tree', x: 2820, w: 96, h: 208, ao: 68 },
    { type: 'bush', x: 3120, w: 112, h: 112, ao: 90 },
    { type: 'flower', x: 3230, w: 48, h: 48, ao: 34 },
    { type: 'tree', x: 3530, w: 84, h: 182, ao: 58 },
  ];

  const PROP_ASSETS = {
    tree: 'assets/world/prop-tree.png',
    bush: 'assets/world/prop-bush.png',
    flower: 'assets/world/prop-flower.png',
    sign: 'assets/world/prop-sign.png',
  };

  const BIOME_PROP_ASSETS = {
    farTree: {
      meadow: 'assets/world/prop-tree.png',
      desert: 'assets/biomes/desert/prop-big-2.png',
      snow: 'assets/biomes/snow/prop-big-2.png',
      autumn: 'assets/biomes/autumn/prop-big-2.png',
    },
    tree: {
      meadow: 'assets/world/prop-tree.png',
      desert: 'assets/biomes/desert/prop-big-1.png',
      snow: 'assets/biomes/snow/prop-big-1.png',
      autumn: 'assets/biomes/autumn/prop-big-1.png',
    },
    bush: {
      meadow: 'assets/world/prop-bush.png',
      desert: 'assets/biomes/desert/prop-bush.png',
      snow: 'assets/biomes/snow/prop-bush.png',
      autumn: 'assets/biomes/autumn/prop-bush.png',
    },
    flower: {
      meadow: 'assets/world/prop-flower.png',
      desert: 'assets/biomes/desert/prop-small.png',
      snow: 'assets/biomes/snow/prop-small.png',
      autumn: 'assets/biomes/autumn/prop-small.png',
    },
  };

  // Peaceful background critters (zero collision, pure living world)
  const SNAILS_DATA = [
    { baseX: 480, range: 130, speed: 15, phase: 0.3, dir: 1, size: 42 },
    { baseX: 1380, range: 150, speed: 13, phase: 1.7, dir: -1, size: 40 },
    { baseX: 2340, range: 140, speed: 16, phase: 2.9, dir: 1, size: 44 },
    { baseX: 3260, range: 120, speed: 14, phase: 4.1, dir: -1, size: 42 },
  ];

  const BEES_DATA = [
    { baseX: 560, baseY: 78, rangeX: 90, bobAmp: 16, speed: 34, phase: 0.4, size: 32 },
    { baseX: 1155, baseY: 88, rangeX: 110, bobAmp: 20, speed: 40, phase: 1.8, size: 30 },
    { baseX: 1900, baseY: 74, rangeX: 100, bobAmp: 18, speed: 36, phase: 3.1, size: 34 },
    { baseX: 2515, baseY: 84, rangeX: 105, bobAmp: 16, speed: 38, phase: 4.5, size: 30 },
    { baseX: 3230, baseY: 80, rangeX: 95, bobAmp: 18, speed: 32, phase: 5.4, size: 32 },
  ];

  const FROGS_DATA = [
    { x: 960, phase: 0.5, hopInterval: 4.8, size: 42 },
    { x: 1850, phase: 2.1, hopInterval: 5.6, size: 44 },
    { x: 2940, phase: 3.7, hopInterval: 5.2, size: 40 },
  ];

  // Floating stars (zero score, pure joy + gentle chime)
  const STARS_DATA = [
    { x: 430, y: 58, phase: 0.2 },
    { x: 680, y: 122, phase: 1.4 },
    { x: 1020, y: 54, phase: 2.3 },
    { x: 1380, y: 128, phase: 0.8 },
    { x: 1760, y: 60, phase: 3.1 },
    { x: 2040, y: 120, phase: 4.0 },
    { x: 2380, y: 56, phase: 2.7 },
    { x: 2710, y: 126, phase: 1.9 },
    { x: 3160, y: 58, phase: 5.1 },
    { x: 3340, y: 116, phase: 3.8 },
  ];

  const CLOUDS_DATA = [
    { src: 'assets/world/prop-cloud-1.png', x: 100, y: 104, w: 146, drift: 9 },
    { src: 'assets/world/prop-cloud-2.png', x: 460, y: 144, w: 132, drift: 7 },
    { src: 'assets/world/prop-cloud-1.png', x: 860, y: 88, w: 164, drift: 11 },
    { src: 'assets/world/prop-cloud-2.png', x: 1240, y: 154, w: 118, drift: 6 },
    { src: 'assets/world/prop-cloud-1.png', x: 1620, y: 112, w: 140, drift: 8 },
    { src: 'assets/world/prop-cloud-2.png', x: 2020, y: 94, w: 154, drift: 10 },
  ];

  /* ---------- DOM References ---------- */
  const htmlEl = document.documentElement;
  const cloudsLayer = document.getElementById('clouds-layer');
  const bgCloudRidge = document.getElementById('bg-cloud-ridge');
  const bgBiomeFar = document.getElementById('bg-biome-far');
  const bgMountains = document.getElementById('bg-mountains');
  const bgHillsLarge = document.getElementById('bg-hills-large');
  const bgForest = document.getElementById('bg-forest');
  const hillsLayer = document.getElementById('hills-layer');
  const farPropsLayer = document.getElementById('far-props-layer');
  const midPropsLayer = document.getElementById('mid-props-layer');
  const crittersLayer = document.getElementById('critters-layer');
  const starsLayer = document.getElementById('stars-layer');
  const ambientMotesLayer = document.getElementById('ambient-motes');
  const effectsLayer = document.getElementById('effects-layer');
  const groundGrass = document.getElementById('ground-grass');
  const groundDirt = document.getElementById('ground-dirt');

  const playerWrap = document.getElementById('player-wrap');
  const playerFlip = document.getElementById('player-flip');
  const playerSpriteWrap = document.getElementById('player-sprite-wrap');
  const playerShadow = document.getElementById('player-shadow');

  const signBanner = document.getElementById('sign-banner');
  const signBannerText = document.getElementById('sign-banner-text');
  const keyHint = document.getElementById('key-hint');

  const btnAutowalk = document.getElementById('btn-autowalk');
  const btnSoft = document.getElementById('btn-soft');
  const btnAudio = document.getElementById('btn-audio');
  const btnBreath = document.getElementById('btn-breath');
  const btnRelease = document.getElementById('btn-release');
  const btnSupport = document.getElementById('btn-support');
  const btnLang = document.getElementById('btn-lang');
  const langLabel = document.getElementById('lang-label');
  const btnMute = document.getElementById('btn-mute');

  const touchLeft = document.getElementById('touch-left');
  const touchRight = document.getElementById('touch-right');
  const touchJump = document.getElementById('touch-jump');
  const touchRest = document.getElementById('touch-rest');

  const panelAudio = document.getElementById('panel-audio');
  const panelBreath = document.getElementById('panel-breath');
  const panelRelease = document.getElementById('panel-release');
  const panelSupport = document.getElementById('panel-support');

  /* ---------- Build World Elements ---------- */
  const cloudEls = CLOUDS_DATA.map((c) => {
    const img = document.createElement('img');
    img.src = c.src;
    img.className = 'cloud-img';
    img.alt = '';
    img.width = c.w;
    img.style.width = `${c.w}px`;
    img.style.top = `${c.y}px`;
    img.draggable = false;
    cloudsLayer.appendChild(img);
    return { ...c, el: img };
  });

  function appendBiomePropImages(wrap, slotType, extraClass) {
    const assets = BIOME_PROP_ASSETS[slotType];
    BIOME_KEYS.forEach((biome) => {
      const img = document.createElement('img');
      img.src = assets[biome];
      img.className = `world-prop biome-prop biome-prop--${biome} ${extraClass}`;
      img.alt = '';
      img.loading = 'eager';
      img.decoding = 'async';
      img.draggable = false;
      wrap.appendChild(img);
    });
  }

  const farTreeEls = FAR_TREES.map((t) => {
    const wrap = document.createElement('div');
    wrap.className = 'world-prop-wrap world-prop-wrap--far';
    wrap.style.width = `${t.w}px`;
    wrap.style.height = `${t.h}px`;

    const ao = document.createElement('div');
    ao.className = 'prop-ao prop-ao--landmark';
    ao.style.width = `${Math.round(t.w * 2.1)}px`;
    wrap.appendChild(ao);

    appendBiomePropImages(wrap, 'farTree', 'world-prop--tree-far');
    farPropsLayer.appendChild(wrap);
    return { ...t, el: wrap };
  });

  function createBiomeGroundedProp(slotType, className, x, w, h, aoWidth) {
    const wrap = document.createElement('div');
    wrap.className = 'world-prop-wrap';
    wrap.style.width = `${w}px`;
    wrap.style.height = `${h}px`;

    const ao = document.createElement('div');
    ao.className = 'prop-ao';
    ao.style.width = `${aoWidth}px`;
    wrap.appendChild(ao);

    appendBiomePropImages(wrap, slotType, className);

    midPropsLayer.appendChild(wrap);
    return { x, w, h, el: wrap };
  }

  function createGroundedProp(src, className, x, w, h, aoWidth) {
    const wrap = document.createElement('div');
    wrap.className = 'world-prop-wrap';
    wrap.style.width = `${w}px`;
    wrap.style.height = `${h}px`;

    const ao = document.createElement('div');
    ao.className = 'prop-ao';
    ao.style.width = `${aoWidth}px`;
    wrap.appendChild(ao);

    const img = document.createElement('img');
    img.src = src;
    img.className = `world-prop ${className}`;
    img.alt = '';
    img.loading = 'eager';
    img.decoding = 'async';
    img.draggable = false;
    wrap.appendChild(img);

    midPropsLayer.appendChild(wrap);
    return { x, w, h, el: wrap };
  }

  const midPropEls = MID_PROPS.map((p) =>
    createBiomeGroundedProp(p.type, `world-prop--${p.type}`, p.x, p.w, p.h, p.ao)
  );

  const signEls = SIGNPOSTS.map((s) => {
    const prop = createGroundedProp(PROP_ASSETS.sign, 'world-prop--sign', s.x, 78, 78, 44);
    prop.el.classList.add('world-prop-wrap--sign');
    return {
      ...s,
      ...prop,
    };
  });

  // Build moving critters
  function createCritterEl(type, size, hasAo) {
    const wrap = document.createElement('div');
    wrap.className = 'critter-wrap';
    wrap.style.width = `${size}px`;
    wrap.style.height = `${size}px`;

    let ao = null;
    if (hasAo) {
      ao = document.createElement('div');
      ao.className = 'critter-ao';
      ao.style.width = `${Math.round(size * 0.72)}px`;
      wrap.appendChild(ao);
    }

    const flip = document.createElement('div');
    flip.className = 'critter-flip';
    flip.dataset.frame = '0';

    CRITTER_FRAMES[type].forEach((src, idx) => {
      const img = document.createElement('img');
      img.src = src;
      img.className = `critter-sprite critter-frame critter-frame--${idx}`;
      img.alt = '';
      img.loading = 'eager';
      img.decoding = 'async';
      img.draggable = false;
      flip.appendChild(img);
    });

    wrap.appendChild(flip);
    crittersLayer.appendChild(wrap);
    return { wrap, flip, ao, frameIdx: 0 };
  }

  const snailEls = SNAILS_DATA.map((s) => ({
    ...s,
    x: s.baseX,
    animTimer: s.phase,
    ...createCritterEl('snail', s.size, true),
  }));

  const beeEls = BEES_DATA.map((b) => ({
    ...b,
    x: b.baseX,
    dir: 1,
    animTimer: b.phase,
    ...createCritterEl('bee', b.size, false),
  }));

  const frogEls = FROGS_DATA.map((f) => ({
    ...f,
    y: 0,
    vy: 0,
    hopTimer: f.phase,
    ...createCritterEl('frog', f.size, true),
  }));

  const starEls = STARS_DATA.map((st) => {
    const img = document.createElement('img');
    img.src = 'assets/world/prop-star.png';
    img.className = 'world-star';
    img.alt = '';
    img.draggable = false;
    starsLayer.appendChild(img);
    return { ...st, el: img, collected: false, respawnAt: 0 };
  });

  // Build floating atmospheric dust motes / sunlit pollen / fireflies / sand / snow / leaves
  const MOTES_COUNT = 26;
  for (let i = 0; i < MOTES_COUNT; i++) {
    const mote = document.createElement('div');
    mote.className = 'ambient-mote';
    const leftPct = 4 + Math.random() * 92;
    const topPct = 24 + Math.random() * 58;
    const dur = 9 + Math.random() * 10;
    const delay = -Math.random() * 12;
    const dx = (Math.random() - 0.5) * 90;
    const dy = -28 - Math.random() * 56;
    const alpha = 0.42 + Math.random() * 0.45;
    mote.style.left = `${leftPct.toFixed(1)}%`;
    mote.style.top = `${topPct.toFixed(1)}%`;
    mote.style.setProperty('--dur', `${dur.toFixed(1)}s`);
    mote.style.setProperty('--delay', `${delay.toFixed(1)}s`);
    mote.style.setProperty('--dx', `${dx.toFixed(0)}px`);
    mote.style.setProperty('--dy', `${dy.toFixed(0)}px`);
    mote.style.setProperty('--alpha', alpha.toFixed(2));
    ambientMotesLayer.appendChild(mote);
  }

  /* ---------- Utilities ---------- */
  function mod(n, m) {
    return ((n % m) + m) % m;
  }

  function wrappedDelta(worldX, refX, span = WORLD_WIDTH) {
    let d = worldX - refX;
    if (d > span * 0.5) d -= span;
    if (d < -span * 0.5) d += span;
    return d;
  }

  /* ---------- Game State ---------- */
  const state = {
    worldX: 160,
    playerY: 0,
    vx: 0,
    vy: 0,
    facing: 1,
    grounded: true,
    resting: false,
    autoWalk: false,
    walkTimer: 0,
    walkFrame: 0,
    currentSprite: 'idle',
    squashTimer: 0,
    elapsed: 0,
    activeBiome: 'meadow',
    activeSignIdx: -1,
    hasInteracted: false,
    viewportW: window.innerWidth,
    playerAnchorX: Math.round(window.innerWidth * 0.34),
  };

  const keys = {
    left: false,
    right: false,
    shift: false,
  };

  function updateViewportMetrics() {
    state.viewportW = window.innerWidth;
    state.playerAnchorX = Math.round(
      Math.max(72, Math.min(state.viewportW * 0.34, 460))
    );
  }
  updateViewportMetrics();
  window.addEventListener('resize', updateViewportMetrics);

  function markInteracted() {
    if (!state.hasInteracted) {
      state.hasInteracted = true;
      keyHint.classList.add('is-hidden');
    }
  }

  function setSprite(name) {
    if (state.currentSprite !== name) {
      state.currentSprite = name;
      playerSpriteWrap.dataset.pose = name;
    }
  }

  function triggerJump() {
    markInteracted();
    if (!state.grounded) return;
    state.resting = false;
    touchRest.setAttribute('aria-pressed', 'false');
    state.grounded = false;
    state.vy = JUMP_VELOCITY;
    setSprite('jump');
  }

  function toggleRest(forceState) {
    markInteracted();
    if (!state.grounded) return;
    const next = typeof forceState === 'boolean' ? forceState : !state.resting;
    state.resting = next;
    touchRest.setAttribute('aria-pressed', String(next));
    if (next) {
      state.vx = 0;
      setSprite('rest');
    }
  }

  function toggleAutoWalk() {
    markInteracted();
    state.autoWalk = !state.autoWalk;
    btnAutowalk.setAttribute('aria-pressed', String(state.autoWalk));
    if (state.autoWalk && state.resting) {
      state.resting = false;
      touchRest.setAttribute('aria-pressed', 'false');
    }
  }

  /* ---------- Web Audio Engine (Lazy Init on Gesture) ---------- */
  const audio = {
    ctx: null,
    master: null,
    muted: false,
    ready: false,
    gains: {
      wind: null,
      rain: null,
      waves: null,
      pad: null,
    },
    levels: {
      wind: 0.3,
      rain: 0,
      waves: 0.2,
      pad: 0.22,
    },
    chimeNotes: [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5],
  };

  function createNoiseBuffer(ctx, durationSec = 4, type = 'pink') {
    const sampleRate = ctx.sampleRate;
    const length = sampleRate * durationSec;
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);

    if (type === 'brown') {
      let lastOut = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        data[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = data[i];
        data[i] *= 2.8;
      }
    } else {
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.045;
        b6 = white * 0.115926;
      }
    }
    return buffer;
  }

  function ensureAudio() {
    if (audio.ready) {
      if (audio.ctx.state === 'suspended') {
        audio.ctx.resume().catch(() => {});
      }
      return;
    }

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    audio.ctx = ctx;

    const master = ctx.createGain();
    master.gain.value = audio.muted ? 0 : 0.72;
    master.connect(ctx.destination);
    audio.master = master;

    // 1. Gió nhẹ
    const windSrc = ctx.createBufferSource();
    windSrc.buffer = createNoiseBuffer(ctx, 5, 'pink');
    windSrc.loop = true;
    const windFilter = ctx.createBiquadFilter();
    windFilter.type = 'lowpass';
    windFilter.frequency.value = 420;
    const windLfo = ctx.createOscillator();
    windLfo.frequency.value = 0.14;
    const windLfoGain = ctx.createGain();
    windLfoGain.gain.value = 180;
    windLfo.connect(windLfoGain);
    windLfoGain.connect(windFilter.frequency);
    const windGain = ctx.createGain();
    windGain.gain.value = audio.levels.wind * 0.42;
    windSrc.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(master);
    windSrc.start();
    windLfo.start();
    audio.gains.wind = windGain;

    // 2. Mưa khẽ
    const rainSrc = ctx.createBufferSource();
    rainSrc.buffer = createNoiseBuffer(ctx, 4, 'pink');
    rainSrc.loop = true;
    const rainFilter = ctx.createBiquadFilter();
    rainFilter.type = 'bandpass';
    rainFilter.frequency.value = 1850;
    rainFilter.Q.value = 0.55;
    const rainGain = ctx.createGain();
    rainGain.gain.value = audio.levels.rain * 0.36;
    rainSrc.connect(rainFilter);
    rainFilter.connect(rainGain);
    rainGain.connect(master);
    rainSrc.start();
    audio.gains.rain = rainGain;

    // 3. Sóng xa
    const waveSrc = ctx.createBufferSource();
    waveSrc.buffer = createNoiseBuffer(ctx, 6, 'brown');
    waveSrc.loop = true;
    const waveFilter = ctx.createBiquadFilter();
    waveFilter.type = 'lowpass';
    waveFilter.frequency.value = 260;
    const waveGain = ctx.createGain();
    waveGain.gain.value = audio.levels.waves * 0.35;
    const waveLfo = ctx.createOscillator();
    waveLfo.frequency.value = 0.09;
    const waveLfoGain = ctx.createGain();
    waveLfoGain.gain.value = 130;
    waveLfo.connect(waveLfoGain);
    waveLfoGain.connect(waveFilter.frequency);
    waveSrc.connect(waveFilter);
    waveFilter.connect(waveGain);
    waveGain.connect(master);
    waveSrc.start();
    waveLfo.start();
    audio.gains.waves = waveGain;

    // 4. Nền ấm
    const padFilter = ctx.createBiquadFilter();
    padFilter.type = 'lowpass';
    padFilter.frequency.value = 540;
    const padGain = ctx.createGain();
    padGain.gain.value = audio.levels.pad * 0.11;
    padFilter.connect(padGain);
    padGain.connect(master);

    [130.81, 196.0, 293.66].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = i === 2 ? 'sine' : 'triangle';
      osc.frequency.value = freq;
      osc.detune.value = (i - 1) * 3;
      const g = ctx.createGain();
      g.gain.value = i === 2 ? 0.45 : 0.65;
      osc.connect(g);
      g.connect(padFilter);
      osc.start();
    });
    audio.gains.pad = padGain;

    audio.ready = true;
  }

  function applyAudioLevel(name) {
    if (!audio.ready || !audio.gains[name]) return;
    const scale = name === 'pad' ? 0.11 : name === 'wind' ? 0.42 : name === 'rain' ? 0.36 : 0.35;
    audio.gains[name].gain.setTargetAtTime(audio.levels[name] * scale, audio.ctx.currentTime, 0.12);
  }

  function playChime(volume = 0.08) {
    if (audio.muted || !audio.ready) return;
    const ctx = audio.ctx;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    const now = ctx.currentTime;
    const freq = audio.chimeNotes[Math.floor(Math.random() * audio.chimeNotes.length)];

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    const overtone = ctx.createOscillator();
    overtone.type = 'sine';
    overtone.frequency.setValueAtTime(freq * 2, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);

    const overGain = ctx.createGain();
    overGain.gain.setValueAtTime(0.0001, now);
    overGain.gain.linearRampToValueAtTime(volume * 0.28, now + 0.02);
    overGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.2);

    osc.connect(gain);
    overtone.connect(overGain);
    gain.connect(audio.master);
    overGain.connect(audio.master);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + 2.3);
    overtone.stop(now + 1.3);
  }

  /* ---------- Visual Effects ---------- */
  function spawnStarBurst(screenX, bottomY) {
    const burst = document.createElement('div');
    burst.className = 'star-burst';
    burst.style.left = `${screenX}px`;
    burst.style.bottom = `calc(var(--ground-height) + ${bottomY}px)`;
    effectsLayer.appendChild(burst);
    setTimeout(() => burst.remove(), 700);
  }

  function spawnReleaseMotes() {
    const rect = panelRelease.getBoundingClientRect();
    const originX = rect.left + rect.width * 0.5;
    const originY = rect.top + rect.height * 0.45;
    const count = REDUCED_MOTION ? 6 : 18;

    for (let i = 0; i < count; i++) {
      const mote = document.createElement('div');
      mote.className = 'release-mote';
      const spreadX = (Math.random() - 0.5) * 140;
      const spreadY = (Math.random() - 0.5) * 40;
      mote.style.left = `${originX + spreadX}px`;
      mote.style.top = `${originY + spreadY}px`;
      mote.style.setProperty('--dx', `${(Math.random() - 0.5) * 120}px`);
      mote.style.setProperty('--dy', `${-220 - Math.random() * 200}px`);
      mote.style.setProperty('--dur', `${2.6 + Math.random() * 1.8}s`);
      mote.style.animationDelay = `${Math.random() * 0.35}s`;
      effectsLayer.appendChild(mote);
      setTimeout(() => mote.remove(), 5000);
    }
  }

  /* ---------- Main Animation Loop ---------- */
  let lastTime = performance.now();

  function tick(now) {
    const dt = Math.min(MAX_DT, Math.max(0, (now - lastTime) / 1000));
    lastTime = now;
    state.elapsed += dt;

    // 1. Horizontal input
    let moveDir = 0;
    if (keys.left && !keys.right) moveDir = -1;
    else if (keys.right && !keys.left) moveDir = 1;
    else if (state.autoWalk && !state.resting) moveDir = 1;

    if (moveDir !== 0 && state.resting) {
      state.resting = false;
      touchRest.setAttribute('aria-pressed', 'false');
    }

    const isAutoOnly = moveDir === 1 && !keys.right && state.autoWalk;
    const targetSpeed =
      moveDir === 0
        ? 0
        : isAutoOnly
          ? AUTO_WALK_SPEED
          : moveDir * (keys.shift ? JOG_SPEED : WALK_SPEED);

    const damping = moveDir === 0 ? 10 : 8.5;
    state.vx += (targetSpeed - state.vx) * Math.min(1, damping * dt);
    if (Math.abs(state.vx) < 2 && moveDir === 0) state.vx = 0;

    if (Math.abs(state.vx) > 6) {
      state.facing = state.vx >= 0 ? 1 : -1;
    }

    state.worldX = mod(state.worldX + state.vx * dt, WORLD_WIDTH);

    // 2. Vertical jump physics
    if (!state.grounded) {
      state.vy -= GRAVITY * dt;
      state.playerY += state.vy * dt;
      if (state.playerY <= 0) {
        state.playerY = 0;
        state.vy = 0;
        state.grounded = true;
        state.squashTimer = 0.14;
      }
    }

    if (state.squashTimer > 0) {
      state.squashTimer = Math.max(0, state.squashTimer - dt);
    }

    // 3. Player sprite selection
    if (!state.grounded) {
      setSprite('jump');
    } else if (state.resting) {
      setSprite('rest');
    } else if (Math.abs(state.vx) > 18) {
      const cyclePeriod = Math.abs(state.vx) > 250 ? 0.12 : 0.19;
      state.walkTimer += dt;
      if (state.walkTimer >= cyclePeriod) {
        state.walkTimer = 0;
        state.walkFrame = state.walkFrame === 0 ? 1 : 0;
      }
      setSprite(state.walkFrame === 0 ? 'walk-1' : 'walk-2');
    } else {
      state.walkTimer = 0;
      setSprite('idle');
    }

    // 4. Multi-Layer Parallax Backgrounds
    const camX = state.worldX;
    const ridgeDrift = REDUCED_MOTION ? 0 : state.elapsed * 3.2;
    bgCloudRidge.style.backgroundPositionX = `${-(camX * 0.06 + ridgeDrift)}px`;
    bgBiomeFar.style.backgroundPositionX = `${-camX * 0.14}px`;
    bgMountains.style.backgroundPositionX = `${-camX * 0.12}px`;
    bgHillsLarge.style.backgroundPositionX = `${-camX * 0.22}px`;
    bgForest.style.backgroundPositionX = `${-camX * 0.29}px`;
    hillsLayer.style.backgroundPositionX = `${-camX * 0.36}px`;
    groundGrass.style.backgroundPositionX = `${-camX}px`;
    groundDirt.style.backgroundPositionX = `${-camX}px`;

    // 5. Drifting Fluffy Clouds
    const cloudSpan = Math.max(state.viewportW + 420, 1800);
    for (let i = 0; i < cloudEls.length; i++) {
      const c = cloudEls[i];
      const driftOffset = REDUCED_MOTION ? 0 : state.elapsed * c.drift;
      const sx = mod(c.x - camX * 0.08 - driftOffset, cloudSpan) - 210;
      c.el.style.transform = `translate3d(${sx}px, 0, 0)`;
    }

    // 6. Far Trees (0.64x depth parallax)
    const farCam = mod(camX * 0.64, WORLD_WIDTH);
    for (let i = 0; i < farTreeEls.length; i++) {
      const t = farTreeEls[i];
      const dx = wrappedDelta(t.x, farCam);
      const sx = state.playerAnchorX + dx - t.w * 0.5;
      t.el.style.transform = `translate3d(${sx}px, 0, 0)`;
    }

    // 7. Ground Props (trees, bushes, mushrooms)
    for (let i = 0; i < midPropEls.length; i++) {
      const p = midPropEls[i];
      const dx = wrappedDelta(p.x, camX);
      const sx = state.playerAnchorX + dx - p.w * 0.5;
      p.el.style.transform = `translate3d(${sx}px, 0, 0)`;
    }

    // 8. Signposts + proximity message
    let closestIdx = -1;
    let closestAbs = Infinity;
    for (let i = 0; i < signEls.length; i++) {
      const s = signEls[i];
      const dx = wrappedDelta(s.x, camX);
      const sx = state.playerAnchorX + dx - 39;
      s.el.style.transform = `translate3d(${sx}px, 0, 0)`;
      const absDx = Math.abs(dx);
      if (absDx < SIGN_TRIGGER_DIST && absDx < closestAbs) {
        closestAbs = absDx;
        closestIdx = i;
      }
      s.el.classList.toggle('is-near', absDx < SIGN_TRIGGER_DIST);
    }

    if (closestIdx !== state.activeSignIdx) {
      state.activeSignIdx = closestIdx;
      if (closestIdx >= 0) {
        const signMap = I18N[currentLang].signposts;
        const messages = signMap[state.activeBiome] || signMap.meadow;
        signBannerText.textContent = messages[closestIdx % messages.length];
        signBanner.classList.add('is-visible');
      } else {
        signBanner.classList.remove('is-visible');
      }
    }

    // 9. Peaceful Moving Critters
    // 9a. Snails gliding slowly across grass (sprite naturally faces left)
    for (let i = 0; i < snailEls.length; i++) {
      const s = snailEls[i];
      if (!REDUCED_MOTION) {
        s.x += s.dir * s.speed * dt;
        if (s.x > s.baseX + s.range) {
          s.x = s.baseX + s.range;
          s.dir = -1;
        } else if (s.x < s.baseX - s.range) {
          s.x = s.baseX - s.range;
          s.dir = 1;
        }
        s.animTimer += dt;
        if (s.animTimer >= 0.42) {
          s.animTimer = 0;
          s.frameIdx = s.frameIdx === 0 ? 1 : 0;
          s.flip.dataset.frame = String(s.frameIdx);
        }
      }
      const dx = wrappedDelta(s.x, camX);
      const sx = state.playerAnchorX + dx - s.size * 0.5;
      s.wrap.style.transform = `translate3d(${sx}px, 0, 0)`;
      s.flip.style.transform = `scaleX(${s.dir === 1 ? -1 : 1})`;
    }

    // 9b. Bees fluttering gently near mushrooms/bushes (sprite naturally faces left)
    for (let i = 0; i < beeEls.length; i++) {
      const b = beeEls[i];
      let by = b.baseY;
      if (!REDUCED_MOTION) {
        const wave = Math.sin(state.elapsed * (b.speed / 100) + b.phase);
        const prevX = b.x;
        b.x = b.baseX + wave * b.rangeX;
        b.dir = b.x >= prevX ? 1 : -1;
        by = b.baseY + Math.sin(state.elapsed * 3.1 + b.phase * 1.3) * b.bobAmp;
        b.animTimer += dt;
        if (b.animTimer >= 0.11) {
          b.animTimer = 0;
          b.frameIdx = b.frameIdx === 0 ? 1 : 0;
          b.flip.dataset.frame = String(b.frameIdx);
        }
      }
      const dx = wrappedDelta(b.x, camX);
      const sx = state.playerAnchorX + dx - b.size * 0.5;
      b.wrap.style.transform = `translate3d(${sx}px, ${-by}px, 0)`;
      b.flip.style.transform = `scaleX(${b.dir === 1 ? -1 : 1})`;
    }

    // 9c. Calm frogs resting with occasional cute tiny hop
    for (let i = 0; i < frogEls.length; i++) {
      const f = frogEls[i];
      if (!REDUCED_MOTION) {
        if (f.y === 0 && f.vy === 0) {
          f.hopTimer -= dt;
          if (f.hopTimer <= 0) {
            f.vy = 210;
            f.hopTimer = f.hopInterval + Math.random() * 1.6;
            if (f.frameIdx !== 1) {
              f.frameIdx = 1;
              f.flip.dataset.frame = '1';
            }
          }
        } else {
          f.vy -= 920 * dt;
          f.y += f.vy * dt;
          if (f.y <= 0) {
            f.y = 0;
            f.vy = 0;
            if (f.frameIdx !== 0) {
              f.frameIdx = 0;
              f.flip.dataset.frame = '0';
            }
          }
        }
      }
      const dx = wrappedDelta(f.x, camX);
      const sx = state.playerAnchorX + dx - f.size * 0.5;
      f.wrap.style.transform = `translate3d(${sx}px, ${-f.y}px, 0)`;
      if (f.ao) {
        const aoScale = Math.max(0.45, 1 - f.y / 90);
        f.ao.style.transform = `translate3d(-50%, ${f.y}px, 0) scaleX(${aoScale})`;
        f.ao.style.opacity = String(Math.max(0.18, 0.9 - f.y / 65));
      }
    }

    // 10. Floating Stars (bobbing + touch chime + soft respawn)
    const playerCenterY = state.playerY + 54;
    for (let i = 0; i < starEls.length; i++) {
      const st = starEls[i];
      if (st.collected && now >= st.respawnAt) {
        st.collected = false;
        st.el.classList.remove('is-collected');
      }

      const dx = wrappedDelta(st.x, camX);
      const bob = REDUCED_MOTION ? 0 : Math.sin(state.elapsed * 2.4 + st.phase) * 8;
      const sy = st.y + bob;
      const sx = state.playerAnchorX + dx;
      st.el.style.transform = `translate3d(${sx - 24}px, ${-sy}px, 0)`;

      if (!st.collected) {
        const verticalDist = Math.abs(playerCenterY - sy);
        if (Math.abs(dx) < 42 && verticalDist < 54) {
          st.collected = true;
          st.respawnAt = now + STAR_RESPAWN_MS;
          st.el.classList.add('is-collected');
          spawnStarBurst(sx, sy);
          playChime(0.085);
        }
      }
    }

    // 11. Render Player + Dynamic AO Contact Shadow
    const playerWidth = playerWrap.offsetWidth || 104;
    let scaleX = 1;
    let scaleY = 1;
    if (state.squashTimer > 0 && !REDUCED_MOTION) {
      const p = state.squashTimer / 0.14;
      scaleX = 1 + 0.12 * p;
      scaleY = 1 - 0.1 * p;
    }

    playerWrap.style.transform = `translate3d(${state.playerAnchorX - playerWidth * 0.5}px, ${-state.playerY}px, 0) scale(${scaleX}, ${scaleY})`;
    playerFlip.style.transform = `scaleX(${state.facing})`;
    playerWrap.classList.toggle('is-resting', state.resting);

    const shadowScale = Math.max(0.38, 1 - state.playerY / 180);
    const shadowAlpha = Math.max(0.14, 0.96 - state.playerY / 160);
    playerShadow.style.transform = `translate3d(${state.playerAnchorX - 32}px, 0, 0) scaleX(${shadowScale})`;
    playerShadow.style.opacity = String(shadowAlpha);

    requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);

  /* ---------- Keyboard Controls ---------- */
  function isTypingInField(target) {
    return target && (target.tagName === 'TEXTAREA' || target.tagName === 'INPUT');
  }

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeAllPanels();
      return;
    }
    if (isTypingInField(e.target)) return;

    const code = e.code;
    if (code === 'ArrowLeft' || code === 'KeyA') {
      keys.left = true;
      markInteracted();
    } else if (code === 'ArrowRight' || code === 'KeyD') {
      keys.right = true;
      markInteracted();
    } else if (code === 'ShiftLeft' || code === 'ShiftRight') {
      keys.shift = true;
    } else if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') {
      e.preventDefault();
      triggerJump();
    } else if (code === 'ArrowDown' || code === 'KeyS') {
      e.preventDefault();
      if (!e.repeat) toggleRest();
    }
  });

  window.addEventListener('keyup', (e) => {
    const code = e.code;
    if (code === 'ArrowLeft' || code === 'KeyA') keys.left = false;
    else if (code === 'ArrowRight' || code === 'KeyD') keys.right = false;
    else if (code === 'ShiftLeft' || code === 'ShiftRight') keys.shift = false;
  });

  window.addEventListener('blur', () => {
    keys.left = false;
    keys.right = false;
    keys.shift = false;
  });

  /* ---------- Touch Controls ---------- */
  function bindHoldButton(btn, keyName) {
    const start = (e) => {
      e.preventDefault();
      keys[keyName] = true;
      btn.classList.add('is-pressed');
      markInteracted();
    };
    const end = (e) => {
      e.preventDefault();
      keys[keyName] = false;
      btn.classList.remove('is-pressed');
    };
    btn.addEventListener('pointerdown', start);
    btn.addEventListener('pointerup', end);
    btn.addEventListener('pointercancel', end);
    btn.addEventListener('pointerleave', end);
  }

  bindHoldButton(touchLeft, 'left');
  bindHoldButton(touchRight, 'right');

  touchJump.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    touchJump.classList.add('is-pressed');
    triggerJump();
  });
  touchJump.addEventListener('pointerup', () => touchJump.classList.remove('is-pressed'));
  touchJump.addEventListener('pointercancel', () => touchJump.classList.remove('is-pressed'));

  touchRest.addEventListener('click', () => toggleRest());

  /* ---------- Biome Switcher ---------- */
  const biomeButtons = document.querySelectorAll('[data-biome-btn]');
  biomeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const biome = btn.dataset.biomeBtn;
      if (!BIOME_KEYS.includes(biome)) return;
      state.activeBiome = biome;
      document.body.dataset.biome = biome;
      biomeButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      if (state.activeSignIdx >= 0) {
        const signMap = I18N[currentLang].signposts;
        const messages = signMap[biome] || signMap.meadow;
        signBannerText.textContent = messages[state.activeSignIdx % messages.length];
      }
    });
  });

  /* ---------- Time of Day & Top HUD Controls ---------- */
  const timeButtons = document.querySelectorAll('[data-time-btn]');
  timeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const time = btn.dataset.timeBtn;
      htmlEl.setAttribute('data-time', time);
      timeButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
    });
  });

  btnAutowalk.addEventListener('click', toggleAutoWalk);

  btnSoft.addEventListener('click', () => {
    const isSoft = htmlEl.getAttribute('data-soft') === 'true';
    const next = !isSoft;
    htmlEl.setAttribute('data-soft', String(next));
    btnSoft.setAttribute('aria-pressed', String(next));
  });

  /* ---------- Popover / Panel Manager ---------- */
  const panels = [
    { btn: btnAudio, panel: panelAudio },
    { btn: btnBreath, panel: panelBreath },
    { btn: btnRelease, panel: panelRelease },
    { btn: btnSupport, panel: panelSupport },
  ];

  function closeAllPanels() {
    panels.forEach(({ btn, panel }) => {
      panel.hidden = true;
      btn.setAttribute('aria-expanded', 'false');
    });
    stopBreath();
  }

  function togglePanel(targetBtn, targetPanel) {
    const willOpen = targetPanel.hidden;
    closeAllPanels();
    if (willOpen) {
      targetPanel.hidden = false;
      targetBtn.setAttribute('aria-expanded', 'true');
      if (targetPanel === panelAudio) ensureAudio();
      if (targetPanel === panelRelease) {
        setTimeout(() => document.getElementById('release-input').focus(), 40);
      }
    }
  }

  panels.forEach(({ btn, panel }) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      togglePanel(btn, panel);
    });
    panel.addEventListener('click', (e) => e.stopPropagation());
  });

  document.querySelectorAll('[data-close-panel]').forEach((btn) => {
    btn.addEventListener('click', closeAllPanels);
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.hud-panel') && !e.target.closest('.hud-top')) {
      closeAllPanels();
    }
  });

  /* ---------- Audio UI Bindings ---------- */
  const sliderMap = [
    { id: 'vol-wind', out: 'val-wind', key: 'wind' },
    { id: 'vol-rain', out: 'val-rain', key: 'rain' },
    { id: 'vol-waves', out: 'val-waves', key: 'waves' },
    { id: 'vol-pad', out: 'val-pad', key: 'pad' },
  ];

  sliderMap.forEach(({ id, out, key }) => {
    const input = document.getElementById(id);
    const output = document.getElementById(out);
    input.addEventListener('input', () => {
      ensureAudio();
      const val = Number(input.value);
      output.textContent = `${val}%`;
      audio.levels[key] = val / 100;
      applyAudioLevel(key);
    });
  });

  btnMute.addEventListener('click', () => {
    ensureAudio();
    audio.muted = !audio.muted;
    btnMute.setAttribute('aria-pressed', String(audio.muted));
    btnMute.textContent = audio.muted ? t('unmute') : t('mute');
    if (audio.master) {
      audio.master.gain.setTargetAtTime(audio.muted ? 0 : 0.72, audio.ctx.currentTime, 0.08);
    }
  });

  window.addEventListener('pointerdown', () => {
    if (!audio.ready) ensureAudio();
  }, { once: true });

  /* ---------- Breathing Orb ---------- */
  const breathOrb = document.getElementById('breath-orb');
  const breathPhaseEl = document.getElementById('breath-phase');
  const breathCountEl = document.getElementById('breath-count');
  const breathPatternDescEl = document.getElementById('breath-pattern-desc');
  const btnBreathToggle = document.getElementById('btn-breath-toggle');
  const patternBtns = document.querySelectorAll('.pattern-btn');

  const BREATH_PATTERNS = {
    '4-4-6': [
      { key: 'breathInhale', secs: 4, scale: 1.56 },
      { key: 'breathHold', secs: 4, scale: 1.56 },
      { key: 'breathExhale', secs: 6, scale: 1.0 },
    ],
    '4-6': [
      { key: 'breathInhale', secs: 4, scale: 1.56 },
      { key: 'breathExhale', secs: 6, scale: 1.0 },
    ],
  };

  let breathPatternKey = '4-4-6';
  let breathRunning = false;
  let breathTimer = null;
  let breathStep = 0;
  let breathRemaining = 0;

  function updateBreathPatternDesc() {
    breathPatternDescEl.textContent = breathPatternKey === '4-4-6'
      ? t('breathDesc446')
      : t('breathDesc46');
  }

  function runBreathStep() {
    const steps = BREATH_PATTERNS[breathPatternKey];
    const current = steps[breathStep];
    breathPhaseEl.textContent = t(current.key);
    breathCountEl.textContent = String(breathRemaining);
    if (!REDUCED_MOTION) {
      breathOrb.style.transitionDuration = `${breathRemaining === current.secs ? current.secs : 0.8}s`;
      breathOrb.style.transform = `scale(${current.scale})`;
    }
  }

  function startBreath() {
    breathRunning = true;
    btnBreathToggle.textContent = t('breathPause');
    breathStep = 0;
    breathRemaining = BREATH_PATTERNS[breathPatternKey][0].secs;
    runBreathStep();

    breathTimer = setInterval(() => {
      breathRemaining -= 1;
      if (breathRemaining <= 0) {
        const steps = BREATH_PATTERNS[breathPatternKey];
        breathStep = (breathStep + 1) % steps.length;
        breathRemaining = steps[breathStep].secs;
      }
      runBreathStep();
    }, 1000);
  }

  function stopBreath() {
    if (breathTimer) {
      clearInterval(breathTimer);
      breathTimer = null;
    }
    breathRunning = false;
    btnBreathToggle.textContent = t('breathStart');
    breathPhaseEl.textContent = t('breathReady');
    breathCountEl.textContent = '';
    breathOrb.style.transitionDuration = '0.5s';
    breathOrb.style.transform = 'scale(1)';
  }

  btnBreathToggle.addEventListener('click', () => {
    if (breathRunning) stopBreath();
    else startBreath();
  });

  patternBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      breathPatternKey = btn.dataset.pattern;
      patternBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      updateBreathPatternDesc();
      if (breathRunning) {
        stopBreath();
        startBreath();
      }
    });
  });

  /* ---------- Release / Let-Go Form (Zero Storage) ---------- */
  const releaseForm = document.getElementById('release-form');
  const releaseInput = document.getElementById('release-input');
  const releaseStatus = document.getElementById('release-status');
  let statusTimeout = null;

  releaseForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = releaseInput.value.trim();
    if (!text) return;

    ensureAudio();
    spawnReleaseMotes();
    playChime(0.06);
    releaseInput.value = '';
    releaseStatus.textContent = t('releaseSent');

    clearTimeout(statusTimeout);
    statusTimeout = setTimeout(() => {
      releaseStatus.textContent = '';
    }, 3400);
  });

  /* ---------- Apply Language & Switcher ---------- */
  function applyLanguage(lang, persist = false) {
    currentLang = lang === 'vi' ? 'vi' : 'en';
    htmlEl.lang = currentLang;
    document.title = t('pageTitle');
    langLabel.textContent = currentLang.toUpperCase();

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      el.textContent = t(el.dataset.i18n);
    });
    document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
      el.setAttribute('aria-label', t(el.dataset.i18nAria));
    });
    document.querySelectorAll('[data-i18n-title]').forEach((el) => {
      el.setAttribute('title', t(el.dataset.i18nTitle));
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      el.setAttribute('placeholder', t(el.dataset.i18nPlaceholder));
    });
    document.querySelectorAll('[data-i18n-alt]').forEach((el) => {
      el.setAttribute('alt', t(el.dataset.i18nAlt));
    });

    btnMute.textContent = audio.muted ? t('unmute') : t('mute');
    updateBreathPatternDesc();
    if (breathRunning) {
      btnBreathToggle.textContent = t('breathPause');
      const steps = BREATH_PATTERNS[breathPatternKey];
      breathPhaseEl.textContent = t(steps[breathStep].key);
    } else {
      btnBreathToggle.textContent = t('breathStart');
      breathPhaseEl.textContent = t('breathReady');
    }

    if (state.activeSignIdx >= 0) {
      const signMap = I18N[currentLang].signposts;
      const messages = signMap[state.activeBiome] || signMap.meadow;
      signBannerText.textContent = messages[state.activeSignIdx % messages.length];
    }

    if (persist) {
      try {
        window.localStorage.setItem(LANG_STORAGE_KEY, currentLang);
      } catch (_) {
        // Private browsing or blocked storage — ignore silently
      }
    }
  }

  btnLang.addEventListener('click', () => {
    const nextLang = currentLang === 'vi' ? 'en' : 'vi';
    applyLanguage(nextLang, true);
  });

  applyLanguage(currentLang, false);
})();

(() => {
  'use strict';

  /* ---------- Constants & World Data ---------- */
  const WORLD_WIDTH = 3600;
  const WALK_SPEED = 195;
  const JOG_SPEED = 320;
  const AUTO_WALK_SPEED = 118;
  const AUTO_BIOME_INTERVAL = 30;
  const AUTO_BIOME_FADE_IN_MS = 900;
  const AUTO_BIOME_HOLD_MS = 180;
  const TIME_CROSSFADE_MS = 2200;
  const JUMP_VELOCITY = 545;
  const GRAVITY = 1350;
  const SIGN_TRIGGER_DIST = 148;
  const NPC_TRIGGER_DIST = 156;
  const CRITTER_TRIGGER_DIST = 128;
  const STAR_RESPAWN_MS = 12000;
  const MAX_DT = 0.05;
  const PLAYER_HALF_W = 18;
  const BUBBLE_DURATION_MS = 4600;
  const AMBIENT_WHISPER_MIN = 15;
  const AMBIENT_WHISPER_MAX = 23;

  const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const CRITTER_FRAMES = {
    snail: ['assets/world/critter-snail-1.png', 'assets/world/critter-snail-2.png'],
    bee: ['assets/world/critter-bee-1.png', 'assets/world/critter-bee-2.png'],
    frog: ['assets/world/critter-frog-1.png', 'assets/world/critter-frog-2.png'],
  };

  const BIOME_KEYS = ['meadow', 'desert', 'snow', 'autumn'];
  const TIME_KEYS = ['dawn', 'sunset', 'night'];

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
      autoTitle: 'Tự động đi dạo, lần lượt qua bình minh, hoàng hôn, đêm trăng rồi chuyển vùng đất (30 giây mỗi khung giờ)',
      sound: 'Âm thanh',
      breathe: 'Nhịp thở',
      letGo: 'Buông bỏ',
      dim: 'Dịu mắt',
      dimTitle: 'Chế độ dịu mắt',
      supportAria: 'Thông tin hỗ trợ',
      closeAria: 'Đóng',
      audioAria: 'Điều chỉnh nhạc nền',
      audioTitle: 'Nhạc nền theo cảnh',
      mute: 'Tắt tiếng',
      unmute: 'Bật tiếng',
      sliderMusic: 'Âm lượng nhạc',
      sliderSfx: 'Gió & hiệu ứng',
      audioNote: 'Mỗi vùng đất và khung thời gian có nhạc nền, tiếng gió, bước chân, nhảy và tiếng nói riêng.',
      audioCreditPrefix: 'Nguồn nhạc & SFX miễn phí:',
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
      dialogue: {
        speakers: {
          snail: 'Ốc sên nhỏ',
          bee: 'Ong nhỏ',
          frog: 'Ếch xanh',
          rest: 'Bạn đồng hành',
          outlook: 'Người ngắm trời',
          guide: 'Người dẫn đường',
          sign: 'Bảng gỗ',
          thorn: 'Gai nhỏ nhắc bạn',
          ambient: 'Lời thì thầm',
        },
        snail: [
          'Mình đi chậm nhất khu vườn, nhưng vẫn luôn tới nơi.',
          'Mang cả ngôi nhà trên lưng nặng lắm, nghỉ một lát cũng không sao.',
          'Đường bằng hay dốc thì cứ từng chút một thôi bạn nhé.',
          'Chậm lại một nhịp để nghe tiếng gió ngang qua nào.',
        ],
        bee: [
          'Cánh mỏi rồi thì đậu xuống một bông hoa thôi.',
          'Không cần bay khắp cả cánh đồng trong một ngày đâu.',
          'Giữa những bận rộn, vẫn luôn có một chút ngọt lành nhỏ bé.',
          'Nhún nhẹ lên cao, mọi thứ sẽ thoáng hơn một chút.',
        ],
        frog: [
          'Mình chỉ nhảy khi đã sẵn sàng, chẳng ai giục cả.',
          'Ngồi yên thở đều cũng là một cách đi tiếp rất tốt.',
          'Có những bước nhảy nhỏ thôi nhưng đủ qua cả đoạn khó.',
          'Ướt át hay nắng ráo rồi cũng sẽ qua thôi bạn à.',
        ],
        rest: [
          'Đoạn dốc vừa rồi mỏi chân lắm, ngồi nghỉ với mình một lát nhé.',
          'Leo tới được đây hôm nay đã là rất giỏi rồi.',
          'Cuộc sống có lên có xuống, mệt thì dừng chân chút cũng đâu sao.',
          'Hít một hơi thật sâu, buông lỏng hai vai ra nào.',
        ],
        outlook: [
          'Từ trên cao nhìn xuống, những chông gai bên dưới nhỏ lại hẳn.',
          'Đứng trên bậc cao rồi mới thấy gió mát hơn rất nhiều.',
          'Nếu đường đang đi dốc lên, nghĩa là bạn đang tiến gần một khoảng trời rộng hơn.',
          'Nhìn lại chặng đường vừa qua đi, bạn đã bước xa hơn mình nghĩ đấy.',
        ],
        guide: [
          'Phía trước có ít chông gai thôi, nhún nhẹ là qua.',
          'Nếu lỡ vấp phải gai cũng không sao, chẳng ai tính điểm ở đây cả.',
          'Chông gai chỉ để mình biết đường không phải lúc nào cũng phẳng.',
          'Chậm lại một chút trước khi bước qua đoạn khó nhé.',
        ],
        thorn: [
          'Ui, nhói một chút thôi — thở ra nhé, rồi mình đi tiếp.',
          'Vấp phải gai chẳng phải thất bại đâu, chỉ là cần nghỉ một nhịp.',
          'Đau một chút rồi sẽ qua, bạn không cần phải vội.',
          'Cứ nhẹ nhàng đứng dậy, con đường vẫn dịu dàng với bạn.',
        ],
        ambient: [
          'Không phải ngày nào đường cũng phẳng, nhưng bạn vẫn đang đi rất tốt.',
          'Lên dốc rồi sẽ có lúc xuống dốc, mệt thì cứ dừng lại thở.',
          'Bạn không cần phải giải quyết hết mọi chuyện ngay lúc này.',
          'Một bước nhỏ hôm nay vẫn là một bước về phía trước.',
          'Cho phép mình được mềm yếu một chút nhé.',
          'Có những bậc thềm cao chỉ cần bước từng bậc một.',
          'Trời vẫn rộng và gió vẫn đang dịu lại quanh bạn.',
          'Chậm cũng được, nghỉ cũng được — miễn là bạn còn ở đây.',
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
      autoTitle: 'Walk gently through dawn, sunset, and moonlight before switching landscape (30s each)',
      sound: 'Sound',
      breathe: 'Breathe',
      letGo: 'Let go',
      dim: 'Dim',
      dimTitle: 'Warm eye-comfort tint',
      supportAria: 'Support resources',
      closeAria: 'Close',
      audioAria: 'Scene music controls',
      audioTitle: 'Scene soundtrack',
      mute: 'Mute',
      unmute: 'Unmute',
      sliderMusic: 'Music volume',
      sliderSfx: 'Wind & SFX',
      audioNote: 'Each landscape and time of day has its own music, wind, footsteps, jump, and voice cues.',
      audioCreditPrefix: 'Free music & SFX:',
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
      dialogue: {
        speakers: {
          snail: 'Little Snail',
          bee: 'Little Bee',
          frog: 'Calm Frog',
          rest: 'Resting Traveler',
          outlook: 'Sky Watcher',
          guide: 'Gentle Guide',
          sign: 'Signpost',
          thorn: 'Gentle Reminder',
          ambient: 'Quiet Whisper',
        },
        snail: [
          'I am the slowest in the garden, and I still get there.',
          'Carrying your whole home is heavy — pausing for a breath is okay.',
          'Flat road or steep climb, just one tiny slide at a time.',
          'Slow down with me and listen to the wind for a moment.',
        ],
        bee: [
          'When your wings ache, rest on a single flower.',
          'You do not have to visit the entire meadow in one day.',
          'Even on busy days, small sweetness still waits nearby.',
          'A light flutter up gives you a wider view.',
        ],
        frog: [
          'I only leap when I am ready — nobody is keeping score.',
          'Sitting quietly and breathing counts as moving forward.',
          'A small hop is often enough to clear a rough patch.',
          'Rain or sunshine, every season passes gently.',
        ],
        rest: [
          'That climb tired my legs out — sit here with me a moment.',
          'Climbing this far today is already more than enough.',
          'Life goes up and down. Resting between hills is allowed.',
          'Take a slow breath and let your shoulders drop.',
        ],
        outlook: [
          'From up here, the thorns below look so much smaller.',
          'The breeze feels lighter once you reach a higher terrace.',
          'If the road slopes upward, you are closer to a wider sky.',
          'Look back for a second — you have come further than you think.',
        ],
        guide: [
          'Just a few thorns ahead — one soft hop clears them.',
          'Brushing a thorn is not failure. Nobody is grading you here.',
          'Thorns are only reminders that the path is not always flat.',
          'Take a breath and slow down before the rough patch.',
        ],
        thorn: [
          'Ouch — just a gentle sting. Breathe out and take your time.',
          'Stepping on a thorn is not failure, only a pause to breathe.',
          'It stings for a moment, and then it passes.',
          'Step back up gently. The path is still kind to you.',
        ],
        ambient: [
          'The road is not always flat, yet you are still doing wonderfully.',
          'After every uphill comes a gentle downhill — breathe along the way.',
          'You do not need to solve everything in this single moment.',
          'One small step today still moves you forward.',
          'You are allowed to be soft and tired right now.',
          'High steps are meant to be taken one ledge at a time.',
          'The sky is wide, and the wind is softening around you.',
          'Slow is okay. Resting is okay. Being here is enough.',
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

  const BIOME_GROUND_ASSETS = {
    meadow: 'assets/world/tile-dirt.png',
    desert: 'assets/biomes/desert/tile-fill.png',
    snow: 'assets/biomes/snow/tile-fill.png',
    autumn: 'assets/biomes/autumn/tile-fill.png',
  };

  // Per-biome curved mountain/hill terrain + floating ledges, gentle thorns & contextual NPCs
  // Ledge heights are expressed as `offsetY` above the curved ground directly beneath the ledge center.
  const BIOME_LEVELS = {
    meadow: {
      blocks: [],
      ledges: [
        { x: 1290, w: 136, offsetY: 74 },
        { x: 1475, w: 136, offsetY: 128 },
        { x: 2860, w: 152, offsetY: 78 },
      ],
      thorns: [
        { x: 2620, w: 46 },
      ],
      npcs: [
        { id: 'meadow-rest', type: 'rest', x: 700, facing: -1 },
        { id: 'meadow-guide', type: 'guide', x: 1025, facing: 1 },
        { id: 'meadow-outlook', type: 'outlook', x: 2210, facing: 1 },
      ],
    },
    desert: {
      blocks: [],
      ledges: [
        { x: 1410, w: 142, offsetY: 74 },
        { x: 1620, w: 158, offsetY: 124 },
        { x: 1840, w: 132, offsetY: 74 },
      ],
      thorns: [
        { x: 2140, w: 46 },
      ],
      npcs: [
        { id: 'desert-rest', type: 'rest', x: 700, facing: -1 },
        { id: 'desert-guide', type: 'guide', x: 1105, facing: 1 },
        { id: 'desert-outlook', type: 'outlook', x: 2720, facing: 1 },
      ],
    },
    snow: {
      blocks: [],
      ledges: [
        { x: 1540, w: 128, offsetY: 78 },
        { x: 1730, w: 142, offsetY: 134 },
        { x: 1930, w: 128, offsetY: 78 },
      ],
      thorns: [
        { x: 2260, w: 46 },
      ],
      npcs: [
        { id: 'snow-outlook', type: 'outlook', x: 855, facing: 1 },
        { id: 'snow-guide', type: 'guide', x: 1235, facing: 1 },
        { id: 'snow-rest', type: 'rest', x: 2765, facing: -1 },
      ],
    },
    autumn: {
      blocks: [],
      ledges: [
        { x: 1380, w: 142, offsetY: 74 },
        { x: 1590, w: 142, offsetY: 126 },
        { x: 2880, w: 160, offsetY: 80 },
      ],
      thorns: [
        { x: 2620, w: 46 },
      ],
      npcs: [
        { id: 'autumn-rest', type: 'rest', x: 700, facing: -1 },
        { id: 'autumn-guide', type: 'guide', x: 1065, facing: 1 },
        { id: 'autumn-outlook', type: 'outlook', x: 2170, facing: 1 },
      ],
    },
  };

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
  const terrainLayer = document.getElementById('terrain-layer');
  const npcsLayer = document.getElementById('npcs-layer');
  const bubblesLayer = document.getElementById('bubbles-layer');
  const crittersLayer = document.getElementById('critters-layer');
  const starsLayer = document.getElementById('stars-layer');
  const ambientMotesLayer = document.getElementById('ambient-motes');
  const effectsLayer = document.getElementById('effects-layer');
  const groundFillPath = document.getElementById('ground-fill-path');
  const groundAoPath = document.getElementById('ground-ao-path');
  const groundCapShadowPath = document.getElementById('ground-cap-shadow-path');
  const groundCapPath = document.getElementById('ground-cap-path');
  const groundRimPath = document.getElementById('ground-rim-path');
  const patGroundFill = document.getElementById('pat-ground-fill');
  const patGroundFillImg = document.getElementById('pat-ground-fill-img');

  const playerWrap = document.getElementById('player-wrap');
  const playerFlip = document.getElementById('player-flip');
  const playerSpriteWrap = document.getElementById('player-sprite-wrap');
  const playerShadow = document.getElementById('player-shadow');

  const signBanner = document.getElementById('sign-banner');
  const signBannerText = document.getElementById('sign-banner-text');
  const keyHint = document.getElementById('key-hint');
  const biomeVeil = document.getElementById('biome-veil');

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

  /* ---------- Curving Mountain / Hill Ground & Contextual NPCs ---------- */
  let levelBlocks = [];
  let levelLedges = [];
  let levelThorns = [];
  let levelNpcs = [];
  const speakerCooldowns = new Map();
  const speakerLineCounters = new Map();
  const activeBubbles = [];

  // Smooth, periodic rolling mountain height (f(0) === f(WORLD_WIDTH) and matching slope)
  function getBlockHeightAt(worldX, biome = state.activeBiome) {
    const wx = mod(worldX, WORLD_WIDTH);
    const t = (wx / WORLD_WIDTH) * Math.PI * 2;
    let h = 0;
    if (biome === 'desert') {
      h = Math.sin(t * 2 - 0.35) * 42 + Math.sin(t * 3 + 1.0) * 24 + 54;
    } else if (biome === 'snow') {
      h = Math.sin(t * 2 + 0.25) * 58 + Math.sin(t * 4 - 0.6) * 26 + Math.cos(t * 5 + 0.4) * 14 + 78;
    } else if (biome === 'autumn') {
      h = Math.sin(t * 2 + 0.55) * 38 + Math.cos(t * 3 + 0.85) * 22 + Math.sin(t * 5) * 10 + 50;
    } else {
      // meadow — soft rolling green hills
      h = Math.sin(t * 2) * 34 + Math.sin(t * 4 + 0.8) * 16 + Math.cos(t * 3 - 0.5) * 12 + 42;
    }
    return Math.max(0, h);
  }

  function getSlopeAngleDeg(worldX, biome = state.activeBiome) {
    const h1 = getBlockHeightAt(worldX - 14, biome);
    const h2 = getBlockHeightAt(worldX + 14, biome);
    // Positive math slope goes UP to the right -> rotate CSS counter-clockwise (negative deg)
    const deg = -(Math.atan2(h2 - h1, 28) * 180) / Math.PI;
    return Math.max(-16, Math.min(16, deg));
  }

  function getLedgeY(l, biome = state.activeBiome) {
    return getBlockHeightAt(l.x + l.w * 0.5, biome) + (l.offsetY || 74);
  }

  function renderCurvedGround(camX) {
    const vw = state.viewportW;
    const vh = window.innerHeight;
    const baseGroundY = vh - getGroundOffsetPx();
    const step = 28;
    const pts = [];

    for (let sx = -step; sx <= vw + step * 2; sx += step) {
      const wx = camX + (sx - state.playerAnchorX);
      const h = getBlockHeightAt(wx, state.activeBiome);
      const sy = baseGroundY - h;
      pts.push({ x: sx, y: sy });
    }

    let lineD = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
    for (let i = 1; i < pts.length; i++) {
      lineD += ` L ${pts[i].x.toFixed(1)} ${pts[i].y.toFixed(1)}`;
    }

    const fillD = `${lineD} L ${pts[pts.length - 1].x.toFixed(1)} ${vh + 40} L ${pts[0].x.toFixed(1)} ${vh + 40} Z`;
    groundFillPath.setAttribute('d', fillD);
    groundAoPath.setAttribute('d', lineD.replace(/L (-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => `L ${x} ${(Number(y) + 18).toFixed(1)}`));
    groundCapShadowPath.setAttribute('d', lineD.replace(/L (-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => `L ${x} ${(Number(y) + 10).toFixed(1)}`));
    groundCapPath.setAttribute('d', lineD.replace(/L (-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => `L ${x} ${(Number(y) + 7).toFixed(1)}`));
    groundRimPath.setAttribute('d', lineD);

    const tileShiftX = -mod(camX - state.playerAnchorX, 96);
    patGroundFill.setAttribute('patternTransform', `translate(${tileShiftX.toFixed(1)}, 0)`);
  }

  function findSupportSurface(worldX, prevY, vy, biome = state.activeBiome) {
    const level = BIOME_LEVELS[biome] || BIOME_LEVELS.meadow;
    let best = getBlockHeightAt(worldX, biome);
    const left = worldX - PLAYER_HALF_W;
    const right = worldX + PLAYER_HALF_W;

    if (vy <= 0) {
      for (let i = 0; i < level.ledges.length; i++) {
        const l = level.ledges[i];
        const ly = getLedgeY(l, biome);
        const lxCenter = l.x + l.w * 0.5;
        const dx = wrappedDelta(lxCenter, worldX);
        const half = l.w * 0.5;
        const ledgeLeft = worldX + dx - half;
        const ledgeRight = worldX + dx + half;
        if (right > ledgeLeft && left < ledgeRight) {
          if (prevY >= ly - 16 && ly > best) {
            best = ly;
          }
        }
      }
    }

    return best;
  }

  function checkAutoJumpAhead(worldX, playerY, dir, biome = state.activeBiome) {
    if (dir === 0) return false;
    const level = BIOME_LEVELS[biome] || BIOME_LEVELS.meadow;

    // Jump gently before a thorn patch (player naturally walks up/down smooth slopes)
    for (let i = 0; i < level.thorns.length; i++) {
      const th = level.thorns[i];
      const thCenter = th.x + th.w * 0.5;
      const dx = wrappedDelta(thCenter, worldX);
      if (dir > 0 && dx > 16 && dx < th.w * 0.5 + 78) return true;
      if (dir < 0 && dx < -16 && dx > -(th.w * 0.5 + 78)) return true;
    }

    return false;
  }

  function createTerrainBlockEl(b) {
    const el = document.createElement('div');
    el.className = 'terrain-block';
    el.style.width = `${b.w}px`;
    el.style.height = `${b.h}px`;

    const top = document.createElement('div');
    top.className = 'terrain-block__top';
    el.appendChild(top);

    if (b.h > 96) {
      const fill = document.createElement('div');
      fill.className = 'terrain-block__fill';
      el.appendChild(fill);
    }

    const rim = document.createElement('div');
    rim.className = 'terrain-block__rim';
    el.appendChild(rim);

    const seam = document.createElement('div');
    seam.className = 'terrain-block__seam';
    el.appendChild(seam);

    terrainLayer.appendChild(el);
    return { ...b, el };
  }

  function createTerrainLedgeEl(l, biome = state.activeBiome) {
    const el = document.createElement('div');
    el.className = 'terrain-ledge';
    el.style.width = `${l.w}px`;

    const top = document.createElement('div');
    top.className = 'terrain-ledge__top';
    el.appendChild(top);

    const under = document.createElement('div');
    under.className = 'terrain-ledge__underside';
    el.appendChild(under);

    terrainLayer.appendChild(el);
    return { ...l, y: getLedgeY(l, biome), el };
  }

  function createThornEl(th, biome) {
    const el = document.createElement('div');
    el.className = 'terrain-thorn';
    el.style.width = `${th.w}px`;

    const ao = document.createElement('div');
    ao.className = 'terrain-thorn__ao';
    el.appendChild(ao);

    const spikeCount = Math.max(3, Math.round(th.w / 15));
    for (let i = 0; i < spikeCount; i++) {
      const spike = document.createElement('span');
      spike.className = 'terrain-thorn__spike';
      el.appendChild(spike);
    }

    terrainLayer.appendChild(el);
    const baseY = th.onY !== undefined ? th.onY : getBlockHeightAt(th.x + th.w * 0.5, biome);
    return { ...th, baseY, el };
  }

  function createNpcEl(npc, biome) {
    const wrap = document.createElement('div');
    wrap.className = `npc-wrap npc-wrap--${npc.type}`;

    const ao = document.createElement('div');
    ao.className = 'npc-ao';
    wrap.appendChild(ao);

    const img = document.createElement('img');
    img.src = npc.type === 'rest' ? 'assets/world/player-rest.png' : 'assets/world/player-idle.png';
    img.className = 'npc-sprite';
    img.alt = '';
    img.loading = 'eager';
    img.decoding = 'async';
    img.draggable = false;
    img.style.transform = `scaleX(${npc.facing || 1})`;
    wrap.appendChild(img);

    npcsLayer.appendChild(wrap);
    const baseY = getBlockHeightAt(npc.x, biome);
    return { ...npc, baseY, el: wrap };
  }

  function rebuildLevel(biome) {
    const level = BIOME_LEVELS[biome] || BIOME_LEVELS.meadow;
    terrainLayer.innerHTML = '';
    npcsLayer.innerHTML = '';
    levelBlocks = [];
    levelLedges = level.ledges.map((l) => createTerrainLedgeEl(l, biome));
    levelThorns = level.thorns.map((th) => createThornEl(th, biome));
    levelNpcs = level.npcs.map((npc) => createNpcEl(npc, biome));
    if (patGroundFillImg && BIOME_GROUND_ASSETS[biome]) {
      patGroundFillImg.setAttribute('href', BIOME_GROUND_ASSETS[biome]);
    }
  }

  /* ---------- Contextual Bilingual Speech Bubbles ---------- */
  function pickDialogueLine(category) {
    const dict = I18N[currentLang].dialogue;
    const list = dict && dict[category];
    if (!Array.isArray(list) || !list.length) return '';
    const count = speakerLineCounters.get(category) || 0;
    speakerLineCounters.set(category, count + 1);
    return list[count % list.length];
  }

  function getGroundOffsetPx() {
    return window.innerWidth <= 760 ? 92 : 112;
  }

  function removeBubbleAt(idx) {
    const item = activeBubbles[idx];
    if (!item) return;
    if (item.sourceEl) item.sourceEl.classList.remove('is-speaking');
    item.el.classList.remove('is-visible');
    const elRef = item.el;
    setTimeout(() => elRef.remove(), 420);
    activeBubbles.splice(idx, 1);
  }

  function clearAllBubbles() {
    while (activeBubbles.length) {
      removeBubbleAt(0);
    }
  }

  function showSpeechBubble({
    id,
    speakerKey,
    category,
    fixedText,
    signIndex,
    worldX,
    worldY = 120,
    variant = 'default',
    durationMs = BUBBLE_DURATION_MS,
    cooldownMs = 15000,
    followPlayer = false,
    sourceEl = null,
    force = false,
  }) {
    const now = performance.now();
    if (!force && id) {
      const until = speakerCooldowns.get(id) || 0;
      if (now < until) return false;
    }

    // Keep max 2 gentle bubbles on screen, and never overlap two bubbles horizontally
    if (!force && activeBubbles.length >= 2) {
      return false;
    }
    if (!force && activeBubbles.length > 0) {
      const refX = followPlayer ? state.worldX : worldX;
      for (let i = 0; i < activeBubbles.length; i++) {
        const existing = activeBubbles[i];
        const exX = existing.followPlayer ? state.worldX : existing.worldX;
        if (Math.abs(wrappedDelta(refX, exX)) < 290) {
          return false;
        }
      }
    }
    if (force && activeBubbles.length > 0) {
      const refX = followPlayer ? state.worldX : worldX;
      for (let i = activeBubbles.length - 1; i >= 0; i--) {
        const existing = activeBubbles[i];
        const exX = existing.followPlayer ? state.worldX : existing.worldX;
        if (Math.abs(wrappedDelta(refX, exX)) < 290 || activeBubbles.length >= 2) {
          removeBubbleAt(i);
        }
      }
    }

    const speakers = I18N[currentLang].dialogue.speakers;
    const speakerLabel = speakers[speakerKey] || '';
    const lineIndex = category
      ? (speakerLineCounters.get(category) || 0) % (I18N[currentLang].dialogue[category]?.length || 1)
      : 0;
    const text = fixedText || (category ? pickDialogueLine(category) : '');
    if (!text) return false;

    const el = document.createElement('div');
    el.className = 'speech-bubble';
    if (variant === 'ambient') el.classList.add('is-ambient');
    if (variant === 'thorn') el.classList.add('is-thorn');

    const speakerEl = document.createElement('span');
    speakerEl.className = 'speech-bubble__speaker';
    speakerEl.textContent = speakerLabel;
    el.appendChild(speakerEl);

    const textEl = document.createElement('span');
    textEl.className = 'speech-bubble__text';
    textEl.textContent = text;
    el.appendChild(textEl);

    bubblesLayer.appendChild(el);

    if (sourceEl) sourceEl.classList.add('is-speaking');
    if (id) speakerCooldowns.set(id, now + cooldownMs);

    const entry = {
      id,
      speakerKey,
      category,
      lineIndex,
      signIndex,
      worldX,
      worldY,
      followPlayer,
      sourceEl,
      el,
      speakerEl,
      textEl,
      expiresAt: now + durationMs,
    };
    activeBubbles.push(entry);

    requestAnimationFrame(() => {
      el.classList.add('is-visible');
    });
    if (variant !== 'thorn' && variant !== 'ambient') {
      playVoiceSfx();
    }
    return true;
  }

  function updateBubbles(now, camX) {
    const groundPx = getGroundOffsetPx();
    const minX = 116;
    const maxX = Math.max(minX + 40, state.viewportW - 116);

    for (let i = activeBubbles.length - 1; i >= 0; i--) {
      const b = activeBubbles[i];
      if (now >= b.expiresAt) {
        removeBubbleAt(i);
        continue;
      }

      let targetX;
      let bottomPx;
      if (b.followPlayer) {
        targetX = state.playerAnchorX;
        bottomPx = groundPx + state.playerY + (window.innerWidth <= 760 ? 158 : 194);
      } else {
        const dx = wrappedDelta(b.worldX, camX);
        targetX = state.playerAnchorX + dx;
        bottomPx = groundPx + b.worldY;
      }

      const clampedX = Math.max(minX, Math.min(maxX, targetX));
      const tailOffsetPct = Math.max(18, Math.min(82, 50 + (targetX - clampedX) * 0.45));
      b.el.style.left = `${clampedX}px`;
      b.el.style.bottom = `${Math.min(bottomPx, window.innerHeight - 155)}px`;
      b.el.style.setProperty('--tail-x', `${tailOffsetPct}%`);
    }
  }

  function refreshActiveBubbleLanguage() {
    const dict = I18N[currentLang].dialogue;
    for (let i = 0; i < activeBubbles.length; i++) {
      const b = activeBubbles[i];
      b.speakerEl.textContent = dict.speakers[b.speakerKey] || '';
      if (typeof b.signIndex === 'number') {
        const signMap = I18N[currentLang].signposts;
        const msgs = signMap[state.activeBiome] || signMap.meadow;
        b.textEl.textContent = msgs[b.signIndex % msgs.length];
      } else if (b.category && Array.isArray(dict[b.category])) {
        const list = dict[b.category];
        b.textEl.textContent = list[b.lineIndex % list.length];
      }
    }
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
    autoBiomeTimer: 0,
    walkTimer: 0,
    walkFrame: 0,
    currentSprite: 'idle',
    squashTimer: 0,
    stumbleTimer: 0,
    thornCooldown: 0,
    ambientWhisperTimer: 9.5,
    elapsed: 0,
    activeBiome: 'meadow',
    activeSignIdx: -1,
    hasInteracted: false,
    viewportW: window.innerWidth,
    playerAnchorX: Math.round(window.innerWidth * 0.34),
  };

  rebuildLevel(state.activeBiome);
  state.playerY = getBlockHeightAt(state.worldX, state.activeBiome);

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
    playJumpSfx();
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

  let biomeTransitionTimer = null;
  let biomeHoldTimer = null;

  function updateAutoProgress() {
    const ratio = state.autoWalk
      ? Math.max(0, Math.min(1, state.autoBiomeTimer / AUTO_BIOME_INTERVAL))
      : 0;
    btnAutowalk.style.setProperty('--auto-progress', ratio.toFixed(3));
  }

  function clearBiomeTransition() {
    if (biomeTransitionTimer !== null) {
      clearTimeout(biomeTransitionTimer);
      biomeTransitionTimer = null;
    }
    if (biomeHoldTimer !== null) {
      clearTimeout(biomeHoldTimer);
      biomeHoldTimer = null;
    }
    if (biomeVeil) biomeVeil.classList.remove('is-active');
  }

  function toggleAutoWalk() {
    markInteracted();
    state.autoWalk = !state.autoWalk;
    state.autoBiomeTimer = 0;
    btnAutowalk.setAttribute('aria-pressed', String(state.autoWalk));
    if (state.autoWalk && state.resting) {
      state.resting = false;
      touchRest.setAttribute('aria-pressed', 'false');
    }
    if (!state.autoWalk) {
      clearBiomeTransition();
    }
    updateAutoProgress();
  }

  /* ---------- Scene Audio Player (12 Real Free Tracks, No Code-Generated Audio) ---------- */
  const AUDIO_VER = '20261231a';
  const AUDIO_FADE_MS = 1400;
  const AUDIO_TRACKS = {
    'meadow-dawn': { title: 'Morning', artist: 'Kevin MacLeod', src: `assets/audio/meadow-dawn.mp3?v=${AUDIO_VER}` },
    'meadow-sunset': { title: 'Almost Bliss', artist: 'Kevin MacLeod', src: `assets/audio/meadow-sunset.mp3?v=${AUDIO_VER}` },
    'meadow-night': { title: 'At Rest', artist: 'Kevin MacLeod', src: `assets/audio/meadow-night.mp3?v=${AUDIO_VER}` },
    'desert-dawn': { title: 'Equatorial Complex', artist: 'Kevin MacLeod', src: `assets/audio/desert-dawn.mp3?v=${AUDIO_VER}` },
    'desert-sunset': { title: 'Eastern Thought', artist: 'Kevin MacLeod', src: `assets/audio/desert-sunset.mp3?v=${AUDIO_VER}` },
    'desert-night': { title: 'Thunderbird', artist: 'Kevin MacLeod', src: `assets/audio/desert-night.mp3?v=${AUDIO_VER}` },
    'snow-dawn': { title: 'Canon in D for Two Harps', artist: 'Kevin MacLeod', src: `assets/audio/snow-dawn.mp3?v=${AUDIO_VER}` },
    'snow-sunset': { title: 'Floating Cities', artist: 'Kevin MacLeod', src: `assets/audio/snow-sunset.mp3?v=${AUDIO_VER}` },
    'snow-night': { title: 'Night Vigil', artist: 'Kevin MacLeod', src: `assets/audio/snow-night.mp3?v=${AUDIO_VER}` },
    'autumn-dawn': { title: 'Autumn Day', artist: 'Kevin MacLeod', src: `assets/audio/autumn-dawn.mp3?v=${AUDIO_VER}` },
    'autumn-sunset': { title: 'Evening', artist: 'Kevin MacLeod', src: `assets/audio/autumn-sunset.mp3?v=${AUDIO_VER}` },
    'autumn-night': { title: 'Gymnopedie No. 1', artist: 'Kevin MacLeod', src: `assets/audio/autumn-night.mp3?v=${AUDIO_VER}` },
  };

  const audioSceneLabelEl = document.getElementById('audio-scene-label');
  const audioTrackTitleEl = document.getElementById('audio-track-title');
  const audioTrackMetaEl = document.getElementById('audio-track-meta');
  const volMusicInput = document.getElementById('vol-music');
  const valMusicOutput = document.getElementById('val-music');
  const volSfxInput = document.getElementById('vol-sfx');
  const valSfxOutput = document.getElementById('val-sfx');

  const SFX_VER = '20261231a';
  const TIME_SFX_PROFILE = {
    dawn: { rate: 1.04, ambVol: 0.38, stepVol: 0.30, voiceVol: 0.24, chimeVol: 0.28 },
    sunset: { rate: 0.98, ambVol: 0.44, stepVol: 0.28, voiceVol: 0.22, chimeVol: 0.25 },
    night: { rate: 0.92, ambVol: 0.34, stepVol: 0.20, voiceVol: 0.18, chimeVol: 0.22 },
  };
  const BIOME_STEP_FILES = {
    meadow: [`assets/sfx/step-meadow-1.mp3?v=${SFX_VER}`, `assets/sfx/step-meadow-2.mp3?v=${SFX_VER}`],
    desert: [`assets/sfx/step-desert-1.mp3?v=${SFX_VER}`, `assets/sfx/step-desert-2.mp3?v=${SFX_VER}`],
    snow: [`assets/sfx/step-snow-1.mp3?v=${SFX_VER}`, `assets/sfx/step-snow-2.mp3?v=${SFX_VER}`],
    autumn: [`assets/sfx/step-autumn-1.mp3?v=${SFX_VER}`, `assets/sfx/step-autumn-2.mp3?v=${SFX_VER}`],
  };
  const JUMP_FILES = [
    `assets/sfx/jump-1.mp3?v=${SFX_VER}`,
    `assets/sfx/jump-2.mp3?v=${SFX_VER}`,
  ];
  const LAND_FILE = `assets/sfx/land.mp3?v=${SFX_VER}`;
  const THORN_FILE = `assets/sfx/thorn.mp3?v=${SFX_VER}`;
  const VOICE_BY_TIME = {
    dawn: `assets/sfx/voice-dawn.mp3?v=${SFX_VER}`,
    sunset: `assets/sfx/voice-sunset.mp3?v=${SFX_VER}`,
    night: `assets/sfx/voice-night.mp3?v=${SFX_VER}`,
  };
  const CHIME_BY_TIME = {
    dawn: `assets/sfx/chime-dawn.mp3?v=${SFX_VER}`,
    sunset: `assets/sfx/chime-sunset.mp3?v=${SFX_VER}`,
    night: `assets/sfx/chime-night.mp3?v=${SFX_VER}`,
  };

  const audio = {
    unlocked: false,
    muted: false,
    volume: 0.45,
    sfxVolume: 0.50,
    currentKey: null,
    activeDeck: null,
    activeAmbDeck: null,
    fadeRaf: null,
    stepIdx: 0,
    lastStepMs: 0,
    lastVoiceMs: 0,
    lastJumpMs: 0,
    sfxCache: new Map(),
  };

  function getTimeProfile() {
    return TIME_SFX_PROFILE[getActiveTime()] || TIME_SFX_PROFILE.dawn;
  }

  function getAmbSrc(key) {
    return `assets/sfx/amb/${key}.mp3?v=${SFX_VER}`;
  }

  function playOneShot(src, baseVol = 0.25, rate = 1.0) {
    if (!audio.unlocked || audio.muted || audio.sfxVolume <= 0) return;
    let pool = audio.sfxCache.get(src);
    if (!pool) {
      pool = [new Audio(src), new Audio(src)];
      pool.forEach((a) => { a.preload = 'auto'; });
      audio.sfxCache.set(src, pool);
    }
    const el = pool.find((a) => a.paused || a.ended) || pool[0];
    try {
      el.currentTime = 0;
      el.playbackRate = rate;
      el.volume = Math.max(0, Math.min(1, baseVol * audio.sfxVolume));
      el.play().catch(() => {});
    } catch (_) {
      // Ignore autoplay / rapid retrigger issues silently
    }
  }

  function playStepSfx(isJog = false) {
    const now = performance.now();
    const minGap = isJog ? 190 : 280;
    if (now - audio.lastStepMs < minGap) return;
    audio.lastStepMs = now;
    const files = BIOME_STEP_FILES[state.activeBiome] || BIOME_STEP_FILES.meadow;
    const src = files[audio.stepIdx % files.length];
    audio.stepIdx += 1;
    const prof = getTimeProfile();
    const jitter = 0.96 + Math.random() * 0.08;
    playOneShot(src, prof.stepVol * (isJog ? 1.15 : 0.95), prof.rate * jitter);
  }

  function playJumpSfx() {
    const now = performance.now();
    if (now - audio.lastJumpMs < 220) return;
    audio.lastJumpMs = now;
    const src = JUMP_FILES[Math.floor(Math.random() * JUMP_FILES.length)];
    const prof = getTimeProfile();
    playOneShot(src, 0.24, prof.rate);
  }

  function playLandSfx() {
    const prof = getTimeProfile();
    playOneShot(LAND_FILE, 0.22, prof.rate);
    const files = BIOME_STEP_FILES[state.activeBiome] || BIOME_STEP_FILES.meadow;
    playOneShot(files[0], prof.stepVol * 0.85, prof.rate * 0.94);
  }

  function playVoiceSfx() {
    const now = performance.now();
    if (now - audio.lastVoiceMs < 900) return;
    audio.lastVoiceMs = now;
    const time = getActiveTime();
    const prof = getTimeProfile();
    playOneShot(VOICE_BY_TIME[time] || VOICE_BY_TIME.dawn, prof.voiceVol, prof.rate);
  }

  function playThornSfx() {
    const prof = getTimeProfile();
    playOneShot(THORN_FILE, 0.26, prof.rate);
  }

  function playChimeSfx() {
    const time = getActiveTime();
    const prof = getTimeProfile();
    playOneShot(CHIME_BY_TIME[time] || CHIME_BY_TIME.dawn, prof.chimeVol, prof.rate);
  }

  function getSceneTrackKey(biome = state.activeBiome, time = getActiveTime()) {
    const candidate = `${biome}-${time}`;
    return AUDIO_TRACKS[candidate] ? candidate : 'meadow-dawn';
  }

  function getBiomeLabel(biome) {
    const keyMap = {
      meadow: 'biomeMeadow',
      desert: 'biomeDesert',
      snow: 'biomeSnow',
      autumn: 'biomeAutumn',
    };
    return t(keyMap[biome] || 'biomeMeadow');
  }

  function getTimeLabel(time) {
    const keyMap = {
      dawn: 'timeDawn',
      sunset: 'timeSunset',
      night: 'timeNight',
    };
    return t(keyMap[time] || 'timeDawn');
  }

  function updateAudioMeta(key = getSceneTrackKey()) {
    const track = AUDIO_TRACKS[key];
    if (!track) return;
    if (audioSceneLabelEl) {
      audioSceneLabelEl.textContent = `${getBiomeLabel(state.activeBiome)} · ${getTimeLabel(getActiveTime())}`;
    }
    if (audioTrackTitleEl) {
      audioTrackTitleEl.textContent = track.title;
    }
    if (audioTrackMetaEl) {
      audioTrackMetaEl.textContent = `${track.artist} · CC BY 4.0`;
    }
  }

  function createAudioDeck(src) {
    const el = new Audio(src);
    el.loop = true;
    el.preload = 'auto';
    el.volume = 0;
    return el;
  }

  function cancelAudioFade() {
    if (audio.fadeRaf !== null) {
      cancelAnimationFrame(audio.fadeRaf);
      audio.fadeRaf = null;
    }
  }

  function targetMusicVolume() {
    return audio.muted ? 0 : Math.max(0, Math.min(1, audio.volume));
  }

  function targetAmbVolume() {
    if (audio.muted) return 0;
    const prof = getTimeProfile();
    return Math.max(0, Math.min(1, prof.ambVol * audio.sfxVolume));
  }

  function applyAudioVolume() {
    cancelAudioFade();
    if (audio.activeDeck) {
      audio.activeDeck.volume = targetMusicVolume();
    }
    if (audio.activeAmbDeck) {
      audio.activeAmbDeck.volume = targetAmbVolume();
    }
  }

  function crossfadeToTrack(key) {
    const track = AUDIO_TRACKS[key];
    if (!track) return;
    updateAudioMeta(key);

    if (audio.currentKey === key && audio.activeDeck) {
      if (audio.unlocked && !audio.muted) {
        if (audio.activeDeck.paused) audio.activeDeck.play().catch(() => {});
        if (audio.activeAmbDeck && audio.activeAmbDeck.paused) audio.activeAmbDeck.play().catch(() => {});
      }
      return;
    }

    const oldDeck = audio.activeDeck;
    const oldAmb = audio.activeAmbDeck;
    const newDeck = createAudioDeck(track.src);
    const newAmb = createAudioDeck(getAmbSrc(key));
    audio.currentKey = key;
    audio.activeDeck = newDeck;
    audio.activeAmbDeck = newAmb;

    if (!audio.unlocked) return;

    const goal = targetMusicVolume();
    const ambGoal = targetAmbVolume();
    const startOldVol = oldDeck ? oldDeck.volume : 0;
    const startOldAmb = oldAmb ? oldAmb.volume : 0;

    if (!audio.muted) {
      newDeck.play().catch(() => {});
      newAmb.play().catch(() => {});
    }

    if (REDUCED_MOTION || (!oldDeck && !oldAmb)) {
      newDeck.volume = goal;
      newAmb.volume = ambGoal;
      if (oldDeck) { oldDeck.pause(); oldDeck.src = ''; }
      if (oldAmb) { oldAmb.pause(); oldAmb.src = ''; }
      return;
    }

    cancelAudioFade();
    const startTs = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - startTs) / AUDIO_FADE_MS);
      const currentGoal = targetMusicVolume();
      const currentAmbGoal = targetAmbVolume();
      newDeck.volume = currentGoal * p;
      newAmb.volume = currentAmbGoal * p;
      if (oldDeck) oldDeck.volume = startOldVol * (1 - p);
      if (oldAmb) oldAmb.volume = startOldAmb * (1 - p);
      if (p < 1) {
        audio.fadeRaf = requestAnimationFrame(step);
      } else {
        audio.fadeRaf = null;
        if (oldDeck) { oldDeck.pause(); oldDeck.src = ''; }
        if (oldAmb) { oldAmb.pause(); oldAmb.src = ''; }
        newDeck.volume = currentGoal;
        newAmb.volume = currentAmbGoal;
      }
    };
    audio.fadeRaf = requestAnimationFrame(step);
  }

  function syncAudioTrack() {
    crossfadeToTrack(getSceneTrackKey());
  }

  function ensureAudio() {
    if (!audio.unlocked) {
      audio.unlocked = true;
    }
    const key = getSceneTrackKey();
    updateAudioMeta(key);
    if (!audio.activeDeck || audio.currentKey !== key) {
      crossfadeToTrack(key);
      return;
    }
    if (!audio.muted) {
      audio.activeDeck.volume = targetMusicVolume();
      if (audio.activeDeck.paused) {
        audio.activeDeck.play().catch(() => {});
      }
      if (audio.activeAmbDeck) {
        audio.activeAmbDeck.volume = targetAmbVolume();
        if (audio.activeAmbDeck.paused) {
          audio.activeAmbDeck.play().catch(() => {});
        }
      }
    }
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

    // 1a. Gentle auto-jump over steps and thorns while Auto-Walk is active
    if (isAutoOnly && state.grounded && !state.resting) {
      if (checkAutoJumpAhead(state.worldX, state.playerY, 1, state.activeBiome)) {
        triggerJump();
      }
    }

    // 1b. Horizontal movement along smooth curved mountain path
    const prevX = state.worldX;
    state.worldX = mod(prevX + state.vx * dt, WORLD_WIDTH);

    // Gently keep grounded player attached to the curving slope when walking up or down
    const slopeAtNewX = getBlockHeightAt(state.worldX, state.activeBiome);
    if (state.grounded && state.playerY <= getBlockHeightAt(prevX, state.activeBiome) + 2) {
      state.playerY = slopeAtNewX;
    }

    // 1c. Gentle auto-cycle time of day (dawn -> sunset -> night), then next landscape
    if (state.autoWalk && !state.resting && !keys.left && !keys.right) {
      state.autoBiomeTimer += dt;
      if (state.autoBiomeTimer >= AUTO_BIOME_INTERVAL) {
        state.autoBiomeTimer = 0;
        const currentTimeIdx = TIME_KEYS.indexOf(getActiveTime());
        if (currentTimeIdx < TIME_KEYS.length - 1) {
          setActiveTime(TIME_KEYS[currentTimeIdx + 1], { withTransition: true });
        } else {
          const nextIdx = (BIOME_KEYS.indexOf(state.activeBiome) + 1) % BIOME_KEYS.length;
          setActiveBiome(BIOME_KEYS[nextIdx], { withTransition: true, nextTime: TIME_KEYS[0] });
        }
      }
      updateAutoProgress();
    }

    // 2. Vertical jump & ledge/terrace landing physics
    const prevY = state.playerY;
    if (!state.grounded) {
      state.vy -= GRAVITY * dt;
      state.playerY += state.vy * dt;
    }

    const supportY = findSupportSurface(state.worldX, prevY, state.vy, state.activeBiome);
    if (state.playerY <= supportY && state.vy <= 0) {
      const wasAirborne = !state.grounded;
      state.playerY = supportY;
      state.vy = 0;
      state.grounded = true;
      if (wasAirborne) {
        state.squashTimer = 0.14;
        playLandSfx();
      }
    } else if (state.grounded && state.playerY > supportY + 2) {
      // Gently stepped off a terrace or ledge
      state.grounded = false;
    }

    if (state.squashTimer > 0) {
      state.squashTimer = Math.max(0, state.squashTimer - dt);
    }
    if (state.stumbleTimer > 0) {
      state.stumbleTimer = Math.max(0, state.stumbleTimer - dt);
    }
    if (state.thornCooldown > 0) {
      state.thornCooldown = Math.max(0, state.thornCooldown - dt);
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
        playStepSfx(Math.abs(state.vx) > 250);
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
    renderCurvedGround(camX);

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

    // 7. Ground Props (trees, bushes, flowers) seated flush on terrain terraces
    for (let i = 0; i < midPropEls.length; i++) {
      const p = midPropEls[i];
      const dx = wrappedDelta(p.x, camX);
      const sx = state.playerAnchorX + dx - p.w * 0.5;
      const py = getBlockHeightAt(p.x, state.activeBiome);
      p.el.style.transform = `translate3d(${sx}px, ${-py}px, 0)`;
    }

    // 7b. Elevated Terrain Blocks, One-Way Ledges & Gentle Thorns
    for (let i = 0; i < levelBlocks.length; i++) {
      const b = levelBlocks[i];
      const dx = wrappedDelta(b.x + b.w * 0.5, camX);
      const sx = state.playerAnchorX + dx - b.w * 0.5;
      b.el.style.transform = `translate3d(${sx}px, 0, 0)`;
    }

    for (let i = 0; i < levelLedges.length; i++) {
      const l = levelLedges[i];
      const dx = wrappedDelta(l.x + l.w * 0.5, camX);
      const sx = state.playerAnchorX + dx - l.w * 0.5;
      l.el.style.transform = `translate3d(${sx}px, ${-(l.y - 28)}px, 0)`;
    }

    for (let i = 0; i < levelThorns.length; i++) {
      const th = levelThorns[i];
      const thCenter = th.x + th.w * 0.5;
      const dx = wrappedDelta(thCenter, camX);
      const sx = state.playerAnchorX + dx - th.w * 0.5;
      const thAngle = getSlopeAngleDeg(thCenter, state.activeBiome);
      const tf = `translate3d(${sx}px, ${-(th.baseY - 4)}px, 0) rotate(${thAngle.toFixed(1)}deg)`;
      th.el.style.transform = tf;
      th.el.style.setProperty('--thorn-tf', tf);

      // Gentle non-punishing thorn brush (tighter hitbox, soft forward hop + comforting bubble)
      if (state.thornCooldown <= 0 && !state.resting) {
        const horizHit = Math.abs(dx) < Math.max(10, th.w * 0.34);
        const vertHit = state.playerY >= th.baseY - 4 && state.playerY < th.baseY + 14;
        if (horizHit && vertHit) {
          state.thornCooldown = 2.8;
          state.stumbleTimer = 0.45;
          state.grounded = false;
          state.vy = 250;
          state.vx = (state.facing || 1) * 90;
          th.el.classList.remove('is-brushed');
          void th.el.offsetWidth;
          th.el.classList.add('is-brushed');
          playThornSfx();
          showSpeechBubble({
            id: `thorn-${state.activeBiome}-${i}`,
            speakerKey: 'thorn',
            category: 'thorn',
            variant: 'thorn',
            followPlayer: true,
            durationMs: 4200,
            cooldownMs: 7000,
            force: true,
          });
        }
      }
    }

    // 7c. Contextual Companion Traveler NPCs
    for (let i = 0; i < levelNpcs.length; i++) {
      const npc = levelNpcs[i];
      const dx = wrappedDelta(npc.x, camX);
      const sx = state.playerAnchorX + dx - 48;
      npc.el.style.transform = `translate3d(${sx}px, ${-npc.baseY}px, 0)`;

      const absDx = Math.abs(dx);
      if (absDx < NPC_TRIGGER_DIST && Math.abs(state.playerY - npc.baseY) < 130) {
        showSpeechBubble({
          id: `npc-${npc.id}`,
          speakerKey: npc.type,
          category: npc.type,
          worldX: npc.x,
          worldY: npc.baseY + (npc.type === 'rest' ? 124 : 186),
          durationMs: 5200,
          cooldownMs: 18000,
          sourceEl: npc.el,
        });
      }
    }

    // 8. Signposts + in-world floating speech bubble
    let closestIdx = -1;
    let closestAbs = Infinity;
    for (let i = 0; i < signEls.length; i++) {
      const s = signEls[i];
      const dx = wrappedDelta(s.x, camX);
      const sx = state.playerAnchorX + dx - 39;
      const sy = getBlockHeightAt(s.x, state.activeBiome);
      s.el.style.transform = `translate3d(${sx}px, ${-sy}px, 0)`;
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
        const msg = messages[closestIdx % messages.length];
        signBannerText.textContent = msg;
        const signX = signEls[closestIdx].x;
        const signBaseY = getBlockHeightAt(signX, state.activeBiome);
        showSpeechBubble({
          id: `sign-${state.activeBiome}-${closestIdx}`,
          speakerKey: 'sign',
          fixedText: msg,
          signIndex: closestIdx,
          worldX: signX,
          worldY: signBaseY + 96,
          durationMs: 5000,
          cooldownMs: 14000,
          sourceEl: signEls[closestIdx].el,
        });
      }
    }

    // 9. Peaceful Moving Critters (visible in meadow & autumn)
    const crittersVisible = state.activeBiome === 'meadow' || state.activeBiome === 'autumn';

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
      const baseY = getBlockHeightAt(s.x, state.activeBiome);
      const sAngle = getSlopeAngleDeg(s.x, state.activeBiome);
      s.wrap.style.transform = `translate3d(${sx}px, ${-baseY}px, 0) rotate(${sAngle.toFixed(1)}deg)`;
      s.flip.style.transform = `scaleX(${s.dir === 1 ? -1 : 1})`;

      if (crittersVisible && Math.abs(dx) < CRITTER_TRIGGER_DIST) {
        showSpeechBubble({
          id: `snail-${i}`,
          speakerKey: 'snail',
          category: 'snail',
          worldX: s.x,
          worldY: baseY + 56,
          durationMs: 4600,
          cooldownMs: 18000,
          sourceEl: s.wrap,
        });
      }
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
      const groundAtBee = getBlockHeightAt(b.x, state.activeBiome);
      const totalY = groundAtBee + by;
      b.wrap.style.transform = `translate3d(${sx}px, ${-totalY}px, 0)`;
      b.flip.style.transform = `scaleX(${b.dir === 1 ? -1 : 1})`;

      if (crittersVisible && Math.abs(dx) < CRITTER_TRIGGER_DIST) {
        showSpeechBubble({
          id: `bee-${i}`,
          speakerKey: 'bee',
          category: 'bee',
          worldX: b.x,
          worldY: totalY + 42,
          durationMs: 4400,
          cooldownMs: 19000,
          sourceEl: b.wrap,
        });
      }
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
      const baseY = getBlockHeightAt(f.x, state.activeBiome);
      f.wrap.style.transform = `translate3d(${sx}px, ${-(baseY + f.y)}px, 0)`;
      if (f.ao) {
        const aoScale = Math.max(0.45, 1 - f.y / 90);
        f.ao.style.transform = `translate3d(-50%, ${f.y}px, 0) scaleX(${aoScale})`;
        f.ao.style.opacity = String(Math.max(0.18, 0.9 - f.y / 65));
      }

      if (crittersVisible && Math.abs(dx) < CRITTER_TRIGGER_DIST) {
        showSpeechBubble({
          id: `frog-${i}`,
          speakerKey: 'frog',
          category: 'frog',
          worldX: f.x,
          worldY: baseY + f.y + 56,
          durationMs: 4600,
          cooldownMs: 18000,
          sourceEl: f.wrap,
        });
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
      const groundAtStar = getBlockHeightAt(st.x, state.activeBiome);
      const sy = Math.max(st.y, groundAtStar + 52) + bob;
      const sx = state.playerAnchorX + dx;
      st.el.style.transform = `translate3d(${sx - 24}px, ${-sy}px, 0)`;

      if (!st.collected) {
        const verticalDist = Math.abs(playerCenterY - sy);
        if (Math.abs(dx) < 42 && verticalDist < 54) {
          st.collected = true;
          st.respawnAt = now + STAR_RESPAWN_MS;
          st.el.classList.add('is-collected');
          spawnStarBurst(sx, sy);
          playChimeSfx();
        }
      }
    }

    // 10b. Occasional calm ambient whisper while wandering
    state.ambientWhisperTimer -= dt;
    if (state.ambientWhisperTimer <= 0) {
      if (activeBubbles.length === 0) {
        showSpeechBubble({
          id: 'ambient-whisper',
          speakerKey: 'ambient',
          category: 'ambient',
          variant: 'ambient',
          followPlayer: true,
          durationMs: 5200,
          cooldownMs: 8000,
        });
      }
      state.ambientWhisperTimer =
        AMBIENT_WHISPER_MIN + Math.random() * (AMBIENT_WHISPER_MAX - AMBIENT_WHISPER_MIN);
    }

    // 10c. Update positions & expiry of active in-world speech bubbles
    updateBubbles(now, camX);

    // 11. Render Player + Dynamic AO Contact Shadow
    const playerWidth = playerWrap.offsetWidth || 104;
    let scaleX = 1;
    let scaleY = 1;
    if (state.squashTimer > 0 && !REDUCED_MOTION) {
      const p = state.squashTimer / 0.14;
      scaleX = 1 + 0.12 * p;
      scaleY = 1 - 0.1 * p;
    }

    const playerSlopeDeg = state.grounded ? getSlopeAngleDeg(state.worldX, state.activeBiome) * 0.55 : 0;
    playerWrap.style.transform = `translate3d(${state.playerAnchorX - playerWidth * 0.5}px, ${-state.playerY}px, 0) rotate(${playerSlopeDeg.toFixed(1)}deg) scale(${scaleX}, ${scaleY})`;
    playerFlip.style.transform = `scaleX(${state.facing})`;
    playerWrap.classList.toggle('is-resting', state.resting);
    playerWrap.classList.toggle('is-stumbling', state.stumbleTimer > 0);

    const shadowBaseY = findSupportSurface(state.worldX, state.playerY + 4, -1, state.activeBiome);
    const shadowSlopeDeg = getSlopeAngleDeg(state.worldX, state.activeBiome);
    const heightAboveShadow = Math.max(0, state.playerY - shadowBaseY);
    const shadowScale = Math.max(0.38, 1 - heightAboveShadow / 180);
    const shadowAlpha = Math.max(0.14, 0.96 - heightAboveShadow / 160);
    playerShadow.style.transform = `translate3d(${state.playerAnchorX - 32}px, ${-shadowBaseY}px, 0) rotate(${shadowSlopeDeg.toFixed(1)}deg) scaleX(${shadowScale})`;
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

  function applyBiome(biome) {
    state.activeBiome = biome;
    document.body.dataset.biome = biome;
    rebuildLevel(biome);
    clearAllBubbles();
    speakerCooldowns.clear();
    const blockUnderPlayer = getBlockHeightAt(state.worldX, biome);
    if (state.playerY < blockUnderPlayer) {
      state.playerY = blockUnderPlayer;
      state.vy = 0;
      state.grounded = true;
    }
    biomeButtons.forEach((b) => {
      const active = b.dataset.biomeBtn === biome;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', String(active));
    });
    if (state.activeSignIdx >= 0) {
      const signMap = I18N[currentLang].signposts;
      const messages = signMap[biome] || signMap.meadow;
      signBannerText.textContent = messages[state.activeSignIdx % messages.length];
    }
    syncAudioTrack();
  }

  const GRADIENT_CROSSFADE_SELECTORS = [
    '.sky-layer',
    '.mist-band--far',
    '.mist-band--mid',
    '.mist-band--near',
    '.vignette-layer',
  ];
  const gradientLayers = GRADIENT_CROSSFADE_SELECTORS
    .map((sel) => document.querySelector(sel))
    .filter(Boolean);
  const activeGradientAnims = new Map();

  function captureGradientSnapshots() {
    if (REDUCED_MOTION) return [];
    const snapshots = [];
    gradientLayers.forEach((layer) => {
      const bgImage = window.getComputedStyle(layer).backgroundImage;
      if (!bgImage || bgImage === 'none') return;
      snapshots.push({ layer, bgImage });
    });
    return snapshots;
  }

  function playGradientCrossfade(snapshots) {
    if (REDUCED_MOTION || !snapshots || !snapshots.length) return;
    snapshots.forEach(({ layer, bgImage }) => {
      const prev = activeGradientAnims.get(layer);
      if (prev) {
        prev.anim.cancel();
        prev.el.remove();
        activeGradientAnims.delete(layer);
      }
      const overlay = document.createElement('div');
      overlay.className = 'crossfade-snapshot';
      overlay.setAttribute('aria-hidden', 'true');
      overlay.style.backgroundImage = bgImage;
      layer.appendChild(overlay);

      const anim = overlay.animate(
        [{ opacity: 1 }, { opacity: 0 }],
        {
          duration: TIME_CROSSFADE_MS,
          easing: 'cubic-bezier(0.37, 0, 0.63, 1)',
          fill: 'forwards',
        }
      );

      activeGradientAnims.set(layer, { el: overlay, anim });
      anim.onfinish = () => {
        if (activeGradientAnims.get(layer)?.anim === anim) {
          activeGradientAnims.delete(layer);
        }
        overlay.remove();
      };
    });
  }

  function runAutoTransition(applyNext) {
    if (biomeVeil && !REDUCED_MOTION) {
      biomeVeil.dataset.veilTime = getActiveTime();
      biomeVeil.classList.add('is-active');
      biomeTransitionTimer = setTimeout(() => {
        applyNext();
        biomeHoldTimer = setTimeout(() => {
          biomeVeil.classList.remove('is-active');
          biomeHoldTimer = null;
        }, AUTO_BIOME_HOLD_MS);
        biomeTransitionTimer = null;
      }, AUTO_BIOME_FADE_IN_MS);
    } else {
      applyNext();
    }
  }

  function setActiveBiome(biome, { withTransition = true, nextTime = null } = {}) {
    if (!BIOME_KEYS.includes(biome)) return;
    if (biome === state.activeBiome && (!nextTime || nextTime === getActiveTime())) {
      state.autoBiomeTimer = 0;
      updateAutoProgress();
      return;
    }
    state.autoBiomeTimer = 0;
    updateAutoProgress();
    clearBiomeTransition();

    const applyNext = () => {
      applyBiome(biome);
      if (nextTime) applyTime(nextTime, { animate: false });
    };

    if (withTransition) {
      runAutoTransition(applyNext);
    } else {
      applyNext();
    }
  }

  biomeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      setActiveBiome(btn.dataset.biomeBtn);
    });
  });

  /* ---------- Time of Day & Top HUD Controls ---------- */
  const timeButtons = document.querySelectorAll('[data-time-btn]');

  function getActiveTime() {
    const current = htmlEl.getAttribute('data-time');
    return TIME_KEYS.includes(current) ? current : TIME_KEYS[0];
  }

  function applyTime(time, { animate = true } = {}) {
    if (!TIME_KEYS.includes(time)) return;
    const prevTime = getActiveTime();
    const shouldCrossfade = animate && prevTime !== time && !REDUCED_MOTION;
    const snapshots = shouldCrossfade ? captureGradientSnapshots() : [];
    htmlEl.setAttribute('data-time', time);
    if (shouldCrossfade) {
      playGradientCrossfade(snapshots);
    }
    timeButtons.forEach((b) => {
      const active = b.dataset.timeBtn === time;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', String(active));
    });
    syncAudioTrack();
  }

  function setActiveTime(time) {
    if (!TIME_KEYS.includes(time)) return;
    state.autoBiomeTimer = 0;
    updateAutoProgress();
    clearBiomeTransition();
    applyTime(time, { animate: true });
  }

  timeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      setActiveTime(btn.dataset.timeBtn);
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
  if (volMusicInput && valMusicOutput) {
    volMusicInput.addEventListener('input', () => {
      ensureAudio();
      const val = Number(volMusicInput.value);
      valMusicOutput.textContent = `${val}%`;
      audio.volume = val / 100;
      if (val > 0 && audio.muted) {
        audio.muted = false;
        btnMute.setAttribute('aria-pressed', 'false');
        btnMute.textContent = t('mute');
      }
      applyAudioVolume();
      if (audio.activeDeck && audio.activeDeck.paused && !audio.muted && val > 0) {
        audio.activeDeck.play().catch(() => {});
      }
    });
  }

  if (volSfxInput && valSfxOutput) {
    volSfxInput.addEventListener('input', () => {
      ensureAudio();
      const val = Number(volSfxInput.value);
      valSfxOutput.textContent = `${val}%`;
      audio.sfxVolume = val / 100;
      if (val > 0 && audio.muted) {
        audio.muted = false;
        btnMute.setAttribute('aria-pressed', 'false');
        btnMute.textContent = t('mute');
      }
      applyAudioVolume();
      if (audio.activeAmbDeck && audio.activeAmbDeck.paused && !audio.muted && val > 0) {
        audio.activeAmbDeck.play().catch(() => {});
      }
    });
  }

  btnMute.addEventListener('click', () => {
    ensureAudio();
    audio.muted = !audio.muted;
    btnMute.setAttribute('aria-pressed', String(audio.muted));
    btnMute.textContent = audio.muted ? t('unmute') : t('mute');
    applyAudioVolume();
    if (!audio.muted) {
      if (audio.activeDeck && audio.activeDeck.paused) audio.activeDeck.play().catch(() => {});
      if (audio.activeAmbDeck && audio.activeAmbDeck.paused) audio.activeAmbDeck.play().catch(() => {});
    }
  });

  window.addEventListener('pointerdown', () => {
    if (!audio.unlocked) ensureAudio();
  }, { once: true });

  window.addEventListener('keydown', () => {
    if (!audio.unlocked) ensureAudio();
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
    playChimeSfx();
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
    updateAudioMeta();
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

    refreshActiveBubbleLanguage();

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

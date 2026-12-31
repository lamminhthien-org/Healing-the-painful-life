(() => {
  'use strict';

  /* ---------- Constants & World Data ---------- */
  const WORLD_WIDTH = 3600;
  const WALK_SPEED = 195;
  const JOG_SPEED = 320;
  const AUTO_WALK_SPEED = 118;
  const AUTO_BIOME_INTERVAL = 45;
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
  const GLOBAL_BUBBLE_COOLDOWN_MS = 14000;
  const GLOBAL_BUBBLE_MIN_DIST = 560;
  const AMBIENT_WHISPER_MIN = 38;
  const AMBIENT_WHISPER_MAX = 55;

  const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const CRITTER_FRAMES = {
    snail: ['assets/world/critter-snail-1.png', 'assets/world/critter-snail-2.png'],
    bee: ['assets/world/critter-bee-1.png', 'assets/world/critter-bee-2.png'],
    frog: ['assets/world/critter-frog-1.png', 'assets/world/critter-frog-2.png'],
  };

  const BIOME_KEYS = ['meadow', 'desert', 'snow', 'autumn', 'forest', 'coast', 'asia', 'storm', 'ruins', 'gale'];
  const STORM_BIOMES = new Set(['storm', 'ruins', 'gale']);
  const BIOME_SIGNATURE_WEATHER = {
    storm: 'storm',
    ruins: 'rain',
    gale: 'storm',
  };
  const TIME_KEYS = ['dawn', 'sunset', 'night'];
  const WEATHER_KEYS = ['clear', 'rain', 'windy', 'mist', 'storm'];
  const EMOTION_KEYS = ['calm', 'happy', 'sad', 'angry', 'crying'];
  const EMOTION_ICONS = {
    calm: '😌',
    happy: '😊',
    sad: '😔',
    angry: '😠',
    crying: '😢',
  };

  /* ---------- Bilingual i18n (EN / VI, zero-tracking local detection) ---------- */
  const LANG_STORAGE_KEY = 'calm_world_lang';

  const I18N = {
    vi: {
      pageTitle: 'Peaceful Walk — Thế giới 2D thư giãn',
      stageAria: 'Thế giới 2D cuộn ngang yên bình',
      playerAlt: 'Nhân vật đang dạo bước',
      brand: 'Peaceful Walk',
      timeNavAria: 'Chọn khung giờ',
      timeDawn: 'Bình minh',
      timeSunset: 'Hoàng hôn',
      timeNight: 'Đêm trăng',
      auto: 'Tự dạo',
      autoTitle: 'Tự động đi dạo, lần lượt qua bình minh, hoàng hôn, đêm trăng rồi chuyển vùng đất và đổi ngẫu nhiên thời tiết (45 giây mỗi khung giờ)',
      viewModeTitle: 'Chuyển góc nhìn 2D / 2.5D (prototype)',
      sound: 'Âm thanh',
      breathe: 'Nhịp thở',
      story: 'Chuyện ngắn',
      storyAria: 'Câu chuyện ngắn theo cảnh',
      storyTitle: 'Chuyện ngắn bên đường',
      storyNext: 'Câu chuyện khác',
      storyTagWeather: 'Cảm hứng từ thời tiết',
      storyTagTime: 'Cảm hứng từ thời gian',
      storyTagBiome: 'Cảm hứng từ khung cảnh',
      moodAria: 'Cảm xúc nhân vật',
      moodTitle: 'Cảm xúc hiện tại',
      moodNavAria: 'Chọn cảm xúc nhân vật',
      moodNote: 'Nhân vật tự cảm nhận theo khung cảnh, thời tiết, câu chuyện và từng bước đi của bạn. Bạn cũng có thể tự chọn cảm xúc.',
      moodAuto: 'Tự động',
      moodCalm: 'Bình yên',
      moodHappy: 'Vui nhẹ',
      moodSad: 'Buồn lắng',
      moodAngry: 'Khó chịu',
      moodCrying: 'Xúc động',
      moodReason: {
        manual: 'Bạn đang chọn giữ cảm xúc này.',
        sceneRainNight: 'Mưa rơi giữa đêm khuya khiến lòng dễ rưng rưng.',
        sceneRain: 'Cơn mưa nhẹ mang theo một chút buồn lắng.',
        sceneMist: 'Làn sương lạnh khiến khung cảnh có vẻ cô đơn hơn.',
        sceneWindyDesert: 'Gió cát thổi gắt làm bước chân thấy hơi bực dọc.',
        sceneDawnHappy: 'Nắng sớm trong lành mang lại niềm vui nhẹ nhàng.',
        sceneSunsetHappy: 'Hoàng hôn ấm áp trên thảo nguyên khiến lòng mỉm cười.',
        sceneCalm: 'Khung cảnh yên ả giúp hơi thở chậm và dịu lại.',
        sceneStorm: 'Dành cho những lúc mọi thứ ập đến cùng một lúc.',
        sceneRuins: 'Dành cho nỗi thất vọng lặng lẽ và những điều không thành.',
        sceneGale: 'Dành cho những ngày kiệt sức vì phải bước đi ngược gió.',
        sceneThunder: 'Để bạn đứng yên lắng nghe cơn giông cho tới khi nó dịu lại.',
        star: 'Chạm vào một ngôi sao nhỏ làm lòng thấy vui hơn.',
        thornAngry: 'Vấp phải gai nhói lên một chút, hơi giật mình bực bội.',
        thornCry: 'Đau nhẹ rồi rưng rưng một chút — cứ thở ra cho qua nhé.',
        rest: 'Đang ngồi nghỉ thư thả, buông lỏng hai vai.',
        npc: 'Lời chào ấm áp bên đường làm lòng thấy nhẹ nhàng.',
        releaseCry: 'Buông ra điều nặng lòng khiến nước mắt khẽ rơi.',
        releaseCalm: 'Hít sâu một hơi, lồng ngực dần lắng lại.',
        releaseHappy: 'Nhẹ nhõm rồi, mọi thứ đang thoáng hơn rất nhiều.',
        story: 'Đang đồng cảm với câu chuyện ngắn bên đường.',
      },
      weatherNavAria: 'Chọn thời tiết',
      weatherClear: 'Quang',
      weatherRain: 'Mưa nhẹ',
      weatherWindy: 'Gió lá',
      weatherMist: 'Sương mù',
      weatherStorm: 'Giông bão',
      stormLegend: 'Chấm đỏ: màn sóng gió cuộc sống',
      stormBadge: 'Sóng gió',
      letGo: 'Buông bỏ',
      dim: 'Dịu mắt',
      dimTitle: 'Chế độ dịu mắt',
      textBoxes: 'Ô chữ',
      textBoxesTitle: 'Bật hoặc tắt các ô chữ nổi trên đường',
      textBoxesOn: 'Bật',
      textBoxesOff: 'Tắt',
      aoLabel: 'Bóng tiếp xúc 3D',
      aoTitle: 'Bóng tiếp xúc 3D (tốn hiệu năng)',
      supportAria: 'Thông tin hỗ trợ',
      supportShort: 'Hỗ trợ',
      menuAria: 'Tiện ích khác',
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
      biomeForest: 'Rừng sâu',
      biomeCoast: 'Bờ biển',
      biomeAsia: 'Vườn Á Đông',
      biomeStorm: 'Đèo Giông Bão',
      biomeRuins: 'Lối Mưa Lặng',
      biomeGale: 'Vách Ngược Gió',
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
        forest: [
          'Dưới tán cây xanh mát, mọi tiếng ồn ngoài kia đều dịu lại.',
          'Một bước chân chậm trên thảm rêu cũng đủ khiến lòng yên hơn.',
          'Ánh nắng vẫn len qua từng kẽ lá dù khu rừng thật sâu.',
          'Bạn không cần phải biết hết con đường, chỉ cần thấy bước tiếp theo.',
          'Nghe tiếng lá xào xạc đi, hôm nay bạn an toàn ở đây.',
          'Đôi khi im lặng giữa rừng cây lại chữa lành hơn ngàn lời khuyên.',
        ],
        coast: [
          'Hãy để từng con sóng mang bớt nỗi mệt mỏi trôi ra xa.',
          'Biển không bao giờ vội vã, nhưng vẫn ôm trọn cả đường chân trời.',
          'Mỗi nhịp sóng vỗ là một lời nhắc: hít vào sâu, thở ra chậm.',
          'Chân trời ngoài kia rộng lắm, lòng bạn cũng có thể nhẹ như thế.',
          'Gió biển mặn mà đang hong khô những chuyện đã qua.',
          'Ngồi lại bên bờ cát chút nhé, chẳng có điều gì phải vội đâu.',
        ],
        asia: [
          'Trong khoảnh khắc tĩnh lặng, một cánh hoa rơi cũng đủ làm lòng dịu lại.',
          'Sương vờn quanh đỉnh núi xa rồi sẽ tan theo nhịp gió sớm.',
          'Nước vẫn chảy khẽ qua khe đá, không tranh mà vẫn tới đích.',
          'Thả lòng vai một chút, như chiếc đèn lồng đang nhẹ bay giữa đêm.',
          'Sự bình yên không nằm ở nơi thật xa, mà ở ngay nhịp thở này.',
          'Chậm lại một nhịp để ngắm trời, ngắm hoa, và thương chính mình.',
        ],
        storm: [
          'Không phải lúc nào bạn cũng cần gỡ rối hết ngay hôm nay.',
          'Khi mọi thứ dồn lại quá nhiều, đứng vững thôi đã là đủ.',
          'Cơn bão này ồn ào thật, nhưng bạn vẫn còn chỗ để trú.',
          'Đừng trách mình vì thấy choáng ngợp giữa một ngày quá nặng.',
          'Hãy chọn đúng một việc nhỏ nhất thôi, phần còn lại để sau.',
          'Ngay cả ngọn đèo tối nhất cũng không giữ mây đen mãi mãi.',
        ],
        ruins: [
          'Buồn vì một điều không thành chẳng có gì là yếu đuối cả.',
          'Những viên gạch vỡ cũng từng là một nơi bạn rất trân trọng.',
          'Hôm nay chưa cần bước nhanh, chỉ cần đừng quay lưng với lòng mình.',
          'Có những mất mát không cần lấp đầy ngay bằng một hy vọng mới.',
          'Mưa rơi trên lối cũ là để nhắc bạn rằng đau buồn cần thời gian.',
          'Bạn được phép ở lại trong khoảng lặng này cho đến khi thấy nhẹ hơn.',
        ],
        gale: [
          'Gió ngược thế này, đi chậm một chút là điều hoàn toàn hợp lý.',
          'Bạn đã gồng mình quá lâu rồi; nghỉ một nhịp không phải là bỏ cuộc.',
          'Sức lực của hôm nay có hạn, và điều đó không làm bạn kém đi.',
          'Nghiêng người tránh gió cũng là một cách khôn ngoan để đi tiếp.',
          'Nếu vai bạn đang mỏi, cứ đặt bớt vài kỳ vọng xuống vệ đường.',
          'Chỉ cần giữ lại một hơi thở đều, bạn chưa hề bị cuốn trôi.',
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
          weather: 'Nhịp thời tiết',
          time: 'Khúc thời gian',
          biome: 'Lời của vùng đất',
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
      weatherQuotes: {
        clear: [
          'Trời quang thế này, cho phép lòng mình cũng thoáng ra một chút nhé.',
          'Ánh sáng hôm nay dịu lắm, cứ bước đi theo nhịp riêng của bạn.',
          'Những ngày yên ả cũng xứng đáng được ngồi lại và tận hưởng.',
          'Một khoảng trời trong không cần lời giải thích nào cả.',
        ],
        rain: [
          'Cơn mưa nhẹ đang rửa trôi bụi bặm — bạn cũng có quyền nghỉ ngơi.',
          'Nghe tiếng mưa rơi chậm lại, nỗi buồn không còn phải gồng lên nữa.',
          'Mưa không làm con đường xấu đi, nó chỉ giúp mọi thứ dịu xuống.',
          'Có những ngày chỉ cần đứng dưới mưa nhìn lá xanh là đủ ấm lòng.',
        ],
        windy: [
          'Gió thổi qua tán cây, mang theo cả những điều bạn chẳng còn muốn giữ.',
          'Cành cây biết cúi nhẹ theo gió nên không bao giờ gãy.',
          'Để gió hong khô một chút mệt mỏi trên vai bạn nhé.',
          'Gió mạnh thế này cũng là lúc thả nhẹ vài suy nghĩ cũ đi.',
        ],
        mist: [
          'Trong màn sương mờ, không cần nhìn xa quá — chỉ cần thấy bước tiếp theo.',
          'Sương mù che bớt những ồn ào ngoài kia, giữ lại khoảng yên cho bạn.',
          'Chưa rõ đường cũng không sao, cứ đi khẽ thôi rồi sương sẽ tan.',
          'Đôi khi mọi thứ mờ đi một chút để bạn nghe rõ lòng mình hơn.',
        ],
        storm: [
          'Sấm rền to thật, nhưng bạn đang ở dưới mái che an toàn hơn bạn nghĩ.',
          'Bầu trời có thể tối sầm đột ngột, và tâm trạng bạn cũng vậy.',
          'Không cần bước vội trong mưa bão; đứng lại nhìn chớp tắt cũng là nghỉ ngơi.',
          'Cơn giông nào rồi cũng sẽ cạn mây, chỉ là không phải theo đồng hồ mình muốn.',
          'Giữ ấm hai bàn tay và nghe tiếng mưa, chừng đó thôi là đủ cho lúc này.',
        ],
      },
      timeQuotes: {
        dawn: [
          'Bình minh đến rất khẽ, không hề ép bạn phải vội vàng.',
          'Mỗi sáng mới là một tờ giấy còn thơm, chẳng cần viết đẹp ngay.',
          'Ánh sáng đầu ngày đủ ấm để bạn bắt đầu lại từ điều nhỏ nhất.',
        ],
        sunset: [
          'Hoàng hôn nhắc mình rằng khép lại một ngày cũng có thể rất đẹp.',
          'Dù hôm nay ra sao, mặt trời vẫn hạ xuống dịu dàng như thế.',
          'Cảm ơn bản thân vì đã đi hết đến buổi chiều này.',
        ],
        night: [
          'Đêm trăng ở đây rất yên, bạn không cần phải thức cùng mọi nỗi lo.',
          'Ngay cả những vì sao xa cũng biết cách nghỉ ngơi trong bóng tối.',
          'Buông điện thoại xuống, hít sâu một hơi, để đêm ôm lấy bạn.',
        ],
      },
      stories: {
        weather: {
          clear: [
            {
              title: 'Khoảng trời không vội',
              emotion: 'calm',
              body: 'Sáng nay không có đám mây nào giục giã. Con đường nhỏ mở ra dưới ánh nắng nhạt, và bạn nhận ra mình không cần phải chạy để theo kịp bất cứ ai. Chỉ cần nghe tiếng lá khẽ cọ nhau, hôm nay đã đủ dịu rồi.',
            },
            {
              title: 'Món quà của sự bình thường',
              emotion: 'happy',
              body: 'Người lữ hành từng nghĩ hạnh phúc phải là điều gì thật rực rỡ. Cho đến một hôm ngồi dưới trời quang, anh thấy ánh nắng ấm lên đầu ngón tay và mỉm cười vì một ngày bình thường không có sóng gió.',
            },
          ],
          rain: [
            {
              title: 'Bài học của lá cỏ',
              emotion: 'sad',
              body: 'Khi cơn mưa bất chợt đổ xuống, bông hoa không trách trời. Nó chỉ khẽ khép cánh lại, hứng từng giọt nước mát rồi chờ nắng trở về. Hôm nay nếu lòng bạn thấy ướt, cứ yên tâm trú lại một chút nhé.',
            },
            {
              title: 'Tách trà bên hiên',
              emotion: 'crying',
              body: 'Tiếng mưa gõ đều lên tán cây như một khúc nhạc ru rất chậm. Có người ngồi bên hiên lắng nghe suốt nửa buổi, bỗng thấy những chuyện từng làm mình mất ngủ trở nên nhỏ bé như giọt nước tan vào đất.',
            },
          ],
          windy: [
            {
              title: 'Cành cây mềm dẻo',
              emotion: 'angry',
              body: 'Gió lớn tràn qua thung lũng làm những hàng cây nghiêng mình thật sâu. Chẳng cây nào cố gồng mình đứng cứng đơ cả — chúng nhún theo nhịp gió rồi lại thẳng lưng khi chiều lắng xuống. Dịu dàng với chính mình cũng là một dạng sức mạnh.',
            },
            {
              title: 'Điều gửi theo gió',
              emotion: 'sad',
              body: 'Một cậu bé từng viết hết nỗi buồn lên những chiếc lá khô rồi thả cho gió cuốn đi. Cậu không biết lá bay tới đâu, chỉ thấy lồng ngực mình nhẹ hẫng ngay khi buông tay ra.',
            },
          ],
          mist: [
            {
              title: 'Chỉ cần một bước trước mặt',
              emotion: 'calm',
              body: 'Buổi sáng nọ sương phủ kín con dốc đến mức chẳng thấy đỉnh núi. Người dẫn đường chỉ mỉm cười bảo: “Mình đâu cần nhìn thấy cả con đường cùng lúc, chỉ cần thấy chỗ bàn chân sắp đặt xuống là đủ đi rồi.”',
            },
            {
              title: 'Khoảng nghỉ giữa mây',
              emotion: 'sad',
              body: 'Sương mù làm mọi âm thanh trở nên êm ái lạ thường. Giữa làn mây mỏng ấy, bạn có thể tạm gác lại những câu hỏi chưa có lời đáp và chỉ đơn giản là thở thật đều.',
            },
          ],
          storm: [
            {
              title: 'Đứng yên trong tiếng sấm',
              emotion: 'calm',
              body: 'Tiếng sấm rền vang và ánh chớp xé ngang bầu trời dễ khiến trái tim đập nhanh hơn bình thường. Cảm giác bất an khi mọi thứ đột ngột tối sầm là phản ứng rất tự nhiên của cơ thể. Hãy tìm một chỗ đứng vững, cảm nhận mặt đất dưới chân và nhắc mình rằng cơn giông đang ở ngoài kia, không phải bên trong bạn.',
            },
            {
              title: 'Những ngày bầu trời nổi giận',
              emotion: 'angry',
              body: 'Đôi khi tâm trạng của chúng ta cũng giống hệt một cơn giông bão: nặng nề, khó đoán và dễ bùng lên vì những điều rất nhỏ. Đừng tự trách mình vì đã không thể giữ được vẻ dịu dàng mọi lúc. Chỉ cần cho cơn bão ấy một khoảng không để xả hết nước mưa rồi từ từ dịu lại.',
            },
            {
              title: 'Trú mưa cùng chính mình',
              emotion: 'sad',
              body: 'Mưa lớn xối xả có thể khiến bạn thấy cô đơn và lạc lõng hơn giữa con đường rộng. Nếu nước mắt muốn rơi theo tiếng mưa, cứ để chúng rơi tự do một lúc. Giữ lại một chút hơi ấm trong lòng bàn tay, và nhớ rằng bạn vẫn đang ở yên trong một nơi an toàn cho đến khi trời quang.',
            },
          ],
        },
        time: {
          dawn: [
            {
              title: 'Ánh sáng đầu tiên',
              emotion: 'happy',
              body: 'Bình minh không bật sáng đột ngột như công tắc đèn. Nó tô từng vệt xanh nhạt, rồi hồng phớt, rồi mới vàng ấm lên. Sự hồi phục của lòng người cũng dịu dàng và kiên nhẫn như thế.',
            },
          ],
          sunset: [
            {
              title: 'Chiều không trách móc',
              emotion: 'calm',
              body: 'Khi mặt trời chạm đường chân trời, nó không hỏi bạn hôm nay đã làm được bao nhiêu việc. Nó chỉ lặng lẽ tặng bạn một bầu trời màu cam ấm và thì thầm: “Nghỉ thôi, bạn đã vất vả rồi.”',
            },
          ],
          night: [
            {
              title: 'Người gác trăng',
              emotion: 'crying',
              body: 'Đêm xuống không phải để bắt bạn nghĩ lại mọi sai lầm trong ngày. Ánh trăng trắng mềm chỉ đứng yên trên cao, giữ cho khu vườn yên tĩnh để bạn được phép đặt chiếc ba lô nặng xuống và ngủ ngon.',
            },
          ],
        },
        biome: {
          meadow: [
            {
              title: 'Con đường cỏ mềm',
              emotion: 'happy',
              body: 'Dưới lớp cỏ xanh này là hàng nghìn rễ nhỏ âm thầm nâng đỡ nhau qua bao mùa mưa nắng. Bạn cũng không bao giờ thực sự đi một mình trên con đường của mình đâu.',
            },
          ],
          desert: [
            {
              title: 'Dấu chân trên cát',
              emotion: 'angry',
              body: 'Giữa sa mạc mênh mông, gió chiều từ từ xóa đi những dấu chân cũ. Điều đó nhắc ta rằng mọi mệt mỏi hôm nay cũng chẳng ở lại mãi; chỉ cần bước tiếp thật khẽ là đủ.',
            },
          ],
          snow: [
            {
              title: 'Ngọn núi đang ngủ',
              emotion: 'calm',
              body: 'Cả mùa đông dài, ngọn núi tuyết không cố gắng nở hoa. Nó chỉ yên lặng giữ ấm bên dưới lớp tuyết trắng, chờ đến ngày thích hợp. Nghỉ ngơi chưa bao giờ là lãng phí thời gian.',
            },
          ],
          autumn: [
            {
              title: 'Chiếc lá cuối cùng',
              emotion: 'sad',
              body: 'Cây không tiếc khi thả những chiếc lá vàng rơi xuống, vì nó hiểu có buông bớt thì mùa xuân sau mới có chỗ cho chồi non. Buông đi một chút cũng là cách thương lấy mình.',
            },
          ],
          forest: [
            {
              title: 'Ánh sáng qua tán thông',
              emotion: 'calm',
              body: 'Trong khu rừng rậm, ánh nắng chẳng cần chiếu sáng cả lối đi cùng một lúc. Chỉ cần vài vệt sáng rơi nhẹ lên thảm rêu trước mắt cũng đủ ấm áp để bước tiếp.',
            },
          ],
          coast: [
            {
              title: 'Nhịp thở của biển',
              emotion: 'happy',
              body: 'Mỗi con sóng chạm bờ rồi lại lùi ra xa, không giữ chặt điều gì mãi mãi. Hôm nay bạn cũng có thể thả lỏng như thế — giữ lại bình yên, để lo âu trôi theo nước.',
            },
          ],
          asia: [
            {
              title: 'Ngọn đèn dưới sương',
              emotion: 'calm',
              body: 'Khi màn sương phủ quanh mái chùa xa, một chiếc đèn lồng nhỏ vẫn tỏa ánh sáng dịu dàng. Không cần phải rực rỡ, chỉ cần đủ ấm cho chính mình đêm nay.',
            },
          ],
          storm: [
            {
              title: 'Khi mọi thứ ập đến cùng lúc',
              emotion: 'angry',
              body: 'Có những tuần lễ mà tin xấu, áp lực và nỗi mệt dường như hẹn nhau đổ xuống đúng một ngày, khiến bạn không biết nên đỡ lấy điều gì trước. Bạn hoàn toàn có quyền thấy bế tắc và giận dữ trước sự dồn dập đó. Lúc này, đừng cố giải quyết cả tương lai; chỉ cần giữ một hơi thở chậm và làm xong một việc thật nhỏ thôi.',
            },
            {
              title: 'Chiếc đèn nhỏ giữa đèo tối',
              emotion: 'sad',
              body: 'Khi đứng giữa Đèo Giông Bão, tầm mắt chẳng thể nhìn xa hơn vài bước chân, và nỗi sợ dễ dàng len vào mọi khoảng trống. Nếu lòng bạn đang chông chênh, hãy cho phép mình dừng lại bên lề đường thay vì gượng đi tiếp. Chỉ cần giữ một ngọn đèn nhỏ ngay trước ngực để biết mình vẫn đang hiện diện ở đây.',
            },
            {
              title: 'Tạm gác lại cơn bão ngoài kia',
              emotion: 'calm',
              body: 'Bạn không cần phải kiểm soát hết những biến cố đang xảy ra xung quanh mình. Có những cơn giông chỉ cần được đứng nhìn cho qua chứ không cần phải chiến thắng. Hít vào thật chậm, thở ra thật nhẹ, và cho phép bản thân được trú mưa trong một khoảnh khắc yên bình hiếm hoi này.',
            },
          ],
          ruins: [
            {
              title: 'Những điều đã không thành',
              emotion: 'crying',
              body: 'Thật đau khi bạn đã đặt rất nhiều thời gian, hy vọng và cả lòng chân thành vào một điều gì đó, rồi cuối cùng vẫn phải nhìn nó vỡ vụn. Nỗi thất vọng này là có thật và không hề nhỏ bé như người ngoài vẫn nghĩ. Hãy ngồi lại giữa cơn mưa lặng, để nỗi buồn được gọi đúng tên mà không phải vội vàng giấu đi.',
            },
            {
              title: 'Khoảng lặng sau đổ vỡ',
              emotion: 'sad',
              body: 'Khi mọi dự định sụp xuống, điều khiến ta hụt hẫng nhất thường là sự im lặng kỳ lạ ngay sau đó. Bạn không cần phải ép mình tìm ngay một bài học hay một lối rẽ mới trong khi lòng còn đang đau. Cứ để thời gian làm công việc của nó, còn bạn chỉ cần dịu dàng với chính mình thêm một ngày nữa.',
            },
            {
              title: 'Giữ lại sự tử tế cho mình',
              emotion: 'calm',
              body: 'Dưới làn mưa đều trên lối cũ, những phiến đá rêu phong nhắc ta rằng không phải mọi thứ tan vỡ đều do mình đã làm sai. Bạn đã cố gắng bằng tất cả những gì mình có ở thời điểm ấy. Hôm nay, hãy đặt tay lên ngực, hít một hơi sâu và tha thứ cho những giới hạn rất con người của mình.',
            },
          ],
          gale: [
            {
              title: 'Mỏi chân vì đi ngược gió',
              emotion: 'angry',
              body: 'Cảm giác lúc nào cũng phải gồng lên trước áp lực của người khác và của chính mình thật sự rút cạn từng chút năng lượng cuối cùng. Nếu hôm nay bạn thấy bực bội và chẳng muốn cố gắng nữa, điều đó hoàn toàn dễ hiểu. Bạn được phép dừng lại, thả lỏng quai hàm và nghỉ ngơi mà không cần cảm thấy có lỗi.',
            },
            {
              title: 'Khi sức lực chạm đáy',
              emotion: 'crying',
              body: 'Có những đoạn dốc ngược gió khiến ngay cả việc bước thêm một bước thôi cũng nặng nề đến mức muốn bật khóc. Bạn không yếu đuối đâu; bạn chỉ đang quá mệt sau một chặng đường dài không được nghỉ. Hãy ngồi xuống một lát, uống một ngụm nước ấm và để gió thổi qua trên đầu thay vì tạt thẳng vào mặt.',
            },
            {
              title: 'Một nhịp nghỉ bên vách đá',
              emotion: 'calm',
              body: 'Không ai có thể giữ tốc độ cũ khi phải đi ngược một cơn gió lớn. Chậm lại, thu gọn những gánh nặng không thật sự cần thiết và chăm lo cho hơi thở của mình là cách bền bỉ nhất để đi qua vách núi này. Khi gió lắng hơn một chút, đôi chân bạn sẽ tự biết lúc nào nên bước tiếp.',
            },
          ],
        },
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
      autoTitle: 'Walk gently through dawn, sunset, and moonlight with random weather before switching landscape (45s each)',
      viewModeTitle: 'Toggle 2D / 2.5D view (prototype)',
      sound: 'Sound',
      breathe: 'Breathe',
      story: 'Stories',
      storyAria: 'Short story for this scene',
      storyTitle: 'A quiet story',
      storyNext: 'Another story',
      storyTagWeather: 'Inspired by the weather',
      storyTagTime: 'Inspired by the hour',
      storyTagBiome: 'Inspired by the landscape',
      moodAria: 'Character mood',
      moodTitle: 'Current mood',
      moodNavAria: 'Choose character mood',
      moodNote: 'The traveler reacts gently to weather, hour, stories, and steps along the trail. You can also choose a mood yourself.',
      moodAuto: 'Auto',
      moodCalm: 'Calm',
      moodHappy: 'Happy',
      moodSad: 'Sad',
      moodAngry: 'Irked',
      moodCrying: 'Tearful',
      moodReason: {
        manual: 'You chose to keep this mood for now.',
        sceneRainNight: 'Rain falling through the night stirs up soft tears.',
        sceneRain: 'Gentle rain carries a quiet touch of sadness.',
        sceneMist: 'Cold mist makes the path feel a little lonely.',
        sceneWindyDesert: 'Harsh desert wind ruffles the traveler’s temper.',
        sceneDawnHappy: 'Fresh dawn light brings a quiet smile.',
        sceneSunsetHappy: 'Warm sunset over the meadow lifts the heart.',
        sceneCalm: 'Peaceful scenery keeps the breath slow and calm.',
        sceneStorm: 'For moments when everything hits all at once.',
        sceneRuins: 'For quiet disappointment and the things that fell through.',
        sceneGale: 'For days of exhaustion from walking straight into the wind.',
        sceneThunder: 'So you can stand still and listen until the storm softens.',
        star: 'Touching a drifting star sparked a warm smile.',
        thornAngry: 'A sudden thorn brush felt startling and sharp.',
        thornCry: 'It stung for a second — letting a tear out helps it pass.',
        rest: 'Sitting quietly to rest and drop the shoulders.',
        npc: 'A kind greeting along the trail warmed the heart.',
        releaseCry: 'Letting go of something heavy brings soft tears.',
        releaseCalm: 'Taking a deep breath as the chest begins to settle.',
        releaseHappy: 'Feeling lighter now that the weight has drifted away.',
        story: 'Feeling the quiet story along the path.',
      },
      weatherNavAria: 'Choose weather',
      weatherClear: 'Clear',
      weatherRain: 'Rain',
      weatherWindy: 'Windy',
      weatherMist: 'Mist',
      weatherStorm: 'Thunderstorm',
      stormLegend: 'Red dots: life storm scenes',
      stormBadge: 'Life Storm',
      letGo: 'Let go',
      dim: 'Dim',
      dimTitle: 'Warm eye-comfort tint',
      textBoxes: 'Text boxes',
      textBoxesTitle: 'Show or hide floating text boxes along the trail',
      textBoxesOn: 'On',
      textBoxesOff: 'Off',
      aoLabel: '3D ambient occlusion',
      aoTitle: '3D ambient occlusion (performance intensive)',
      supportAria: 'Support resources',
      supportShort: 'Support',
      menuAria: 'More tools',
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
      biomeForest: 'Forest',
      biomeCoast: 'Coast',
      biomeAsia: 'Zen Garden',
      biomeStorm: 'Storm Pass',
      biomeRuins: 'Quiet Ruins',
      biomeGale: 'Headwind Ridge',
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
        forest: [
          'Beneath the deep canopy, the noise of the world softens.',
          'Even a slow step on mossy ground can quiet a restless mind.',
          'Sunlight still slips through the branches, no matter how dense the woods.',
          'You do not need to see the whole trail — just the next calm step.',
          'Listen to the pines breathing around you. You are safe here.',
          'Sometimes quiet company with the trees says more than words.',
        ],
        coast: [
          'Let each rolling wave carry a little weariness back out to sea.',
          'The ocean never rushes, yet it holds the whole horizon.',
          'Every tide is a quiet reminder: breathe in slowly, breathe out gently.',
          'The sky over the water is wide — your heart has room to soften too.',
          'Salt breeze and open air can lighten what felt heavy yesterday.',
          'Pause by the shoreline for a moment. Nothing is chasing you here.',
        ],
        asia: [
          'In stillness, even a single drifting petal can soften the afternoon.',
          'Mist curls softly around the distant peak before clearing in its own time.',
          'Water flows quietly around the stone without forcing its way.',
          'Unclench your shoulders, like a lantern floating gently into dusk.',
          'Peace does not live far away — it lives inside this quiet breath.',
          'Slow down just enough to notice the petals, the mountain, and yourself.',
        ],
        storm: [
          'You do not have to untangle everything before the day ends.',
          'When too much arrives at once, staying upright is enough.',
          'This storm is loud, yet there is still shelter for you here.',
          'Please do not blame yourself for feeling overwhelmed today.',
          'Pick just one small thing for now; the rest can wait.',
          'Even the darkest mountain pass cannot hold the clouds forever.',
        ],
        ruins: [
          'Grieving something that did not work out is not weakness.',
          'Even broken stones once held something you cared about deeply.',
          'You do not need to hurry forward; just stay honest with your heart.',
          'Some losses do not need to be rushed into a new silver lining.',
          'Rain falls on the old path to remind you sorrow takes time.',
          'You are allowed to linger in this quiet until it feels lighter.',
        ],
        gale: [
          'In a headwind this strong, moving slowly makes complete sense.',
          'You have been bracing yourself for too long; resting is not quitting.',
          'Your energy is limited today, and that does not make you less.',
          'Leaning out of the wind is still a wise way to keep going.',
          'If your shoulders ache, set a few expectations down by the path.',
          'As long as you keep one steady breath, you are not swept away.',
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
          weather: 'Weather Note',
          time: 'Hour Whisper',
          biome: 'Land Whisper',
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
      weatherQuotes: {
        clear: [
          'The sky is wide and clear — let your chest open up a little too.',
          'Soft daylight today; walk at whatever pace feels kindest.',
          'Quiet, ordinary moments deserve to be savored too.',
          'A clear sky asks nothing from you except to breathe under it.',
        ],
        rain: [
          'Gentle rain washes the dust away — you are allowed to pause too.',
          'Listen to the steady drops; you do not have to hold everything tightly.',
          'Rain does not ruin the path; it simply softens the world around you.',
          'Some days, watching green leaves drink the rain is comfort enough.',
        ],
        windy: [
          'The breeze moves through the branches, carrying away what you no longer need.',
          'Trees bend gently with the wind so they never have to break.',
          'Let the wind brush a little fatigue off your shoulders.',
          'A brisk wind is a good moment to release an old worry.',
        ],
        mist: [
          'In the mist, you do not need to see far — just the next soft step.',
          'Fog hushes the noise outside, leaving a pocket of quiet for you.',
          'It is okay if things feel unclear right now; the mist will thin in time.',
          'Sometimes the horizon blurs just so you can hear yourself clearly.',
        ],
        storm: [
          'The thunder is loud, yet you are more sheltered than you feel.',
          'The sky can darken without warning, and so can your mood.',
          'There is no need to rush through the downpour; watching the flashes is rest too.',
          'Every storm eventually runs out of clouds, just rarely on our schedule.',
          'Warm your hands and listen to the rain; that is enough for this moment.',
        ],
      },
      timeQuotes: {
        dawn: [
          'Dawn arrives softly, never demanding that you hurry.',
          'A fresh morning is a clean page — you do not have to fill it all at once.',
          'First light is warm enough to begin again with one small step.',
        ],
        sunset: [
          'Sunset reminds us that closing a chapter can be gentle and warm.',
          'No matter how today went, the sun still sets with kindness.',
          'Thank yourself for making it all the way to this evening.',
        ],
        night: [
          'The moonlit sky is quiet; you do not need to stay awake with every worry.',
          'Even distant stars know how to rest inside the dark.',
          'Let your shoulders drop and allow the night to hold you gently.',
        ],
      },
      stories: {
        weather: {
          clear: [
            {
              title: 'An Unhurried Sky',
              emotion: 'calm',
              body: 'Not a single cloud hurried across the morning sky. The trail opened beneath soft daylight, and you realized you do not need to race anyone. Just hearing leaves brush quietly against each other is already enough for today.',
            },
            {
              title: 'The Gift of an Ordinary Day',
              emotion: 'happy',
              body: 'A traveler once thought happiness had to arrive with fireworks. Then one clear afternoon, he felt sunlight warm his fingertips and smiled simply because nothing was hurting at that moment.',
            },
          ],
          rain: [
            {
              title: 'What the Flower Knows',
              emotion: 'sad',
              body: 'When rain arrives unexpectedly, a flower does not blame the clouds. It folds its petals lightly, drinks what it needs, and waits for the sun. If today feels heavy or gray, it is alright to take shelter for a while.',
            },
            {
              title: 'Rain on the Canopy',
              emotion: 'crying',
              body: 'Drops tapped softly against the leaves like a slow lullaby. Sitting quietly to listen, the traveler noticed how worries that felt gigantic earlier had shrunk to the size of ripples fading into soil.',
            },
          ],
          windy: [
            {
              title: 'Flexible Branches',
              emotion: 'angry',
              body: 'A lively gust swept across the valley and bowed the treetops deep. None of them tried to stay rigid — they swayed with the rhythm of the wind and rose smoothly once it passed. Being gentle with yourself is strength too.',
            },
            {
              title: 'Carried Away',
              emotion: 'sad',
              body: 'A child once wrote every heavy thought on fallen leaves and let the breeze scatter them. He never knew where they landed, only that his chest felt lighter the moment he let go.',
            },
          ],
          mist: [
            {
              title: 'Only the Next Step',
              emotion: 'calm',
              body: 'One morning, mist hid the ridge completely. The guide only smiled and said, “We do not need to see the entire road at once. Seeing where your foot lands next is more than enough to keep going.”',
            },
            {
              title: 'Hushed Between Clouds',
              emotion: 'sad',
              body: 'Fog wraps every sound in cotton. Inside that quiet silver layer, you are allowed to set down unanswered questions and simply breathe slowly.',
            },
          ],
          storm: [
            {
              title: 'Standing Still in Thunder',
              emotion: 'calm',
              body: 'Rolling thunder and sudden flashes easily make the heart beat faster than usual. Feeling uneasy when the sky turns dark is your body doing its best to keep you safe. Find steady footing, notice the ground beneath you, and remind yourself the storm is outside—not inside you.',
            },
            {
              title: 'Days When the Sky Is Angry',
              emotion: 'angry',
              body: 'Sometimes our inner weather mirrors a thunderstorm: heavy, unpredictable, and quick to spark over small things. Please do not scold yourself for failing to stay soft every single hour. Give the storm room to pour itself out until it gradually begins to soften.',
            },
            {
              title: 'Waiting Out the Rain With Yourself',
              emotion: 'sad',
              body: 'Heavy rain can make an open road feel lonelier than it really is. If tears want to fall alongside the downpour, let them come without apology. Keep a little warmth in your palms and know you are safe to wait here until the sky clears.',
            },
          ],
        },
        time: {
          dawn: [
            {
              title: 'The First Glow',
              emotion: 'happy',
              body: 'Dawn never flips on like a harsh switch. It paints pale blue first, then soft rose, and only later warm gold. Healing moves with the very same patience.',
            },
          ],
          sunset: [
            {
              title: 'An Evening Without Blame',
              emotion: 'calm',
              body: 'As the sun touches the horizon, it never asks how much you finished today. It only offers a warm amber sky and whispers, “You worked hard enough. It is time to rest.”',
            },
          ],
          night: [
            {
              title: 'Keeper of the Moon',
              emotion: 'crying',
              body: 'Night did not come to replay every mistake of the day. The soft silver moon hangs quietly above, keeping the garden calm so you can set your heavy bag down and sleep.',
            },
          ],
        },
        biome: {
          meadow: [
            {
              title: 'Soft Ground Beneath',
              emotion: 'happy',
              body: 'Beneath this green meadow, thousands of tiny roots quietly steady one another through storms and sun alike. You are never as alone on this path as fatigue sometimes claims.',
            },
          ],
          desert: [
            {
              title: 'Footprints in the Sand',
              emotion: 'angry',
              body: 'Across the wide dunes, evening wind gently smooths away old tracks. It reminds us that today’s exhaustion is not permanent; moving slowly forward is enough.',
            },
          ],
          snow: [
            {
              title: 'The Sleeping Peak',
              emotion: 'calm',
              body: 'All winter long, the mountain does not force itself to bloom. It stays quietly warm beneath the snow until the right season arrives. Resting is never wasted time.',
            },
          ],
          autumn: [
            {
              title: 'Letting the Leaf Go',
              emotion: 'sad',
              body: 'A tree does not grieve the leaves it releases, because it trusts that letting go makes room for spring. Setting down a little weight today is how you care for yourself.',
            },
          ],
          forest: [
            {
              title: 'Light Through the Pines',
              emotion: 'calm',
              body: 'In the deep forest, sunlight never tries to reveal the whole trail at once. A few warm patches resting on the moss ahead are enough to guide one quiet step.',
            },
          ],
          coast: [
            {
              title: 'Breathing With the Tide',
              emotion: 'happy',
              body: 'Each wave reaches the shore and gently lets go, never holding on too tightly. Today you can move the same way — keep the calm, let the rest drift outward.',
            },
          ],
          asia: [
            {
              title: 'Lantern in the Mist',
              emotion: 'calm',
              body: 'When evening mist gathers around the distant peak, a single paper lantern still holds a gentle glow. You do not need to shine brightly — being softly warm is enough.',
            },
          ],
          storm: [
            {
              title: 'When Everything Hits at Once',
              emotion: 'angry',
              body: 'There are weeks when bad news, pressure, and fatigue seem to arrive on the very same day, leaving you unsure what to brace for first. Feeling trapped or angry beneath that weight is completely human. For now, stop trying to solve the whole future; take one slow breath and handle only the smallest thing in front of you.',
            },
            {
              title: 'A Small Light on the Pass',
              emotion: 'sad',
              body: 'Standing on Storm Pass, you can barely see a few steps ahead, and fear rushes easily into the fog. If your chest feels unsteady, give yourself permission to pause at the edge of the trail instead of forcing another mile. Keep just one small warm light near you to remember that you are still here.',
            },
            {
              title: 'Setting the Outer Storm Down',
              emotion: 'calm',
              body: 'You do not have to control every sudden turn unfolding around you. Some storms are meant to be waited out rather than wrestled down. Breathe in slowly, let your breath fall out softly, and allow yourself one quiet pause beneath the heavy sky.',
            },
          ],
          ruins: [
            {
              title: 'What Did Not Work Out',
              emotion: 'crying',
              body: 'It genuinely hurts when you pour time, hope, and honest care into something only to watch it come apart. That disappointment is real and deserves more respect than a quick shrug. Sit with the quiet rain for a while and let the grief be named without hiding it.',
            },
            {
              title: 'The Quiet After Collapse',
              emotion: 'sad',
              body: 'When plans fall through, the hardest part is often the strange stillness that follows. You do not need to force a lesson or chase a brand-new hope while the bruise is still fresh. Let time do its slow work while you simply stay kind to yourself for one more day.',
            },
            {
              title: 'Keeping Kindness for Yourself',
              emotion: 'calm',
              body: 'Under steady rain along the old stones, the moss reminds us that not everything broken means we failed. You did the best you could with what you knew and carried at the time. Place a hand over your chest, take a steady breath, and forgive your very human limits.',
            },
          ],
          gale: [
            {
              title: 'Weary of the Headwind',
              emotion: 'angry',
              body: 'Constantly bracing against outside expectations and your own inner demands drains energy down to the bone. If today leaves you irritable and tired of trying so hard, that makes complete sense. You are allowed to stop, unclench your jaw, and rest without guilt.',
            },
            {
              title: 'When Energy Runs Dry',
              emotion: 'crying',
              body: 'Some stretches of headwind make even a single step feel heavy enough to bring tears. You are not weak; you are simply worn out after walking too far without real shelter. Sit down for a moment, take a warm sip of water, and let the wind pass overhead instead of straight into your face.',
            },
            {
              title: 'A Shelter Along the Ridge',
              emotion: 'calm',
              body: 'Nobody can keep their usual pace when walking straight into a fierce wind. Slowing down, lightening what you do not truly have to carry, and tending to your breath is the steadiest way across this ridge. When the gusts ease a little, your feet will know when it is time to move again.',
            },
          ],
        },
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
      forest: 'assets/world/prop-tree.png',
      coast: 'assets/biomes/desert/prop-big-1.png',
      asia: 'assets/biomes/autumn/prop-big-2.png',
      storm: 'assets/biomes/snow/prop-big-2.png',
      ruins: 'assets/biomes/autumn/prop-big-2.png',
      gale: 'assets/biomes/snow/prop-big-2.png',
    },
    tree: {
      meadow: 'assets/world/prop-tree.png',
      desert: 'assets/biomes/desert/prop-big-1.png',
      snow: 'assets/biomes/snow/prop-big-1.png',
      autumn: 'assets/biomes/autumn/prop-big-1.png',
      forest: 'assets/world/prop-tree.png',
      coast: 'assets/biomes/desert/prop-big-1.png',
      asia: 'assets/biomes/autumn/prop-big-1.png',
      storm: 'assets/biomes/snow/prop-big-1.png',
      ruins: 'assets/biomes/autumn/prop-big-1.png',
      gale: 'assets/biomes/snow/prop-big-1.png',
    },
    bush: {
      meadow: 'assets/world/prop-bush.png',
      desert: 'assets/biomes/desert/prop-bush.png',
      snow: 'assets/biomes/snow/prop-bush.png',
      autumn: 'assets/biomes/autumn/prop-bush.png',
      forest: 'assets/world/prop-bush.png',
      coast: 'assets/biomes/desert/prop-bush.png',
      asia: 'assets/world/prop-bush.png',
      storm: 'assets/biomes/snow/prop-bush.png',
      ruins: 'assets/biomes/autumn/prop-bush.png',
      gale: 'assets/biomes/snow/prop-bush.png',
    },
    flower: {
      meadow: 'assets/world/prop-flower.png',
      desert: 'assets/biomes/desert/prop-small.png',
      snow: 'assets/biomes/snow/prop-small.png',
      autumn: 'assets/biomes/autumn/prop-small.png',
      forest: 'assets/world/prop-flower.png',
      coast: 'assets/biomes/desert/prop-small.png',
      asia: 'assets/world/prop-flower.png',
      storm: 'assets/biomes/snow/prop-small.png',
      ruins: 'assets/biomes/autumn/prop-small.png',
      gale: 'assets/biomes/snow/prop-small.png',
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
    forest: 'assets/world/tile-dirt.png',
    coast: 'assets/biomes/desert/tile-fill.png',
    asia: 'assets/biomes/snow/tile-fill.png',
    storm: 'assets/biomes/snow/tile-fill.png',
    ruins: 'assets/biomes/autumn/tile-fill.png',
    gale: 'assets/biomes/desert/tile-fill.png',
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
    forest: {
      blocks: [],
      ledges: [
        { x: 1340, w: 138, offsetY: 76 },
        { x: 1560, w: 148, offsetY: 130 },
        { x: 2840, w: 148, offsetY: 76 },
      ],
      thorns: [
        { x: 2440, w: 44 },
      ],
      npcs: [
        { id: 'forest-rest', type: 'rest', x: 760, facing: -1 },
        { id: 'forest-guide', type: 'guide', x: 1120, facing: 1 },
        { id: 'forest-outlook', type: 'outlook', x: 2220, facing: 1 },
      ],
    },
    coast: {
      blocks: [],
      ledges: [
        { x: 1420, w: 150, offsetY: 70 },
        { x: 1660, w: 144, offsetY: 118 },
        { x: 2920, w: 150, offsetY: 72 },
      ],
      thorns: [
        { x: 2560, w: 44 },
      ],
      npcs: [
        { id: 'coast-rest', type: 'rest', x: 720, facing: -1 },
        { id: 'coast-outlook', type: 'outlook', x: 1180, facing: 1 },
        { id: 'coast-guide', type: 'guide', x: 2290, facing: 1 },
      ],
    },
    asia: {
      blocks: [],
      ledges: [
        { x: 1360, w: 140, offsetY: 74 },
        { x: 1580, w: 150, offsetY: 126 },
        { x: 2860, w: 146, offsetY: 76 },
      ],
      thorns: [
        { x: 2490, w: 44 },
      ],
      npcs: [
        { id: 'asia-rest', type: 'rest', x: 740, facing: -1 },
        { id: 'asia-guide', type: 'guide', x: 1140, facing: 1 },
        { id: 'asia-outlook', type: 'outlook', x: 2260, facing: 1 },
      ],
    },
    storm: {
      blocks: [],
      ledges: [
        { x: 1380, w: 142, offsetY: 78 },
        { x: 1620, w: 138, offsetY: 132 },
        { x: 2880, w: 152, offsetY: 82 },
      ],
      thorns: [
        { x: 2320, w: 48 },
      ],
      npcs: [
        { id: 'storm-guide', type: 'guide', x: 960, facing: 1 },
        { id: 'storm-rest', type: 'rest', x: 1980, facing: -1 },
        { id: 'storm-outlook', type: 'outlook', x: 2660, facing: 1 },
      ],
    },
    ruins: {
      blocks: [],
      ledges: [
        { x: 1340, w: 140, offsetY: 72 },
        { x: 1580, w: 146, offsetY: 120 },
        { x: 2820, w: 150, offsetY: 74 },
      ],
      thorns: [
        { x: 2480, w: 44 },
      ],
      npcs: [
        { id: 'ruins-rest', type: 'rest', x: 760, facing: -1 },
        { id: 'ruins-outlook', type: 'outlook', x: 1460, facing: 1 },
        { id: 'ruins-guide', type: 'guide', x: 2320, facing: 1 },
      ],
    },
    gale: {
      blocks: [],
      ledges: [
        { x: 1400, w: 136, offsetY: 80 },
        { x: 1640, w: 138, offsetY: 134 },
        { x: 2920, w: 148, offsetY: 78 },
      ],
      thorns: [
        { x: 2240, w: 48 },
      ],
      npcs: [
        { id: 'gale-guide', type: 'guide', x: 1020, facing: 1 },
        { id: 'gale-rest', type: 'rest', x: 1920, facing: -1 },
        { id: 'gale-outlook', type: 'outlook', x: 2740, facing: 1 },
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
  const weatherRainLayer = document.getElementById('weather-rain');
  const weatherWindLayer = document.getElementById('weather-wind');
  const weatherMistLayer = document.getElementById('weather-mist');
  const rainRipplesLayer = document.getElementById('rain-ripples-layer');
  const skyBirdsLayer = document.getElementById('sky-birds-layer');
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

  const btnViewMode = document.getElementById('btn-view-mode');
  const viewModeLabel = document.getElementById('view-mode-label');
  const btnAutowalk = document.getElementById('btn-autowalk');
  const btnSoft = document.getElementById('btn-soft');
  const btnTextBoxes = document.getElementById('btn-text-boxes');
  const textBoxesStateEl = document.getElementById('text-boxes-state');
  const btnAudio = document.getElementById('btn-audio');
  const btnBreath = document.getElementById('btn-breath');
  const btnStory = document.getElementById('btn-story');
  const btnMood = document.getElementById('btn-mood');
  const moodIconEl = document.getElementById('mood-icon');
  const moodLabelEl = document.getElementById('mood-label');
  const moodReasonEl = document.getElementById('mood-reason');
  const moodButtons = document.querySelectorAll('[data-mood-btn]');
  const btnRelease = document.getElementById('btn-release');
  const btnSupport = document.getElementById('btn-support');
  const btnMenu = document.getElementById('btn-menu');
  const btnLang = document.getElementById('btn-lang');
  const langLabel = document.getElementById('lang-label');
  const btnMute = document.getElementById('btn-mute');
  const sceneToast = document.getElementById('scene-toast');
  let sceneToastTimer = null;

  function showSceneToast(text) {
    if (!sceneToast || !text) return;
    sceneToast.textContent = text;
    sceneToast.hidden = false;
    sceneToast.style.animation = 'none';
    void sceneToast.offsetWidth;
    sceneToast.style.animation = '';
    clearTimeout(sceneToastTimer);
    sceneToastTimer = setTimeout(() => {
      sceneToast.hidden = true;
    }, 1700);
  }

  const touchLeft = document.getElementById('touch-left');
  const touchRight = document.getElementById('touch-right');
  const touchJump = document.getElementById('touch-jump');
  const touchRest = document.getElementById('touch-rest');

  const panelAudio = document.getElementById('panel-audio');
  const panelMenu = document.getElementById('panel-menu');
  const panelBreath = document.getElementById('panel-breath');
  const panelStory = document.getElementById('panel-story');
  const panelMood = document.getElementById('panel-mood');
  const panelRelease = document.getElementById('panel-release');
  const panelSupport = document.getElementById('panel-support');
  const btnBiome = document.getElementById('btn-biome');
  const btnWeather = document.getElementById('btn-weather');
  const panelBiome = document.getElementById('panel-biome');
  const panelWeather = document.getElementById('panel-weather');
  const dockBiomeIcon = document.getElementById('dock-biome-icon');
  const dockBiomeLabel = document.getElementById('dock-biome-label');
  const dockWeatherIcon = document.getElementById('dock-weather-icon');
  const dockWeatherLabel = document.getElementById('dock-weather-label');
  const biomeCountBadge = document.getElementById('biome-count-badge');
  const weatherCountBadge = document.getElementById('weather-count-badge');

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

  function appendBiomePropImages(wrap, slotType, extraClass, swaySeed = 0) {
    const assets = BIOME_PROP_ASSETS[slotType];
    const baseDur = slotType === 'flower' ? 4.2 : slotType === 'bush' ? 5.6 : 7.0;
    const dur = baseDur + (swaySeed % 5) * 0.45;
    const delay = -((swaySeed * 1.37) % 6);
    BIOME_KEYS.forEach((biome) => {
      const img = document.createElement('img');
      img.src = assets[biome];
      img.className = `world-prop biome-prop biome-prop--${biome} ${extraClass}`;
      img.style.setProperty('--sway-dur', `${dur.toFixed(2)}s`);
      img.style.setProperty('--sway-delay', `${delay.toFixed(2)}s`);
      img.alt = '';
      img.loading = 'eager';
      img.decoding = 'async';
      img.draggable = false;
      wrap.appendChild(img);
    });
  }

  const farTreeEls = FAR_TREES.map((t, idx) => {
    const wrap = document.createElement('div');
    wrap.className = 'world-prop-wrap world-prop-wrap--far';
    wrap.style.width = `${t.w}px`;
    wrap.style.height = `${t.h}px`;

    const ao = document.createElement('div');
    ao.className = 'prop-ao prop-ao--landmark';
    ao.style.width = `${Math.round(t.w * 2.1)}px`;
    wrap.appendChild(ao);

    appendBiomePropImages(wrap, 'farTree', 'world-prop--tree-far', idx);
    farPropsLayer.appendChild(wrap);
    return { ...t, kind: 'farTree', el: wrap };
  });

  function createBiomeGroundedProp(slotType, className, x, w, h, aoWidth, swaySeed = 0) {
    const wrap = document.createElement('div');
    wrap.className = 'world-prop-wrap';
    wrap.style.width = `${w}px`;
    wrap.style.height = `${h}px`;

    const ao = document.createElement('div');
    ao.className = 'prop-ao';
    ao.style.width = `${aoWidth}px`;
    wrap.appendChild(ao);

    appendBiomePropImages(wrap, slotType, className, swaySeed);

    midPropsLayer.appendChild(wrap);
    return { x, w, h, kind: slotType, el: wrap };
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
    return { x, w, h, kind: 'sign', el: wrap };
  }

  const midPropEls = MID_PROPS.map((p, idx) =>
    createBiomeGroundedProp(p.type, `world-prop--${p.type}`, p.x, p.w, p.h, p.ao, idx + 3)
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

  // Build living weather elements (Raindrops, Ripples, Wind Ribbons, Mist Wisps, Sky Birds)
  if (weatherRainLayer) {
    const RAIN_COUNT = 48;
    for (let i = 0; i < RAIN_COUNT; i++) {
      const drop = document.createElement('div');
      drop.className = 'rain-drop';
      drop.style.left = `${(Math.random() * 108 - 2).toFixed(1)}%`;
      drop.style.setProperty('--drop-static-y', `${(8 + Math.random() * 78).toFixed(1)}%`);
      drop.style.setProperty('--drop-len', `${(18 + Math.random() * 20).toFixed(0)}px`);
      drop.style.setProperty('--drop-dur', `${(0.72 + Math.random() * 0.45).toFixed(2)}s`);
      drop.style.setProperty('--drop-delay', `${(-Math.random() * 1.4).toFixed(2)}s`);
      drop.style.setProperty('--drop-alpha', `${(0.45 + Math.random() * 0.4).toFixed(2)}`);
      weatherRainLayer.appendChild(drop);
    }
  }

  if (rainRipplesLayer) {
    const RIPPLE_COUNT = 10;
    for (let i = 0; i < RIPPLE_COUNT; i++) {
      const ripple = document.createElement('div');
      ripple.className = 'rain-ripple';
      ripple.style.left = `${(6 + i * 9 + (Math.random() - 0.5) * 4).toFixed(1)}%`;
      ripple.style.setProperty('--ripple-y', `${(Math.random() * 18).toFixed(0)}px`);
      ripple.style.setProperty('--ripple-dur', `${(1.4 + Math.random() * 1.2).toFixed(2)}s`);
      ripple.style.setProperty('--ripple-delay', `${(-Math.random() * 2.2).toFixed(2)}s`);
      rainRipplesLayer.appendChild(ripple);
    }
  }

  if (weatherWindLayer) {
    const RIBBON_COUNT = 11;
    for (let i = 0; i < RIBBON_COUNT; i++) {
      const ribbon = document.createElement('div');
      ribbon.className = 'wind-ribbon';
      ribbon.style.top = `${(16 + Math.random() * 58).toFixed(1)}%`;
      ribbon.style.setProperty('--ribbon-static-x', `${(8 + Math.random() * 72).toFixed(1)}%`);
      ribbon.style.setProperty('--ribbon-w', `${(130 + Math.random() * 150).toFixed(0)}px`);
      ribbon.style.setProperty('--ribbon-dur', `${(3.6 + Math.random() * 3.0).toFixed(2)}s`);
      ribbon.style.setProperty('--ribbon-delay', `${(-Math.random() * 6).toFixed(2)}s`);
      ribbon.style.setProperty('--ribbon-dy', `${((Math.random() - 0.5) * 32).toFixed(0)}px`);
      ribbon.style.setProperty('--ribbon-alpha', `${(0.32 + Math.random() * 0.34).toFixed(2)}`);
      weatherWindLayer.appendChild(ribbon);
    }
  }

  if (weatherMistLayer) {
    const WISPS = [
      { top: '34%', h: '220px', dur: '28s', delay: '-4s' },
      { top: '46%', h: '250px', dur: '34s', delay: '-14s' },
      { top: '58%', h: '210px', dur: '24s', delay: '-9s' },
      { top: '66%', h: '180px', dur: '30s', delay: '-19s' },
      { top: '50%', h: '240px', dur: '38s', delay: '-2s' },
    ];
    WISPS.forEach((w) => {
      const wisp = document.createElement('div');
      wisp.className = 'mist-wisp';
      wisp.style.top = w.top;
      wisp.style.setProperty('--wisp-h', w.h);
      wisp.style.setProperty('--wisp-dur', w.dur);
      wisp.style.setProperty('--wisp-delay', w.delay);
      weatherMistLayer.appendChild(wisp);
    });
  }

  if (skyBirdsLayer) {
    const BIRDS = [
      { top: '16%', x: '22%', scale: 0.9, dur: '30s', delay: '-6s', bob: '-20px', flap: '0.85s' },
      { top: '19%', x: '26%', scale: 0.72, dur: '30s', delay: '-7.2s', bob: '-16px', flap: '0.96s' },
      { top: '26%', x: '62%', scale: 1.05, dur: '36s', delay: '-19s', bob: '-26px', flap: '0.78s' },
      { top: '23%', x: '68%', scale: 0.65, dur: '34s', delay: '-24s', bob: '-14px', flap: '1.05s' },
      { top: '13%', x: '44%', scale: 0.8, dur: '40s', delay: '-12s', bob: '-12px', flap: '0.9s' },
    ];
    BIRDS.forEach((b, idx) => {
      const bird = document.createElement('div');
      bird.className = 'sky-bird';
      bird.style.top = b.top;
      bird.style.setProperty('--bird-static-x', b.x);
      bird.style.setProperty('--bird-scale', String(b.scale));
      bird.style.setProperty('--bird-dur', b.dur);
      bird.style.setProperty('--bird-delay', b.delay);
      bird.style.setProperty('--bird-bob', b.bob);
      bird.style.setProperty('--flap-dur', b.flap);
      bird.style.setProperty('--flap-delay', `${(-idx * 0.25).toFixed(2)}s`);
      bird.innerHTML = '<svg viewBox="0 0 28 14" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M2 10C6.5 4 11 4 14 9C17 4 21.5 4 26 10" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      skyBirdsLayer.appendChild(bird);
    });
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
  let lastBubbleAt = 0;
  let lastBubbleWorldX = null;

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

  let lastGroundKey = '';
  function renderCurvedGround(camX) {
    const vw = state.viewportW;
    const vh = state.viewportH || window.innerHeight;
    const biome = state.activeBiome;
    const key = `${Math.round(camX * 2)}|${biome}|${vw}|${vh}`;
    if (key === lastGroundKey) return;
    lastGroundKey = key;

    const baseGroundY = vh - getGroundOffsetPx();
    const step = 32;
    const count = Math.ceil((vw + step * 3) / step) + 1;

    let lineD = '';
    let aoD = '';
    let capShadowD = '';
    let capD = '';
    let lastX = 0;

    for (let i = 0; i < count; i++) {
      const sx = -step + i * step;
      const wx = camX + (sx - state.playerAnchorX);
      const sy = baseGroundY - getBlockHeightAt(wx, biome);
      const sxStr = sx.toFixed(1);
      const syStr = sy.toFixed(1);
      if (i === 0) {
        lineD = `M ${sxStr} ${syStr}`;
        aoD = `M ${sxStr} ${syStr}`;
        capShadowD = `M ${sxStr} ${syStr}`;
        capD = `M ${sxStr} ${syStr}`;
      } else {
        lineD += ` L ${sxStr} ${syStr}`;
        aoD += ` L ${sxStr} ${(sy + 18).toFixed(1)}`;
        capShadowD += ` L ${sxStr} ${(sy + 10).toFixed(1)}`;
        capD += ` L ${sxStr} ${(sy + 7).toFixed(1)}`;
      }
      lastX = sx;
    }

    const fillD = `${lineD} L ${lastX.toFixed(1)} ${vh + 40} L ${(-step).toFixed(1)} ${vh + 40} Z`;
    groundFillPath.setAttribute('d', fillD);
    groundAoPath.setAttribute('d', aoD);
    groundCapShadowPath.setAttribute('d', capShadowD);
    groundCapPath.setAttribute('d', capD);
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

  function buildNpcHumanSvg(type) {
    if (type === 'rest') {
      return `
        <svg class="npc-human" viewBox="0 0 120 200" aria-hidden="true">
          <g class="npc-human__body">
            <!-- scarf tail -->
            <path d="M52 96 C38 106, 26 116, 22 132 C30 132, 38 124, 52 110 Z" fill="var(--npc-scarf, #d99b66)"/>
            <!-- seated pants & boots -->
            <path d="M46 144 C46 138, 72 138, 78 148 L96 168 L84 182 L64 166 L48 168 Z" fill="var(--npc-pants, #4b5563)"/>
            <ellipse cx="90" cy="182" rx="13" ry="7" fill="#3a2f2a"/>
            <ellipse cx="76" cy="184" rx="12" ry="6.5" fill="#463932"/>
            <!-- coat torso -->
            <path d="M44 98 C44 88, 76 88, 78 104 L82 146 C68 156, 48 154, 40 144 Z" fill="var(--npc-coat, #6d8b9c)"/>
            <path d="M58 100 L60 150" stroke="rgba(255,255,255,0.28)" stroke-width="2" stroke-linecap="round"/>
            <!-- relaxed resting arm -->
            <path d="M64 112 C74 124, 80 136, 86 148" fill="none" stroke="var(--npc-coat, #6d8b9c)" stroke-width="11" stroke-linecap="round"/>
            <circle cx="88" cy="150" r="6" fill="#f3cfb2"/>
            <!-- scarf collar -->
            <path d="M44 92 C48 84, 72 84, 76 92 C78 100, 44 102, 44 92 Z" fill="var(--npc-scarf, #d99b66)"/>
            <!-- head & face -->
            <circle cx="60" cy="68" r="21" fill="#f3cfb2"/>
            <path d="M39 66 C39 48, 52 42, 63 43 C77 44, 83 54, 81 68 C75 58, 66 55, 56 56 C48 57, 44 62, 39 66 Z" fill="var(--npc-hair, #4a3b32)"/>
            <path d="M63 70 Q67 73 71 70" fill="none" stroke="#4a3b32" stroke-width="2" stroke-linecap="round"/>
            <ellipse cx="69" cy="76" rx="4" ry="2.2" fill="rgba(229,138,125,0.45)"/>
            <path d="M60 80 Q65 83 69 80" fill="none" stroke="#6f4e42" stroke-width="1.8" stroke-linecap="round"/>
          </g>
        </svg>
      `;
    }

    const isGuide = type === 'guide';
    const isOutlook = type === 'outlook';
    const headTilt = isOutlook ? -5 : 0;
    const staffMarkup = isGuide
      ? `<path d="M92 86 L88 190" stroke="#7c5c43" stroke-width="4.5" stroke-linecap="round"/>
         <circle cx="92" cy="86" r="4" fill="var(--npc-scarf, #d99b66)"/>`
      : '';
    const bagMarkup = isOutlook
      ? `<rect x="35" y="102" width="14" height="32" rx="6" fill="var(--npc-scarf, #d99b66)" opacity="0.85"/>`
      : '';

    return `
      <svg class="npc-human" viewBox="0 0 120 200" aria-hidden="true">
        <g class="npc-human__body">
          ${staffMarkup}
          ${bagMarkup}
          <!-- scarf tail -->
          <path d="M52 84 C38 96, 26 112, 24 128 C34 126, 44 112, 54 96 Z" fill="var(--npc-scarf, #d99b66)"/>
          <!-- legs & boots -->
          <rect x="46" y="138" width="12" height="44" rx="5" fill="var(--npc-pants, #4b5563)"/>
          <rect x="62" y="138" width="12" height="44" rx="5" fill="var(--npc-pants, #4b5563)"/>
          <ellipse cx="52" cy="186" rx="11" ry="6.5" fill="#3a2f2a"/>
          <ellipse cx="70" cy="186" rx="12" ry="6.5" fill="#463932"/>
          <!-- coat body -->
          <path d="M40 84 C42 74, 78 74, 80 84 L86 144 C70 150, 50 150, 34 144 Z" fill="var(--npc-coat, #6d8b9c)"/>
          <path d="M60 82 L60 146" stroke="rgba(255,255,255,0.28)" stroke-width="2" stroke-linecap="round"/>
          <!-- arm -->
          <path d="${isGuide ? 'M76 92 C86 98, 90 108, 92 120' : 'M74 92 C80 106, 80 120, 76 130'}" fill="none" stroke="var(--npc-coat, #6d8b9c)" stroke-width="10" stroke-linecap="round"/>
          <circle cx="${isGuide ? 92 : 76}" cy="${isGuide ? 122 : 132}" r="5.5" fill="#f3cfb2"/>
          <!-- scarf collar -->
          <path d="M42 78 C46 70, 74 70, 78 78 C80 86, 42 88, 42 78 Z" fill="var(--npc-scarf, #d99b66)"/>
          <!-- head & hair -->
          <g transform="rotate(${headTilt} 60 56)">
            <circle cx="60" cy="54" r="21" fill="#f3cfb2"/>
            <path d="M39 52 C39 34, 52 28, 63 29 C77 30, 83 40, 81 54 C75 44, 66 41, 56 42 C48 43, 44 48, 39 52 Z" fill="var(--npc-hair, #4a3b32)"/>
            <circle cx="68" cy="55" r="2.3" fill="#4a3b32"/>
            <ellipse cx="69" cy="62" rx="3.8" ry="2" fill="rgba(229,138,125,0.45)"/>
            <path d="M61 66 Q65 69 70 66" fill="none" stroke="#6f4e42" stroke-width="1.8" stroke-linecap="round"/>
          </g>
        </g>
      </svg>
    `;
  }

  function createNpcEl(npc, biome) {
    const wrap = document.createElement('div');
    wrap.className = `npc-wrap npc-wrap--${npc.type}`;

    const ao = document.createElement('div');
    ao.className = 'npc-ao';
    wrap.appendChild(ao);

    wrap.insertAdjacentHTML('beforeend', buildNpcHumanSvg(npc.type));
    const human = wrap.querySelector('.npc-human');
    if (human && npc.facing === -1) human.style.transform = 'scaleX(-1)';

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

  function isCompactLandscape() {
    const h = state.viewportH || window.innerHeight;
    return h <= 520;
  }

  function isCompactBubbleViewport() {
    const w = state.viewportW || window.innerWidth;
    const h = state.viewportH || window.innerHeight;
    return w <= 900 || h <= 520;
  }

  function getSafeAreaInsets() {
    const probe = document.createElement('div');
    probe.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px);';
    document.body.appendChild(probe);
    const cs = getComputedStyle(probe);
    const insets = {
      top: parseFloat(cs.paddingTop) || 0,
      right: parseFloat(cs.paddingRight) || 0,
      bottom: parseFloat(cs.paddingBottom) || 0,
      left: parseFloat(cs.paddingLeft) || 0,
    };
    probe.remove();
    return insets;
  }

  let cachedSafeInsets = { top: 0, right: 0, bottom: 0, left: 0 };

  function getGroundOffsetPx() {
    const h = state.viewportH || window.innerHeight;
    const w = state.viewportW || window.innerWidth;
    if (h <= 360) return 58;
    if (h <= 520) return 68;
    return w <= 760 ? 92 : 112;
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
    contextPool = null,
    contextKey = null,
    contextIndex = 0,
    worldX,
    worldY = 120,
    variant = 'default',
    durationMs = BUBBLE_DURATION_MS,
    cooldownMs = 15000,
    followPlayer = false,
    sourceEl = null,
    force = false,
  }) {
    if (!state.textBoxesEnabled) return false;

    const now = performance.now();
    if (!force && id) {
      const until = speakerCooldowns.get(id) || 0;
      if (now < until) return false;
    }

    if (!force && now - lastBubbleAt < GLOBAL_BUBBLE_COOLDOWN_MS) {
      return false;
    }

    const refX = followPlayer ? state.worldX : worldX;
    if (
      !force &&
      variant !== 'ambient' &&
      lastBubbleWorldX !== null &&
      typeof refX === 'number' &&
      Math.abs(wrappedDelta(refX, lastBubbleWorldX)) < GLOBAL_BUBBLE_MIN_DIST
    ) {
      return false;
    }

    // Keep text sparse: show at most 1 gentle bubble at a time across viewports
    const maxBubbles = 1;
    const minWorldGap = isCompactBubbleViewport() ? 560 : 520;
    if (!force && activeBubbles.length >= maxBubbles) {
      return false;
    }
    if (!force && activeBubbles.length > 0) {
      for (let i = 0; i < activeBubbles.length; i++) {
        const existing = activeBubbles[i];
        const exX = existing.followPlayer ? state.worldX : existing.worldX;
        if (Math.abs(wrappedDelta(refX, exX)) < minWorldGap) {
          return false;
        }
      }
    }
    if (force && activeBubbles.length > 0) {
      const refX = followPlayer ? state.worldX : worldX;
      for (let i = activeBubbles.length - 1; i >= 0; i--) {
        const existing = activeBubbles[i];
        const exX = existing.followPlayer ? state.worldX : existing.worldX;
        if (Math.abs(wrappedDelta(refX, exX)) < minWorldGap || activeBubbles.length >= maxBubbles) {
          removeBubbleAt(i);
        }
      }
    }

    const speakers = I18N[currentLang].dialogue.speakers;
    const speakerLabel = speakers[speakerKey] || '';
    let lineIndex = 0;
    let text = fixedText || '';
    if (!text && category) {
      const pool = I18N[currentLang].dialogue[category];
      lineIndex = Array.isArray(pool) && pool.length
        ? (speakerLineCounters.get(category) || 0) % pool.length
        : 0;
      text = pickDialogueLine(category);
    }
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
    lastBubbleAt = now;
    if (typeof refX === 'number') {
      lastBubbleWorldX = refX;
    }

    const entry = {
      id,
      speakerKey,
      category,
      contextKey,
      contextPool,
      contextIndex,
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
    const vh = state.viewportH || window.innerHeight;
    const vw = state.viewportW || window.innerWidth;
    const compactLand = isCompactLandscape();
    const safeLeft = cachedSafeInsets.left || 0;
    const safeRight = cachedSafeInsets.right || 0;
    const safeTop = cachedSafeInsets.top || 0;
    const topHudReserve = (compactLand ? 54 : (vw <= 760 ? 64 : 78)) + safeTop;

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
        const playerBubbleOffset = compactLand ? (vh <= 360 ? 116 : 132) : (vw <= 760 ? 158 : 194);
        bottomPx = groundPx + state.playerY + playerBubbleOffset;
      } else {
        const dx = wrappedDelta(b.worldX, camX);
        targetX = state.playerAnchorX + dx;
        const rawWorldY = compactLand ? Math.min(b.worldY, vh <= 360 ? 118 : 136) : b.worldY;
        bottomPx = groundPx + rawWorldY;
      }

      const halfW = (b.el.offsetWidth || (compactLand ? 240 : 260)) * 0.5;
      const bubbleH = b.el.offsetHeight || 58;
      const minX = safeLeft + halfW + 12;
      const maxX = Math.max(minX, vw - safeRight - halfW - 12);
      const clampedX = Math.max(minX, Math.min(maxX, targetX));
      const maxBottom = Math.max(groundPx + 48, vh - topHudReserve - bubbleH);
      const clampedBottom = Math.min(bottomPx, maxBottom);
      const tailOffsetPct = Math.max(16, Math.min(84, 50 + ((targetX - clampedX) / Math.max(1, halfW * 2)) * 100));
      b.el.style.left = `${clampedX}px`;
      b.el.style.bottom = `${clampedBottom}px`;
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
      } else if (b.contextPool && b.contextKey) {
        const list = I18N[currentLang][b.contextPool]?.[b.contextKey];
        if (Array.isArray(list) && list.length) {
          b.textEl.textContent = list[b.contextIndex % list.length];
        }
      } else if (b.category && Array.isArray(dict[b.category])) {
        const list = dict[b.category];
        b.textEl.textContent = list[b.lineIndex % list.length];
      }
    }
  }

  /* ---------- Initial Random Scene & Weather ---------- */
  function pickRandomItem(items) {
    return items[Math.floor(Math.random() * items.length)];
  }

  const initialBiome = pickRandomItem(BIOME_KEYS);
  const initialTime = pickRandomItem(TIME_KEYS);
  const initialWeather = pickRandomItem(WEATHER_KEYS);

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
    viewMode: '2d',
    autoBiomeTimer: 0,
    walkTimer: 0,
    walkFrame: 0,
    currentSprite: 'idle',
    squashTimer: 0,
    stumbleTimer: 0,
    thornCooldown: 0,
    textBoxesEnabled: true,
    ambientWhisperTimer: 22,
    whisperTurn: 0,
    elapsed: 0,
    activeBiome: initialBiome,
    activeWeather: initialWeather,
    manualMood: null,
    currentEmotion: 'calm',
    currentMoodReason: 'sceneCalm',
    emotionOverride: null,
    lastAppliedEmotion: null,
    lastAppliedMoodReason: null,
    lastAppliedManualMood: undefined,
    activeSignIdx: -1,
    hasInteracted: false,
    viewportW: window.innerWidth,
    playerAnchorX: Math.round(window.innerWidth * 0.34),
  };

  document.body.dataset.biome = initialBiome;
  htmlEl.setAttribute('data-time', initialTime);
  htmlEl.setAttribute('data-weather', initialWeather);

  rebuildLevel(state.activeBiome);
  state.playerY = getBlockHeightAt(state.worldX, state.activeBiome);

  const keys = {
    left: false,
    right: false,
    shift: false,
  };

  const worldCanvasEl = document.getElementById('world-canvas');
  const worldCanvas3dEl = document.getElementById('world-canvas-3d');
  let canvasRenderer = null;
  let threeRenderer = null;
  const activeRenderer = () => (state.viewMode === '3d' && threeRenderer ? threeRenderer : canvasRenderer);

  function updateViewportMetrics() {
    cachedSafeInsets = getSafeAreaInsets();
    const stageRect = worldCanvasEl && worldCanvasEl.parentElement
      ? worldCanvasEl.parentElement.getBoundingClientRect()
      : null;
    const w = Math.max(
      Math.round(stageRect ? stageRect.width : 0),
      window.innerWidth || 0,
      document.documentElement.clientWidth || 0
    );
    const h = Math.max(
      Math.round(stageRect ? stageRect.height : 0),
      window.innerHeight || 0,
      document.documentElement.clientHeight || 0
    );
    state.viewportW = Math.max(1, w);
    state.viewportH = Math.max(1, h);
    state.playerAnchorX = Math.round(
      Math.max(72 + (cachedSafeInsets.left || 0), Math.min(state.viewportW * 0.34, 460))
    );
    state.playerWidth = playerWrap.offsetWidth || 104;
    if (canvasRenderer) {
      canvasRenderer.resize(state.viewportW, state.viewportH);
    }
    if (threeRenderer) {
      threeRenderer.resize(state.viewportW, state.viewportH);
    }
  }
  updateViewportMetrics();
  window.addEventListener('resize', updateViewportMetrics);
  window.addEventListener('orientationchange', () => {
    setTimeout(updateViewportMetrics, 60);
    setTimeout(updateViewportMetrics, 260);
  });
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', updateViewportMetrics);
  }

  const sharedRendererOpts = {
      worldWidth: WORLD_WIDTH,
      groundOffsetFn: getGroundOffsetPx,
      getBlockHeightAt,
      getSlopeAngleDeg,
      biomePropAssets: BIOME_PROP_ASSETS,
      biomeGroundAssets: BIOME_GROUND_ASSETS,
      critterAssets: CRITTER_FRAMES,
      playerAssets: {
        idle: 'assets/world/player-idle.png',
        'walk-1': 'assets/world/player-walk-1.png',
        'walk-2': 'assets/world/player-walk-2.png',
        jump: 'assets/world/player-jump.png',
        rest: 'assets/world/player-rest.png',
      },
      starAsset: 'assets/world/prop-star.png',
      signAsset: PROP_ASSETS.sign,
      onLightning: () => playThunderSfx(),
    };

  if (typeof window.createWorldCanvasRenderer === 'function' && worldCanvasEl) {
    canvasRenderer = window.createWorldCanvasRenderer(worldCanvasEl, sharedRendererOpts);
    if (canvasRenderer) {
      canvasRenderer.resize(state.viewportW, state.viewportH);
      htmlEl.classList.add('use-canvas');
    }
  }

  if (typeof window.createWorldThreeRenderer === 'function' && worldCanvas3dEl) {
    threeRenderer = window.createWorldThreeRenderer(worldCanvas3dEl, sharedRendererOpts);
    if (threeRenderer) {
      threeRenderer.resize(state.viewportW, state.viewportH);
      htmlEl.classList.add('use-three');
    } else if (state.viewMode === '3d') {
      state.viewMode = '2d';
    }
  } else if (state.viewMode === '3d') {
    state.viewMode = '2d';
  }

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

  /* ---------- Emotion Engine ---------- */
  function getEmotionLabel(emotion) {
    const keyMap = {
      calm: 'moodCalm',
      happy: 'moodHappy',
      sad: 'moodSad',
      angry: 'moodAngry',
      crying: 'moodCrying',
    };
    return t(keyMap[emotion] || 'moodCalm');
  }

  function getMoodReasonText(reasonKey) {
    const dict = I18N[currentLang].moodReason;
    if (dict && dict[reasonKey]) return dict[reasonKey];
    const fallback = I18N.en.moodReason;
    return (fallback && fallback[reasonKey]) || '';
  }

  function getSceneBaseEmotion() {
    const time = getActiveTime();
    const weather = state.activeWeather;
    const biome = state.activeBiome;
    if (weather === 'storm') {
      return { emotion: time === 'night' ? 'crying' : 'sad', reason: 'sceneThunder' };
    }
    if (biome === 'storm') {
      return { emotion: time === 'dawn' ? 'sad' : 'crying', reason: 'sceneStorm' };
    }
    if (biome === 'ruins') {
      return { emotion: time === 'night' ? 'crying' : 'sad', reason: 'sceneRuins' };
    }
    if (biome === 'gale') {
      return { emotion: time === 'sunset' ? 'angry' : 'sad', reason: 'sceneGale' };
    }
    if (weather === 'rain' && time === 'night') {
      return { emotion: 'crying', reason: 'sceneRainNight' };
    }
    if (weather === 'rain') {
      return { emotion: 'sad', reason: 'sceneRain' };
    }
    if (weather === 'mist' && (biome === 'snow' || time === 'night')) {
      return { emotion: 'sad', reason: 'sceneMist' };
    }
    if (weather === 'windy' && biome === 'desert') {
      return { emotion: 'angry', reason: 'sceneWindyDesert' };
    }
    if (weather === 'clear' && time === 'dawn' && (biome === 'meadow' || biome === 'autumn' || biome === 'coast' || biome === 'asia')) {
      return { emotion: 'happy', reason: 'sceneDawnHappy' };
    }
    if (weather === 'clear' && time === 'sunset' && (biome === 'meadow' || biome === 'coast')) {
      return { emotion: 'happy', reason: 'sceneSunsetHappy' };
    }
    return { emotion: 'calm', reason: 'sceneCalm' };
  }

  function setEmotionOverride(emotion, reasonKey, durationSec, queue = [], priority = 2) {
    if (!EMOTION_KEYS.includes(emotion)) return;
    if (state.manualMood) return;
    const current = state.emotionOverride;
    if (current && current.priority > priority) return;
    state.emotionOverride = {
      emotion,
      reason: reasonKey,
      remaining: Math.max(0.2, durationSec),
      priority,
      queue: Array.isArray(queue) ? queue.slice() : [],
    };
    syncEmotionState();
  }

  function triggerNpcHappyEmotion() {
    if (state.manualMood) return;
    const current = state.emotionOverride;
    if (
      current &&
      (current.emotion === 'angry' || current.emotion === 'crying' || current.reason === 'story')
    ) {
      return;
    }
    setEmotionOverride('happy', 'npc', 2.8, [], 1);
  }

  function computeActiveEmotion() {
    if (state.manualMood && EMOTION_KEYS.includes(state.manualMood)) {
      return { emotion: state.manualMood, reason: 'manual' };
    }
    if (state.emotionOverride) {
      return {
        emotion: state.emotionOverride.emotion,
        reason: state.emotionOverride.reason,
      };
    }
    if (state.resting) {
      return { emotion: 'calm', reason: 'rest' };
    }
    return getSceneBaseEmotion();
  }

  function updateMoodHud(emotion, reasonKey, force = false) {
    const activeChoice = state.manualMood || 'auto';
    if (
      !force &&
      state.lastAppliedEmotion === emotion &&
      state.lastAppliedMoodReason === reasonKey &&
      state.lastAppliedManualMood === activeChoice
    ) {
      return;
    }
    state.lastAppliedEmotion = emotion;
    state.lastAppliedMoodReason = reasonKey;
    state.lastAppliedManualMood = activeChoice;

    if (playerWrap) playerWrap.dataset.emotion = emotion;
    if (playerSpriteWrap) playerSpriteWrap.dataset.emotion = emotion;
    if (moodIconEl) moodIconEl.textContent = EMOTION_ICONS[emotion] || EMOTION_ICONS.calm;
    if (moodLabelEl) moodLabelEl.textContent = getEmotionLabel(emotion);
    if (moodReasonEl) moodReasonEl.textContent = getMoodReasonText(reasonKey);
    if (moodButtons && moodButtons.length) {
      moodButtons.forEach((btn) => {
        const isActive = btn.dataset.moodBtn === activeChoice;
        btn.classList.toggle('is-active', isActive);
        btn.setAttribute('aria-pressed', String(isActive));
      });
    }
  }

  function syncEmotionState(force = false) {
    const next = computeActiveEmotion();
    state.currentEmotion = next.emotion;
    state.currentMoodReason = next.reason;
    updateMoodHud(next.emotion, next.reason, force);
  }

  function stepEmotionOverride(dt) {
    const ov = state.emotionOverride;
    if (ov && !state.manualMood) {
      ov.remaining -= dt;
      if (ov.remaining <= 0) {
        if (ov.queue && ov.queue.length > 0) {
          const nextStep = ov.queue.shift();
          state.emotionOverride = {
            emotion: nextStep.emotion,
            reason: nextStep.reason,
            remaining: Math.max(0.2, nextStep.duration),
            priority: typeof nextStep.priority === 'number' ? nextStep.priority : ov.priority,
            queue: ov.queue,
          };
        } else {
          state.emotionOverride = null;
        }
      }
    }
    syncEmotionState();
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
      playRestChimeSfx();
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

  /* ---------- Scene Audio Player (21 Real Free Tracks, No Code-Generated Audio) ---------- */
  const AUDIO_VER = '20261231b';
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
    'forest-dawn': { title: 'Enchanted Journey', artist: 'Kevin MacLeod', src: `assets/audio/forest-dawn.mp3?v=${AUDIO_VER}` },
    'forest-sunset': { title: 'Ascending the Vale', artist: 'Kevin MacLeod', src: `assets/audio/forest-sunset.mp3?v=${AUDIO_VER}` },
    'forest-night': { title: 'Willow and the Light', artist: 'Kevin MacLeod', src: `assets/audio/forest-night.mp3?v=${AUDIO_VER}` },
    'coast-dawn': { title: 'Water Droplets on the River', artist: 'Kevin MacLeod', src: `assets/audio/coast-dawn.mp3?v=${AUDIO_VER}` },
    'coast-sunset': { title: 'Water Lily', artist: 'Kevin MacLeod', src: `assets/audio/coast-sunset.mp3?v=${AUDIO_VER}` },
    'coast-night': { title: 'With the Sea', artist: 'Kevin MacLeod', src: `assets/audio/coast-night.mp3?v=${AUDIO_VER}` },
    'asia-dawn': { title: 'Finding Movement', artist: 'Kevin MacLeod', src: `assets/audio/asia-dawn.mp3?v=${AUDIO_VER}` },
    'asia-sunset': { title: 'Ishikari Lore', artist: 'Kevin MacLeod', src: `assets/audio/asia-sunset.mp3?v=${AUDIO_VER}` },
    'asia-night': { title: 'Ripples', artist: 'Kevin MacLeod', src: `assets/audio/asia-night.mp3?v=${AUDIO_VER}` },
    'storm-dawn': { title: 'Thunderbird', artist: 'Kevin MacLeod', src: `assets/audio/desert-night.mp3?v=${AUDIO_VER}` },
    'storm-sunset': { title: 'Evening', artist: 'Kevin MacLeod', src: `assets/audio/autumn-sunset.mp3?v=${AUDIO_VER}` },
    'storm-night': { title: 'Night Vigil', artist: 'Kevin MacLeod', src: `assets/audio/snow-night.mp3?v=${AUDIO_VER}` },
    'ruins-dawn': { title: 'Gymnopedie No. 1', artist: 'Kevin MacLeod', src: `assets/audio/autumn-night.mp3?v=${AUDIO_VER}` },
    'ruins-sunset': { title: 'Eastern Thought', artist: 'Kevin MacLeod', src: `assets/audio/desert-sunset.mp3?v=${AUDIO_VER}` },
    'ruins-night': { title: 'At Rest', artist: 'Kevin MacLeod', src: `assets/audio/meadow-night.mp3?v=${AUDIO_VER}` },
    'gale-dawn': { title: 'Evening', artist: 'Kevin MacLeod', src: `assets/audio/autumn-sunset.mp3?v=${AUDIO_VER}` },
    'gale-sunset': { title: 'Thunderbird', artist: 'Kevin MacLeod', src: `assets/audio/desert-night.mp3?v=${AUDIO_VER}` },
    'gale-night': { title: 'Night Vigil', artist: 'Kevin MacLeod', src: `assets/audio/snow-night.mp3?v=${AUDIO_VER}` },
  };

  const audioSceneLabelEl = document.getElementById('audio-scene-label');
  const audioTrackTitleEl = document.getElementById('audio-track-title');
  const audioTrackMetaEl = document.getElementById('audio-track-meta');
  const volMusicInput = document.getElementById('vol-music');
  const valMusicOutput = document.getElementById('val-music');
  const volSfxInput = document.getElementById('vol-sfx');
  const valSfxOutput = document.getElementById('val-sfx');
  const AUDIO_VOLUME_STORAGE_KEY = 'peacefulWalkAudioVolumes';

  function readSavedAudioVolumes() {
    try {
      const saved = JSON.parse(window.localStorage.getItem(AUDIO_VOLUME_STORAGE_KEY) || 'null');
      const normalize = (value, fallback) => Number.isFinite(value) ? Math.max(0, Math.min(100, value)) / 100 : fallback;
      return {
        music: normalize(saved?.music, 0.45),
        sfx: normalize(saved?.sfx, 0.50),
      };
    } catch (_) {
      return { music: 0.45, sfx: 0.50 };
    }
  }

  function saveAudioVolumes() {
    try {
      window.localStorage.setItem(AUDIO_VOLUME_STORAGE_KEY, JSON.stringify({
        music: Math.round(audio.volume * 100),
        sfx: Math.round(audio.sfxVolume * 100),
      }));
    } catch (_) {
      // Audio controls remain usable when storage is unavailable.
    }
  }

  const savedAudioVolumes = readSavedAudioVolumes();

  const SFX_VER = '20261231b';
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
    forest: [`assets/sfx/step-forest-1.mp3?v=${SFX_VER}`, `assets/sfx/step-forest-2.mp3?v=${SFX_VER}`],
    coast: [`assets/sfx/step-coast-1.mp3?v=${SFX_VER}`, `assets/sfx/step-coast-2.mp3?v=${SFX_VER}`],
    asia: [`assets/sfx/step-asia-1.mp3?v=${SFX_VER}`, `assets/sfx/step-asia-2.mp3?v=${SFX_VER}`],
    storm: [`assets/sfx/step-storm-1.mp3?v=${SFX_VER}`, `assets/sfx/step-storm-2.mp3?v=${SFX_VER}`],
    ruins: [`assets/sfx/step-storm-1.mp3?v=${SFX_VER}`, `assets/sfx/step-storm-2.mp3?v=${SFX_VER}`],
    gale: [`assets/sfx/step-desert-1.mp3?v=${SFX_VER}`, `assets/sfx/step-desert-2.mp3?v=${SFX_VER}`],
  };
  const WEATHER_AUDIO_FILES = {
    rain: `assets/sfx/weather/rain.mp3?v=${SFX_VER}`,
    windy: `assets/sfx/weather/wind.mp3?v=${SFX_VER}`,
    mist: `assets/sfx/weather/mist.mp3?v=${SFX_VER}`,
    storm: `assets/sfx/weather/storm.mp3?v=${SFX_VER}`,
  };
  const THUNDER_FILES = [
    `assets/sfx/thunder-1.mp3?v=${SFX_VER}`,
    `assets/sfx/thunder-2.mp3?v=${SFX_VER}`,
  ];
  const TRANSITION_BREEZE_FILE = `assets/sfx/transition-breeze.mp3?v=${SFX_VER}`;
  const REST_CHIME_FILE = `assets/sfx/rest-chime.mp3?v=${SFX_VER}`;
  const WILDLIFE_FILES = {
    owl: `assets/sfx/wildlife-owl.mp3?v=${SFX_VER}`,
    bamboo: `assets/sfx/wildlife-bamboo.mp3?v=${SFX_VER}`,
    wave: `assets/sfx/wildlife-wave.mp3?v=${SFX_VER}`,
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
    volume: savedAudioVolumes.music,
    sfxVolume: savedAudioVolumes.sfx,
    currentKey: null,
    currentWeatherKey: null,
    activeDeck: null,
    activeAmbDeck: null,
    activeWeatherDeck: null,
    fadeRaf: null,
    wildlifeTimer: 16,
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

  let thunderIdx = 0;
  function playThunderSfx() {
    const src = THUNDER_FILES[thunderIdx % THUNDER_FILES.length];
    thunderIdx += 1;
    const rate = 0.94 + Math.random() * 0.12;
    playOneShot(src, 0.56, rate);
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
      forest: 'biomeForest',
      coast: 'biomeCoast',
      asia: 'biomeAsia',
      storm: 'biomeStorm',
      ruins: 'biomeRuins',
      gale: 'biomeGale',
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

  function getWeatherLabel(weather = state.activeWeather) {
    const keyMap = {
      clear: 'weatherClear',
      rain: 'weatherRain',
      windy: 'weatherWindy',
      mist: 'weatherMist',
      storm: 'weatherStorm',
    };
    return t(keyMap[weather] || 'weatherClear');
  }

  /* ---------- Contextual Quote & Short Story Helpers ---------- */
  function showContextualWhisper(preferredMode = null, force = false) {
    const modes = ['weather', 'time', 'biome', 'ambient'];
    const mode = preferredMode || modes[state.whisperTurn % modes.length];
    state.whisperTurn += 1;

    if (mode === 'weather') {
      const w = state.activeWeather;
      const list = I18N[currentLang].weatherQuotes?.[w] || [];
      if (list.length) {
        const cKey = `weather-${w}`;
        const idx = speakerLineCounters.get(cKey) || 0;
        speakerLineCounters.set(cKey, idx + 1);
        return showSpeechBubble({
          id: `ctx-weather-${w}`,
          speakerKey: 'weather',
          fixedText: list[idx % list.length],
          contextPool: 'weatherQuotes',
          contextKey: w,
          contextIndex: idx % list.length,
          variant: 'ambient',
          followPlayer: true,
          durationMs: 5400,
          cooldownMs: 7000,
          force,
        });
      }
    }

    if (mode === 'time') {
      const tm = getActiveTime();
      const list = I18N[currentLang].timeQuotes?.[tm] || [];
      if (list.length) {
        const cKey = `time-${tm}`;
        const idx = speakerLineCounters.get(cKey) || 0;
        speakerLineCounters.set(cKey, idx + 1);
        return showSpeechBubble({
          id: `ctx-time-${tm}`,
          speakerKey: 'time',
          fixedText: list[idx % list.length],
          contextPool: 'timeQuotes',
          contextKey: tm,
          contextIndex: idx % list.length,
          variant: 'ambient',
          followPlayer: true,
          durationMs: 5400,
          cooldownMs: 7000,
          force,
        });
      }
    }

    if (mode === 'biome') {
      const b = state.activeBiome;
      const list = I18N[currentLang].signposts?.[b] || [];
      if (list.length) {
        const cKey = `biome-${b}`;
        const idx = speakerLineCounters.get(cKey) || 0;
        speakerLineCounters.set(cKey, idx + 1);
        return showSpeechBubble({
          id: `ctx-biome-${b}`,
          speakerKey: 'biome',
          fixedText: list[idx % list.length],
          contextPool: 'signposts',
          contextKey: b,
          contextIndex: idx % list.length,
          variant: 'ambient',
          followPlayer: true,
          durationMs: 5400,
          cooldownMs: 7000,
          force,
        });
      }
    }

    return showSpeechBubble({
      id: 'ambient-whisper',
      speakerKey: 'ambient',
      category: 'ambient',
      variant: 'ambient',
      followPlayer: true,
      durationMs: 5200,
      cooldownMs: 8000,
      force,
    });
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

  function targetWeatherVolume() {
    if (audio.muted) return 0;
    const w = state.activeWeather;
    const base = w === 'storm' ? 0.68 : w === 'rain' ? 0.56 : w === 'windy' ? 0.48 : w === 'mist' ? 0.34 : 0;
    return Math.max(0, Math.min(1, base * audio.sfxVolume));
  }

  function syncWeatherAudio() {
    const w = state.activeWeather;
    const src = WEATHER_AUDIO_FILES[w] || null;
    if (audio.currentWeatherKey === (src ? w : null)) {
      if (audio.activeWeatherDeck) {
        audio.activeWeatherDeck.volume = targetWeatherVolume();
        if (audio.unlocked && !audio.muted && audio.activeWeatherDeck.paused) {
          audio.activeWeatherDeck.play().catch(() => {});
        }
      }
      return;
    }
    if (audio.activeWeatherDeck) {
      audio.activeWeatherDeck.pause();
      audio.activeWeatherDeck.src = '';
      audio.activeWeatherDeck = null;
    }
    audio.currentWeatherKey = src ? w : null;
    if (!src) return;
    const deck = createAudioDeck(src);
    deck.volume = targetWeatherVolume();
    audio.activeWeatherDeck = deck;
    if (audio.unlocked && !audio.muted) {
      deck.play().catch(() => {});
    }
  }

  function playTransitionBreezeSfx() {
    playOneShot(TRANSITION_BREEZE_FILE, 0.24, 1.0);
  }

  function playRestChimeSfx() {
    playOneShot(REST_CHIME_FILE, 0.22, getTimeProfile().rate);
  }

  function maybePlayWildlifeCue(dt) {
    if (!audio.unlocked || audio.muted || audio.sfxVolume <= 0) return;
    audio.wildlifeTimer -= dt;
    if (audio.wildlifeTimer > 0) return;
    audio.wildlifeTimer = 18 + Math.random() * 14;
    const biome = state.activeBiome;
    const time = getActiveTime();
    if (biome === 'coast') {
      playOneShot(WILDLIFE_FILES.wave, 0.26, 0.96 + Math.random() * 0.08);
    } else if (biome === 'asia') {
      playOneShot(WILDLIFE_FILES.bamboo, 0.22, 0.97 + Math.random() * 0.06);
    } else if (time === 'night' && (biome === 'forest' || biome === 'snow' || biome === 'autumn')) {
      playOneShot(WILDLIFE_FILES.owl, 0.20, 0.96 + Math.random() * 0.08);
    }
  }

  function applyAudioVolume() {
    cancelAudioFade();
    if (audio.activeDeck) {
      audio.activeDeck.volume = targetMusicVolume();
    }
    if (audio.activeAmbDeck) {
      audio.activeAmbDeck.volume = targetAmbVolume();
    }
    if (audio.activeWeatherDeck) {
      audio.activeWeatherDeck.volume = targetWeatherVolume();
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
      syncWeatherAudio();
    }
  }

  /* ---------- Visual Effects ---------- */
  function spawnStarBurst(screenX, bottomY) {
    if (canvasRenderer) {
      const sy = (state.viewportH || window.innerHeight) - getGroundOffsetPx() - bottomY;
      canvasRenderer.spawnStarBurst(screenX, sy);
      return;
    }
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
    if (canvasRenderer) {
      canvasRenderer.spawnReleaseMotes(originX, originY, count);
      return;
    }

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
  let rafId = null;
  let lastParallaxCamX = -Infinity;
  let lastCloudRidgeX = -Infinity;

  function setEntityTransform(item, sx, width, transformStr) {
    const pad = 160;
    const isOff = sx + width < -pad || sx > state.viewportW + pad;
    if (isOff) {
      if (!item._offscreen) {
        item._offscreen = true;
        item.el.style.transform = transformStr;
      }
      return false;
    }
    item._offscreen = false;
    item.el.style.transform = transformStr;
    return true;
  }

  function tick(now) {
    rafId = null;
    if (document.hidden) return;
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

    // 1c. Gentle auto-cycle time of day (dawn -> sunset -> night), then next landscape, with random weather
    if (state.autoWalk && !state.resting && !keys.left && !keys.right) {
      state.autoBiomeTimer += dt;
      if (state.autoBiomeTimer >= AUTO_BIOME_INTERVAL) {
        state.autoBiomeTimer = 0;
        const currentTimeIdx = TIME_KEYS.indexOf(getActiveTime());
        const nextWeather = pickRandomWeather();
        if (currentTimeIdx < TIME_KEYS.length - 1) {
          setActiveTime(TIME_KEYS[currentTimeIdx + 1], { withTransition: true });
          setActiveWeather(nextWeather, { announce: false });
        } else {
          const nextIdx = (BIOME_KEYS.indexOf(state.activeBiome) + 1) % BIOME_KEYS.length;
          setActiveBiome(BIOME_KEYS[nextIdx], {
            withTransition: true,
            nextTime: TIME_KEYS[0],
            nextWeather,
          });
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
    stepEmotionOverride(dt);

    // 3. Player sprite selection
    if (!state.grounded) {
      setSprite('jump');
    } else if (state.resting) {
      setSprite('rest');
    } else if (Math.abs(state.vx) > 18) {
      // Advance each alternating foot pose in proportion to world speed so the
      // feet cover roughly the same ground distance at walking and jogging pace.
      const cyclePeriod = Math.max(0.085, Math.min(0.24, 34 / Math.abs(state.vx)));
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

    // 4. Multi-Layer Parallax Backgrounds (DOM fallback only when Canvas is inactive)
    const camX = state.worldX;
    if (!canvasRenderer) {
      const ridgeDrift = REDUCED_MOTION ? 0 : state.elapsed * 3.2;
      const ridgeX = -(camX * 0.06 + ridgeDrift);
      if (Math.abs(ridgeX - lastCloudRidgeX) >= 0.4) {
        lastCloudRidgeX = ridgeX;
        bgCloudRidge.style.backgroundPositionX = `${ridgeX.toFixed(1)}px`;
      }
      if (Math.abs(camX - lastParallaxCamX) >= 0.25) {
        lastParallaxCamX = camX;
        bgBiomeFar.style.backgroundPositionX = `${(-camX * 0.14).toFixed(1)}px`;
        bgMountains.style.backgroundPositionX = `${(-camX * 0.12).toFixed(1)}px`;
        bgHillsLarge.style.backgroundPositionX = `${(-camX * 0.22).toFixed(1)}px`;
        bgForest.style.backgroundPositionX = `${(-camX * 0.29).toFixed(1)}px`;
        hillsLayer.style.backgroundPositionX = `${(-camX * 0.36).toFixed(1)}px`;
      }
      renderCurvedGround(camX);

      // 5. Drifting Fluffy Clouds (speed reacts gently to weather)
      const cloudSpeedMult =
        state.activeWeather === 'windy'
          ? 1.95
          : state.activeWeather === 'rain'
            ? 1.25
            : state.activeWeather === 'mist'
              ? 0.55
              : 1.0;
      const cloudSpan = Math.max(state.viewportW + 420, 1800);
      for (let i = 0; i < cloudEls.length; i++) {
        const c = cloudEls[i];
        const driftOffset = REDUCED_MOTION ? 0 : state.elapsed * c.drift * cloudSpeedMult;
        const sx = mod(c.x - camX * 0.08 - driftOffset, cloudSpan) - 210;
        c.el.style.transform = `translate3d(${sx}px, 0, 0)`;
      }

      // 6. Far Trees (0.64x depth parallax, culled off-screen)
      const farCam = mod(camX * 0.64, WORLD_WIDTH);
      for (let i = 0; i < farTreeEls.length; i++) {
        const t = farTreeEls[i];
        const dx = wrappedDelta(t.x, farCam);
        const sx = state.playerAnchorX + dx - t.w * 0.5;
        setEntityTransform(t, sx, t.w, `translate3d(${sx.toFixed(1)}px, 0, 0)`);
      }

      // 7. Ground Props (trees, bushes, flowers) seated flush on terrain terraces
      for (let i = 0; i < midPropEls.length; i++) {
        const p = midPropEls[i];
        const dx = wrappedDelta(p.x, camX);
        const sx = state.playerAnchorX + dx - p.w * 0.5;
        if (sx + p.w < -160 || sx > state.viewportW + 160) {
          if (!p._offscreen) {
            p._offscreen = true;
            const py = getBlockHeightAt(p.x, state.activeBiome);
            p.el.style.transform = `translate3d(${sx.toFixed(1)}px, ${-py}px, 0)`;
          }
          continue;
        }
        p._offscreen = false;
        const py = getBlockHeightAt(p.x, state.activeBiome);
        p.el.style.transform = `translate3d(${sx.toFixed(1)}px, ${-py}px, 0)`;
      }

      // 7b. Elevated Terrain Blocks & One-Way Ledges
      for (let i = 0; i < levelBlocks.length; i++) {
        const b = levelBlocks[i];
        const dx = wrappedDelta(b.x + b.w * 0.5, camX);
        const sx = state.playerAnchorX + dx - b.w * 0.5;
        setEntityTransform(b, sx, b.w, `translate3d(${sx.toFixed(1)}px, 0, 0)`);
      }

      for (let i = 0; i < levelLedges.length; i++) {
        const l = levelLedges[i];
        const dx = wrappedDelta(l.x + l.w * 0.5, camX);
        const sx = state.playerAnchorX + dx - l.w * 0.5;
        setEntityTransform(l, sx, l.w, `translate3d(${sx.toFixed(1)}px, ${-(l.y - 28)}px, 0)`);
      }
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
          setEmotionOverride(
            'angry',
            'thornAngry',
            1.5,
            [{ emotion: 'crying', reason: 'thornCry', duration: 2.4, priority: 3 }],
            3
          );
          showSpeechBubble({
            id: `thorn-${state.activeBiome}-${i}`,
            speakerKey: 'thorn',
            category: 'thorn',
            variant: 'thorn',
            followPlayer: true,
            durationMs: 4200,
            cooldownMs: 12000,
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
        const showedNpc = showSpeechBubble({
          id: `npc-${npc.id}`,
          speakerKey: npc.type,
          category: npc.type,
          worldX: npc.x,
          worldY: npc.baseY + (npc.type === 'rest' ? 124 : 186),
          durationMs: 5200,
          cooldownMs: 42000,
          sourceEl: npc.el,
        });
        if (showedNpc) triggerNpcHappyEmotion();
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
          worldY: signBaseY + 190,
          durationMs: 5000,
          cooldownMs: 36000,
          sourceEl: signEls[closestIdx].el,
        });
      }
    }

    // 9. Peaceful Moving Critters (visible in meadow & autumn)
    const crittersVisible = state.activeBiome === 'meadow' || state.activeBiome === 'autumn';

    // 9a. Snails gliding slowly across grass (sprite naturally faces left)
    for (let i = 0; i < snailEls.length; i++) {
      const s = snailEls[i];
      {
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
        const showedSnail = showSpeechBubble({
          id: `snail-${i}`,
          speakerKey: 'snail',
          category: 'snail',
          worldX: s.x,
          worldY: baseY + 56,
          durationMs: 4600,
          cooldownMs: 45000,
          sourceEl: s.wrap,
        });
        if (showedSnail) triggerNpcHappyEmotion();
      }
    }

    // 9b. Bees fluttering gently near mushrooms/bushes (sprite naturally faces left)
    for (let i = 0; i < beeEls.length; i++) {
      const b = beeEls[i];
      let by = b.baseY;
      {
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
        const showedBee = showSpeechBubble({
          id: `bee-${i}`,
          speakerKey: 'bee',
          category: 'bee',
          worldX: b.x,
          worldY: totalY + 42,
          durationMs: 4400,
          cooldownMs: 45000,
          sourceEl: b.wrap,
        });
        if (showedBee) triggerNpcHappyEmotion();
      }
    }

    // 9c. Calm frogs resting with occasional cute tiny hop
    for (let i = 0; i < frogEls.length; i++) {
      const f = frogEls[i];
      {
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
        const showedFrog = showSpeechBubble({
          id: `frog-${i}`,
          speakerKey: 'frog',
          category: 'frog',
          worldX: f.x,
          worldY: baseY + f.y + 56,
          durationMs: 4600,
          cooldownMs: 45000,
          sourceEl: f.wrap,
        });
        if (showedFrog) triggerNpcHappyEmotion();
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
          setEmotionOverride('happy', 'star', 4.0, [], 2);
        }
      }
    }

    // 10b. Occasional calm contextual whisper (weather × time × biome) while wandering
    maybePlayWildlifeCue(dt);
    state.ambientWhisperTimer -= dt;
    if (state.ambientWhisperTimer <= 0) {
      if (activeBubbles.length === 0) {
        showContextualWhisper();
      }
      state.ambientWhisperTimer =
        AMBIENT_WHISPER_MIN + Math.random() * (AMBIENT_WHISPER_MAX - AMBIENT_WHISPER_MIN);
    }

    // 10c. Update positions & expiry of active in-world speech bubbles
    updateBubbles(now, camX);

    // 11. Render Player + Dynamic AO Contact Shadow
    const playerWidth = state.playerWidth || 104;
    let scaleX = 1;
    let scaleY = 1;
    if (state.squashTimer > 0 && !REDUCED_MOTION) {
      const p = state.squashTimer / 0.14;
      scaleX = 1 + 0.12 * p;
      scaleY = 1 - 0.1 * p;
    }

    const playerSlopeDeg = state.grounded ? getSlopeAngleDeg(state.worldX, state.activeBiome) * 0.55 : 0;
    const shadowBaseY = findSupportSurface(state.worldX, state.playerY + 4, -1, state.activeBiome);
    const shadowSlopeDeg = getSlopeAngleDeg(state.worldX, state.activeBiome);
    const heightAboveShadow = Math.max(0, state.playerY - shadowBaseY);
    const shadowScale = Math.max(0.38, 1 - heightAboveShadow / 180);
    const shadowAlpha = Math.max(0.14, 0.96 - heightAboveShadow / 160);

    const activeR = activeRenderer();
    if (activeR) {
      activeR.render({
        dt,
        elapsed: state.elapsed,
        biome: state.activeBiome,
        time: getActiveTime(),
        weather: state.activeWeather,
        viewMode: state.viewMode,
        playerVx: state.vx,
        softComfort: htmlEl.dataset.soft === 'true',
        reducedMotion: REDUCED_MOTION,
        camX,
        anchorX: state.playerAnchorX,
        clouds: cloudEls,
        farTrees: farTreeEls,
        midProps: midPropEls,
        ledges: levelLedges,
        thorns: levelThorns,
        npcs: levelNpcs,
        signposts: signEls,
        snails: snailEls,
        bees: beeEls,
        frogs: frogEls,
        stars: starEls,
        player: {
          y: state.playerY,
          facing: state.facing,
          sprite: state.currentSprite || 'idle',
          emotion: state.currentEmotion || 'calm',
          resting: state.resting,
          slopeDeg: playerSlopeDeg,
          scaleX,
          scaleY,
          shadowBaseY,
          shadowSlopeDeg,
        },
        activeSignIdx: state.activeSignIdx,
      });
    } else {
      playerWrap.style.transform = `translate3d(${state.playerAnchorX - playerWidth * 0.5}px, ${-state.playerY}px, 0) rotate(${playerSlopeDeg.toFixed(1)}deg) scale(${scaleX}, ${scaleY})`;
      playerFlip.style.transform = `scaleX(${state.facing})`;
      playerWrap.classList.toggle('is-resting', state.resting);
      playerWrap.classList.toggle('is-stumbling', state.stumbleTimer > 0);
      playerShadow.style.transform = `translate3d(${state.playerAnchorX - 32}px, ${-shadowBaseY}px, 0) rotate(${shadowSlopeDeg.toFixed(1)}deg) scaleX(${shadowScale})`;
      playerShadow.style.opacity = String(shadowAlpha);
    }

    rafId = requestAnimationFrame(tick);
  }

  function startLoop() {
    if (rafId !== null || document.hidden) return;
    lastTime = performance.now();
    rafId = requestAnimationFrame(tick);
  }

  document.addEventListener('visibilitychange', () => {
    const hidden = document.hidden;
    document.documentElement.classList.toggle('is-tab-hidden', hidden);
    if (hidden) {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    } else {
      lastGroundKey = '';
      lastParallaxCamX = -Infinity;
      startLoop();
    }
  });

  startLoop();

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
  const weatherButtons = document.querySelectorAll('[data-weather-btn]');
  if (biomeCountBadge) biomeCountBadge.textContent = String(biomeButtons.length);
  if (weatherCountBadge) weatherCountBadge.textContent = String(weatherButtons.length);

  function syncDockTriggerIcon(targetEl, activeBtn) {
    if (!targetEl || !activeBtn) return;
    const svg = activeBtn.querySelector('svg');
    if (svg) {
      targetEl.innerHTML = svg.outerHTML;
    }
  }

  function syncDockTriggers() {
    const activeBiomeBtn = Array.from(biomeButtons).find((b) => b.dataset.biomeBtn === state.activeBiome);
    const activeWeatherBtn = Array.from(weatherButtons).find((b) => b.dataset.weatherBtn === state.activeWeather);
    syncDockTriggerIcon(dockBiomeIcon, activeBiomeBtn);
    syncDockTriggerIcon(dockWeatherIcon, activeWeatherBtn);
    if (dockBiomeLabel) dockBiomeLabel.textContent = getBiomeLabel(state.activeBiome);
    if (dockWeatherLabel) dockWeatherLabel.textContent = getWeatherLabel(state.activeWeather);
    const isStormBiome = STORM_BIOMES.has(state.activeBiome);
    const isStormWeather = state.activeWeather === 'storm';
    const dockBiomeDot = document.getElementById('dock-biome-dot');
    const dockWeatherDot = document.getElementById('dock-weather-dot');
    const dockBiomeBtn = document.getElementById('btn-biome');
    const dockWeatherBtn = document.getElementById('btn-weather');
    if (dockBiomeDot) dockBiomeDot.hidden = !isStormBiome;
    if (dockWeatherDot) dockWeatherDot.hidden = !isStormWeather;
    if (dockBiomeBtn) dockBiomeBtn.classList.toggle('is-storm-active', isStormBiome);
    if (dockWeatherBtn) dockWeatherBtn.classList.toggle('is-storm-active', isStormWeather);
  }
  const storyContextPill = document.getElementById('story-context-pill');
  const storyHeadingEl = document.getElementById('story-heading');
  const storyBodyEl = document.getElementById('story-body');
  const storySourceEl = document.getElementById('story-source');
  const btnStoryNext = document.getElementById('btn-story-next');
  let storyIndex = 0;

  function getContextualStories() {
    const stories = I18N[currentLang].stories;
    const pool = [];
    (stories.weather?.[state.activeWeather] || []).forEach((s) => {
      pool.push({ ...s, tagKey: 'storyTagWeather' });
    });
    (stories.time?.[getActiveTime()] || []).forEach((s) => {
      pool.push({ ...s, tagKey: 'storyTagTime' });
    });
    (stories.biome?.[state.activeBiome] || []).forEach((s) => {
      pool.push({ ...s, tagKey: 'storyTagBiome' });
    });
    return pool;
  }

  function renderCurrentStory({ applyEmotion = false } = {}) {
    const pool = getContextualStories();
    if (!pool.length) return;
    const item = pool[storyIndex % pool.length];
    if (storyContextPill) {
      storyContextPill.textContent = `${getBiomeLabel(state.activeBiome)} · ${getTimeLabel(getActiveTime())} · ${getWeatherLabel(state.activeWeather)}`;
    }
    if (storyHeadingEl) storyHeadingEl.textContent = item.title;
    if (storyBodyEl) storyBodyEl.textContent = item.body;
    if (storySourceEl) storySourceEl.textContent = t(item.tagKey);
    if (applyEmotion && item.emotion && EMOTION_KEYS.includes(item.emotion)) {
      setEmotionOverride(item.emotion, 'story', 9.0, [], 2);
    }
  }

  function pickRandomWeather() {
    const candidates = WEATHER_KEYS.filter((w) => w !== state.activeWeather);
    const pool = candidates.length ? candidates : WEATHER_KEYS;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function setActiveWeather(weather, { announce = true } = {}) {
    if (!WEATHER_KEYS.includes(weather)) return;
    state.activeWeather = weather;
    htmlEl.setAttribute('data-weather', weather);
    weatherButtons.forEach((b) => {
      const active = b.dataset.weatherBtn === weather;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', String(active));
    });
    syncDockTriggers();
    storyIndex = 0;
    if (panelStory && !panelStory.hidden) renderCurrentStory();
    syncWeatherAudio();
    if (announce) {
      state.ambientWhisperTimer = AMBIENT_WHISPER_MIN;
      showContextualWhisper('weather', true);
    }
  }

  weatherButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const weather = btn.dataset.weatherBtn;
      setActiveWeather(weather, { announce: true });
      if (panelWeather && !panelWeather.hidden) closeAllPanels();
      showSceneToast(`${getBiomeLabel(state.activeBiome)} · ${getWeatherLabel(weather)}`);
    });
  });

  if (btnStoryNext) {
    btnStoryNext.addEventListener('click', () => {
      storyIndex += 1;
      renderCurrentStory({ applyEmotion: true });
    });
  }

  function applyBiome(biome) {
    state.activeBiome = biome;
    document.body.dataset.biome = biome;
    rebuildLevel(biome);
    clearAllBubbles();
    speakerCooldowns.clear();
    storyIndex = 0;
    if (panelStory && !panelStory.hidden) renderCurrentStory();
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
    syncDockTriggers();
    if (state.activeSignIdx >= 0) {
      const signMap = I18N[currentLang].signposts;
      const messages = signMap[biome] || signMap.meadow;
      signBannerText.textContent = messages[state.activeSignIdx % messages.length];
    }
    syncAudioTrack();
    playTransitionBreezeSfx();
    const sigWeather = BIOME_SIGNATURE_WEATHER[biome];
    if (sigWeather) {
      setActiveWeather(sigWeather, { announce: false });
      const activeR = activeRenderer();
      if (sigWeather === 'storm' && activeR && typeof activeR.triggerLightning === 'function') {
        window.setTimeout(() => {
          const rNow = activeRenderer();
          if (state.activeWeather === 'storm' && rNow && typeof rNow.triggerLightning === 'function') {
            rNow.triggerLightning(state.viewportW, Math.round(state.viewportH * 0.78), false);
          }
        }, 700);
      }
    }
    if (typeof syncEmotionState === 'function') syncEmotionState();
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

  function setActiveBiome(biome, { withTransition = true, nextTime = null, nextWeather = null } = {}) {
    if (!BIOME_KEYS.includes(biome)) return;
    if (
      biome === state.activeBiome &&
      (!nextTime || nextTime === getActiveTime()) &&
      (!nextWeather || nextWeather === state.activeWeather)
    ) {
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
      if (nextWeather) setActiveWeather(nextWeather, { announce: false });
    };

    if (withTransition) {
      runAutoTransition(applyNext);
    } else {
      applyNext();
    }
  }

  biomeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const biome = btn.dataset.biomeBtn;
      setActiveBiome(biome);
      if (panelBiome && !panelBiome.hidden) closeAllPanels();
      showSceneToast(`${getBiomeLabel(biome)} · ${getWeatherLabel(state.activeWeather)}`);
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
    if (panelStory && !panelStory.hidden) renderCurrentStory();
    syncAudioTrack();
  }

  function syncSceneSelectionButtons() {
    const activeTime = getActiveTime();
    biomeButtons.forEach((b) => {
      const active = b.dataset.biomeBtn === state.activeBiome;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', String(active));
    });
    weatherButtons.forEach((b) => {
      const active = b.dataset.weatherBtn === state.activeWeather;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', String(active));
    });
    timeButtons.forEach((b) => {
      const active = b.dataset.timeBtn === activeTime;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', String(active));
    });
  }
  syncSceneSelectionButtons();

  function setActiveTime(time) {
    if (!TIME_KEYS.includes(time)) return;
    state.autoBiomeTimer = 0;
    updateAutoProgress();
    clearBiomeTransition();
    applyTime(time, { animate: true });
  }

  timeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const time = btn.dataset.timeBtn;
      setActiveTime(time);
      showSceneToast(`${getBiomeLabel(state.activeBiome)} · ${getTimeLabel(time)}`);
    });
  });

  btnAutowalk.addEventListener('click', toggleAutoWalk);

  btnSoft.addEventListener('click', () => {
    const isSoft = htmlEl.getAttribute('data-soft') === 'true';
    const next = !isSoft;
    htmlEl.setAttribute('data-soft', String(next));
    btnSoft.setAttribute('aria-pressed', String(next));
  });

  const btnAmbientOcclusion = document.getElementById('btn-ambient-occlusion');
  const ambientOcclusionState = document.getElementById('ambient-occlusion-state');
  let ambientOcclusionEnabled = false;
  try { ambientOcclusionEnabled = localStorage.getItem('peacefulWalkAmbientOcclusion') === 'true'; } catch (_) {}
  if (threeRenderer) ambientOcclusionEnabled = threeRenderer.setAmbientOcclusion(ambientOcclusionEnabled);
  else ambientOcclusionEnabled = false;

  function syncAmbientOcclusionToggle() {
    if (!btnAmbientOcclusion) return;
    btnAmbientOcclusion.disabled = !threeRenderer;
    btnAmbientOcclusion.setAttribute('aria-pressed', String(ambientOcclusionEnabled));
    ambientOcclusionState.textContent = t(ambientOcclusionEnabled ? 'textBoxesOn' : 'textBoxesOff');
  }
  if (btnAmbientOcclusion) btnAmbientOcclusion.addEventListener('click', () => {
    ambientOcclusionEnabled = threeRenderer.setAmbientOcclusion(!ambientOcclusionEnabled);
    try { localStorage.setItem('peacefulWalkAmbientOcclusion', String(ambientOcclusionEnabled)); } catch (_) {}
    syncAmbientOcclusionToggle();
  });
  syncAmbientOcclusionToggle();

  function syncTextBoxesToggle() {
    if (!btnTextBoxes) return;
    btnTextBoxes.setAttribute('aria-pressed', String(state.textBoxesEnabled));
    if (textBoxesStateEl) {
      textBoxesStateEl.textContent = t(state.textBoxesEnabled ? 'textBoxesOn' : 'textBoxesOff');
    }
  }

  if (btnTextBoxes) {
    btnTextBoxes.addEventListener('click', () => {
      state.textBoxesEnabled = !state.textBoxesEnabled;
      syncTextBoxesToggle();
      if (!state.textBoxesEnabled) {
        clearAllBubbles();
        signBanner.hidden = true;
        signBanner.classList.remove('is-visible');
      } else {
        state.ambientWhisperTimer = 14;
      }
    });
  }

  /* ---------- Popover / Panel Manager ---------- */
  const panels = [
    { btn: btnAudio, panel: panelAudio },
    { btn: btnMenu, panel: panelMenu },
    { btn: btnBreath, panel: panelBreath },
    { btn: btnStory, panel: panelStory },
    { btn: btnMood, panel: panelMood },
    { btn: btnRelease, panel: panelRelease },
    { btn: btnSupport, panel: panelSupport },
    { btn: btnBiome, panel: panelBiome },
    { btn: btnWeather, panel: panelWeather },
  ].filter((item) => item.btn && item.panel);

  function closeAllPanels() {
    panels.forEach(({ btn, panel }) => {
      panel.hidden = true;
      btn.setAttribute('aria-expanded', 'false');
    });
    stopBreath();
    scheduleHudIdle();
  }

  function togglePanel(targetBtn, targetPanel) {
    const willOpen = targetPanel.hidden;
    closeAllPanels();
    if (willOpen) {
      targetPanel.hidden = false;
      targetBtn.setAttribute('aria-expanded', 'true');
      wakeHud();
      if (targetPanel === panelAudio) ensureAudio();
      if (targetPanel === panelStory) renderCurrentStory({ applyEmotion: true });
      if (targetPanel === panelMood) syncEmotionState(true);
      if (targetPanel === panelRelease) {
        setTimeout(() => document.getElementById('release-input').focus(), 40);
      }
    }
  }

  /* ---------- Auto-Hide Navigation Controls After 2s Idle ---------- */
  const HUD_IDLE_MS = 2000;
  let hudIdleTimer = null;
  let activePointersCount = 0;

  function isAnyPanelOpen() {
    return panels.some(({ panel }) => !panel.hidden);
  }

  function scheduleHudIdle() {
    clearTimeout(hudIdleTimer);
    if (isAnyPanelOpen() || activePointersCount > 0) return;
    hudIdleTimer = setTimeout(() => {
      if (!isAnyPanelOpen() && activePointersCount === 0) {
        htmlEl.classList.add('is-hud-idle');
      }
    }, HUD_IDLE_MS);
  }

  function wakeHud() {
    htmlEl.classList.remove('is-hud-idle');
    scheduleHudIdle();
  }

  window.addEventListener('pointerdown', () => {
    activePointersCount += 1;
    wakeHud();
  }, { passive: true });

  window.addEventListener('pointerup', () => {
    activePointersCount = Math.max(0, activePointersCount - 1);
    scheduleHudIdle();
  }, { passive: true });

  window.addEventListener('pointercancel', () => {
    activePointersCount = 0;
    scheduleHudIdle();
  }, { passive: true });

  window.addEventListener('blur', () => {
    activePointersCount = 0;
    scheduleHudIdle();
  });

  window.addEventListener('touchstart', wakeHud, { passive: true });
  window.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse' || e.pointerType === 'pen') {
      wakeHud();
    }
  }, { passive: true });
  window.addEventListener('keydown', wakeHud);
  document.addEventListener('focusin', (e) => {
    if (e.target.closest && (e.target.closest('.hud-top') || e.target.closest('.dock-stack') || e.target.closest('.touch-controls') || e.target.closest('.hud-panel'))) {
      wakeHud();
    }
  });

  scheduleHudIdle();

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
    if (!e.target.closest('.hud-panel') && !e.target.closest('.hud-top') && !e.target.closest('.dock-stack')) {
      closeAllPanels();
    }
  });

  /* ---------- Audio UI Bindings ---------- */
  if (volMusicInput && valMusicOutput) {
    volMusicInput.value = String(Math.round(audio.volume * 100));
    valMusicOutput.textContent = `${volMusicInput.value}%`;
  }
  if (volSfxInput && valSfxOutput) {
    volSfxInput.value = String(Math.round(audio.sfxVolume * 100));
    valSfxOutput.textContent = `${volSfxInput.value}%`;
  }

  if (volMusicInput && valMusicOutput) {
    volMusicInput.addEventListener('input', () => {
      ensureAudio();
      const val = Number(volMusicInput.value);
      valMusicOutput.textContent = `${val}%`;
      audio.volume = val / 100;
      saveAudioVolumes();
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
      saveAudioVolumes();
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

  if (moodButtons && moodButtons.length) {
    moodButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const chosen = btn.dataset.moodBtn;
        if (chosen === 'auto') {
          state.manualMood = null;
        } else if (EMOTION_KEYS.includes(chosen)) {
          state.manualMood = chosen;
          state.emotionOverride = null;
        }
        syncEmotionState(true);
      });
    });
  }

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
    setEmotionOverride(
      'crying',
      'releaseCry',
      1.8,
      [
        { emotion: 'calm', reason: 'releaseCalm', duration: 2.5, priority: 3 },
        { emotion: 'happy', reason: 'releaseHappy', duration: 3.2, priority: 3 },
      ],
      3
    );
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
    syncTextBoxesToggle();
    syncAmbientOcclusionToggle();
    renderCurrentStory();
    syncDockTriggers();
    syncEmotionState(true);

    if (persist) {
      try {
        window.localStorage.setItem(LANG_STORAGE_KEY, currentLang);
      } catch (_) {
        // Private browsing or blocked storage — ignore silently
      }
    }
  }

  function syncViewModeBtn() {
    if (!btnViewMode) return;
    const is3D = state.viewMode === '3d';
    btnViewMode.setAttribute('aria-pressed', String(is3D));
    htmlEl.dataset.viewMode = state.viewMode;
    if (viewModeLabel) {
      viewModeLabel.textContent = is3D ? '3D' : '2D';
    }
    if (threeRenderer && is3D) {
      threeRenderer.resize(state.viewportW, state.viewportH);
    } else if (canvasRenderer && !is3D) {
      canvasRenderer.resize(state.viewportW, state.viewportH);
    }
  }

  if (btnViewMode) {
    btnViewMode.addEventListener('click', () => {
      if (state.viewMode === '3d') {
        state.viewMode = '2d';
      } else if (threeRenderer) {
        state.viewMode = '3d';
      } else {
        state.viewMode = '2d';
      }
      try {
        window.localStorage.setItem('peacefulWalkViewMode', state.viewMode);
      } catch (_) {
        // ignore storage errors
      }
      syncViewModeBtn();
      const activeR = activeRenderer();
      if (activeR && typeof activeR.triggerBiomeVeil === 'function') {
        activeR.triggerBiomeVeil();
      }
    });
  }

  syncViewModeBtn();

  btnLang.addEventListener('click', () => {
    const nextLang = currentLang === 'vi' ? 'en' : 'vi';
    applyLanguage(nextLang, true);
  });

  applyLanguage(currentLang, false);
})();

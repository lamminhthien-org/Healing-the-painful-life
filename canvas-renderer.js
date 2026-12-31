(() => {
  'use strict';

  /* =========================================================================
   * WorldCanvasRenderer — Single-layer hardware-accelerated Canvas 2D engine
   * Keeps all 46 original PNG assets, biomes, times, weather, lighting & FX
   * with dramatically lower GPU/CPU/RAM usage than DOM+CSS filter compositing.
   * ========================================================================= */

  const SKY_THEMES = {
    meadow: {
      dawn: {
        stops: ['#7ec5ed', '#bde6f8', '#ffe6c7', '#ffd5ad'],
        mistFar: 'rgba(255,238,214,0.38)',
        mistMid: 'rgba(255,242,224,0.32)',
        mistNear: 'rgba(255,244,198,0.26)',
        ray: 'rgba(255,244,200,0.18)',
        cap: '#8fd455',
        capShadow: '#6eb33b',
        rim: 'rgba(255,248,198,0.58)',
        ao: 'rgba(38,68,26,0.26)',
        vignette: 'rgba(34,58,66,0.13)',
        starsAlpha: 0,
        mote: 'rgba(255,248,214,0.88)',
        moteGlow: 'rgba(255,236,170,0.55)',
        moteSize: 3.0,
        cloudAlpha: 0.92,
        veil: 'rgba(255,244,224,0.0)',
        tintAlpha: 0.0,
        tintColor: '#000000',
        heroGlow: 'rgba(255,234,174,0.46)',
      },
      sunset: {
        stops: ['#5d60a6', '#c47d96', '#f3a470', '#ffd094'],
        mistFar: 'rgba(255,190,146,0.42)',
        mistMid: 'rgba(255,182,132,0.34)',
        mistNear: 'rgba(255,194,122,0.28)',
        ray: 'rgba(255,194,132,0.22)',
        cap: '#87be48',
        capShadow: '#659632',
        rim: 'rgba(255,206,136,0.54)',
        ao: 'rgba(54,32,20,0.30)',
        vignette: 'rgba(46,22,38,0.22)',
        starsAlpha: 0.28,
        mote: 'rgba(255,214,154,0.9)',
        moteGlow: 'rgba(255,184,108,0.6)',
        moteSize: 3.0,
        cloudAlpha: 0.86,
        veil: 'rgba(255,156,96,0.16)',
        tintAlpha: 0.14,
        tintColor: '#e87e42',
        heroGlow: 'rgba(255,188,120,0.54)',
      },
      night: {
        stops: ['#0b142c', '#17274e', '#283c66', '#3c537c'],
        mistFar: 'rgba(126,160,220,0.24)',
        mistMid: 'rgba(108,142,206,0.20)',
        mistNear: 'rgba(132,170,224,0.16)',
        ray: 'rgba(192,218,255,0.12)',
        cap: '#456a4e',
        capShadow: '#2f4c36',
        rim: 'rgba(186,216,255,0.30)',
        ao: 'rgba(8,14,32,0.40)',
        vignette: 'rgba(6,10,26,0.36)',
        starsAlpha: 0.96,
        mote: 'rgba(255,236,132,0.96)',
        moteGlow: 'rgba(255,224,110,0.68)',
        moteSize: 3.4,
        cloudAlpha: 0.42,
        veil: 'rgba(18,34,72,0.42)',
        tintAlpha: 0.38,
        tintColor: '#13244f',
        heroGlow: 'rgba(188,218,255,0.46)',
      },
    },
    desert: {
      dawn: {
        stops: ['#9ed9f6', '#d8eff8', '#fcefd2', '#f8dfb3'],
        mistFar: 'rgba(250,226,178,0.36)',
        mistMid: 'rgba(249,224,172,0.28)',
        mistNear: 'rgba(248,218,158,0.22)',
        ray: 'rgba(255,238,182,0.20)',
        cap: '#ecd6aa',
        capShadow: '#cfa972',
        rim: 'rgba(255,240,194,0.58)',
        ao: 'rgba(122,74,34,0.28)',
        vignette: 'rgba(54,36,20,0.12)',
        starsAlpha: 0,
        mote: 'rgba(255,234,170,0.86)',
        moteGlow: 'rgba(247,210,128,0.5)',
        moteSize: 2.6,
        cloudAlpha: 0.88,
        veil: 'rgba(255,228,176,0.04)',
        tintAlpha: 0,
        tintColor: '#000000',
        heroGlow: 'rgba(255,228,162,0.48)',
      },
      sunset: {
        stops: ['#6b63a0', '#cf847c', '#f2a96e', '#ffd49e'],
        mistFar: 'rgba(255,190,140,0.40)',
        mistMid: 'rgba(255,182,128,0.32)',
        mistNear: 'rgba(255,184,120,0.26)',
        ray: 'rgba(255,198,136,0.22)',
        cap: '#dda974',
        capShadow: '#b8824f',
        rim: 'rgba(255,212,152,0.54)',
        ao: 'rgba(92,46,20,0.32)',
        vignette: 'rgba(58,24,22,0.22)',
        starsAlpha: 0.25,
        mote: 'rgba(255,216,158,0.88)',
        moteGlow: 'rgba(255,184,108,0.55)',
        moteSize: 2.8,
        cloudAlpha: 0.82,
        veil: 'rgba(255,152,88,0.14)',
        tintAlpha: 0.14,
        tintColor: '#e2763c',
        heroGlow: 'rgba(255,190,122,0.52)',
      },
      night: {
        stops: ['#101936', '#1d2d56', '#31426b', '#4b5a7c'],
        mistFar: 'rgba(130,158,214,0.22)',
        mistMid: 'rgba(114,142,196,0.18)',
        mistNear: 'rgba(132,160,210,0.14)',
        ray: 'rgba(192,216,255,0.11)',
        cap: '#8c7e6c',
        capShadow: '#64594c',
        rim: 'rgba(196,218,255,0.30)',
        ao: 'rgba(10,16,36,0.40)',
        vignette: 'rgba(8,12,28,0.36)',
        starsAlpha: 0.96,
        mote: 'rgba(255,232,160,0.85)',
        moteGlow: 'rgba(245,210,128,0.55)',
        moteSize: 3.0,
        cloudAlpha: 0.4,
        veil: 'rgba(18,30,68,0.40)',
        tintAlpha: 0.36,
        tintColor: '#16244f',
        heroGlow: 'rgba(192,218,255,0.46)',
      },
    },
    snow: {
      dawn: {
        stops: ['#6da2cc', '#9fd0ea', '#dff3fc', '#eef9ff'],
        mistFar: 'rgba(222,242,255,0.38)',
        mistMid: 'rgba(222,242,255,0.30)',
        mistNear: 'rgba(235,248,255,0.26)',
        ray: 'rgba(232,246,255,0.22)',
        cap: '#eef8ff',
        capShadow: '#bed8e8',
        rim: 'rgba(255,255,255,0.78)',
        ao: 'rgba(68,96,118,0.26)',
        vignette: 'rgba(28,54,78,0.12)',
        starsAlpha: 0,
        mote: 'rgba(255,255,255,0.94)',
        moteGlow: 'rgba(220,244,255,0.6)',
        moteSize: 3.4,
        cloudAlpha: 0.92,
        veil: 'rgba(230,246,255,0.04)',
        tintAlpha: 0,
        tintColor: '#000000',
        heroGlow: 'rgba(220,244,255,0.56)',
      },
      sunset: {
        stops: ['#4f6496', '#9b8fb8', '#e8b5b8', '#fce0d4'],
        mistFar: 'rgba(246,204,204,0.36)',
        mistMid: 'rgba(242,196,198,0.28)',
        mistNear: 'rgba(250,214,210,0.24)',
        ray: 'rgba(255,222,212,0.20)',
        cap: '#e6d8e0',
        capShadow: '#b5a2b2',
        rim: 'rgba(255,232,226,0.66)',
        ao: 'rgba(66,46,66,0.28)',
        vignette: 'rgba(42,26,48,0.20)',
        starsAlpha: 0.25,
        mote: 'rgba(255,248,244,0.92)',
        moteGlow: 'rgba(255,212,200,0.55)',
        moteSize: 3.4,
        cloudAlpha: 0.86,
        veil: 'rgba(236,162,158,0.12)',
        tintAlpha: 0.12,
        tintColor: '#d87e88',
        heroGlow: 'rgba(255,218,210,0.52)',
      },
      night: {
        stops: ['#0d1a33', '#1d3557', '#345278', '#4d6e96'],
        mistFar: 'rgba(148,186,232,0.24)',
        mistMid: 'rgba(132,172,222,0.20)',
        mistNear: 'rgba(156,196,240,0.16)',
        ray: 'rgba(206,228,255,0.13)',
        cap: '#8ca6be',
        capShadow: '#647e98',
        rim: 'rgba(218,236,255,0.46)',
        ao: 'rgba(10,20,40,0.38)',
        vignette: 'rgba(6,12,28,0.34)',
        starsAlpha: 0.96,
        mote: 'rgba(240,248,255,0.9)',
        moteGlow: 'rgba(196,224,255,0.6)',
        moteSize: 3.4,
        cloudAlpha: 0.44,
        veil: 'rgba(16,34,68,0.32)',
        tintAlpha: 0.28,
        tintColor: '#1b3564',
        heroGlow: 'rgba(200,228,255,0.50)',
      },
    },
    autumn: {
      dawn: {
        stops: ['#9dd8f5', '#d8eff9', '#ffe8cc', '#ffd7ad'],
        mistFar: 'rgba(255,222,182,0.36)',
        mistMid: 'rgba(255,212,162,0.28)',
        mistNear: 'rgba(255,214,154,0.22)',
        ray: 'rgba(255,224,164,0.22)',
        cap: '#e4bc82',
        capShadow: '#bd8b52',
        rim: 'rgba(255,228,172,0.56)',
        ao: 'rgba(105,58,28,0.28)',
        vignette: 'rgba(48,30,20,0.14)',
        starsAlpha: 0,
        mote: '#f08a35',
        moteGlow: 'rgba(240,146,54,0.4)',
        moteSize: 4.5,
        cloudAlpha: 0.9,
        veil: 'rgba(255,214,162,0.03)',
        tintAlpha: 0,
        tintColor: '#000000',
        heroGlow: 'rgba(255,212,148,0.48)',
      },
      sunset: {
        stops: ['#5d5c9a', '#c67c8a', '#f29d63', '#ffc98b'],
        mistFar: 'rgba(255,186,138,0.40)',
        mistMid: 'rgba(255,176,122,0.32)',
        mistNear: 'rgba(255,182,120,0.26)',
        ray: 'rgba(255,190,124,0.22)',
        cap: '#d69d64',
        capShadow: '#ab713c',
        rim: 'rgba(255,204,142,0.52)',
        ao: 'rgba(72,34,18,0.32)',
        vignette: 'rgba(48,20,24,0.24)',
        starsAlpha: 0.28,
        mote: '#f49548',
        moteGlow: 'rgba(244,148,68,0.5)',
        moteSize: 4.5,
        cloudAlpha: 0.84,
        veil: 'rgba(255,148,88,0.15)',
        tintAlpha: 0.14,
        tintColor: '#df7138',
        heroGlow: 'rgba(255,178,108,0.52)',
      },
      night: {
        stops: ['#101630', '#1d284f', '#313d64', '#4b4f72'],
        mistFar: 'rgba(134,152,216,0.24)',
        mistMid: 'rgba(116,132,196,0.20)',
        mistNear: 'rgba(136,148,204,0.16)',
        ray: 'rgba(202,208,255,0.11)',
        cap: '#6f5c4e',
        capShadow: '#4f4036',
        rim: 'rgba(206,204,255,0.30)',
        ao: 'rgba(10,14,32,0.40)',
        vignette: 'rgba(8,10,26,0.38)',
        starsAlpha: 0.96,
        mote: 'rgba(235,152,78,0.78)',
        moteGlow: 'rgba(235,152,78,0.42)',
        moteSize: 4.0,
        cloudAlpha: 0.4,
        veil: 'rgba(20,26,64,0.42)',
        tintAlpha: 0.38,
        tintColor: '#1b2350',
        heroGlow: 'rgba(202,202,255,0.46)',
      },
    },
    forest: {
      dawn: {
        stops: ['#5b9b8e', '#8ec4ad', '#cbe2bf', '#eef2c9'],
        mistFar: 'rgba(218,242,214,0.42)',
        mistMid: 'rgba(196,232,198,0.34)',
        mistNear: 'rgba(222,244,200,0.26)',
        ray: 'rgba(255,244,186,0.24)',
        cap: '#538e4d',
        capShadow: '#376736',
        rim: 'rgba(214,246,184,0.52)',
        ao: 'rgba(22,46,24,0.34)',
        vignette: 'rgba(18,40,30,0.18)',
        starsAlpha: 0,
        mote: 'rgba(246,252,200,0.88)',
        moteGlow: 'rgba(188,238,158,0.56)',
        moteSize: 2.9,
        cloudAlpha: 0.78,
        veil: 'rgba(196,234,202,0.05)',
        tintAlpha: 0.04,
        tintColor: '#22523e',
        heroGlow: 'rgba(232,248,186,0.46)',
      },
      sunset: {
        stops: ['#3a3f68', '#7a5a7a', '#c98862', '#f1be7c'],
        mistFar: 'rgba(216,162,138,0.38)',
        mistMid: 'rgba(176,126,118,0.32)',
        mistNear: 'rgba(228,176,122,0.24)',
        ray: 'rgba(255,198,128,0.24)',
        cap: '#476d3f',
        capShadow: '#2f4c2a',
        rim: 'rgba(248,198,136,0.48)',
        ao: 'rgba(26,22,18,0.38)',
        vignette: 'rgba(28,18,34,0.28)',
        starsAlpha: 0.3,
        mote: 'rgba(255,216,138,0.9)',
        moteGlow: 'rgba(255,174,98,0.58)',
        moteSize: 3.1,
        cloudAlpha: 0.72,
        veil: 'rgba(168,96,72,0.14)',
        tintAlpha: 0.16,
        tintColor: '#4e2e46',
        heroGlow: 'rgba(255,194,126,0.50)',
      },
      night: {
        stops: ['#081322', '#102438', '#1a384c', '#244b54'],
        mistFar: 'rgba(92,152,168,0.24)',
        mistMid: 'rgba(72,126,138,0.20)',
        mistNear: 'rgba(96,158,154,0.16)',
        ray: 'rgba(176,224,228,0.12)',
        cap: '#284a3c',
        capShadow: '#1a332a',
        rim: 'rgba(156,216,204,0.30)',
        ao: 'rgba(4,12,18,0.46)',
        vignette: 'rgba(4,10,18,0.42)',
        starsAlpha: 0.88,
        mote: 'rgba(218,252,138,0.96)',
        moteGlow: 'rgba(156,238,108,0.68)',
        moteSize: 3.3,
        cloudAlpha: 0.36,
        veil: 'rgba(10,28,38,0.42)',
        tintAlpha: 0.38,
        tintColor: '#0e2836',
        heroGlow: 'rgba(168,236,206,0.44)',
      },
    },
    coast: {
      dawn: {
        stops: ['#5fb2e6', '#9ed9f7', '#d8f1fa', '#ffe8cf'],
        mistFar: 'rgba(214,242,255,0.38)',
        mistMid: 'rgba(226,246,255,0.28)',
        mistNear: 'rgba(255,244,222,0.22)',
        ray: 'rgba(255,246,206,0.22)',
        cap: '#f0d8a8',
        capShadow: '#d4b27c',
        rim: 'rgba(255,250,224,0.68)',
        ao: 'rgba(84,66,46,0.24)',
        vignette: 'rgba(26,64,88,0.12)',
        starsAlpha: 0,
        mote: 'rgba(255,252,232,0.88)',
        moteGlow: 'rgba(186,236,255,0.52)',
        moteSize: 2.6,
        cloudAlpha: 0.9,
        veil: 'rgba(210,242,255,0.03)',
        tintAlpha: 0,
        tintColor: '#000000',
        heroGlow: 'rgba(255,244,198,0.46)',
      },
      sunset: {
        stops: ['#5a62a8', '#d2818f', '#f7a57c', '#ffd6a6'],
        mistFar: 'rgba(255,192,162,0.40)',
        mistMid: 'rgba(255,178,146,0.30)',
        mistNear: 'rgba(255,202,158,0.24)',
        ray: 'rgba(255,208,154,0.24)',
        cap: '#e2ba8e',
        capShadow: '#bc9066',
        rim: 'rgba(255,222,178,0.60)',
        ao: 'rgba(72,40,36,0.28)',
        vignette: 'rgba(48,24,42,0.20)',
        starsAlpha: 0.24,
        mote: 'rgba(255,224,186,0.88)',
        moteGlow: 'rgba(255,176,132,0.56)',
        moteSize: 2.8,
        cloudAlpha: 0.84,
        veil: 'rgba(255,152,118,0.14)',
        tintAlpha: 0.13,
        tintColor: '#de785c',
        heroGlow: 'rgba(255,204,152,0.50)',
      },
      night: {
        stops: ['#0b1c36', '#143154', '#1f496e', '#2f6582'],
        mistFar: 'rgba(122,184,218,0.22)',
        mistMid: 'rgba(104,166,204,0.18)',
        mistNear: 'rgba(136,192,218,0.14)',
        ray: 'rgba(196,232,255,0.12)',
        cap: '#7e8490',
        capShadow: '#58606d',
        rim: 'rgba(196,226,246,0.38)',
        ao: 'rgba(8,18,34,0.38)',
        vignette: 'rgba(6,14,28,0.36)',
        starsAlpha: 0.96,
        mote: 'rgba(214,242,255,0.9)',
        moteGlow: 'rgba(148,214,255,0.6)',
        moteSize: 2.9,
        cloudAlpha: 0.42,
        veil: 'rgba(14,34,64,0.36)',
        tintAlpha: 0.34,
        tintColor: '#123052',
        heroGlow: 'rgba(182,226,255,0.46)',
      },
    },
    asia: {
      dawn: {
        stops: ['#8fc6ea', '#cfe0f5', '#f7dce5', '#ffe7db'],
        mistFar: 'rgba(255,228,236,0.40)',
        mistMid: 'rgba(252,222,228,0.30)',
        mistNear: 'rgba(255,236,226,0.24)',
        ray: 'rgba(255,236,222,0.20)',
        cap: '#7fa868',
        capShadow: '#587d48',
        rim: 'rgba(255,236,238,0.62)',
        ao: 'rgba(46,44,42,0.26)',
        vignette: 'rgba(42,36,54,0.13)',
        starsAlpha: 0,
        mote: '#ffb8cc',
        moteGlow: 'rgba(255,192,212,0.52)',
        moteSize: 4.2,
        cloudAlpha: 0.88,
        veil: 'rgba(255,226,234,0.04)',
        tintAlpha: 0.08,
        tintColor: '#6f7c62',
        heroGlow: 'rgba(255,228,224,0.48)',
      },
      sunset: {
        stops: ['#4a3f7a', '#b35c6e', '#ea7e56', '#ffc27e'],
        mistFar: 'rgba(255,176,138,0.38)',
        mistMid: 'rgba(244,148,118,0.30)',
        mistNear: 'rgba(255,186,128,0.24)',
        ray: 'rgba(255,196,128,0.24)',
        cap: '#6f8750',
        capShadow: '#4c6036',
        rim: 'rgba(255,204,148,0.56)',
        ao: 'rgba(58,28,26,0.32)',
        vignette: 'rgba(44,18,32,0.24)',
        starsAlpha: 0.3,
        mote: '#ff9ea8',
        moteGlow: 'rgba(255,162,138,0.54)',
        moteSize: 4.4,
        cloudAlpha: 0.82,
        veil: 'rgba(232,118,86,0.14)',
        tintAlpha: 0.16,
        tintColor: '#a64d4a',
        heroGlow: 'rgba(255,188,128,0.52)',
      },
      night: {
        stops: ['#14122b', '#271f47', '#3f2e5e', '#583f6d'],
        mistFar: 'rgba(182,146,204,0.22)',
        mistMid: 'rgba(156,124,182,0.18)',
        mistNear: 'rgba(218,162,148,0.14)',
        ray: 'rgba(255,208,164,0.12)',
        cap: '#48594e',
        capShadow: '#2f3c35',
        rim: 'rgba(248,202,168,0.34)',
        ao: 'rgba(14,10,24,0.42)',
        vignette: 'rgba(12,8,22,0.38)',
        starsAlpha: 0.96,
        mote: 'rgba(255,216,138,0.96)',
        moteGlow: 'rgba(255,156,96,0.68)',
        moteSize: 3.6,
        cloudAlpha: 0.38,
        veil: 'rgba(30,20,52,0.36)',
        tintAlpha: 0.32,
        tintColor: '#281c44',
        heroGlow: 'rgba(255,202,152,0.46)',
      },
    },
    storm: {
      dawn: {
        stops: ['#1e2736', '#334155', '#4c5c72', '#708096'],
        mistFar: 'rgba(130,148,172,0.34)',
        mistMid: 'rgba(104,122,148,0.28)',
        mistNear: 'rgba(84,102,126,0.24)',
        ray: 'rgba(186,210,238,0.10)',
        cap: '#475569',
        capShadow: '#2b3544',
        rim: 'rgba(176,204,232,0.44)',
        ao: 'rgba(12,18,28,0.46)',
        vignette: 'rgba(10,14,24,0.44)',
        starsAlpha: 0,
        mote: 'rgba(186,214,244,0.72)',
        moteGlow: 'rgba(148,186,226,0.32)',
        moteSize: 2.2,
        cloudAlpha: 0.9,
        veil: 'rgba(34,46,66,0.22)',
        tintAlpha: 0.24,
        tintColor: '#1f2b3d',
        heroGlow: 'rgba(255,216,148,0.26)',
      },
      sunset: {
        stops: ['#1c182c', '#3c2a42', '#643848', '#8a4c44'],
        mistFar: 'rgba(148,96,104,0.30)',
        mistMid: 'rgba(104,72,88,0.26)',
        mistNear: 'rgba(78,56,74,0.22)',
        ray: 'rgba(232,148,118,0.12)',
        cap: '#42424a',
        capShadow: '#292930',
        rim: 'rgba(226,158,136,0.38)',
        ao: 'rgba(18,12,22,0.50)',
        vignette: 'rgba(14,8,18,0.46)',
        starsAlpha: 0.14,
        mote: 'rgba(242,178,136,0.68)',
        moteGlow: 'rgba(218,122,92,0.32)',
        moteSize: 2.4,
        cloudAlpha: 0.88,
        veil: 'rgba(42,24,38,0.26)',
        tintAlpha: 0.26,
        tintColor: '#2c1e2e',
        heroGlow: 'rgba(248,164,122,0.28)',
      },
      night: {
        stops: ['#080c16', '#10182b', '#1b2640', '#273552'],
        mistFar: 'rgba(72,96,132,0.26)',
        mistMid: 'rgba(54,74,108,0.22)',
        mistNear: 'rgba(42,58,86,0.18)',
        ray: 'rgba(162,194,236,0.08)',
        cap: '#2e3a48',
        capShadow: '#1b232e',
        rim: 'rgba(136,174,218,0.32)',
        ao: 'rgba(4,8,16,0.58)',
        vignette: 'rgba(4,6,14,0.56)',
        starsAlpha: 0.35,
        mote: 'rgba(164,202,242,0.74)',
        moteGlow: 'rgba(116,162,216,0.34)',
        moteSize: 2.2,
        cloudAlpha: 0.72,
        veil: 'rgba(12,18,34,0.38)',
        tintAlpha: 0.38,
        tintColor: '#101828',
        heroGlow: 'rgba(255,222,162,0.22)',
      },
    },
    ruins: {
      dawn: {
        stops: ['#5c6878', '#7e8a99', '#a2abb5', '#c0c6cc'],
        mistFar: 'rgba(208,214,222,0.46)',
        mistMid: 'rgba(182,190,200,0.38)',
        mistNear: 'rgba(162,170,182,0.30)',
        ray: 'rgba(232,238,244,0.14)',
        cap: '#5e6b64',
        capShadow: '#3f4944',
        rim: 'rgba(218,224,230,0.48)',
        ao: 'rgba(28,34,40,0.34)',
        vignette: 'rgba(22,26,34,0.30)',
        starsAlpha: 0,
        mote: 'rgba(222,226,232,0.72)',
        moteGlow: 'rgba(198,208,218,0.32)',
        moteSize: 2.6,
        cloudAlpha: 0.84,
        veil: 'rgba(110,120,134,0.14)',
        tintAlpha: 0.24,
        tintColor: '#44504c',
        heroGlow: 'rgba(255,218,162,0.34)',
      },
      sunset: {
        stops: ['#3a3c4a', '#5f5c6c', '#887a82', '#ac9792'],
        mistFar: 'rgba(182,162,164,0.40)',
        mistMid: 'rgba(148,132,138,0.34)',
        mistNear: 'rgba(124,112,120,0.28)',
        ray: 'rgba(232,198,176,0.14)',
        cap: '#555b56',
        capShadow: '#393e3a',
        rim: 'rgba(216,192,182,0.42)',
        ao: 'rgba(24,22,28,0.40)',
        vignette: 'rgba(18,16,24,0.36)',
        starsAlpha: 0.18,
        mote: 'rgba(238,202,172,0.72)',
        moteGlow: 'rgba(218,168,128,0.38)',
        moteSize: 2.8,
        cloudAlpha: 0.78,
        veil: 'rgba(64,58,68,0.20)',
        tintAlpha: 0.28,
        tintColor: '#3a4242',
        heroGlow: 'rgba(255,204,142,0.40)',
      },
      night: {
        stops: ['#141822', '#222836', '#333b4c', '#464f60'],
        mistFar: 'rgba(118,132,152,0.28)',
        mistMid: 'rgba(92,106,126,0.22)',
        mistNear: 'rgba(72,84,102,0.18)',
        ray: 'rgba(198,214,234,0.08)',
        cap: '#3a4242',
        capShadow: '#252b2c',
        rim: 'rgba(176,192,212,0.32)',
        ao: 'rgba(10,12,18,0.48)',
        vignette: 'rgba(8,10,18,0.44)',
        starsAlpha: 0.42,
        mote: 'rgba(255,214,148,0.86)',
        moteGlow: 'rgba(255,176,98,0.48)',
        moteSize: 2.8,
        cloudAlpha: 0.56,
        veil: 'rgba(20,24,36,0.34)',
        tintAlpha: 0.34,
        tintColor: '#1a202c',
        heroGlow: 'rgba(255,206,138,0.36)',
      },
    },
    gale: {
      dawn: {
        stops: ['#2a2c38', '#4d414a', '#7c554c', '#ad7258'],
        mistFar: 'rgba(182,132,118,0.34)',
        mistMid: 'rgba(138,102,98,0.28)',
        mistNear: 'rgba(104,78,80,0.24)',
        ray: 'rgba(244,178,128,0.14)',
        cap: '#5e5046',
        capShadow: '#3c322c',
        rim: 'rgba(232,174,136,0.46)',
        ao: 'rgba(24,18,20,0.44)',
        vignette: 'rgba(18,12,18,0.42)',
        starsAlpha: 0,
        mote: 'rgba(248,186,128,0.82)',
        moteGlow: 'rgba(232,126,72,0.42)',
        moteSize: 2.5,
        cloudAlpha: 0.86,
        veil: 'rgba(56,40,42,0.18)',
        tintAlpha: 0.22,
        tintColor: '#3a2c2e',
        heroGlow: 'rgba(255,178,118,0.42)',
      },
      sunset: {
        stops: ['#1a1420', '#3d2028', '#78342e', '#b6543a'],
        mistFar: 'rgba(196,102,78,0.32)',
        mistMid: 'rgba(136,68,58,0.28)',
        mistNear: 'rgba(92,48,46,0.22)',
        ray: 'rgba(255,148,96,0.16)',
        cap: '#4e3e38',
        capShadow: '#302420',
        rim: 'rgba(242,148,106,0.44)',
        ao: 'rgba(22,12,14,0.48)',
        vignette: 'rgba(16,8,12,0.46)',
        starsAlpha: 0.16,
        mote: 'rgba(255,158,92,0.92)',
        moteGlow: 'rgba(244,98,52,0.50)',
        moteSize: 2.6,
        cloudAlpha: 0.88,
        veil: 'rgba(56,24,26,0.24)',
        tintAlpha: 0.24,
        tintColor: '#361c1e',
        heroGlow: 'rgba(255,148,92,0.44)',
      },
      night: {
        stops: ['#0d0e16', '#1c1b26', '#2e2430', '#422c34'],
        mistFar: 'rgba(128,88,92,0.24)',
        mistMid: 'rgba(92,64,72,0.20)',
        mistNear: 'rgba(68,48,54,0.18)',
        ray: 'rgba(218,136,108,0.08)',
        cap: '#362c2c',
        capShadow: '#201a1a',
        rim: 'rgba(208,136,112,0.34)',
        ao: 'rgba(10,6,10,0.56)',
        vignette: 'rgba(8,4,8,0.54)',
        starsAlpha: 0.45,
        mote: 'rgba(255,172,102,0.94)',
        moteGlow: 'rgba(242,108,58,0.56)',
        moteSize: 2.5,
        cloudAlpha: 0.68,
        veil: 'rgba(24,16,22,0.36)',
        tintAlpha: 0.36,
        tintColor: '#20161c',
        heroGlow: 'rgba(255,156,96,0.40)',
      },
    },
  };

  const PARALLAX_ASSETS = {
    cloudRidge: 'assets/world/bg-cloud-layer.png',
    mountains: 'assets/world/bg-mountains.png',
    hillsLarge: 'assets/world/bg-hills-large.png',
    forest: 'assets/world/bg-forest.png',
    desertFar: 'assets/biomes/desert/bg-far.png',
    snowFar: 'assets/biomes/snow/bg-far.png',
    autumnFar: 'assets/biomes/autumn/bg-far.png',
  };

  function mod(n, m) {
    return ((n % m) + m) % m;
  }

  function wrappedDelta(worldX, camX, worldWidth) {
    let d = mod(worldX - camX, worldWidth);
    if (d > worldWidth * 0.5) d -= worldWidth;
    return d;
  }

  function drawFourPointStar(ctx, x, y, r) {
    const ir = r * 0.34;
    ctx.beginPath();
    ctx.moveTo(x, y - r);
    ctx.quadraticCurveTo(x + ir * 0.4, y - ir * 0.4, x + r, y);
    ctx.quadraticCurveTo(x + ir * 0.4, y + ir * 0.4, x, y + r);
    ctx.quadraticCurveTo(x - ir * 0.4, y + ir * 0.4, x - r, y);
    ctx.quadraticCurveTo(x - ir * 0.4, y - ir * 0.4, x, y - r);
    ctx.closePath();
    ctx.fill();
  }

  function drawEmotionFx(ctx, emotion, elapsed, isNight) {
    const mood = emotion || 'calm';
    ctx.save();
    if (mood === 'calm') {
      // Gentle 4-6 breathing radial aura (soft halo instead of a hard UI ring)
      const pulse = 0.5 + 0.5 * Math.sin(elapsed * 1.25);
      const outerR = 62 + pulse * 14;
      const g = ctx.createRadialGradient(0, -64, 8, 0, -64, outerR);
      if (isNight) {
        g.addColorStop(0, `rgba(184, 224, 255, ${(0.16 + pulse * 0.08).toFixed(3)})`);
        g.addColorStop(0.55, `rgba(156, 206, 255, ${(0.08 + pulse * 0.05).toFixed(3)})`);
        g.addColorStop(1, 'rgba(156, 206, 255, 0)');
      } else {
        g.addColorStop(0, `rgba(255, 248, 214, ${(0.20 + pulse * 0.09).toFixed(3)})`);
        g.addColorStop(0.55, `rgba(255, 236, 178, ${(0.09 + pulse * 0.05).toFixed(3)})`);
        g.addColorStop(1, 'rgba(255, 236, 178, 0)');
      }
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, -64, outerR, 0, Math.PI * 2);
      ctx.fill();
      for (let i = 0; i < 3; i++) {
        const a = elapsed * 0.55 + i * 2.09;
        const dist = 36 + pulse * 8;
        const mx = Math.cos(a) * dist;
        const my = -72 + Math.sin(a * 1.3) * 16;
        ctx.globalAlpha = 0.36 + 0.28 * Math.sin(elapsed * 1.8 + i * 1.7);
        ctx.fillStyle = isNight ? '#cde8ff' : '#fff6cc';
        ctx.beginPath();
        ctx.arc(mx, my, 1.8 + (i % 2) * 0.6, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (mood === 'happy') {
      const sparkleColors = ['#ffe27a', '#fff7cc', '#ffd1a8', '#fff29c'];
      for (let i = 0; i < 4; i++) {
        const p = (elapsed * 0.55 + i * 0.25) % 1;
        const angle = -2.2 + i * 1.45;
        const sx = Math.sin(angle + elapsed * 0.8) * (24 + i * 5);
        const sy = -112 - p * 34 + (i % 2) * 8;
        const alpha = Math.sin(p * Math.PI);
        const sz = (3.5 + (i % 2) * 1.6) * (0.65 + 0.35 * Math.sin(elapsed * 5 + i * 2));
        ctx.globalAlpha = alpha * 0.92;
        ctx.fillStyle = sparkleColors[i];
        drawFourPointStar(ctx, sx, sy, sz);
      }
    } else if (mood === 'sad') {
      const p = (elapsed * 0.45) % 1;
      const sx = 28 + Math.sin(p * Math.PI) * 5;
      const sy = -104 + p * 32;
      const alpha = Math.sin(p * Math.PI) * 0.88;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = isNight ? '#9dc8f4' : '#7ab4e6';
      ctx.beginPath();
      ctx.moveTo(sx, sy - 6.5);
      ctx.bezierCurveTo(sx + 5, sy - 1, sx + 5.2, sy + 5.5, sx, sy + 6);
      ctx.bezierCurveTo(sx - 5.2, sy + 5.5, sx - 5, sy - 1, sx, sy - 6.5);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      ctx.beginPath();
      ctx.arc(sx - 1.4, sy + 1.2, 1.3, 0, Math.PI * 2);
      ctx.fill();
    } else if (mood === 'angry') {
      // Cute pulsing red-coral cross-pop mark
      const beat = 1 + 0.16 * Math.abs(Math.sin(elapsed * 7.5));
      ctx.save();
      ctx.translate(26, -120);
      ctx.scale(beat, beat);
      ctx.strokeStyle = '#ef5f5f';
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      for (let k = 0; k < 4; k++) {
        ctx.save();
        ctx.rotate((k * Math.PI) / 2 + Math.PI / 4);
        ctx.beginPath();
        ctx.moveTo(3.5, -2.5);
        ctx.quadraticCurveTo(3.8, -6.8, 8.2, -7.2);
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
      // Tiny white puff of steam rising gently
      for (let s = 0; s < 2; s++) {
        const sp = (elapsed * 0.72 + s * 0.5) % 1;
        ctx.globalAlpha = (1 - sp) * 0.72;
        ctx.fillStyle = '#f8fbff';
        ctx.beginPath();
        ctx.arc(-20 - sp * 10, -110 - sp * 22, 3.2 + sp * 4.2, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (mood === 'crying') {
      // Delicate alternating light-blue teardrops from near eyes
      for (let side = -1; side <= 1; side += 2) {
        for (let k = 0; k < 2; k++) {
          const p = (elapsed * 0.85 + (side === -1 ? 0 : 0.45) + k * 0.5) % 1;
          const tx = side * (9 + p * 6);
          const ty = -88 + p * 28;
          ctx.globalAlpha = (1 - p) * 0.88;
          ctx.fillStyle = isNight ? '#a8dbff' : '#76c2f5';
          ctx.beginPath();
          ctx.moveTo(tx, ty - 3.6);
          ctx.bezierCurveTo(tx + 2.8, ty, tx + 2.8, ty + 3.2, tx, ty + 3.4);
          ctx.bezierCurveTo(tx - 2.8, ty + 3.2, tx - 2.8, ty, tx, ty - 3.6);
          ctx.closePath();
          ctx.fill();
        }
      }
    }
    ctx.restore();
  }

  function drawSignIcon(ctx, biome, cx, cy, isNight) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 1.7;

    const passes = [
      { ox: 0, oy: 1, stroke: 'rgba(255,232,198,0.22)' },
      { ox: 0, oy: 0, stroke: isNight ? 'rgba(62,42,28,0.82)' : 'rgba(92,56,28,0.74)' },
    ];

    for (let p = 0; p < passes.length; p++) {
      const pass = passes[p];
      ctx.strokeStyle = pass.stroke;
      ctx.fillStyle = pass.stroke;
      const x = cx + pass.ox;
      const y = cy + pass.oy;

      if (biome === 'meadow') {
        // Tiny leaf
        ctx.beginPath();
        ctx.moveTo(x - 6, y + 4);
        ctx.quadraticCurveTo(x - 5, y - 5, x + 6, y - 4);
        ctx.quadraticCurveTo(x + 5, y + 5, x - 6, y + 4);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x - 5, y + 3);
        ctx.lineTo(x + 3, y - 2);
        ctx.stroke();
      } else if (biome === 'desert') {
        // Tiny sun / star
        ctx.beginPath();
        ctx.arc(x, y, 3.2, 0, Math.PI * 2);
        ctx.stroke();
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI) / 3;
          ctx.beginPath();
          ctx.moveTo(x + Math.cos(a) * 5.2, y + Math.sin(a) * 5.2);
          ctx.lineTo(x + Math.cos(a) * 7.2, y + Math.sin(a) * 7.2);
          ctx.stroke();
        }
      } else if (biome === 'snow') {
        // Tiny snowflake
        for (let i = 0; i < 3; i++) {
          const a = (i * Math.PI) / 3;
          ctx.beginPath();
          ctx.moveTo(x - Math.cos(a) * 6.5, y - Math.sin(a) * 6.5);
          ctx.lineTo(x + Math.cos(a) * 6.5, y + Math.sin(a) * 6.5);
          ctx.stroke();
        }
      } else if (biome === 'autumn') {
        // Tiny arrow / path marker
        ctx.beginPath();
        ctx.moveTo(x - 7, y);
        ctx.lineTo(x + 6, y);
        ctx.moveTo(x + 2, y - 4);
        ctx.lineTo(x + 6, y);
        ctx.lineTo(x + 2, y + 4);
        ctx.stroke();
      } else if (biome === 'forest') {
        // Tiny pine tree
        ctx.beginPath();
        ctx.moveTo(x, y - 6.5);
        ctx.lineTo(x - 5, y - 1);
        ctx.lineTo(x + 5, y - 1);
        ctx.closePath();
        ctx.moveTo(x, y - 2.5);
        ctx.lineTo(x - 6, y + 3.5);
        ctx.lineTo(x + 6, y + 3.5);
        ctx.closePath();
        ctx.moveTo(x, y + 3.5);
        ctx.lineTo(x, y + 6.5);
        ctx.stroke();
      } else if (biome === 'coast') {
        // Tiny ocean wave
        ctx.beginPath();
        ctx.moveTo(x - 8, y - 2);
        ctx.quadraticCurveTo(x - 4, y - 5.5, x, y - 2);
        ctx.quadraticCurveTo(x + 4, y + 1.5, x + 8, y - 2);
        ctx.moveTo(x - 7, y + 3);
        ctx.quadraticCurveTo(x - 3, y - 0.5, x + 1, y + 3);
        ctx.quadraticCurveTo(x + 5, y + 6, x + 7.5, y + 3);
        ctx.stroke();
      } else if (biome === 'asia') {
        // Tiny mountain peak
        ctx.beginPath();
        ctx.moveTo(x - 8, y + 4.5);
        ctx.lineTo(x - 2, y - 4.5);
        ctx.lineTo(x + 1.5, y + 0.5);
        ctx.lineTo(x + 3.5, y - 2.5);
        ctx.lineTo(x + 8, y + 4.5);
        ctx.stroke();
      } else if (biome === 'storm') {
        // Tiny lightning bolt
        ctx.beginPath();
        ctx.moveTo(x + 1.5, y - 7);
        ctx.lineTo(x - 4.5, y + 0.5);
        ctx.lineTo(x + 0.5, y + 0.5);
        ctx.lineTo(x - 1.5, y + 7);
        ctx.lineTo(x + 4.5, y - 0.5);
        ctx.lineTo(x - 0.5, y - 0.5);
        ctx.closePath();
        ctx.stroke();
      } else if (biome === 'ruins') {
        // Tiny broken archway
        ctx.beginPath();
        ctx.moveTo(x - 6.5, y + 5.5);
        ctx.lineTo(x - 6.5, y - 1);
        ctx.arc(x, y - 1, 6.5, Math.PI, Math.PI * 1.62);
        ctx.moveTo(x + 6.5, y + 5.5);
        ctx.lineTo(x + 6.5, y + 1);
        ctx.stroke();
      } else if (biome === 'gale') {
        // Tiny gale wind / cliff flag
        ctx.beginPath();
        ctx.moveTo(x - 5.5, y + 6.5);
        ctx.lineTo(x - 5.5, y - 6.5);
        ctx.moveTo(x - 5.5, y - 5.5);
        ctx.quadraticCurveTo(x, y - 7.5, x + 6.5, y - 3.5);
        ctx.quadraticCurveTo(x + 1, y - 1, x - 5.5, y - 1);
        ctx.stroke();
      } else {
        // Fallback star
        drawFourPointStar(ctx, x, y, 5.5);
      }
    }
    ctx.restore();
  }

  function drawPineSilhouette(ctx, x, bottomY, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x - w * 0.08, bottomY - h * 0.16, w * 0.16, h * 0.16);
    const tiers = 3;
    for (let t = 0; t < tiers; t++) {
      const topY = bottomY - h * (1 - t * 0.24);
      const botY = bottomY - h * (0.58 - t * 0.24);
      const hw = w * (0.34 + t * 0.11);
      ctx.beginPath();
      ctx.moveTo(x, topY);
      ctx.lineTo(x - hw, botY);
      ctx.lineTo(x + hw, botY);
      ctx.closePath();
      ctx.fill();
    }
  }

  function drawCottageWithSmoke(ctx, x, bottomY, scale, color, windowColor, smokeColor, elapsed, phase) {
    ctx.save();
    ctx.translate(x, bottomY);
    ctx.scale(scale, scale);

    // Rising soft chimney smoke puffs
    for (let i = 0; i < 4; i++) {
      const p = (elapsed * 0.24 + i * 0.25 + phase) % 1;
      const sx = 12 + Math.sin(p * Math.PI * 2 + phase) * 5 + p * 12;
      const sy = -38 - p * 34;
      ctx.globalAlpha = Math.sin(p * Math.PI) * 0.5;
      ctx.fillStyle = smokeColor;
      ctx.beginPath();
      ctx.arc(sx, sy, 3.2 + p * 6.8, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.globalAlpha = 1;
    ctx.fillStyle = color;
    // Chimney
    ctx.fillRect(9, -36, 5.5, 13);
    // Body
    ctx.fillRect(-16, -20, 32, 20);
    // Pitched roof
    ctx.beginPath();
    ctx.moveTo(-21, -19);
    ctx.lineTo(0, -35);
    ctx.lineTo(21, -19);
    ctx.closePath();
    ctx.fill();
    // Warm lit window
    ctx.fillStyle = windowColor;
    ctx.fillRect(-6, -13, 6.5, 6.5);
    ctx.fillRect(3, -13, 5, 6.5);
    ctx.restore();
  }

  /* =========================================================================
   * Bespoke Offscreen-Cached Biome Flora & Landmarks (60fps zero-redraw cost)
   * ========================================================================= */
  const customSpriteCache = new Map();

  function getPropTimeFilter(time) {
    if (time === 'night') return 'brightness(0.46) saturate(0.74) hue-rotate(8deg)';
    if (time === 'sunset') return 'sepia(0.38) brightness(0.86) saturate(0.92) hue-rotate(-8deg)';
    return '';
  }

  function fillDot(g, x, y, r) {
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }

  function fillRounded(g, x, y, w, h, r) {
    g.beginPath();
    g.roundRect(x, y, w, h, r);
    g.fill();
  }

  function resolveBiomePropSlot(kind, biome, rawIdx) {
    const idx = kind === 'farTree' ? rawIdx : Math.floor(rawIdx / 3);
    if (kind === 'farTree') {
      if (biome === 'meadow') return idx % 2 === 0 ? { custom: 'meadowBlossomTree' } : { png: true };
      if (biome === 'desert') return { png: true };
      if (biome === 'snow') return { custom: 'snowPine' };
      if (biome === 'autumn') return idx % 2 === 0 ? { custom: 'autumnGinkgo' } : { custom: 'autumnMaple' };
      if (biome === 'forest') return { custom: 'forestPine' };
      if (biome === 'coast') return { png: true };
      if (biome === 'asia') return idx % 2 === 0 ? { custom: 'sakuraTree' } : { custom: 'zenPine' };
      if (biome === 'storm') return { custom: 'stormPine' };
      if (biome === 'ruins') return { custom: 'ruinsPillar' };
      if (biome === 'gale') return { custom: 'galeHeather' };
    } else if (kind === 'tree') {
      if (biome === 'meadow') return idx % 2 === 0 ? { custom: 'meadowBlossomTree' } : { png: true };
      if (biome === 'desert') return { png: true };
      if (biome === 'snow') return { custom: 'snowPine' };
      if (biome === 'autumn') return idx % 3 === 0 ? { custom: 'autumnGinkgo' } : idx % 3 === 1 ? { custom: 'autumnMaple' } : { png: true };
      if (biome === 'forest') return { custom: 'forestPine' };
      if (biome === 'coast') return { png: true };
      if (biome === 'asia') return idx % 3 === 1 ? { custom: 'zenPine' } : { custom: 'sakuraTree' };
      if (biome === 'storm') return idx % 2 === 0 ? { custom: 'stormPine' } : { custom: 'stormRefugeLantern' };
      if (biome === 'ruins') return idx % 2 === 0 ? { custom: 'ruinsPillar' } : { custom: 'ruinsAlcoveLamp' };
      if (biome === 'gale') return idx % 2 === 0 ? { custom: 'galeWindbreakLantern' } : { custom: 'galeCairn' };
    } else if (kind === 'bush') {
      if (biome === 'meadow') return { png: true };
      if (biome === 'desert') return { custom: 'desertSage' };
      if (biome === 'snow') return idx % 2 === 0 ? { custom: 'snowLantern' } : { png: true };
      if (biome === 'autumn') return idx % 2 === 0 ? { custom: 'autumnBenchLamp' } : { png: true };
      if (biome === 'forest') return { custom: 'forestFern' };
      if (biome === 'coast') return idx % 2 === 0 ? { custom: 'coastSeagrass' } : { custom: 'coastPierLantern' };
      if (biome === 'asia') return idx % 2 === 0 ? { custom: 'stoneLantern' } : { custom: 'zenBush' };
      if (biome === 'storm') return idx % 2 === 0 ? { custom: 'stormRefugeLantern' } : { custom: 'stormBoulder' };
      if (biome === 'ruins') return idx % 2 === 0 ? { custom: 'ruinsAlcoveLamp' } : { custom: 'ruinsMossFern' };
      if (biome === 'gale') return idx % 2 === 0 ? { custom: 'galeHeather' } : { custom: 'galeCairn' };
    } else if (kind === 'flower') {
      if (biome === 'meadow') return idx % 2 === 0 ? { custom: 'meadowWildflowers' } : { png: true };
      if (biome === 'desert') return idx % 2 === 0 ? { custom: 'desertLantern' } : { png: true };
      if (biome === 'snow') return idx % 2 === 0 ? { custom: 'snowLantern' } : { png: true };
      if (biome === 'autumn') return { png: true };
      if (biome === 'forest') return { custom: 'forestMushrooms' };
      if (biome === 'coast') return { custom: 'coastDriftwood' };
      if (biome === 'asia') return { custom: 'stoneLantern' };
      if (biome === 'storm') return { custom: 'stormBoulder' };
      if (biome === 'ruins') return { custom: 'ruinsMossFern' };
      if (biome === 'gale') return { custom: 'galeHeather' };
    }
    return { png: true };
  }

  function toneByTime(dawnCol, sunsetCol, nightCol, time) {
    return time === 'night' ? nightCol : time === 'sunset' ? sunsetCol : dawnCol;
  }

  function getCustomPropEntry(spriteKey, time) {
    const cacheKey = `${spriteKey}|${time}`;
    if (customSpriteCache.has(cacheKey)) return customSpriteCache.get(cacheKey);

    const isTall =
      spriteKey === 'sakuraTree' ||
      spriteKey === 'zenPine' ||
      spriteKey === 'forestPine' ||
      spriteKey === 'snowPine' ||
      spriteKey === 'stormPine' ||
      spriteKey === 'meadowBlossomTree' ||
      spriteKey === 'autumnGinkgo' ||
      spriteKey === 'autumnMaple' ||
      spriteKey === 'ruinsPillar' ||
      spriteKey === 'stormRefugeLantern' ||
      spriteKey === 'ruinsAlcoveLamp' ||
      spriteKey === 'galeWindbreakLantern';

    const w = isTall ? 200 : 160;
    const h = isTall ? 340 : 160;
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const g = c.getContext('2d');
    g.lineCap = 'round';
    g.lineJoin = 'round';

    let glow = null;
    const cx = w * 0.5;
    const by = h - 4;

    if (spriteKey === 'sakuraTree') {
      const bark = toneByTime('#5e4348', '#4f333c', '#2c1e32', time);
      const c1 = toneByTime('#f49cb8', '#dc7688', '#754e72', time);
      const c2 = toneByTime('#ffc4d8', '#f59eab', '#9c6e92', time);
      const c3 = toneByTime('#ffe3ee', '#ffcad0', '#c99cb8', time);
      g.strokeStyle = bark;
      g.lineWidth = 18;
      g.beginPath();
      g.moveTo(cx - 4, by);
      g.quadraticCurveTo(cx - 12, by - 78, cx + 6, by - 148);
      g.stroke();
      g.lineWidth = 11;
      g.beginPath();
      g.moveTo(cx + 2, by - 118);
      g.quadraticCurveTo(cx - 32, by - 148, cx - 44, by - 184);
      g.moveTo(cx + 4, by - 134);
      g.quadraticCurveTo(cx + 36, by - 158, cx + 48, by - 188);
      g.stroke();
      const puffs = [
        [cx - 42, by - 192, 42, c1],
        [cx + 42, by - 194, 40, c1],
        [cx, by - 228, 52, c1],
        [cx - 26, by - 216, 44, c2],
        [cx + 28, by - 214, 42, c2],
        [cx, by - 252, 44, c2],
        [cx - 16, by - 246, 30, c3],
        [cx + 18, by - 238, 28, c3],
        [cx - 44, by - 204, 24, c3],
      ];
      for (let i = 0; i < puffs.length; i++) {
        const [px, py, r, col] = puffs[i];
        g.fillStyle = col;
        fillDot(g, px, py, r);
      }
      g.fillStyle = c3;
      for (let i = 0; i < 8; i++) {
        g.beginPath();
        g.ellipse(cx - 46 + i * 13, by - 148 + (i % 3) * 14, 4, 2.4, i, 0, Math.PI * 2);
        g.fill();
      }
    } else if (spriteKey === 'zenPine') {
      const bark = toneByTime('#62493e', '#4c3532', '#28202c', time);
      const p1 = toneByTime('#3b6e52', '#375845', '#1b3432', time);
      const p2 = toneByTime('#558f6a', '#4e7457', '#274842', time);
      const p3 = toneByTime('#78b082', '#70926c', '#3c6258', time);
      g.strokeStyle = bark;
      g.lineWidth = 14;
      g.beginPath();
      g.moveTo(cx - 6, by);
      g.bezierCurveTo(cx - 24, by - 76, cx + 26, by - 144, cx + 4, by - 224);
      g.stroke();
      g.lineWidth = 8;
      g.beginPath();
      g.moveTo(cx - 4, by - 122);
      g.quadraticCurveTo(cx - 34, by - 134, cx - 50, by - 144);
      g.moveTo(cx + 8, by - 168);
      g.quadraticCurveTo(cx + 38, by - 178, cx + 52, by - 188);
      g.stroke();
      const pads = [
        [cx - 48, by - 150, 40, 18],
        [cx + 48, by - 194, 38, 17],
        [cx + 4, by - 234, 52, 22],
        [cx - 16, by - 262, 36, 16],
      ];
      for (let i = 0; i < pads.length; i++) {
        const [px, py, rx, ry] = pads[i];
        g.fillStyle = p1;
        g.beginPath();
        g.ellipse(px, py + 4, rx, ry, 0, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = p2;
        g.beginPath();
        g.ellipse(px, py, rx * 0.92, ry * 0.85, 0, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = p3;
        g.beginPath();
        g.ellipse(px - rx * 0.12, py - ry * 0.3, rx * 0.56, ry * 0.45, 0, 0, Math.PI * 2);
        g.fill();
      }
    } else if (spriteKey === 'stoneLantern') {
      const stone = toneByTime('#969aa0', '#7e767c', '#454858', time);
      const stoneHi = toneByTime('#b6bac0', '#9e9296', '#5e6274', time);
      const moss = toneByTime('#6f9658', '#5e7648', '#30483a', time);
      const lit = time === 'night' || time === 'sunset';
      g.fillStyle = stone;
      fillRounded(g, cx - 26, by - 18, 52, 18, 6);
      fillRounded(g, cx - 12, by - 78, 24, 62, 4);
      fillRounded(g, cx - 24, by - 88, 48, 12, 5);
      fillRounded(g, cx - 18, by - 122, 36, 36, 4);
      g.fillStyle = stoneHi;
      g.beginPath();
      g.moveTo(cx - 34, by - 118);
      g.quadraticCurveTo(cx, by - 144, cx + 34, by - 118);
      g.lineTo(cx + 26, by - 112);
      g.lineTo(cx - 26, by - 112);
      g.closePath();
      g.fill();
      fillDot(g, cx, by - 134, 7);
      g.fillStyle = moss;
      g.beginPath();
      g.ellipse(cx - 16, by - 119, 10, 4, -0.2, 0, Math.PI * 2);
      g.fill();
      g.beginPath();
      g.ellipse(cx + 12, by - 18, 12, 5, 0.1, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = lit ? '#ffdf8c' : '#efe3c6';
      fillRounded(g, cx - 9, by - 114, 18, 22, 3);
      if (lit) {
        glow = { relX: 0.5, relY: 0.34, radius: 56, color: 'rgba(255, 206, 114, 0.55)' };
      }
    } else if (spriteKey === 'zenBush') {
      const b1 = toneByTime('#609052', '#527446', '#2b4434', time);
      const b2 = toneByTime('#7bb068', '#6a8f58', '#3a5944', time);
      const bl = toneByTime('#ffc4d8', '#f5a8b8', '#a87d9c', time);
      g.fillStyle = b1;
      fillDot(g, cx - 28, by - 26, 30);
      fillDot(g, cx + 28, by - 24, 28);
      fillDot(g, cx, by - 40, 38);
      g.fillStyle = b2;
      fillDot(g, cx - 6, by - 44, 28);
      g.fillStyle = bl;
      for (const [bx, byo] of [[-24, -34], [14, -46], [30, -28], [-6, -24]]) {
        fillDot(g, cx + bx, by + byo, 5.5);
      }
    } else if (spriteKey === 'forestPine' || spriteKey === 'snowPine' || spriteKey === 'stormPine') {
      const isSnow = spriteKey === 'snowPine';
      const isStorm = spriteKey === 'stormPine';
      const bark = isStorm
        ? toneByTime('#3b3944', '#2e2a34', '#1b1d28', time)
        : toneByTime('#6f4d3b', '#563a2e', '#2a2024', time);
      const cDark = isSnow
        ? toneByTime('#4a7f78', '#426068', '#203646', time)
        : isStorm
          ? toneByTime('#334756', '#333b48', '#192230', time)
          : toneByTime('#2d634b', '#2c4f42', '#142c2a', time);
      const cMid = isSnow
        ? toneByTime('#649c92', '#5b7980', '#2d495a', time)
        : isStorm
          ? toneByTime('#425a6a', '#444b58', '#233042', time)
          : toneByTime('#3f8260', '#3d6952', '#1d3e38', time);
      const cHi = isSnow
        ? toneByTime('#82b8ab', '#78969a', '#3d5e70', time)
        : isStorm
          ? toneByTime('#556e7e', '#595f6c', '#2e3f54', time)
          : toneByTime('#59a074', '#558464', '#295248', time);
      g.fillStyle = bark;
      fillRounded(g, cx - 10, by - 72, 20, 72, 4);
      for (let t = 0; t < 4; t++) {
        const yBot = by - 46 - t * 54;
        const yTop = yBot - 92 + t * 6;
        const hw = 74 - t * 14;
        g.fillStyle = cDark;
        g.beginPath();
        g.moveTo(cx, yTop);
        g.quadraticCurveTo(cx - hw * 0.55, yBot - 24, cx - hw, yBot);
        g.quadraticCurveTo(cx, yBot + 12, cx + hw, yBot);
        g.quadraticCurveTo(cx + hw * 0.55, yBot - 24, cx, yTop);
        g.closePath();
        g.fill();

        g.fillStyle = t >= 2 ? cHi : cMid;
        g.beginPath();
        g.moveTo(cx, yTop + 4);
        g.quadraticCurveTo(cx - hw * 0.4, yBot - 24, cx - hw * 0.72, yBot - 6);
        g.quadraticCurveTo(cx, yBot + 4, cx + hw * 0.62, yBot - 8);
        g.quadraticCurveTo(cx + hw * 0.35, yBot - 24, cx, yTop + 4);
        g.closePath();
        g.fill();

        if (isSnow) {
          g.fillStyle = toneByTime('#f0f8ff', '#eddbe2', '#9db8d4', time);
          g.beginPath();
          g.moveTo(cx, yTop);
          g.quadraticCurveTo(cx - hw * 0.34, yTop + 28, cx - hw * 0.52, yTop + 34);
          g.quadraticCurveTo(cx, yTop + 42, cx + hw * 0.52, yTop + 34);
          g.quadraticCurveTo(cx + hw * 0.34, yTop + 28, cx, yTop);
          g.closePath();
          g.fill();
        }
      }
    } else if (spriteKey === 'forestFern') {
      const f1 = toneByTime('#3e7b4c', '#3b6444', '#1b3a2e', time);
      const f2 = toneByTime('#5aa162', '#528052', '#28503e', time);
      for (let i = -2; i <= 2; i++) {
        const ang = i * 0.32;
        const len = 62 - Math.abs(i) * 8;
        g.save();
        g.translate(cx, by);
        g.rotate(ang);
        g.fillStyle = i % 2 === 0 ? f2 : f1;
        g.beginPath();
        g.moveTo(0, 0);
        g.quadraticCurveTo(-14, -len * 0.6, 0, -len);
        g.quadraticCurveTo(14, -len * 0.6, 0, 0);
        g.fill();
        g.restore();
      }
    } else if (spriteKey === 'forestMushrooms') {
      const stem = toneByTime('#efe5d6', '#dec8b6', '#7b8096', time);
      const cap1 = toneByTime('#e27a58', '#d46652', '#55b8a8', time);
      const cap2 = toneByTime('#f5b268', '#e69458', '#86e2d0', time);
      const spots = toneByTime('#fff7e8', '#ffe4cc', '#d6fff8', time);
      const lit = time === 'night' || time === 'sunset';
      for (const [mx, sc, col] of [[-18, 0.72, cap2], [8, 1.0, cap1], [32, 0.62, cap2]]) {
        const mh = 44 * sc;
        g.fillStyle = stem;
        fillRounded(g, cx + mx - 6 * sc, by - mh, 12 * sc, mh, 5);
        g.fillStyle = col;
        g.beginPath();
        g.arc(cx + mx, by - mh, 22 * sc, Math.PI, 0);
        g.closePath();
        g.fill();
        g.fillStyle = spots;
        fillDot(g, cx + mx - 6 * sc, by - mh - 9 * sc, 3 * sc);
        fillDot(g, cx + mx + 7 * sc, by - mh - 6 * sc, 2.5 * sc);
      }
      if (lit) {
        glow = { relX: 0.54, relY: 0.7, radius: 48, color: time === 'night' ? 'rgba(124, 240, 212, 0.42)' : 'rgba(255, 198, 126, 0.36)' };
      }
    } else if (spriteKey === 'coastSeagrass') {
      const r1 = toneByTime('#579972', '#4f7c66', '#264b46', time);
      const r2 = toneByTime('#79bd8e', '#6d9b7c', '#36655c', time);
      const fl = toneByTime('#b8a4e8', '#c89ab8', '#7574a8', time);
      for (let i = -3; i <= 3; i++) {
        const rx = cx + i * 9;
        const rh = 58 + (3 - Math.abs(i)) * 12;
        g.strokeStyle = i % 2 === 0 ? r2 : r1;
        g.lineWidth = 4.5;
        g.beginPath();
        g.moveTo(rx, by);
        g.quadraticCurveTo(rx + i * 6, by - rh * 0.55, rx + i * 11, by - rh);
        g.stroke();
        if (Math.abs(i) <= 2) {
          g.fillStyle = fl;
          g.beginPath();
          g.ellipse(rx + i * 11, by - rh, 4.5, 7.5, i * 0.2, 0, Math.PI * 2);
          g.fill();
        }
      }
    } else if (spriteKey === 'coastPierLantern' || spriteKey === 'desertLantern' || spriteKey === 'snowLantern' || spriteKey === 'autumnBenchLamp') {
      const wood = toneByTime('#7d5a42', '#644438', '#33262c', time);
      const lit = time === 'night' || time === 'sunset';
      g.fillStyle = wood;
      fillRounded(g, cx - 7, by - 96, 14, 96, 3);
      fillRounded(g, cx - 7, by - 96, 34, 8, 3);
      g.strokeStyle = toneByTime('#4a3c38', '#3c2e2e', '#1e1b24', time);
      g.lineWidth = 2.4;
      g.beginPath();
      g.moveTo(cx + 21, by - 88);
      g.lineTo(cx + 21, by - 76);
      g.stroke();
      g.fillStyle = lit ? '#ffe28e' : '#f4e7c6';
      fillRounded(g, cx + 12, by - 76, 18, 22, 4);
      g.fillStyle = toneByTime('#554844', '#463838', '#25232e', time);
      g.beginPath();
      g.moveTo(cx + 9, by - 75);
      g.lineTo(cx + 21, by - 84);
      g.lineTo(cx + 33, by - 75);
      g.closePath();
      g.fill();
      if (spriteKey === 'snowLantern') {
        g.fillStyle = toneByTime('#f4fbff', '#eed8df', '#a2bcd6', time);
        g.beginPath();
        g.ellipse(cx + 21, by - 82, 13, 4.5, 0, 0, Math.PI * 2);
        g.fill();
      }
      if (lit) {
        glow = { relX: 0.63, relY: 0.56, radius: 58, color: 'rgba(255, 212, 122, 0.58)' };
      }
    } else if (spriteKey === 'coastDriftwood') {
      const wood = toneByTime('#b99e82', '#9d7d68', '#524952', time);
      const shell = toneByTime('#ffd4c8', '#f2b2a4', '#947c96', time);
      const star = toneByTime('#f28c72', '#de765e', '#885662', time);
      g.fillStyle = wood;
      fillRounded(g, cx - 46, by - 22, 86, 16, 8);
      g.fillStyle = shell;
      g.beginPath();
      g.arc(cx - 22, by - 4, 11, Math.PI, 0);
      g.fill();
      g.fillStyle = star;
      fillDot(g, cx + 24, by - 7, 8);
    } else if (spriteKey === 'meadowBlossomTree') {
      const bark = toneByTime('#865940', '#694134', '#33242e', time);
      const leaf1 = toneByTime('#58a85e', '#4f854c', '#22453b', time);
      const leaf2 = toneByTime('#7bc76e', '#6da25a', '#305c4d', time);
      const fl = toneByTime('#fff2f6', '#ffd6dc', '#b8acc8', time);
      g.fillStyle = bark;
      fillRounded(g, cx - 12, by - 110, 24, 110, 6);
      g.fillStyle = leaf1;
      fillDot(g, cx - 26, by - 164, 48);
      fillDot(g, cx + 28, by - 160, 44);
      fillDot(g, cx, by - 204, 58);
      g.fillStyle = leaf2;
      fillDot(g, cx - 12, by - 208, 42);
      fillDot(g, cx + 18, by - 186, 36);
      g.fillStyle = fl;
      for (const [fx, fy] of [[-32, -168], [-8, -220], [22, -196], [34, -158], [-16, -184], [8, -162]]) {
        fillDot(g, cx + fx, by + fy, 6);
      }
    } else if (spriteKey === 'meadowWildflowers') {
      const st = toneByTime('#4f9448', '#4a7a42', '#234535', time);
      const p1 = toneByTime('#fff8e6', '#ffe4c4', '#b8c8e2', time);
      const p2 = toneByTime('#ffc6d6', '#f2a4b6', '#9a8ab4', time);
      const ctr = toneByTime('#f8c448', '#e6a038', '#8a7a56', time);
      for (let i = -2; i <= 2; i++) {
        const fx = cx + i * 16;
        const fh = 38 + (2 - Math.abs(i)) * 10;
        g.strokeStyle = st;
        g.lineWidth = 3.2;
        g.beginPath();
        g.moveTo(fx, by);
        g.quadraticCurveTo(fx + i * 3, by - fh * 0.5, fx + i * 5, by - fh);
        g.stroke();
        g.fillStyle = i % 2 === 0 ? p1 : p2;
        fillDot(g, fx + i * 5, by - fh, 8.5);
        g.fillStyle = ctr;
        fillDot(g, fx + i * 5, by - fh, 3.6);
      }
    } else if (spriteKey === 'desertSage') {
      const s1 = toneByTime('#7d9c6e', '#6d7c58', '#33443c', time);
      const s2 = toneByTime('#9db888', '#8c966a', '#44584e', time);
      const fl = toneByTime('#f6a47a', '#e68c64', '#8e626c', time);
      g.fillStyle = s1;
      fillDot(g, cx - 24, by - 22, 26);
      fillDot(g, cx + 22, by - 20, 24);
      fillDot(g, cx, by - 34, 30);
      g.fillStyle = s2;
      fillDot(g, cx - 6, by - 36, 22);
      g.fillStyle = fl;
      for (const [bx, byo] of [[-18, -32], [8, -42], [22, -24]]) {
        fillDot(g, cx + bx, by + byo, 4.5);
      }
    } else if (spriteKey === 'autumnGinkgo' || spriteKey === 'autumnMaple') {
      const isGinkgo = spriteKey === 'autumnGinkgo';
      const bark = toneByTime('#6e4c3e', '#56362e', '#2a2028', time);
      const c1 = isGinkgo
        ? toneByTime('#d68f2c', '#bd7028', '#5c422c', time)
        : toneByTime('#b84534', '#9e382c', '#4f2832', time);
      const c2 = isGinkgo
        ? toneByTime('#f2b642', '#e09236', '#7a5838', time)
        : toneByTime('#da6242', '#c44e38', '#683440', time);
      const c3 = isGinkgo
        ? toneByTime('#ffd46b', '#f5b252', '#997048', time)
        : toneByTime('#f08a54', '#e06e48', '#844650', time);
      g.fillStyle = bark;
      fillRounded(g, cx - 11, by - 118, 22, 118, 6);
      g.fillStyle = c1;
      fillDot(g, cx - 28, by - 166, 46);
      fillDot(g, cx + 28, by - 164, 44);
      fillDot(g, cx, by - 216, 56);
      g.fillStyle = c2;
      fillDot(g, cx - 10, by - 212, 46);
      fillDot(g, cx + 18, by - 186, 38);
      g.fillStyle = c3;
      fillDot(g, cx - 14, by - 238, 28);
    } else if (spriteKey === 'stormRefugeLantern') {
      const wood = toneByTime('#4a4e5c', '#3c3644', '#222634', time);
      const roof = toneByTime('#343c4a', '#2b2836', '#181c28', time);
      g.fillStyle = wood;
      fillRounded(g, cx - 26, by - 120, 10, 120, 3);
      fillRounded(g, cx + 16, by - 120, 10, 120, 3);
      fillRounded(g, cx - 32, by - 18, 64, 18, 4);
      g.fillStyle = roof;
      g.beginPath();
      g.moveTo(cx - 46, by - 116);
      g.lineTo(cx, by - 150);
      g.lineTo(cx + 46, by - 116);
      g.closePath();
      g.fill();
      g.fillStyle = '#ffe598';
      fillRounded(g, cx - 11, by - 102, 22, 28, 5);
      glow = { relX: 0.5, relY: 0.72, radius: 74, color: 'rgba(255, 214, 126, 0.56)' };
    } else if (spriteKey === 'stormBoulder') {
      const rock1 = toneByTime('#475362', '#3d3c4a', '#232c3a', time);
      const rock2 = toneByTime('#5d6c7d', '#504e5e', '#323e50', time);
      const moss = toneByTime('#4e6e5c', '#45544e', '#263a38', time);
      g.fillStyle = rock1;
      g.beginPath();
      g.moveTo(cx - 48, by);
      g.quadraticCurveTo(cx - 36, by - 46, cx - 4, by - 44);
      g.quadraticCurveTo(cx + 38, by - 40, cx + 48, by);
      g.closePath();
      g.fill();
      g.fillStyle = rock2;
      g.beginPath();
      g.moveTo(cx - 28, by);
      g.quadraticCurveTo(cx - 10, by - 36, cx + 18, by - 28);
      g.quadraticCurveTo(cx + 32, by - 14, cx + 36, by);
      g.closePath();
      g.fill();
      g.fillStyle = moss;
      g.beginPath();
      g.ellipse(cx - 10, by - 38, 16, 6, -0.15, 0, Math.PI * 2);
      g.fill();
    } else if (spriteKey === 'ruinsPillar') {
      const st1 = toneByTime('#7a828c', '#6a626e', '#394050', time);
      const st2 = toneByTime('#969ea8', '#837984', '#4a5264', time);
      const ivy = toneByTime('#568562', '#4c6a54', '#26423a', time);
      const fl = toneByTime('#f8e4ea', '#f0c4ca', '#a89cb8', time);
      g.fillStyle = st1;
      fillRounded(g, cx - 36, by - 16, 72, 16, 4);
      fillRounded(g, cx - 24, by - 178, 48, 164, 4);
      g.fillStyle = st2;
      fillRounded(g, cx - 30, by - 190, 60, 16, 4);
      g.fillStyle = ivy;
      fillDot(g, cx - 18, by - 174, 16);
      fillDot(g, cx - 6, by - 156, 12);
      fillDot(g, cx + 16, by - 18, 14);
      g.strokeStyle = ivy;
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(cx - 14, by - 168);
      g.quadraticCurveTo(cx - 26, by - 122, cx - 12, by - 88);
      g.stroke();
      g.fillStyle = fl;
      for (const [bx, byo] of [[-18, -172], [-14, -124], [14, -22], [22, -12]]) {
        fillDot(g, cx + bx, by + byo, 5);
      }
    } else if (spriteKey === 'ruinsAlcoveLamp') {
      const st = toneByTime('#757c86', '#655e6a', '#383e4e', time);
      const ivy = toneByTime('#557f60', '#4b6552', '#263e38', time);
      g.fillStyle = st;
      fillRounded(g, cx - 28, by - 120, 56, 120, 26);
      g.fillStyle = toneByTime('#4a5058', '#3e3844', '#222632', time);
      fillRounded(g, cx - 16, by - 98, 32, 48, 16);
      g.fillStyle = ivy;
      fillDot(g, cx - 20, by - 110, 12);
      fillDot(g, cx + 22, by - 12, 12);
      g.fillStyle = '#ffe294';
      fillRounded(g, cx - 6, by - 76, 12, 18, 4);
      glow = { relX: 0.5, relY: 0.78, radius: 64, color: 'rgba(255, 208, 124, 0.52)' };
    } else if (spriteKey === 'ruinsMossFern') {
      const st = toneByTime('#7f8892', '#6e6672', '#3c4352', time);
      const moss = toneByTime('#5b8a64', '#506c56', '#28423a', time);
      const fl = toneByTime('#f8e4ea', '#efc2c8', '#a498b4', time);
      g.fillStyle = st;
      g.beginPath();
      g.arc(cx - 18, by - 14, 20, Math.PI, 0);
      g.fill();
      g.beginPath();
      g.arc(cx + 18, by - 10, 16, Math.PI, 0);
      g.fill();
      g.fillStyle = moss;
      g.beginPath();
      g.ellipse(cx - 14, by - 26, 18, 8, -0.1, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = fl;
      for (const [bx, byo] of [[-20, -30], [-6, -34], [14, -20]]) {
        fillDot(g, cx + bx, by + byo, 4.5);
      }
    } else if (spriteKey === 'galeHeather') {
      const h1 = toneByTime('#7e6258', '#684846', '#382a34', time);
      const h2 = toneByTime('#a88464', '#8e5e50', '#4f3a44', time);
      const bl = toneByTime('#cfa0b4', '#c47c88', '#7c5674', time);
      for (let i = -3; i <= 3; i++) {
        const bx = cx + i * 9;
        const bh = 54 + (3 - Math.abs(i)) * 11;
        g.strokeStyle = i % 2 === 0 ? h2 : h1;
        g.lineWidth = 4;
        g.beginPath();
        g.moveTo(bx, by);
        g.quadraticCurveTo(bx - 12, by - bh * 0.55, bx - 26, by - bh);
        g.stroke();
        g.fillStyle = bl;
        g.beginPath();
        g.arc(bx - 26, by - bh, 4.5, 0, Math.PI * 2);
        g.fill();
      }
    } else if (spriteKey === 'galeCairn') {
      const stones = [
        [0, -10, 32, 11],
        [-2, -28, 24, 9],
        [1, -43, 18, 8],
        [0, -56, 12, 6.5],
      ];
      for (let i = 0; i < stones.length; i++) {
        const [ox, oy, rx, ry] = stones[i];
        g.fillStyle = i % 2 === 0
          ? toneByTime('#6f6868', '#5c4648', '#342c36', time)
          : toneByTime('#8a807d', '#745858', '#463a46', time);
        g.beginPath();
        g.ellipse(cx + ox, by + oy, rx, ry, 0, 0, Math.PI * 2);
        g.fill();
      }
      g.fillStyle = toneByTime('#d97856', '#d8664a', '#944a48', time);
      g.beginPath();
      g.moveTo(cx + 10, by - 54);
      g.quadraticCurveTo(cx + 28, by - 58, cx + 38, by - 50);
      g.lineTo(cx + 30, by - 44);
      g.closePath();
      g.fill();
    } else if (spriteKey === 'galeWindbreakLantern') {
      const wood = toneByTime('#5e4942', '#4c3432', '#281f28', time);
      g.fillStyle = wood;
      g.beginPath();
      g.roundRect(cx - 8, by - 122, 16, 122, 4);
      g.roundRect(cx - 8, by - 122, 42, 10, 4);
      g.fill();
      g.fillStyle = '#ffd27a';
      g.beginPath();
      g.roundRect(cx + 16, by - 106, 20, 26, 5);
      g.fill();
      glow = { relX: 0.63, relY: 0.72, radius: 66, color: 'rgba(255, 194, 108, 0.56)' };
    }

    const entry = { canvas: c, glow };
    customSpriteCache.set(cacheKey, entry);
    return entry;
  }

  function drawGroundRimDetails(ctx, pts, camX, anchorX, biome, time, elapsed, windSwayMult) {
    const isNight = time === 'night';
    const isSunset = time === 'sunset';
    ctx.save();
    for (let i = 1; i < pts.length - 1; i++) {
      const p = pts[i];
      const wx = Math.round((camX + (p.x - anchorX)) / 28);
      const hash = Math.abs(Math.sin(wx * 12.9898) * 43758.5453) % 1;
      if (hash < 0.24) continue;
      const sway = Math.sin(elapsed * 1.9 + wx * 0.7) * 2.8 * windSwayMult;

      if (biome === 'meadow' || biome === 'forest') {
        const bladeCol = biome === 'forest'
          ? (isNight ? '#1f4438' : isSunset ? '#3b5c3c' : '#427c44')
          : (isNight ? '#355c44' : isSunset ? '#73a63e' : '#7ac248');
        ctx.strokeStyle = bladeCol;
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(p.x - 3, p.y + 1);
        ctx.quadraticCurveTo(p.x - 4 + sway * 0.4, p.y - 6, p.x - 5 + sway, p.y - 10 - (hash * 5));
        ctx.moveTo(p.x + 2, p.y + 1);
        ctx.quadraticCurveTo(p.x + 2 + sway * 0.5, p.y - 5, p.x + 4 + sway, p.y - 8 - (hash * 4));
        ctx.stroke();
        if (biome === 'meadow' && hash > 0.78) {
          ctx.fillStyle = isNight ? 'rgba(218,232,255,0.68)' : '#fff7d6';
          ctx.beginPath();
          ctx.arc(p.x + sway, p.y - 11, 2.3, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (biome === 'asia') {
        if (hash > 0.68) {
          ctx.fillStyle = isNight ? 'rgba(222,164,192,0.58)' : '#ffc8da';
          ctx.beginPath();
          ctx.ellipse(p.x, p.y + 3, 3.2, 1.8, hash * 3, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = isNight ? 'rgba(66,86,74,0.65)' : '#658f54';
          ctx.beginPath();
          ctx.arc(p.x, p.y + 2, 3.6, Math.PI, 0);
          ctx.fill();
        }
      } else if (biome === 'coast') {
        if (hash > 0.74) {
          ctx.fillStyle = isNight ? 'rgba(212,202,216,0.52)' : '#ffe0d2';
          ctx.beginPath();
          ctx.arc(p.x, p.y + 4, 3.0, Math.PI, 0);
          ctx.fill();
        } else if (hash > 0.44) {
          ctx.strokeStyle = isNight ? 'rgba(66,112,96,0.6)' : '#6eb07e';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y + 2);
          ctx.quadraticCurveTo(p.x + sway * 0.5, p.y - 6, p.x + sway * 1.1, p.y - 10);
          ctx.stroke();
        }
      } else if (biome === 'autumn') {
        ctx.fillStyle = hash > 0.62
          ? (isNight ? 'rgba(138,76,56,0.7)' : '#e2703c')
          : (isNight ? 'rgba(148,108,58,0.7)' : '#f2aa48');
        ctx.beginPath();
        ctx.ellipse(p.x, p.y + 3, 3.6, 2.0, hash * 4, 0, Math.PI * 2);
        ctx.fill();
      } else if (biome === 'snow') {
        ctx.fillStyle = isNight ? 'rgba(182,210,236,0.55)' : 'rgba(255,255,255,0.82)';
        ctx.beginPath();
        ctx.ellipse(p.x, p.y + 1, 7 + hash * 6, 3.2, 0, Math.PI, 0);
        ctx.fill();
      } else if (biome === 'ruins') {
        ctx.fillStyle = isNight ? 'rgba(54,74,64,0.65)' : '#5f8764';
        ctx.beginPath();
        ctx.arc(p.x, p.y + 2, 4.2, Math.PI, 0);
        ctx.fill();
        if (hash > 0.8) {
          ctx.fillStyle = isNight ? 'rgba(218,208,236,0.6)' : '#f8e6ee';
          ctx.beginPath();
          ctx.arc(p.x, p.y - 2, 2.1, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (biome === 'gale') {
        ctx.strokeStyle = isNight ? 'rgba(116,92,82,0.75)' : '#94765e';
        ctx.lineWidth = 1.9;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y + 2);
        ctx.quadraticCurveTo(p.x - 4 + sway, p.y - 5, p.x - 9 + sway * 1.4, p.y - 9);
        ctx.stroke();
      } else if (biome === 'storm' && hash > 0.72) {
        // Subtle rain puddle sheen on the storm path
        ctx.fillStyle = isNight ? 'rgba(154,194,238,0.28)' : 'rgba(212,232,252,0.34)';
        ctx.beginPath();
        ctx.ellipse(p.x, p.y + 4, 14, 2.4, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawBiomeLedge(ctx, sx, sy, w, biome, theme, isNight) {
    ctx.save();
    // Soft drop shadow
    ctx.fillStyle = 'rgba(0,0,0,0.14)';
    ctx.beginPath();
    ctx.roundRect(sx + 4, sy + 7, w - 8, 22, 10);
    ctx.fill();
    // Underside thickness
    ctx.fillStyle = theme.capShadow;
    ctx.beginPath();
    ctx.roundRect(sx, sy + 6, w, 20, 10);
    ctx.fill();
    // Hanging biome natural accents underneath ledge
    if (biome === 'forest' || biome === 'ruins' || biome === 'meadow') {
      ctx.strokeStyle = isNight ? 'rgba(48,88,68,0.7)' : 'rgba(78,128,74,0.72)';
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      for (let v = 18; v < w - 16; v += 28) {
        const len = 10 + ((v * 7) % 10);
        ctx.beginPath();
        ctx.moveTo(sx + v, sy + 20);
        ctx.quadraticCurveTo(sx + v - 2, sy + 20 + len * 0.5, sx + v + 1, sy + 20 + len);
        ctx.stroke();
      }
    } else if (biome === 'snow') {
      ctx.fillStyle = isNight ? 'rgba(182,212,238,0.72)' : 'rgba(244,250,255,0.88)';
      for (let v = 16; v < w - 14; v += 22) {
        ctx.beginPath();
        ctx.moveTo(sx + v - 4, sy + 20);
        ctx.lineTo(sx + v, sy + 29 + (v % 5));
        ctx.lineTo(sx + v + 4, sy + 20);
        ctx.closePath();
        ctx.fill();
      }
    } else if (biome === 'asia') {
      ctx.fillStyle = isNight ? 'rgba(188,136,162,0.7)' : '#ffb8cc';
      for (let v = 16; v < w - 16; v += 30) {
        ctx.beginPath();
        gArc(ctx, sx + v, sy + 18, 4);
        ctx.fill();
      }
    }
    // Top cap
    ctx.fillStyle = theme.cap;
    ctx.beginPath();
    ctx.roundRect(sx, sy, w, 16, 8);
    ctx.fill();
    // Top rim highlight
    ctx.strokeStyle = theme.rim;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(sx + 10, sy + 1.5);
    ctx.lineTo(sx + w - 10, sy + 1.5);
    ctx.stroke();
    ctx.restore();
  }

  function gArc(ctx, x, y, r) {
    ctx.arc(x, y, r, 0, Math.PI * 2);
  }

  function drawBiomeThorn(ctx, sx, sy, w, angle, biome, isNight) {
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(angle);
    if (biome === 'desert' || biome === 'coast') {
      // Soft rounded little prickly-pear / sea-thistle cushion
      ctx.fillStyle = isNight ? '#355848' : '#4f8a5e';
      for (let k = -1; k <= 1; k++) {
        ctx.beginPath();
        ctx.ellipse(k * 10, -6 - (k === 0 ? 3 : 0), 6.5, 9, k * 0.25, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = isNight ? '#b8828c' : '#f49ca4';
      ctx.beginPath();
      ctx.arc(0, -16, 3, 0, Math.PI * 2);
      ctx.fill();
    } else if (biome === 'snow') {
      // Soft translucent frost crystals
      ctx.fillStyle = isNight ? 'rgba(154,202,238,0.82)' : 'rgba(202,236,255,0.92)';
      const spikes = 3;
      const sw = w / spikes;
      for (let s = 0; s < spikes; s++) {
        const lx = -w * 0.5 + s * sw;
        ctx.beginPath();
        ctx.moveTo(lx + 2, 0);
        ctx.lineTo(lx + sw * 0.5, -13);
        ctx.lineTo(lx + sw - 2, 0);
        ctx.closePath();
        ctx.fill();
      }
    } else {
      // Soft curved natural bramble tuft with tiny berry/blossom accents
      ctx.strokeStyle = isNight ? '#463836' : '#6e4e42';
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      for (let s = -1; s <= 1; s++) {
        ctx.beginPath();
        ctx.moveTo(s * 10, 0);
        ctx.quadraticCurveTo(s * 14, -9, s * 8, -13);
        ctx.stroke();
      }
      ctx.fillStyle = isNight ? '#82464e' : '#d6686e';
      ctx.beginPath();
      ctx.arc(-6, -10, 2.5, 0, Math.PI * 2);
      ctx.arc(7, -11, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawBiomeLivingBackdrop(ctx, biome, time, elapsed, vw, vh, baseGroundY, camX, worldWidth, sunX, sunY, theme) {
    const isNight = time === 'night';
    const isSunset = time === 'sunset';

    if (biome === 'meadow') {
      // Distant cozy windmill perched cleanly atop a rolling far hill + grazing sheep
      const wmPeriod = 1400;
      const wmX = mod(540 - camX * 0.16, wmPeriod) - 160;
      if (wmX > -140 && wmX < vw + 140) {
        const hillY = baseGroundY - 94;
        ctx.save();
        // Soft distant hillside mound supporting the windmill
        ctx.fillStyle = isNight ? '#1b3048' : isSunset ? '#725c5a' : '#79a868';
        ctx.beginPath();
        ctx.ellipse(wmX + 6, hillY + 52, 130, 38, 0, Math.PI, 0);
        ctx.fill();

        ctx.translate(wmX, hillY);
        const wmColor = isNight ? '#1c2b48' : isSunset ? '#5e4554' : '#6c8d67';
        ctx.fillStyle = wmColor;
        // Tower
        ctx.beginPath();
        ctx.moveTo(-11, 24);
        ctx.lineTo(-7, -28);
        ctx.lineTo(7, -28);
        ctx.lineTo(11, 24);
        ctx.closePath();
        ctx.fill();
        // Dome cap
        ctx.beginPath();
        ctx.arc(0, -28, 7.5, Math.PI, 0);
        ctx.fill();
        // Tiny warm window at night/sunset
        if (isNight || isSunset) {
          ctx.fillStyle = isNight ? 'rgba(255,214,122,0.86)' : 'rgba(255,220,148,0.72)';
          ctx.fillRect(-2.5, -14, 5, 6);
        }
        // Slowly spinning blades
        ctx.translate(0, -26);
        ctx.rotate(elapsed * 0.36);
        ctx.strokeStyle = wmColor;
        ctx.lineWidth = 2.2;
        for (let b = 0; b < 4; b++) {
          ctx.rotate(Math.PI * 0.5);
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(0, -28);
          ctx.stroke();
          ctx.fillStyle = isNight ? 'rgba(136,162,196,0.45)' : 'rgba(245,240,224,0.68)';
          ctx.fillRect(1.5, -26, 6, 18);
        }
        ctx.restore();
      }

      // Distant cozy sheep grazing quietly on a rolling green hill
      const sheepBaseX = mod(980 - camX * 0.19, 1400) - 140;
      if (sheepBaseX > -120 && sheepBaseX < vw + 120) {
        ctx.save();
        for (let s = 0; s < 3; s++) {
          const sx = sheepBaseX + s * 28;
          const sy = baseGroundY - 62 - (s % 2) * 5;
          const graze = Math.sin(elapsed * 1.4 + s * 2.1) * 1.2;
          ctx.fillStyle = isNight ? 'rgba(176,196,216,0.58)' : isSunset ? 'rgba(255,232,208,0.82)' : 'rgba(252,250,244,0.88)';
          ctx.beginPath();
          ctx.ellipse(sx, sy - 4, 7.5, 5, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = isNight ? '#1b2638' : '#584e48';
          ctx.beginPath();
          ctx.arc(sx + 6.5, sy - 3 + graze, 2.6, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Occasional cute hopping rabbit silhouette along distant hill ridge
      const rabbitCycle = 11.5;
      const rt = (elapsed * 0.85) % rabbitCycle;
      if (rt < 6.5) {
        const p = rt / 6.5;
        const rx = mod(320 - camX * 0.22 + p * 260, vw + 160) - 80;
        const hopPhase = (rt * 3.4) % 1;
        const hopY = Math.abs(Math.sin(hopPhase * Math.PI)) * 6;
        const ry = baseGroundY - 26 - hopY;
        ctx.save();
        ctx.translate(rx, ry);
        ctx.fillStyle = isNight ? 'rgba(18,28,46,0.72)' : isSunset ? 'rgba(72,46,48,0.65)' : 'rgba(62,88,52,0.58)';
        ctx.beginPath();
        ctx.ellipse(0, -4, 5.5, 4, 0, 0, Math.PI * 2);
        ctx.ellipse(5, -7, 3.2, 2.8, -0.1, 0, Math.PI * 2);
        ctx.ellipse(4.4, -12, 1.3, 4.2, -0.25, 0, Math.PI * 2);
        ctx.ellipse(6.2, -11.5, 1.2, 3.8, 0.15, 0, Math.PI * 2);
        ctx.arc(-5.6, -4.5, 1.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    } else if (biome === 'desert') {
      // Soft Milky Way stardust band in the clear desert night sky
      if (isNight) {
        ctx.save();
        ctx.translate(vw * 0.45, vh * 0.24);
        ctx.rotate(-0.28);
        const mw = ctx.createLinearGradient(0, -64, 0, 64);
        mw.addColorStop(0, 'rgba(164,196,255,0)');
        mw.addColorStop(0.5, 'rgba(176,204,255,0.12)');
        mw.addColorStop(1, 'rgba(164,196,255,0)');
        ctx.fillStyle = mw;
        ctx.fillRect(-vw * 0.7, -64, vw * 1.4, 128);
        ctx.restore();
      }

      // Serene palm-fringed Oasis Pool reflecting sky & moonlight in mid-far valley
      const oasisX = mod(760 - camX * 0.16, 1500) - 180;
      if (oasisX > -160 && oasisX < vw + 160) {
        const oy = baseGroundY - 30;
        ctx.save();
        const poolG = ctx.createLinearGradient(oasisX - 95, oy, oasisX + 95, oy);
        poolG.addColorStop(0, isNight ? 'rgba(42,88,128,0)' : 'rgba(92,174,204,0)');
        poolG.addColorStop(0.25, isNight ? 'rgba(62,118,162,0.72)' : isSunset ? 'rgba(186,136,158,0.76)' : 'rgba(92,182,214,0.76)');
        poolG.addColorStop(0.75, isNight ? 'rgba(62,118,162,0.72)' : isSunset ? 'rgba(232,164,132,0.76)' : 'rgba(116,202,226,0.76)');
        poolG.addColorStop(1, isNight ? 'rgba(42,88,128,0)' : 'rgba(92,174,204,0)');
        ctx.fillStyle = poolG;
        ctx.beginPath();
        ctx.ellipse(oasisX, oy, 98, 12, 0, 0, Math.PI * 2);
        ctx.fill();
        // Shimmering reflection line
        ctx.strokeStyle = isNight ? 'rgba(220,236,255,0.45)' : 'rgba(255,244,206,0.6)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(oasisX - 28 + Math.sin(elapsed * 1.4) * 6, oy);
        ctx.lineTo(oasisX + 26 + Math.sin(elapsed * 1.4) * 6, oy);
        ctx.stroke();
        // Warm camp lantern near oasis at sunset/night
        if (isNight || isSunset) {
          const lg = ctx.createRadialGradient(oasisX + 54, oy - 8, 1, oasisX + 54, oy - 8, 26);
          lg.addColorStop(0, 'rgba(255,224,142,0.92)');
          lg.addColorStop(1, 'rgba(255,180,96,0)');
          ctx.fillStyle = lg;
          ctx.beginPath();
          ctx.arc(oasisX + 54, oy - 8, 26, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Distant camel caravan silhouette slowly walking across horizon dune ridge
      const caravanBase = mod(-camX * 0.08 + elapsed * 7.5, vw + 420) - 210;
      const caravanY = baseGroundY - 48;
      ctx.save();
      ctx.fillStyle = isNight ? 'rgba(18,24,48,0.75)' : isSunset ? 'rgba(76,38,28,0.68)' : 'rgba(116,78,46,0.56)';
      for (let c = 0; c < 3; c++) {
        const cx = caravanBase - c * 28;
        const stride = Math.sin(elapsed * 2.2 + c * 1.1) * 1.8;
        const sc = c === 1 ? 0.92 : c === 2 ? 0.84 : 1;
        ctx.save();
        ctx.translate(cx, caravanY + Math.sin(elapsed * 2.2 + c) * 0.6);
        ctx.scale(sc, sc);
        // Body + hump
        ctx.beginPath();
        ctx.ellipse(0, -10, 8, 4.2, 0, 0, Math.PI * 2);
        ctx.arc(-1, -13.5, 4.2, Math.PI, 0);
        ctx.fill();
        // Neck + head
        ctx.beginPath();
        ctx.moveTo(6, -11);
        ctx.quadraticCurveTo(10, -16, 12.5, -18.5);
        ctx.lineTo(14.5, -17.5);
        ctx.quadraticCurveTo(11, -12, 7.5, -8.5);
        ctx.closePath();
        ctx.fill();
        // Legs
        ctx.fillRect(-5 + stride * 0.6, -7, 1.8, 7);
        ctx.fillRect(-1 - stride * 0.6, -7, 1.8, 7);
        ctx.fillRect(3 + stride * 0.6, -7, 1.8, 7);
        ctx.fillRect(6 - stride * 0.6, -7, 1.8, 7);
        ctx.restore();
      }
      ctx.restore();

      // Circling desert hawk high in the daytime sky
      if (!isNight) {
        const hx = vw * 0.34 + Math.cos(elapsed * 0.28) * 110;
        const hy = vh * 0.22 + Math.sin(elapsed * 0.56) * 18;
        const bank = Math.sin(elapsed * 0.28) * 0.24;
        ctx.save();
        ctx.translate(hx, hy);
        ctx.rotate(bank);
        ctx.strokeStyle = isSunset ? 'rgba(68,36,28,0.58)' : 'rgba(92,66,44,0.52)';
        ctx.lineWidth = 1.9;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-14, -2);
        ctx.quadraticCurveTo(-6, -7, 0, 0);
        ctx.quadraticCurveTo(6, -7, 14, -2);
        ctx.stroke();
        ctx.restore();
      }
    } else if (biome === 'snow') {
      // Shimmering translucent aurora borealis curtain ribbon at night
      if (isNight) {
        ctx.save();
        for (let band = 0; band < 2; band++) {
          const baseY = vh * (0.16 + band * 0.08);
          const grad = ctx.createLinearGradient(0, baseY - 50, 0, baseY + 60);
          grad.addColorStop(0, 'rgba(90,235,190,0)');
          grad.addColorStop(0.42, band === 0 ? 'rgba(96,232,196,0.22)' : 'rgba(138,186,255,0.18)');
          grad.addColorStop(0.75, band === 0 ? 'rgba(128,176,255,0.14)' : 'rgba(182,138,242,0.12)');
          grad.addColorStop(1, 'rgba(90,235,190,0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          const steps = 20;
          ctx.moveTo(0, baseY + 58);
          for (let i = 0; i <= steps; i++) {
            const x = (i / steps) * vw;
            const wave = Math.sin(i * 0.55 + elapsed * (0.45 + band * 0.15) + band * 2.1) * 18;
            ctx.lineTo(x, baseY - 38 + wave);
          }
          ctx.lineTo(vw, baseY + 58);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }

      // Soft mountain peak with blowing snow plume / spindrift
      const peakX = mod(460 - camX * 0.1, vw + 500) - 180;
      const peakY = baseGroundY - 175;
      ctx.save();
      ctx.fillStyle = isNight ? 'rgba(34,54,84,0.82)' : isSunset ? 'rgba(126,112,138,0.68)' : 'rgba(156,192,218,0.62)';
      ctx.beginPath();
      ctx.moveTo(peakX - 180, baseGroundY + 10);
      ctx.lineTo(peakX, peakY);
      ctx.lineTo(peakX + 190, baseGroundY + 10);
      ctx.closePath();
      ctx.fill();
      // Snow cap
      ctx.fillStyle = isNight ? 'rgba(176,204,232,0.44)' : 'rgba(244,250,255,0.72)';
      ctx.beginPath();
      ctx.moveTo(peakX, peakY);
      ctx.lineTo(peakX - 58, peakY + 60);
      ctx.lineTo(peakX - 18, peakY + 46);
      ctx.lineTo(peakX + 14, peakY + 64);
      ctx.lineTo(peakX + 62, peakY + 58);
      ctx.closePath();
      ctx.fill();
      // Blowing spindrift plume streaming off peak
      for (let i = 0; i < 6; i++) {
        const p = (elapsed * 0.42 + i * 0.165) % 1;
        const sx = peakX + p * 110;
        const sy = peakY + 4 + Math.sin(p * Math.PI * 2 + i) * 5 - p * 8;
        ctx.globalAlpha = Math.sin(p * Math.PI) * (isNight ? 0.36 : 0.56);
        ctx.fillStyle = '#f2f8ff';
        ctx.beginPath();
        ctx.ellipse(sx, sy, 14 + p * 22, 2.5 + p * 4.5, -0.1, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Cozy steaming natural Hot Spring (Onsen) pool nestled in snow
      const onsenX = mod(1140 - camX * 0.2, 1500) - 160;
      if (onsenX > -120 && onsenX < vw + 120) {
        const oy = baseGroundY - 18;
        ctx.save();
        ctx.fillStyle = isNight ? '#3a4a60' : '#6e7c8c';
        ctx.beginPath();
        ctx.ellipse(onsenX, oy + 2, 48, 12, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = isNight ? 'rgba(116,184,218,0.72)' : 'rgba(156,222,238,0.82)';
        ctx.beginPath();
        ctx.ellipse(onsenX, oy, 40, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        for (let i = 0; i < 4; i++) {
          const p = (elapsed * 0.26 + i * 0.25) % 1;
          const sx = onsenX - 18 + i * 12 + Math.sin(p * Math.PI * 2 + i) * 5;
          const sy = oy - 6 - p * 34;
          ctx.globalAlpha = Math.sin(p * Math.PI) * 0.45;
          ctx.fillStyle = '#f2f8ff';
          ctx.beginPath();
          ctx.arc(sx, sy, 4 + p * 7, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Cozy distant wooden cabin with rising chimney smoke
      const cabX = mod(820 - camX * 0.18, 1500) - 180;
      if (cabX > -120 && cabX < vw + 120) {
        drawCottageWithSmoke(
          ctx,
          cabX,
          baseGroundY - 26,
          0.98,
          isNight ? '#24344e' : isSunset ? '#5e4a5a' : '#6e7e92',
          isNight ? 'rgba(255,214,126,0.92)' : 'rgba(255,222,148,0.78)',
          'rgba(240,248,255,0.85)',
          elapsed,
          0.3
        );
      }

      // Occasional hopping snow hare across far snowdrift
      const hareCycle = 12;
      const ht = (elapsed * 0.9 + 3) % hareCycle;
      if (ht < 6) {
        const p = ht / 6;
        const hx = mod(120 - camX * 0.24 + p * 280, vw + 160) - 80;
        const hopY = Math.abs(Math.sin(ht * 3.6 * Math.PI)) * 6;
        ctx.save();
        ctx.translate(hx, baseGroundY - 12 - hopY);
        ctx.fillStyle = isNight ? 'rgba(196,220,244,0.72)' : 'rgba(255,255,255,0.86)';
        ctx.beginPath();
        ctx.ellipse(0, -3.5, 5, 3.6, 0, 0, Math.PI * 2);
        ctx.ellipse(4.5, -6.5, 2.8, 2.4, 0, 0, Math.PI * 2);
        ctx.ellipse(4, -10.5, 1.1, 3.8, -0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    } else if (biome === 'autumn') {
      // Migrating V-formation bird flock gliding gently across sky
      if (!isNight) {
        const fx = mod(elapsed * 22 + 120, vw + 260) - 130;
        const fy = vh * (isSunset ? 0.22 : 0.18) + Math.sin(elapsed * 0.6) * 10;
        ctx.save();
        ctx.strokeStyle = isSunset ? 'rgba(66,34,42,0.58)' : 'rgba(72,56,48,0.48)';
        ctx.lineWidth = 1.6;
        ctx.lineCap = 'round';
        const offsets = [
          [0, 0],
          [-16, -9],
          [-16, 9],
          [-32, -18],
          [-32, 18],
          [-48, -26],
        ];
        for (let i = 0; i < offsets.length; i++) {
          const [ox, oy] = offsets[i];
          const flap = Math.sin(elapsed * 4.5 + i * 0.7) * 3;
          ctx.beginPath();
          ctx.moveTo(fx + ox - 5.5, fy + oy - flap);
          ctx.quadraticCurveTo(fx + ox - 2, fy + oy - 2, fx + ox, fy + oy);
          ctx.quadraticCurveTo(fx + ox + 2, fy + oy - 2, fx + ox + 5.5, fy + oy - flap);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Distant cottage with warm chimney smoke
      const cotX = mod(680 - camX * 0.17, 1500) - 160;
      if (cotX > -120 && cotX < vw + 120) {
        drawCottageWithSmoke(
          ctx,
          cotX,
          baseGroundY - 24,
          0.95,
          isNight ? '#24223a' : isSunset ? '#583834' : '#7b5542',
          isNight ? 'rgba(255,204,116,0.92)' : 'rgba(255,218,142,0.72)',
          'rgba(255,236,216,0.75)',
          elapsed,
          0.7
        );
      }

      // Distant graceful deer silhouette pausing and gently nodding on a ridge
      const deerX = mod(300 - camX * 0.21, 1400) - 140;
      if (deerX > -100 && deerX < vw + 100) {
        const nod = Math.max(0, Math.sin(elapsed * 0.7)) * 0.28;
        ctx.save();
        ctx.translate(deerX, baseGroundY - 28);
        ctx.fillStyle = isNight ? 'rgba(20,22,42,0.76)' : isSunset ? 'rgba(66,34,26,0.72)' : 'rgba(84,52,32,0.62)';
        // Legs
        ctx.fillRect(-7, -14, 1.8, 14);
        ctx.fillRect(-3.5, -14, 1.8, 14);
        ctx.fillRect(3.5, -14, 1.8, 14);
        ctx.fillRect(6.5, -14, 1.8, 14);
        // Body
        ctx.beginPath();
        ctx.ellipse(0, -15, 9.5, 4.5, 0, 0, Math.PI * 2);
        ctx.fill();
        // Neck & head (gentle nod)
        ctx.save();
        ctx.translate(7.5, -16);
        ctx.rotate(nod);
        ctx.beginPath();
        ctx.moveTo(-2, 1);
        ctx.lineTo(1.5, -10);
        ctx.lineTo(4, -9.5);
        ctx.lineTo(2, 1);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(4.5, -10.5, 4, 2.3, 0.15, 0, Math.PI * 2);
        ctx.fill();
        // Antlers
        ctx.strokeStyle = ctx.fillStyle;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(2.5, -12);
        ctx.lineTo(0, -18.5);
        ctx.moveTo(1.2, -15);
        ctx.lineTo(4, -17.5);
        ctx.stroke();
        ctx.restore();
        ctx.restore();
      }
    } else if (biome === 'forest') {
      // Multi-depth rolling mossy cliffs & pine silhouettes
      const farHillColor = isNight ? '#0f2332' : isSunset ? '#493c54' : '#3a6c5a';
      const midHillColor = isNight ? '#132c36' : isSunset ? '#3b3c46' : '#2f5d47';
      const pineFarColor = isNight ? '#0d1f2b' : isSunset ? '#352b3d' : '#285240';
      const pineMidColor = isNight ? '#091822' : isSunset ? '#272630' : '#1e4231';

      // Far rolling cliff ridge
      ctx.save();
      ctx.fillStyle = farHillColor;
      ctx.beginPath();
      ctx.moveTo(0, vh);
      for (let x = 0; x <= vw + 40; x += 40) {
        const wx = x + camX * 0.1;
        const y = baseGroundY - 110 - Math.sin(wx * 0.0042) * 34 - Math.cos(wx * 0.009) * 16;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(vw, vh);
      ctx.closePath();
      ctx.fill();

      // Far pine row
      for (let i = 0; i < 18; i++) {
        const px = mod(i * 112 - camX * 0.18, 18 * 112) - 100;
        if (px < -60 || px > vw + 60) continue;
        const ph = 78 + (i % 4) * 20;
        const baseY = baseGroundY - 62 - Math.sin((i * 112) * 0.0042) * 22;
        drawPineSilhouette(ctx, px, baseY + ph * 0.45, ph * 0.52, ph, pineFarColor);
      }

      // Soft mist wisp band between far and mid pines
      ctx.fillStyle = theme.mistFar;
      for (let i = 0; i < 4; i++) {
        const mx = mod(i * 380 + elapsed * (10 + i * 3) - camX * 0.2, vw + 520) - 260;
        const my = baseGroundY - 78 - (i % 2) * 26;
        ctx.beginPath();
        ctx.ellipse(mx, my, 170, 26, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Mid rolling ridge
      ctx.fillStyle = midHillColor;
      ctx.beginPath();
      ctx.moveTo(0, vh);
      for (let x = 0; x <= vw + 40; x += 40) {
        const wx = x + camX * 0.2;
        const y = baseGroundY - 46 - Math.sin(wx * 0.0065 + 1.2) * 24 - Math.cos(wx * 0.013) * 10;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(vw, vh);
      ctx.closePath();
      ctx.fill();

      // Mid pine row
      for (let i = 0; i < 14; i++) {
        const px = mod(i * 145 - camX * 0.28, 14 * 145) - 120;
        if (px < -80 || px > vw + 80) continue;
        const ph = 112 + (i % 3) * 26;
        drawPineSilhouette(ctx, px, baseGroundY + 12, ph * 0.52, ph, pineMidColor);
      }

      // Occasional leaping deer silhouette behind far trees
      const leapCycle = 10.5;
      const lt = (elapsed * 0.9) % leapCycle;
      if (lt < 2.2) {
        const p = lt / 2.2;
        const lx = mod(420 - camX * 0.22 + p * 180, vw + 200) - 100;
        const ly = baseGroundY - 44 - Math.sin(p * Math.PI) * 34;
        const pitch = (p - 0.5) * 0.55;
        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(pitch);
        ctx.fillStyle = isNight ? 'rgba(10,20,30,0.85)' : 'rgba(26,44,32,0.72)';
        ctx.beginPath();
        ctx.ellipse(0, 0, 11, 4.5, 0, 0, Math.PI * 2);
        ctx.fill();
        // Head + ears
        ctx.beginPath();
        ctx.ellipse(11, -5, 4.2, 2.5, -0.3, 0, Math.PI * 2);
        ctx.ellipse(9.5, -8.5, 1.3, 3.2, -0.5, 0, Math.PI * 2);
        ctx.fill();
        // Extended leaping legs
        ctx.strokeStyle = ctx.fillStyle;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(6, 2);
        ctx.lineTo(14, 7);
        ctx.moveTo(-7, 2);
        ctx.lineTo(-16, 6);
        ctx.stroke();
        ctx.restore();
      }

      // Distant gliding owl silhouette at night
      if (isNight) {
        const ox = mod(elapsed * 26 + 80, vw + 220) - 110;
        const oy = vh * 0.25 + Math.sin(elapsed * 1.1) * 14;
        const wing = Math.sin(elapsed * 3.8) * 6;
        ctx.save();
        ctx.translate(ox, oy);
        ctx.strokeStyle = 'rgba(14,24,38,0.78)';
        ctx.lineWidth = 2.6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-16, -wing);
        ctx.quadraticCurveTo(-7, -wing * 0.4 - 4, 0, 0);
        ctx.quadraticCurveTo(7, -wing * 0.4 - 4, 16, -wing);
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    } else if (biome === 'coast') {
      const horizonY = baseGroundY - 128;

      // Distant ocean gradient base
      const seaGrad = ctx.createLinearGradient(0, horizonY, 0, baseGroundY + 20);
      if (isNight) {
        seaGrad.addColorStop(0, '#143456');
        seaGrad.addColorStop(0.55, '#1b476e');
        seaGrad.addColorStop(1, '#265c7e');
      } else if (isSunset) {
        seaGrad.addColorStop(0, '#c8727c');
        seaGrad.addColorStop(0.45, '#7e6692');
        seaGrad.addColorStop(1, '#3d5a82');
      } else {
        seaGrad.addColorStop(0, '#58b4e0');
        seaGrad.addColorStop(0.55, '#3b96c6');
        seaGrad.addColorStop(1, '#2e7ba8');
      }
      ctx.fillStyle = seaGrad;
      ctx.fillRect(0, horizonY, vw, baseGroundY - horizonY + 24);

      // Distant misty island silhouette on horizon
      const islX = mod(420 - camX * 0.08, 1700) - 220;
      if (islX > -220 && islX < vw + 220) {
        ctx.fillStyle = isNight ? 'rgba(20,38,62,0.72)' : isSunset ? 'rgba(104,74,102,0.58)' : 'rgba(84,142,172,0.52)';
        ctx.beginPath();
        ctx.moveTo(islX - 130, horizonY + 4);
        ctx.quadraticCurveTo(islX - 45, horizonY - 28, islX + 10, horizonY - 18);
        ctx.quadraticCurveTo(islX + 68, horizonY - 32, islX + 135, horizonY + 4);
        ctx.closePath();
        ctx.fill();
      }

      // Sparkling sun/moon glitter reflection path across the water
      ctx.save();
      const reflColor = isNight ? 'rgba(220,240,255,0.52)' : isSunset ? 'rgba(255,212,148,0.58)' : 'rgba(255,250,214,0.56)';
      ctx.fillStyle = reflColor;
      for (let i = 0; i < 12; i++) {
        const frac = i / 11;
        const ry = horizonY + 8 + frac * (baseGroundY - horizonY - 22);
        const rw = 22 + frac * 76 + Math.sin(elapsed * 2.8 + i * 1.4) * 10;
        const rx = sunX + Math.sin(elapsed * 1.6 + i * 2.1) * 14;
        const shimmer = 0.35 + 0.65 * Math.abs(Math.sin(elapsed * 2.4 + i * 1.7));
        ctx.globalAlpha = shimmer * (0.48 - frac * 0.16);
        ctx.beginPath();
        ctx.roundRect(rx - rw * 0.5, ry, rw, 2.5 + frac * 1.5, 2);
        ctx.fill();
      }
      ctx.restore();

      // Distant headland & lighthouse with rotating beam at sunset/night
      const lhX = mod(920 - camX * 0.12, 1600) - 200;
      if (lhX > -140 && lhX < vw + 140) {
        ctx.save();
        // Headland cliff
        ctx.fillStyle = isNight ? '#1c2a3e' : isSunset ? '#5e4658' : '#5e7e8c';
        ctx.beginPath();
        ctx.moveTo(lhX - 95, horizonY + 8);
        ctx.quadraticCurveTo(lhX - 40, horizonY - 34, lhX + 26, horizonY - 26);
        ctx.lineTo(lhX + 75, horizonY + 8);
        ctx.closePath();
        ctx.fill();
        // Lighthouse tower
        const tx = lhX - 8;
        const ty = horizonY - 26;
        ctx.fillStyle = isNight ? '#c8d6e6' : '#f7f3eb';
        ctx.beginPath();
        ctx.moveTo(tx - 6.5, ty);
        ctx.lineTo(tx - 4, ty - 38);
        ctx.lineTo(tx + 4, ty - 38);
        ctx.lineTo(tx + 6.5, ty);
        ctx.closePath();
        ctx.fill();
        // Red stripe
        ctx.fillStyle = isNight ? '#823f48' : '#d85c54';
        ctx.fillRect(tx - 5.2, ty - 22, 10.4, 8);
        // Lantern roof
        ctx.fillStyle = isNight ? '#263448' : '#3a4a58';
        ctx.beginPath();
        ctx.moveTo(tx - 5.5, ty - 38);
        ctx.lineTo(tx, ty - 46);
        ctx.lineTo(tx + 5.5, ty - 38);
        ctx.closePath();
        ctx.fill();
        // Rotating translucent light cone during sunset & night
        if (isNight || isSunset) {
          const sweep = Math.sin(elapsed * 0.65);
          const coneLen = 190 * (0.35 + 0.65 * Math.abs(sweep));
          const dir = sweep >= 0 ? 1 : -1;
          const beamG = ctx.createLinearGradient(tx, ty - 38, tx + dir * coneLen, ty - 38);
          beamG.addColorStop(0, isNight ? 'rgba(255,244,186,0.55)' : 'rgba(255,232,162,0.34)');
          beamG.addColorStop(1, 'rgba(255,244,186,0)');
          ctx.fillStyle = beamG;
          ctx.beginPath();
          ctx.moveTo(tx, ty - 38);
          ctx.lineTo(tx + dir * coneLen, ty - 62);
          ctx.lineTo(tx + dir * coneLen, ty - 14);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }

      // Distant cozy sailboat gently rocking & drifting
      const boatX = mod(380 - camX * 0.1 + elapsed * 9, vw + 320) - 160;
      const boatY = horizonY + 34 + Math.sin(elapsed * 1.6) * 3;
      const rock = Math.sin(elapsed * 1.35) * 0.06;
      ctx.save();
      ctx.translate(boatX, boatY);
      ctx.rotate(rock);
      ctx.fillStyle = isNight ? '#1a2c44' : isSunset ? '#543844' : '#7a5442';
      ctx.beginPath();
      ctx.moveTo(-18, -2);
      ctx.lineTo(18, -2);
      ctx.lineTo(12, 6);
      ctx.lineTo(-13, 6);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = isNight ? 'rgba(186,214,238,0.68)' : isSunset ? 'rgba(255,222,196,0.88)' : 'rgba(255,252,246,0.92)';
      ctx.beginPath();
      ctx.moveTo(0, -34);
      ctx.lineTo(14, -4);
      ctx.lineTo(0, -4);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-2, -26);
      ctx.lineTo(-12, -4);
      ctx.lineTo(-2, -4);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // 3 layered animated rolling ocean waves with soft white foam crests
      const waveLayers = [
        { yOff: 46, amp: 5, freq: 0.014, speed: 0.9, color: isNight ? '#194366' : isSunset ? '#5c5b86' : '#338cbb', foam: 0.24 },
        { yOff: 76, amp: 7, freq: 0.018, speed: 1.35, color: isNight ? '#1f5074' : isSunset ? '#49527a' : '#2f82b0', foam: 0.34 },
        { yOff: 108, amp: 8, freq: 0.022, speed: 1.8, color: isNight ? '#285e82' : isSunset ? '#3b4e70' : '#409dc4', foam: 0.48 },
      ];
      for (let l = 0; l < waveLayers.length; l++) {
        const wl = waveLayers[l];
        const wy = horizonY + wl.yOff;
        ctx.beginPath();
        ctx.moveTo(0, baseGroundY + 24);
        for (let x = 0; x <= vw + 24; x += 24) {
          const wx = x + camX * (0.14 + l * 0.04);
          const y = wy + Math.sin(wx * wl.freq + elapsed * wl.speed + l) * wl.amp;
          ctx.lineTo(x, y);
        }
        ctx.lineTo(vw, baseGroundY + 24);
        ctx.closePath();
        ctx.fillStyle = wl.color;
        ctx.fill();
        ctx.strokeStyle = isNight ? `rgba(210,236,255,${wl.foam * 0.7})` : `rgba(255,255,255,${wl.foam})`;
        ctx.lineWidth = 2.4;
        ctx.stroke();
      }

      // Gentle lapping turquoise-white seafoam shoreline meeting the sand
      const tideShift = Math.sin(elapsed * 0.95) * 7;
      ctx.save();
      ctx.fillStyle = isNight ? 'rgba(136,192,226,0.28)' : 'rgba(246,252,255,0.44)';
      ctx.beginPath();
      ctx.moveTo(0, baseGroundY + 24);
      for (let x = 0; x <= vw + 24; x += 24) {
        const wx = x + camX * 0.24;
        const y = baseGroundY - 12 + tideShift + Math.sin(wx * 0.02 + elapsed * 1.4) * 4;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(vw, baseGroundY + 24);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Occasional jumping fish arc with tiny white splash ring
      const fishCycle = 9.5;
      const ft = elapsed % fishCycle;
      if (ft < 1.05) {
        const p = ft / 1.05;
        const fx = mod(240 - camX * 0.14 + p * 38, vw + 120) - 60;
        const seaY = horizonY + 66;
        const fy = seaY - Math.sin(p * Math.PI) * 28;
        ctx.save();
        ctx.translate(fx, fy);
        ctx.rotate((p - 0.5) * 2.1);
        ctx.fillStyle = isNight ? '#8fc6e8' : '#dff4ff';
        ctx.beginPath();
        ctx.ellipse(0, 0, 5.5, 2.3, 0, 0, Math.PI * 2);
        ctx.moveTo(-4, 0);
        ctx.lineTo(-8, -3.5);
        ctx.lineTo(-8, 3.5);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        if (p < 0.25 || p > 0.78) {
          const rp = p < 0.25 ? p / 0.25 : (p - 0.78) / 0.22;
          ctx.save();
          ctx.globalAlpha = (1 - rp) * 0.65;
          ctx.strokeStyle = '#f2fbff';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.ellipse(fx, seaY + 2, 4 + rp * 12, 1.5 + rp * 3, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      }

      // Gliding seagulls near horizon
      ctx.save();
      ctx.strokeStyle = isNight ? 'rgba(196,226,246,0.52)' : 'rgba(255,255,255,0.78)';
      ctx.lineWidth = 1.6;
      ctx.lineCap = 'round';
      for (let i = 0; i < 3; i++) {
        const gx = mod(120 + i * 210 + elapsed * (18 + i * 4), vw + 160) - 80;
        const gy = horizonY - 22 - i * 16 + Math.sin(elapsed * 1.9 + i * 2) * 6;
        const wing = Math.sin(elapsed * 4.4 + i * 1.6) * 4;
        ctx.beginPath();
        ctx.moveTo(gx - 8, gy - wing);
        ctx.quadraticCurveTo(gx - 3, gy - 3, gx, gy);
        ctx.quadraticCurveTo(gx + 3, gy - 3, gx + 8, gy - wing);
        ctx.stroke();
      }
      ctx.restore();
    } else if (biome === 'asia') {
      // Iconic distant snow-capped cone peak (Mt. Fuji vibe)
      const peakX = vw * 0.54 - (camX * 0.04) % 160;
      const peakBaseY = baseGroundY - 38;
      const peakTopY = peakBaseY - 210;
      ctx.save();
      ctx.fillStyle = isNight ? '#262448' : isSunset ? '#68486e' : '#7a8eb2';
      ctx.beginPath();
      ctx.moveTo(peakX - 280, peakBaseY);
      ctx.quadraticCurveTo(peakX - 88, peakBaseY - 72, peakX - 26, peakTopY);
      ctx.lineTo(peakX + 26, peakTopY);
      ctx.quadraticCurveTo(peakX + 88, peakBaseY - 72, peakX + 280, peakBaseY);
      ctx.closePath();
      ctx.fill();

      // Snow cap
      ctx.fillStyle = isNight ? 'rgba(202,208,236,0.52)' : isSunset ? 'rgba(255,222,206,0.82)' : 'rgba(252,250,255,0.92)';
      ctx.beginPath();
      ctx.moveTo(peakX - 26, peakTopY);
      ctx.lineTo(peakX + 26, peakTopY);
      ctx.lineTo(peakX + 76, peakTopY + 72);
      ctx.lineTo(peakX + 38, peakTopY + 56);
      ctx.lineTo(peakX + 12, peakTopY + 76);
      ctx.lineTo(peakX - 18, peakTopY + 58);
      ctx.lineTo(peakX - 44, peakTopY + 72);
      ctx.lineTo(peakX - 78, peakTopY + 64);
      ctx.closePath();
      ctx.fill();

      // Curling cloud/mist ribbon drifting around mountain shoulder
      const cloudShift = Math.sin(elapsed * 0.25) * 24;
      ctx.fillStyle = isNight ? 'rgba(176,158,214,0.20)' : isSunset ? 'rgba(255,204,176,0.34)' : 'rgba(255,248,248,0.48)';
      ctx.beginPath();
      ctx.ellipse(peakX - 65 + cloudShift, peakTopY + 115, 118, 16, 0, 0, Math.PI * 2);
      ctx.ellipse(peakX + 82 + cloudShift * 0.6, peakTopY + 128, 96, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Distant layered ridge
      ctx.save();
      ctx.fillStyle = isNight ? '#1d1936' : isSunset ? '#54324e' : '#586f6a';
      ctx.beginPath();
      ctx.moveTo(0, vh);
      for (let x = 0; x <= vw + 40; x += 40) {
        const wx = x + camX * 0.14;
        const y = baseGroundY - 68 - Math.sin(wx * 0.0052) * 24 - Math.cos(wx * 0.011) * 10;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(vw, vh);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Serene reflecting Lotus Pond basin + arched red wooden bridge
      const pondY = baseGroundY - 34;
      const brX = mod(420 - camX * 0.18, 1500) - 180;
      if (brX > -320 && brX < vw + 320) {
        const pondGrad = ctx.createRadialGradient(brX, pondY + 12, 24, brX, pondY + 12, 260);
        if (isNight) {
          pondGrad.addColorStop(0, 'rgba(38,52,92,0.92)');
          pondGrad.addColorStop(0.75, 'rgba(28,38,68,0.75)');
          pondGrad.addColorStop(1, 'rgba(28,38,68,0)');
        } else if (isSunset) {
          pondGrad.addColorStop(0, 'rgba(186,118,128,0.90)');
          pondGrad.addColorStop(0.75, 'rgba(116,84,108,0.72)');
          pondGrad.addColorStop(1, 'rgba(116,84,108,0)');
        } else {
          pondGrad.addColorStop(0, 'rgba(128,194,212,0.90)');
          pondGrad.addColorStop(0.75, 'rgba(98,162,184,0.72)');
          pondGrad.addColorStop(1, 'rgba(98,162,184,0)');
        }
        ctx.fillStyle = pondGrad;
        ctx.beginPath();
        ctx.ellipse(brX, pondY + 14, 250, 26, 0, 0, Math.PI * 2);
        ctx.fill();

        // Gentle concentric water ripples & floating lotus blooms
        ctx.save();
        for (let i = 0; i < 4; i++) {
          const lx = brX - 110 + i * 74;
          const ly = pondY + 14 + (i % 2) * 7;
          const rp = (elapsed * 0.35 + i * 0.25) % 1;
          ctx.strokeStyle = isNight ? `rgba(216,228,255,${(1 - rp) * 0.28})` : `rgba(255,255,255,${(1 - rp) * 0.42})`;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.ellipse(lx, ly, 10 + rp * 20, 2.5 + rp * 4.5, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = isNight ? '#2c4c42' : '#588c58';
          ctx.beginPath();
          ctx.ellipse(lx, ly, 10, 3.2, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = isNight ? '#a87898' : '#ffb8cc';
          ctx.beginPath();
          ctx.arc(lx, ly - 2.5, 3.8, Math.PI, 0);
          ctx.fill();
        }
        ctx.restore();

        // Arched vermilion garden bridge spanning the pond
        ctx.save();
        ctx.strokeStyle = isNight ? '#6e2c36' : isSunset ? '#a83c34' : '#be463c';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(brX - 58, pondY + 12);
        ctx.quadraticCurveTo(brX, pondY - 22, brX + 58, pondY + 12);
        ctx.stroke();
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(brX - 54, pondY + 2);
        ctx.quadraticCurveTo(brX, pondY - 32, brX + 54, pondY + 2);
        ctx.stroke();
        for (let p = -36; p <= 36; p += 18) {
          const py = pondY - 12 + (p * p) / 140;
          ctx.beginPath();
          ctx.moveTo(brX + p, py);
          ctx.lineTo(brX + p, py + 11);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Softly shimmering distant waterfall ribbon on far cliff
      const wfX = mod(210 - camX * 0.16, 1600) - 180;
      if (wfX > -60 && wfX < vw + 60) {
        const wfTop = baseGroundY - 94;
        const wfH = 60;
        ctx.save();
        ctx.fillStyle = isNight ? 'rgba(174,204,232,0.36)' : 'rgba(232,248,255,0.62)';
        ctx.fillRect(wfX, wfTop, 11, wfH);
        ctx.fillStyle = 'rgba(255,255,255,0.65)';
        for (let i = 0; i < 4; i++) {
          const p = (elapsed * 0.9 + i * 0.25) % 1;
          ctx.globalAlpha = 0.65 * Math.sin(p * Math.PI);
          ctx.fillRect(wfX + 2 + (i % 2) * 4, wfTop + p * (wfH - 12), 2.5, 10);
        }
        ctx.restore();
      }

      // Distant pagoda silhouette
      const pagX = mod(680 - camX * 0.16, 1500) - 160;
      if (pagX > -100 && pagX < vw + 100) {
        ctx.save();
        ctx.translate(pagX, baseGroundY - 62);
        const pagColor = isNight ? '#1b142e' : isSunset ? '#422230' : '#433840';
        ctx.fillStyle = pagColor;
        // 3 tiers
        for (let t = 0; t < 3; t++) {
          const ty = -18 - t * 18;
          const rw = 26 - t * 4.5;
          ctx.fillRect(-rw * 0.48, ty + 3, rw * 0.96, 15);
          ctx.beginPath();
          ctx.moveTo(-rw, ty + 5);
          ctx.quadraticCurveTo(0, ty - 5, rw, ty + 5);
          ctx.lineTo(rw * 0.72, ty + 8);
          ctx.lineTo(-rw * 0.72, ty + 8);
          ctx.closePath();
          ctx.fill();
          if (isNight || isSunset) {
            ctx.fillStyle = 'rgba(255,204,116,0.72)';
            ctx.fillRect(-3, ty + 7, 6, 5);
            ctx.fillStyle = pagColor;
          }
        }
        // Spire
        ctx.fillRect(-1.2, -74, 2.4, 22);
        ctx.restore();
      }

      // Distant vermilion torii gate silhouette
      const toriiX = mod(940 - camX * 0.2, 1500) - 160;
      if (toriiX > -100 && toriiX < vw + 100) {
        ctx.save();
        ctx.translate(toriiX, baseGroundY - 34);
        ctx.fillStyle = isNight ? '#7a2f3a' : isSunset ? '#b84238' : '#c84b40';
        // Pillars
        ctx.fillRect(-14, -36, 4.5, 36);
        ctx.fillRect(9.5, -36, 4.5, 36);
        // Lower beam (nuki)
        ctx.fillRect(-18, -28, 36, 3.6);
        // Top curved beam (kasagi)
        ctx.beginPath();
        ctx.moveTo(-24, -39);
        ctx.quadraticCurveTo(0, -34, 24, -39);
        ctx.lineTo(22, -34);
        ctx.quadraticCurveTo(0, -30, -22, -34);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // Graceful white crane silhouette gliding across the sky
      const craneX = mod(elapsed * 20 + 180, vw + 240) - 120;
      const craneY = vh * 0.23 + Math.sin(elapsed * 0.9) * 12;
      const cWing = Math.sin(elapsed * 3.1) * 6;
      ctx.save();
      ctx.translate(craneX, craneY);
      ctx.strokeStyle = isNight ? 'rgba(220,218,242,0.72)' : 'rgba(255,250,248,0.88)';
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-14, 0);
      ctx.lineTo(12, -1);
      ctx.moveTo(-4, -1);
      ctx.quadraticCurveTo(-8, -10 - cWing * 0.5, -18, -8 - cWing);
      ctx.moveTo(2, -1);
      ctx.quadraticCurveTo(0, -10 - cWing * 0.4, -10, -12 - cWing);
      ctx.stroke();
      ctx.restore();
    } else if (biome === 'storm') {
      // Soft hopeful golden-warm break along the far horizon
      const hGlow = ctx.createLinearGradient(0, baseGroundY - 120, 0, baseGroundY);
      hGlow.addColorStop(0, 'rgba(255,220,160,0)');
      hGlow.addColorStop(1, isNight ? 'rgba(146,184,228,0.12)' : 'rgba(255,212,148,0.16)');
      ctx.fillStyle = hGlow;
      ctx.fillRect(0, baseGroundY - 120, vw, 120);

      // Storm Pass: jagged dark slate cliffs, windswept bare pines, distant lighthouse beacon
      const farPeak = isNight ? '#101828' : isSunset ? '#261e2e' : '#2c394a';
      const midPeak = isNight ? '#162034' : isSunset ? '#342636' : '#3a4a5c';
      const nearRidge = isNight ? '#1d293e' : isSunset ? '#402f3c' : '#46586b';

      ctx.fillStyle = farPeak;
      ctx.beginPath();
      ctx.moveTo(-40, baseGroundY + 40);
      for (let x = -40; x <= vw + 80; x += 68) {
        const idx = Math.floor((x + camX * 0.08) / 68);
        const h = 110 + Math.abs(Math.sin(idx * 1.9 + 0.7)) * 120 + (idx % 3 === 0 ? 40 : 0);
        ctx.lineTo(x - ((camX * 0.08) % 68), baseGroundY - h);
      }
      ctx.lineTo(vw + 80, baseGroundY + 40);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = midPeak;
      ctx.beginPath();
      ctx.moveTo(-40, baseGroundY + 40);
      for (let x = -40; x <= vw + 80; x += 84) {
        const idx = Math.floor((x + camX * 0.16) / 84);
        const h = 68 + Math.abs(Math.cos(idx * 1.5 + 1.2)) * 88;
        ctx.lineTo(x - ((camX * 0.16) % 84), baseGroundY - h);
      }
      ctx.lineTo(vw + 80, baseGroundY + 40);
      ctx.closePath();
      ctx.fill();

      // Distant hopeful cliffside lighthouse with soft rotating golden beam
      const lhX = mod(940 - camX * 0.18, 1500) - 180;
      if (lhX > -180 && lhX < vw + 180) {
        const lhTopY = baseGroundY - 128;
        ctx.save();
        const beamAngle = Math.sin(elapsed * 0.55) * 0.18;
        ctx.translate(lhX, lhTopY + 12);
        ctx.rotate(beamAngle);
        const beamG = ctx.createLinearGradient(0, 0, 290, 0);
        beamG.addColorStop(0, 'rgba(255,228,156,0.44)');
        beamG.addColorStop(0.5, 'rgba(255,220,140,0.14)');
        beamG.addColorStop(1, 'rgba(255,220,140,0)');
        ctx.fillStyle = beamG;
        ctx.beginPath();
        ctx.moveTo(0, -5);
        ctx.lineTo(290, -48);
        ctx.lineTo(290, 48);
        ctx.lineTo(0, 5);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        ctx.fillStyle = isNight ? '#1b2434' : '#303c4d';
        ctx.beginPath();
        ctx.moveTo(lhX - 9, baseGroundY - 58);
        ctx.lineTo(lhX - 5, lhTopY + 12);
        ctx.lineTo(lhX + 5, lhTopY + 12);
        ctx.lineTo(lhX + 9, baseGroundY - 58);
        ctx.closePath();
        ctx.fill();
        ctx.fillRect(lhX - 6, lhTopY + 4, 12, 8);
        const bGlow = ctx.createRadialGradient(lhX, lhTopY + 11, 2, lhX, lhTopY + 11, 34);
        bGlow.addColorStop(0, 'rgba(255,238,176,0.92)');
        bGlow.addColorStop(0.4, 'rgba(255,204,118,0.34)');
        bGlow.addColorStop(1, 'rgba(255,204,118,0)');
        ctx.fillStyle = bGlow;
        ctx.beginPath();
        ctx.arc(lhX, lhTopY + 11, 34, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = nearRidge;
      ctx.beginPath();
      ctx.moveTo(-40, baseGroundY + 40);
      for (let x = -40; x <= vw + 80; x += 60) {
        const idx = Math.floor((x + camX * 0.28) / 60);
        const h = 24 + Math.abs(Math.sin(idx * 1.1)) * 32;
        ctx.lineTo(x - ((camX * 0.28) % 60), baseGroundY - h);
      }
      ctx.lineTo(vw + 80, baseGroundY + 40);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = isNight ? 'rgba(18,24,36,0.82)' : 'rgba(32,42,56,0.72)';
      ctx.lineCap = 'round';
      for (let i = 0; i < 6; i++) {
        const tx = mod(i * 240 + 80 - camX * 0.34, 1440) - 160;
        if (tx < -80 || tx > vw + 80) continue;
        const th = 72 + (i % 3) * 24;
        const lean = 14 + Math.sin(elapsed * 2.6 + i * 1.3) * 8;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(tx, baseGroundY + 2);
        ctx.quadraticCurveTo(tx + lean * 0.4, baseGroundY - th * 0.5, tx + lean, baseGroundY - th);
        ctx.stroke();
        ctx.lineWidth = 1.6;
        for (let b = 0; b < 3; b++) {
          const by = baseGroundY - th * (0.45 + b * 0.18);
          const bx = tx + lean * (0.35 + b * 0.2);
          ctx.beginPath();
          ctx.moveTo(bx, by);
          ctx.lineTo(bx + 18 + b * 3, by - 5 + Math.sin(elapsed * 3.8 + i + b) * 3);
          ctx.stroke();
        }
      }
    } else if (biome === 'ruins') {
      // Quiet Ruins: misty rolling hills, ivy-draped broken stone arches, solitary warm streetlamp
      const hillFar = isNight ? '#1b202c' : isSunset ? '#4c4654' : '#6c7684';
      const hillNear = isNight ? '#242b3a' : isSunset ? '#5e5662' : '#58626e';
      const stoneCol = isNight ? '#2c3444' : isSunset ? '#4c4450' : '#4a525e';
      const ivyCol = isNight ? '#243c34' : isSunset ? '#3f5246' : '#4a6e54';

      ctx.fillStyle = hillFar;
      ctx.beginPath();
      ctx.moveTo(-40, baseGroundY + 40);
      for (let x = -40; x <= vw + 80; x += 48) {
        const w = (x + camX * 0.12) * 0.0045;
        ctx.lineTo(x, baseGroundY - 64 - Math.sin(w) * 34 - Math.cos(w * 2.1) * 18);
      }
      ctx.lineTo(vw + 80, baseGroundY + 40);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = hillNear;
      ctx.beginPath();
      ctx.moveTo(-40, baseGroundY + 40);
      for (let x = -40; x <= vw + 80; x += 48) {
        const w = (x + camX * 0.22) * 0.0062;
        ctx.lineTo(x, baseGroundY - 26 - Math.sin(w + 1.4) * 20 - Math.cos(w * 1.7) * 10);
      }
      ctx.lineTo(vw + 80, baseGroundY + 40);
      ctx.closePath();
      ctx.fill();

      ctx.save();
      for (let i = 0; i < 4; i++) {
        const ax = mod(i * 360 + 160 - camX * 0.28, 1440) - 180;
        if (ax < -140 || ax > vw + 140) continue;
        const pillarH = 92 + (i % 2) * 26;
        ctx.fillStyle = stoneCol;
        ctx.fillRect(ax - 38, baseGroundY - pillarH, 16, pillarH + 6);
        ctx.fillRect(ax - 42, baseGroundY - pillarH - 6, 24, 8);
        const rightH = pillarH * (0.58 + (i % 2) * 0.14);
        ctx.beginPath();
        ctx.moveTo(ax + 22, baseGroundY + 6);
        ctx.lineTo(ax + 22, baseGroundY - rightH);
        ctx.lineTo(ax + 30, baseGroundY - rightH - 8);
        ctx.lineTo(ax + 38, baseGroundY - rightH + 4);
        ctx.lineTo(ax + 38, baseGroundY + 6);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = stoneCol;
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.arc(ax, baseGroundY - pillarH, 30, Math.PI, Math.PI * 1.56);
        ctx.stroke();

        // Hanging ivy & tiny resilient white blossom
        ctx.strokeStyle = ivyCol;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(ax - 24, baseGroundY - pillarH - 12);
        ctx.quadraticCurveTo(ax - 20, baseGroundY - pillarH + 14, ax - 24, baseGroundY - pillarH + 28);
        ctx.stroke();
        ctx.fillStyle = isNight ? 'rgba(220,214,238,0.62)' : 'rgba(248,236,242,0.88)';
        ctx.beginPath();
        ctx.arc(ax - 24, baseGroundY - pillarH + 12, 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      const lampX = mod(560 - camX * 0.36, 1360) - 140;
      if (lampX > -120 && lampX < vw + 120) {
        const lampTop = baseGroundY - 108;
        ctx.strokeStyle = isNight ? '#1c222e' : '#2e343e';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(lampX, baseGroundY + 4);
        ctx.lineTo(lampX, lampTop);
        ctx.quadraticCurveTo(lampX, lampTop - 10, lampX + 12, lampTop - 10);
        ctx.stroke();
        const pulse = 0.88 + 0.12 * Math.sin(elapsed * 2.1);
        const lg = ctx.createRadialGradient(lampX + 12, lampTop - 5, 2, lampX + 12, lampTop - 5, 64 * pulse);
        lg.addColorStop(0, 'rgba(255,226,158,0.88)');
        lg.addColorStop(0.35, 'rgba(255,194,108,0.28)');
        lg.addColorStop(1, 'rgba(255,194,108,0)');
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.arc(lampX + 12, lampTop - 5, 64 * pulse, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff3c4';
        ctx.beginPath();
        ctx.arc(lampX + 12, lampTop - 5, 3.6, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (biome === 'gale') {
      // Soft golden horizon light peeking beneath the ridge clouds
      const gGlow = ctx.createLinearGradient(0, baseGroundY - 110, 0, baseGroundY);
      gGlow.addColorStop(0, 'rgba(255,180,118,0)');
      gGlow.addColorStop(1, isNight ? 'rgba(182,118,96,0.12)' : 'rgba(255,178,118,0.22)');
      ctx.fillStyle = gGlow;
      ctx.fillRect(0, baseGroundY - 110, vw, 110);

      // Headwind Ridge: steep layered cliffs, whipping prayer flags, sheltered campfire
      const farRidge = isNight ? '#1e1822' : isSunset ? '#422228' : '#4a3a3c';
      const midRidge = isNight ? '#281e28' : isSunset ? '#542a2c' : '#5a4440';

      ctx.fillStyle = farRidge;
      ctx.beginPath();
      ctx.moveTo(-40, baseGroundY + 40);
      for (let x = -40; x <= vw + 80; x += 64) {
        const idx = Math.floor((x + camX * 0.1) / 64);
        const h = 88 + Math.abs(Math.sin(idx * 1.4 + 0.3)) * 106;
        ctx.lineTo(x - ((camX * 0.1) % 64), baseGroundY - h);
      }
      ctx.lineTo(vw + 80, baseGroundY + 40);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = midRidge;
      ctx.beginPath();
      ctx.moveTo(-40, baseGroundY + 40);
      for (let x = -40; x <= vw + 80; x += 72) {
        const idx = Math.floor((x + camX * 0.22) / 72);
        const h = 42 + Math.abs(Math.cos(idx * 1.2 + 0.8)) * 58;
        ctx.lineTo(x - ((camX * 0.22) % 72), baseGroundY - h);
      }
      ctx.lineTo(vw + 80, baseGroundY + 40);
      ctx.closePath();
      ctx.fill();

      const flagColors = ['#d9534f', '#e8a848', '#e6e1d6', '#5b8ea8', '#689e6c'];
      for (let i = 0; i < 3; i++) {
        const px = mod(i * 440 + 180 - camX * 0.32, 1320) - 160;
        if (px < -160 || px > vw + 160) continue;
        const postTop = baseGroundY - 78;
        ctx.strokeStyle = isNight ? '#1e161a' : '#2e2220';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(px, baseGroundY + 4);
        ctx.lineTo(px, postTop);
        ctx.moveTo(px + 132, baseGroundY + 4);
        ctx.lineTo(px + 132, postTop + 12);
        ctx.stroke();
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(px, postTop + 4);
        ctx.quadraticCurveTo(px + 66, postTop + 20, px + 132, postTop + 14);
        ctx.stroke();
        for (let f = 0; f < 5; f++) {
          const fx = px + 14 + f * 24;
          const fy = postTop + 8 + Math.sin((f / 4) * Math.PI) * 8;
          const whip = 8 + Math.sin(elapsed * 7.5 + f * 1.1 + i) * 5;
          ctx.fillStyle = flagColors[(f + i) % flagColors.length];
          ctx.globalAlpha = isNight ? 0.62 : 0.85;
          ctx.beginPath();
          ctx.moveTo(fx, fy);
          ctx.lineTo(fx + 14, fy + 2);
          ctx.lineTo(fx + 16 + whip * 0.5, fy + 16 + Math.sin(elapsed * 9 + f) * 3);
          ctx.lineTo(fx + whip * 0.35, fy + 14);
          ctx.closePath();
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }

      const fireX = mod(760 - camX * 0.38, 1400) - 140;
      if (fireX > -120 && fireX < vw + 120) {
        const flicker = 0.85 + 0.15 * Math.sin(elapsed * 9.5) + 0.08 * Math.sin(elapsed * 15.2);
        const fg = ctx.createRadialGradient(fireX, baseGroundY - 6, 2, fireX, baseGroundY - 6, 56 * flicker);
        fg.addColorStop(0, 'rgba(255,196,102,0.88)');
        fg.addColorStop(0.38, 'rgba(244,116,58,0.34)');
        fg.addColorStop(1, 'rgba(244,116,58,0)');
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.arc(fireX, baseGroundY - 6, 56 * flicker, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffbc5a';
        ctx.beginPath();
        ctx.moveTo(fireX - 6, baseGroundY + 2);
        ctx.quadraticCurveTo(fireX + Math.sin(elapsed * 11) * 4, baseGroundY - 18 * flicker, fireX + 6, baseGroundY + 2);
        ctx.closePath();
        ctx.fill();
      }
    }
  }

  function drawBiomeLivingMidground(ctx, biome, time, elapsed, vw, vh, baseGroundY, camX, theme) {
    const isNight = time === 'night';
    const isSunset = time === 'sunset';

    if (biome === 'meadow') {
      // 3-4 fluttering colorful tiny butterflies bobbing near flowers + drifting dandelion seeds
      const bColors = ['#ffd97d', '#ffb5c8', '#a8e6ff', '#e4c2ff'];
      for (let i = 0; i < 4; i++) {
        const bx = mod(i * 290 + 120 - camX * 0.72 + Math.sin(elapsed * 0.9 + i * 1.7) * 38, vw + 160) - 80;
        const by = baseGroundY - 38 - (i % 3) * 18 + Math.sin(elapsed * 2.6 + i * 2.2) * 12;
        const flap = 0.25 + 0.75 * Math.abs(Math.sin(elapsed * 11 + i * 1.4));
        ctx.save();
        ctx.translate(bx, by);
        ctx.fillStyle = bColors[i];
        ctx.globalAlpha = isNight ? 0.55 : 0.9;
        ctx.beginPath();
        ctx.ellipse(-3.5 * flap, -1, 3.8 * flap, 2.6, -0.35, 0, Math.PI * 2);
        ctx.ellipse(3.5 * flap, -1, 3.8 * flap, 2.6, 0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.save();
      ctx.strokeStyle = isNight ? 'rgba(220,236,255,0.42)' : 'rgba(255,252,240,0.68)';
      ctx.lineWidth = 1.2;
      for (let i = 0; i < 5; i++) {
        const p = (elapsed * 0.045 + i * 0.21) % 1;
        const dx = mod(p * (vw + 160) - camX * 0.4, vw + 160) - 80;
        const dy = baseGroundY - 36 - (i % 3) * 28 + Math.sin(elapsed * 1.4 + i) * 14;
        ctx.beginPath();
        ctx.moveTo(dx, dy);
        ctx.lineTo(dx + 1, dy + 6);
        ctx.moveTo(dx - 3, dy - 2);
        ctx.lineTo(dx, dy);
        ctx.lineTo(dx + 3, dy - 2);
        ctx.stroke();
      }
      ctx.restore();
    } else if (biome === 'desert') {
      // Subtle horizontal sand-wisp ribbons skimming above dune crests
      ctx.save();
      for (let i = 0; i < 4; i++) {
        const p = (elapsed * (0.14 + i * 0.03) + i * 0.26) % 1;
        const wx = -180 + p * (vw + 360);
        const wy = baseGroundY - 12 - (i % 3) * 20;
        const wg = ctx.createLinearGradient(wx, wy, wx + 130, wy);
        wg.addColorStop(0, 'rgba(255,232,188,0)');
        wg.addColorStop(0.5, isNight ? 'rgba(182,168,148,0.22)' : 'rgba(255,226,174,0.34)');
        wg.addColorStop(1, 'rgba(255,232,188,0)');
        ctx.strokeStyle = wg;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(wx, wy);
        ctx.quadraticCurveTo(wx + 65, wy - 4, wx + 130, wy);
        ctx.stroke();
      }
      // Occasional tiny desert lizard silhouette + shimmering heat wave lines during day
      if (!isNight) {
        const hzX = mod(480 - camX * 0.85, vw + 260) - 130;
        const scurry = Math.sin(elapsed * 0.65) > 0.7 ? (elapsed * 40) % 28 : 0;
        ctx.fillStyle = isSunset ? 'rgba(72,38,24,0.52)' : 'rgba(104,68,38,0.48)';
        ctx.save();
        ctx.translate(hzX + scurry, baseGroundY + 2);
        ctx.beginPath();
        ctx.ellipse(0, -2, 5.5, 1.8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = ctx.fillStyle;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(-5, -2);
        ctx.quadraticCurveTo(-9, -3 + Math.sin(elapsed * 8) * 1.5, -13, -1.5);
        ctx.stroke();
        ctx.restore();

        // Subtle heat-wave shimmer strokes
        ctx.strokeStyle = 'rgba(255,246,214,0.16)';
        ctx.lineWidth = 1.4;
        for (let i = 0; i < 3; i++) {
          const hx = (i * 0.32 + 0.14) * vw;
          const hy = baseGroundY - 26 - ((elapsed * 16 + i * 24) % 28);
          ctx.beginPath();
          ctx.moveTo(hx - 24, hy);
          ctx.quadraticCurveTo(hx, hy - 3 * Math.sin(elapsed * 4 + i), hx + 24, hy);
          ctx.stroke();
        }
      }
      ctx.restore();
    } else if (biome === 'autumn') {
      // Mini swirling vortex/eddy of 6 maple leaves in mid-ground
      const vortexX = mod(540 - camX * 0.68, vw + 240) - 120;
      const vortexY = baseGroundY - 28;
      const leafColors = ['#e05d38', '#f08c36', '#c84232', '#f2b24c'];
      ctx.save();
      for (let i = 0; i < 6; i++) {
        const a = elapsed * 2.2 + (i * Math.PI * 2) / 6;
        const r = 18 + (i % 3) * 11;
        const lx = vortexX + Math.cos(a) * r;
        const ly = vortexY + Math.sin(a) * (r * 0.32) - Math.abs(Math.sin(elapsed * 1.5 + i)) * 18;
        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(a + elapsed);
        ctx.globalAlpha = isNight ? 0.56 : 0.86;
        ctx.fillStyle = leafColors[i % leafColors.length];
        ctx.beginPath();
        ctx.ellipse(0, 0, 4.4, 2.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    } else if (biome === 'forest') {
      // Shifting dappled sunlight/moonlight shafts through the canopy
      ctx.save();
      const shaftColor = isNight ? 'rgba(176,226,228,0.08)' : isSunset ? 'rgba(255,194,124,0.12)' : 'rgba(255,248,186,0.14)';
      for (let i = 0; i < 3; i++) {
        const sx = mod(190 + i * 310 - camX * 0.35 + Math.sin(elapsed * 0.4 + i) * 26, vw + 260) - 130;
        ctx.save();
        ctx.translate(sx, -10);
        ctx.rotate(0.28 + i * 0.04);
        const sg = ctx.createLinearGradient(-34, 0, 34, 0);
        sg.addColorStop(0, 'rgba(255,255,255,0)');
        sg.addColorStop(0.5, shaftColor);
        sg.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = sg;
        ctx.fillRect(-34, 0, 68, baseGroundY + 40);
        ctx.restore();
      }
      ctx.restore();
    } else if (biome === 'asia') {
      // Lush swaying jade bamboo stalks with delicate leaf clusters
      const bambooColor = isNight ? 'rgba(28,44,44,0.72)' : isSunset ? 'rgba(62,68,54,0.56)' : 'rgba(64,108,68,0.52)';
      const leafColor = isNight ? 'rgba(42,68,62,0.75)' : isSunset ? 'rgba(84,92,62,0.62)' : 'rgba(84,138,82,0.62)';
      ctx.save();
      ctx.strokeStyle = bambooColor;
      ctx.lineCap = 'round';
      for (let i = 0; i < 8; i++) {
        const bx = mod(i * 150 + 40 - camX * 0.38, 1200) - 120;
        if (bx < -50 || bx > vw + 50) continue;
        const h = 115 + (i % 3) * 32;
        const sway = Math.sin(elapsed * 1.15 + i * 0.9) * 10;
        ctx.lineWidth = 3.6 + (i % 2) * 1.2;
        ctx.beginPath();
        ctx.moveTo(bx, baseGroundY + 6);
        ctx.quadraticCurveTo(bx + sway * 0.45, baseGroundY - h * 0.5, bx + sway, baseGroundY - h);
        ctx.stroke();
        // Little bamboo nodes & feathery leaf pairs
        ctx.lineWidth = 1.6;
        for (let n = 1; n <= 3; n++) {
          const t = n * 0.28;
          const nx = bx + sway * t * t;
          const ny = baseGroundY - h * t;
          ctx.beginPath();
          ctx.moveTo(nx - 4, ny);
          ctx.lineTo(nx + 4, ny);
          ctx.stroke();
          if (n >= 2) {
            const side = (i + n) % 2 === 0 ? 1 : -1;
            ctx.fillStyle = leafColor;
            ctx.beginPath();
            ctx.ellipse(nx + side * 9, ny - 3, 8, 2.5, side * -0.4, 0, Math.PI * 2);
            ctx.ellipse(nx + side * 7, ny + 2, 6.5, 2.1, side * 0.2, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      ctx.restore();
    } else if (biome === 'storm') {
      ctx.save();
      for (let i = 0; i < 4; i++) {
        const p = (elapsed * (0.28 + i * 0.05) + i * 0.25) % 1;
        const wx = vw + 220 - p * (vw + 440);
        const wy = baseGroundY - 20 - (i % 3) * 28;
        const wg = ctx.createLinearGradient(wx - 160, wy, wx, wy);
        wg.addColorStop(0, 'rgba(182,208,236,0)');
        wg.addColorStop(0.5, 'rgba(182,208,236,0.22)');
        wg.addColorStop(1, 'rgba(182,208,236,0)');
        ctx.strokeStyle = wg;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(wx - 160, wy + 10);
        ctx.lineTo(wx, wy - 4);
        ctx.stroke();
      }
      ctx.restore();
    } else if (biome === 'ruins') {
      ctx.save();
      for (let i = 0; i < 5; i++) {
        const px = mod(i * 220 + 90 - camX * 0.65 + Math.sin(elapsed * 0.8 + i) * 18, vw + 120) - 60;
        const py = ((elapsed * 18 + i * 95) % (baseGroundY + 20));
        ctx.fillStyle = isNight ? 'rgba(202,212,226,0.48)' : 'rgba(232,226,230,0.68)';
        ctx.beginPath();
        ctx.ellipse(px, py, 3.2, 1.8, Math.sin(elapsed * 1.6 + i) * 0.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    } else if (biome === 'gale') {
      ctx.save();
      for (let i = 0; i < 10; i++) {
        const p = (elapsed * (0.22 + (i % 4) * 0.06) + i * 0.13) % 1;
        const ex = vw + 40 - p * (vw + 80);
        const ey = baseGroundY - 14 - ((i * 37) % 140) - Math.sin(p * Math.PI * 3 + i) * 18;
        ctx.globalAlpha = (1 - Math.abs(p - 0.5) * 1.8) * 0.86;
        ctx.fillStyle = i % 2 === 0 ? '#ffb35c' : '#ff7b4a';
        ctx.beginPath();
        ctx.arc(ex, ey, 1.6 + (i % 2) * 1.0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function createWorldCanvasRenderer(canvas, config) {
    if (!canvas || !canvas.getContext) return null;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return null;

    const {
      worldWidth,
      groundOffsetFn,
      getBlockHeightAt,
      getSlopeAngleDeg,
      biomePropAssets,
      biomeGroundAssets,
      critterAssets,
      playerAssets,
      starAsset,
      signAsset,
    } = config;

    // Preload image cache (all PNGs are tiny ~0.22 MB total)
    const imgCache = new Map();
    const patternCache = new Map();
    const tintedCache = new Map();

    function getTintedStrip(src, filterStr, fadeTopRatio) {
      const key = `${src}|${filterStr}|${fadeTopRatio}`;
      if (tintedCache.has(key)) return tintedCache.get(key);
      const img = getImage(src);
      if (!img) return null;
      const w = img.naturalWidth;
      const h = img.naturalHeight;
      const off = document.createElement('canvas');
      off.width = w;
      off.height = h;
      const octx = off.getContext('2d');
      if (filterStr) octx.filter = filterStr;
      octx.drawImage(img, 0, 0, w, h);
      octx.filter = 'none';
      if (fadeTopRatio > 0) {
        octx.globalCompositeOperation = 'destination-in';
        const g = octx.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, 'rgba(0,0,0,0)');
        g.addColorStop(fadeTopRatio * 0.65, 'rgba(0,0,0,0)');
        g.addColorStop(fadeTopRatio, 'rgba(0,0,0,1)');
        g.addColorStop(1, 'rgba(0,0,0,1)');
        octx.fillStyle = g;
        octx.fillRect(0, 0, w, h);
        octx.globalCompositeOperation = 'source-over';
      }
      tintedCache.set(key, off);
      return off;
    }

    function getImage(src) {
      if (!src) return null;
      let rec = imgCache.get(src);
      if (!rec) {
        const img = new Image();
        img.decoding = 'async';
        rec = { img, loaded: false };
        img.onload = () => {
          rec.loaded = true;
          patternCache.delete(src);
        };
        img.src = src;
        imgCache.set(src, rec);
      }
      return rec.loaded && rec.img.naturalWidth > 0 ? rec.img : null;
    }

    function getPattern(src) {
      if (patternCache.has(src)) return patternCache.get(src);
      const img = getImage(src);
      if (!img) return null;
      const off = document.createElement('canvas');
      off.width = 96;
      off.height = 96;
      const octx = off.getContext('2d');
      octx.drawImage(img, 0, 0, 96, 96);
      const pat = ctx.createPattern(off, 'repeat');
      if (pat) patternCache.set(src, pat);
      return pat;
    }

    // Warm up key assets immediately
    Object.values(PARALLAX_ASSETS).forEach(getImage);
    Object.values(biomeGroundAssets).forEach(getImage);
    Object.values(biomePropAssets).forEach((map) => Object.values(map).forEach(getImage));
    Object.values(critterAssets).forEach((arr) => arr.forEach(getImage));
    Object.values(playerAssets).forEach(getImage);
    getImage(starAsset);
    getImage(signAsset);
    getImage('assets/world/prop-cloud-1.png');
    getImage('assets/world/prop-cloud-2.png');

    // Deterministic procedural background entities (stars, birds, motes, rain, wind, mist)
    const bgStars = Array.from({ length: 54 }, (_, i) => ({
      x: ((i * 73.1 + 19) % 100) / 100,
      y: ((i * 37.7 + 7) % 52) / 100,
      r: 0.9 + (i % 3) * 0.55,
      phase: i * 1.13,
      speed: 1.4 + (i % 4) * 0.45,
    }));

    const skyBirds = Array.from({ length: 5 }, (_, i) => ({
      baseX: 0.14 + i * 0.19,
      y: 0.08 + (i % 3) * 0.055,
      scale: 0.72 + (i % 3) * 0.22,
      speed: 0.011 + (i % 3) * 0.004,
      phase: i * 1.9,
    }));

    const motes = Array.from({ length: 24 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      speedY: 0.008 + Math.random() * 0.014,
      driftX: (Math.random() - 0.5) * 0.012,
      phase: Math.random() * Math.PI * 2,
      scale: 0.75 + Math.random() * 0.65,
      alpha: 0.42 + Math.random() * 0.48,
    }));

    const rainDrops = Array.from({ length: 52 }, () => ({
      x: Math.random(),
      y: Math.random(),
      len: 14 + Math.random() * 14,
      speed: 1.15 + Math.random() * 0.45,
      alpha: 0.28 + Math.random() * 0.34,
    }));

    const rainRipples = Array.from({ length: 10 }, (_, i) => ({
      x: 0.06 + i * 0.095 + (Math.random() - 0.5) * 0.04,
      yOff: 8 + Math.random() * 28,
      phase: Math.random() * Math.PI * 2,
      speed: 0.9 + Math.random() * 0.5,
    }));

    const windRibbons = Array.from({ length: 9 }, (_, i) => ({
      y: 0.18 + (i % 5) * 0.13 + Math.random() * 0.04,
      w: 130 + Math.random() * 90,
      speed: 0.18 + Math.random() * 0.12,
      phase: Math.random(),
      alpha: 0.26 + Math.random() * 0.26,
    }));

    const mistWisps = Array.from({ length: 4 }, (_, i) => ({
      x: i * 0.33,
      y: 0.42 + (i % 2) * 0.14,
      rx: 0.36 + (i % 2) * 0.08,
      ry: 0.13 + (i % 3) * 0.03,
      speed: 0.014 + i * 0.004,
      phase: i * 1.4,
    }));

    const stormDrops = Array.from({ length: 96 }, () => ({
      x: Math.random(),
      y: Math.random(),
      len: 20 + Math.random() * 18,
      speed: 1.75 + Math.random() * 0.65,
      alpha: 0.32 + Math.random() * 0.42,
    }));

    const stormRipples = Array.from({ length: 16 }, (_, i) => ({
      x: 0.03 + i * 0.062 + (Math.random() - 0.5) * 0.03,
      yOff: 6 + Math.random() * 32,
      phase: Math.random() * Math.PI * 2,
      speed: 1.4 + Math.random() * 0.7,
    }));

    const reducedMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const lightning = {
      cooldown: 3.2,
      flashAlpha: 0,
      boltTimer: 0,
      boltDuration: 0.28,
      segments: [],
      branches: [],
    };

    function buildLightningBolt(w, baseGY) {
      const startX = w * (0.16 + Math.random() * 0.68);
      const startY = -10;
      const targetY = baseGY * (0.58 + Math.random() * 0.34);
      const segs = [{ x: startX, y: startY }];
      const branches = [];
      const steps = 11;
      let cx = startX;
      let cy = startY;
      for (let i = 1; i <= steps; i++) {
        const t = i / steps;
        cx += (Math.random() - 0.5) * 58;
        cy = startY + (targetY - startY) * t;
        segs.push({ x: cx, y: cy });
        if (i >= 2 && i <= steps - 2 && Math.random() < 0.45) {
          const branch = [{ x: cx, y: cy }];
          let bx = cx;
          let by = cy;
          const bDir = Math.random() < 0.5 ? -1 : 1;
          for (let j = 0; j < 4; j++) {
            bx += bDir * (14 + Math.random() * 24);
            by += 18 + Math.random() * 26;
            branch.push({ x: bx, y: by });
          }
          branches.push(branch);
        }
      }
      return { segs, branches };
    }

    function triggerLightning(vwHint, groundYHint, silent = false) {
      const w = vwHint || vw || 1280;
      const gy = groundYHint || Math.round((vh || 720) * 0.78);
      const bolt = buildLightningBolt(w, gy);
      lightning.segments = bolt.segs;
      lightning.branches = bolt.branches;
      lightning.boltDuration = 0.30;
      lightning.boltTimer = lightning.boltDuration;
      lightning.flashAlpha = reducedMotion ? 0.08 : 0.24;
      lightning.cooldown = 4.8 + Math.random() * 4.8;
      if (!silent && typeof config.onLightning === 'function') {
        config.onLightning();
      }
    }

    // Transient canvas particle effects (star bursts, release orbs)
    const particles = [];

    function spawnStarBurst(sx, sy) {
      for (let i = 0; i < 10; i++) {
        const angle = (Math.PI * 2 * i) / 10 + (Math.random() - 0.5) * 0.25;
        const speed = 42 + Math.random() * 44;
        particles.push({
          kind: 'spark',
          x: sx,
          y: sy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 18,
          life: 0,
          maxLife: 0.72 + Math.random() * 0.25,
          r: 2.5 + Math.random() * 2.5,
          color: i % 2 === 0 ? '#ffe57f' : '#fff8d6',
        });
      }
    }

    function spawnReleaseMotes(originX, originY, count) {
      for (let i = 0; i < count; i++) {
        particles.push({
          kind: 'release',
          x: originX + (Math.random() - 0.5) * 160,
          y: originY + (Math.random() - 0.5) * 40,
          vx: (Math.random() - 0.5) * 32,
          vy: -(68 + Math.random() * 64),
          life: -Math.random() * 0.3,
          maxLife: 2.6 + Math.random() * 1.6,
          r: 5 + Math.random() * 5,
          color: i % 2 === 0 ? 'rgba(255,244,198,0.9)' : 'rgba(182,232,216,0.9)',
        });
      }
    }

    // Crisp DPR-aware canvas resize
    let vw = 0;
    let vh = 0;
    let dpr = 1;
    function resize(width, height) {
      vw = Math.max(1, width);
      vh = Math.max(1, height);
      // Cap DPR at 2 for razor-sharp Retina edges without oversizing 3x mobile buffers
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.round(vw * dpr);
      const targetH = Math.round(vh * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function drawTiledStrip(img, offsetX, bottomY, tileW, tileH, clipHeight, alpha) {
      if (!img) return;
      ctx.save();
      ctx.globalAlpha = alpha;
      const topY = bottomY - clipHeight;
      ctx.beginPath();
      ctx.rect(0, topY, vw, clipHeight);
      ctx.clip();

      const drawY = bottomY - tileH;
      let startX = -mod(-offsetX, tileW);
      if (startX > 0) startX -= tileW;
      let x = startX;
      while (x < vw + tileW) {
        const x0 = Math.round(x);
        const x1 = Math.round(x + tileW);
        ctx.drawImage(img, x0, drawY, x1 - x0, tileH);
        x += tileW;
      }
      ctx.restore();
    }

    function drawSoftMistBand(bottomY, height, color) {
      const grad = ctx.createLinearGradient(0, bottomY - height, 0, bottomY);
      grad.addColorStop(0, 'rgba(255,255,255,0)');
      grad.addColorStop(0.55, color);
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, bottomY - height, vw, height);
    }

    function drawSpriteContain(img, x, bottomY, boxW, boxH) {
      if (!img) return;
      const natW = img.naturalWidth || img.width;
      const natH = img.naturalHeight || img.height;
      if (!natW || !natH) return;
      const scale = Math.min(boxW / natW, boxH / natH);
      const dw = natW * scale;
      const dh = natH * scale;
      const dx = x + (boxW - dw) * 0.5;
      const dy = bottomY - dh;
      ctx.drawImage(img, dx, dy, dw, dh);
    }

    function drawShadowEllipse(cx, cy, rx, ry, color, alpha) {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Track gentle biome crossfade veil
    let veilAlpha = 0;
    let lastBiomeSeen = '';

    function triggerBiomeVeil() {
      veilAlpha = 0.72;
    }

    // Main render entry called once per rAF frame
    function render(frame) {
      if (vw === 0 || vh === 0) return;

      const {
        dt,
        elapsed,
        biome,
        time,
        weather,
        softComfort,
        reducedMotion,
        camX,
        anchorX,
        clouds,
        farTrees,
        midProps,
        ledges,
        thorns,
        npcs,
        signposts,
        snails,
        bees,
        frogs,
        stars,
        player,
        activeSignIdx,
      } = frame;

      const theme = (SKY_THEMES[biome] && SKY_THEMES[biome][time]) || SKY_THEMES.meadow.dawn;
      const groundOffset = groundOffsetFn();
      const baseGroundY = vh - groundOffset;

      if (lastBiomeSeen && lastBiomeSeen !== biome) {
        veilAlpha = Math.max(veilAlpha, 0.58);
      }
      lastBiomeSeen = biome;
      if (veilAlpha > 0) veilAlpha = Math.max(0, veilAlpha - dt * 1.1);

      // 1. Sky Gradient
      const skyGrad = ctx.createLinearGradient(0, 0, 0, vh);
      skyGrad.addColorStop(0, theme.stops[0]);
      skyGrad.addColorStop(0.46, theme.stops[1]);
      skyGrad.addColorStop(0.78, theme.stops[2]);
      skyGrad.addColorStop(1, theme.stops[3]);
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, vw, vh);

      // 2. Twinkling Night Stars
      if (theme.starsAlpha > 0.01) {
        ctx.save();
        for (let i = 0; i < bgStars.length; i++) {
          const s = bgStars[i];
          const tw = 0.45 + 0.55 * Math.sin(elapsed * s.speed + s.phase);
          ctx.globalAlpha = theme.starsAlpha * tw;
          ctx.fillStyle = '#f8fbff';
          ctx.beginPath();
          ctx.arc(s.x * vw, s.y * vh, s.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // 3. Celestial Body (Sun / Moon + soft atmospheric halo)
      const isNight = time === 'night';
      const sunX = vw * (isNight ? 0.82 : time === 'sunset' ? 0.78 : 0.84);
      const sunY = vh * (isNight ? 0.19 : time === 'sunset' ? 0.34 : 0.18);
      const sunR = Math.min(vw, vh) * 0.056;

      const halo = ctx.createRadialGradient(sunX, sunY, sunR * 0.5, sunX, sunY, sunR * 3.8);
      if (isNight) {
        halo.addColorStop(0, 'rgba(218,236,255,0.42)');
        halo.addColorStop(0.45, 'rgba(164,198,255,0.14)');
        halo.addColorStop(1, 'rgba(164,198,255,0)');
      } else if (time === 'sunset') {
        halo.addColorStop(0, 'rgba(255,212,148,0.52)');
        halo.addColorStop(0.45, 'rgba(255,156,96,0.18)');
        halo.addColorStop(1, 'rgba(255,156,96,0)');
      } else {
        halo.addColorStop(0, 'rgba(255,244,186,0.52)');
        halo.addColorStop(0.45, 'rgba(255,232,162,0.18)');
        halo.addColorStop(1, 'rgba(255,232,162,0)');
      }
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(sunX, sunY, sunR * 3.8, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.fillStyle = isNight ? '#eef4ff' : time === 'sunset' ? '#ffd28e' : '#fff0a6';
      ctx.beginPath();
      ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
      ctx.fill();
      if (isNight) {
        ctx.fillStyle = theme.stops[1];
        ctx.beginPath();
        ctx.arc(sunX + sunR * 0.34, sunY - sunR * 0.16, sunR * 0.82, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // 4. Volumetric God-Rays (smooth feathered gradients, zero blur filter)
      const rayPulse = 0.56 + 0.32 * Math.sin(elapsed * 0.7);
      ctx.save();
      ctx.globalAlpha = rayPulse * (weather === 'storm' ? 0.14 : weather === 'rain' ? 0.35 : 1);
      for (let i = 0; i < 4; i++) {
        ctx.save();
        ctx.translate(vw * (0.92 - i * 0.11), -20);
        ctx.rotate(((24 + i * 6) * Math.PI) / 180);
        const rw = 96 + (i % 2) * 58;
        const rh = vh * 1.35;
        const rg = ctx.createLinearGradient(-rw * 0.5, 0, rw * 0.5, 0);
        rg.addColorStop(0, 'rgba(255,255,255,0)');
        rg.addColorStop(0.5, theme.ray);
        rg.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = rg;
        ctx.fillRect(-rw * 0.5, 0, rw, rh);
        ctx.restore();
      }
      ctx.restore();

      // 5. Drifting Fluffy PNG Clouds
      const cloudSpeedMult =
        weather === 'storm' ? 2.65 : weather === 'windy' ? 1.95 : weather === 'rain' ? 1.25 : weather === 'mist' ? 0.55 : 1.0;
      const cloudSpan = Math.max(vw + 420, 1800);
      ctx.save();
      ctx.globalAlpha = theme.cloudAlpha * (weather === 'storm' ? 0.70 : weather === 'rain' ? 0.78 : 1);
      for (let i = 0; i < clouds.length; i++) {
        const c = clouds[i];
        const img = getImage(c.src);
        if (!img) continue;
        const driftOffset = elapsed * c.drift * cloudSpeedMult;
        const sx = mod(c.x - camX * 0.08 - driftOffset, cloudSpan) - 210;
        const ch = (img.naturalHeight / img.naturalWidth) * c.w;
        ctx.drawImage(img, sx, c.y, c.w, ch);
      }
      ctx.restore();

      // 6. Ambient Sky Birds (daytime clear & windy)
      if (!isNight && (weather === 'clear' || weather === 'windy')) {
        ctx.save();
        ctx.strokeStyle = time === 'sunset' ? 'rgba(68,42,52,0.52)' : 'rgba(54,84,104,0.48)';
        ctx.lineWidth = 1.6;
        ctx.lineCap = 'round';
        for (let i = 0; i < skyBirds.length; i++) {
          const b = skyBirds[i];
          const bx = mod((b.baseX + elapsed * b.speed) * vw, vw + 80) - 40;
          const by = b.y * vh + Math.sin(elapsed * 1.4 + b.phase) * 7;
          const wing = Math.sin(elapsed * 5.2 + b.phase) * 4.5;
          const s = 8 * b.scale;
          ctx.beginPath();
          ctx.moveTo(bx - s, by - wing);
          ctx.quadraticCurveTo(bx - s * 0.35, by - wing * 0.3 - 3, bx, by);
          ctx.quadraticCurveTo(bx + s * 0.35, by - wing * 0.3 - 3, bx + s, by - wing);
          ctx.stroke();
        }
        ctx.restore();
      }

      // 7. Distant Parallax Backdrop Strips
      const isStormyMood = biome === 'storm' || biome === 'ruins' || biome === 'gale' || weather === 'storm';
      const ridgeDrift = elapsed * 4.5 * cloudSpeedMult;
      drawTiledStrip(
        getImage(PARALLAX_ASSETS.cloudRidge),
        -(camX * 0.06 + ridgeDrift),
        biome === 'coast' ? baseGroundY - 120 : baseGroundY - 24,
        614,
        240,
        240,
        isNight ? 0.22 : isStormyMood ? 0.24 : 0.84
      );

      if (biome === 'meadow') {
        drawTiledStrip(
          getTintedStrip(
            PARALLAX_ASSETS.mountains,
            isNight ? 'brightness(0.45) saturate(0.7)' : time === 'sunset' ? 'sepia(0.35) brightness(0.84) hue-rotate(-28deg)' : 'brightness(0.96) saturate(0.78)',
            0
          ),
          -camX * 0.12,
          baseGroundY - 70,
          742,
          290,
          290,
          0.92
        );
        drawSoftMistBand(baseGroundY - 58, 120, theme.mistFar);
        drawTiledStrip(
          getTintedStrip(
            PARALLAX_ASSETS.hillsLarge,
            isNight ? 'brightness(0.36) saturate(0.75) hue-rotate(12deg)' : time === 'sunset' ? 'sepia(0.42) brightness(0.74) hue-rotate(-24deg)' : 'brightness(0.86) saturate(0.88) hue-rotate(12deg)',
            0
          ),
          -camX * 0.22,
          baseGroundY - 28,
          614,
          240,
          240,
          0.94
        );
        drawTiledStrip(
          getTintedStrip(
            PARALLAX_ASSETS.forest,
            isNight ? 'brightness(0.32) saturate(0.7) hue-rotate(14deg)' : time === 'sunset' ? 'sepia(0.4) brightness(0.68) hue-rotate(-22deg)' : 'brightness(0.82) saturate(0.92) hue-rotate(-38deg)',
            0.52
          ),
          -camX * 0.29,
          baseGroundY + 10,
          520,
          520,
          410,
          0.92
        );
      } else if (biome === 'desert') {
        const dFilter = getPropTimeFilter(time);
        drawTiledStrip(
          getTintedStrip(PARALLAX_ASSETS.desertFar, dFilter, 0.52),
          -camX * 0.14,
          baseGroundY + 64,
          560,
          560,
          520,
          isNight ? 0.62 : 0.9
        );
      } else if (biome === 'snow') {
        const sFilter = getPropTimeFilter(time);
        drawTiledStrip(
          sFilter ? getTintedStrip(PARALLAX_ASSETS.snowFar, sFilter, 0) : getImage(PARALLAX_ASSETS.snowFar),
          -camX * 0.14,
          baseGroundY + 8,
          973,
          380,
          380,
          isNight ? 0.68 : 0.88
        );
      } else if (biome === 'autumn') {
        const aFilter = getPropTimeFilter(time);
        drawTiledStrip(
          getTintedStrip(PARALLAX_ASSETS.autumnFar, aFilter, 0.5),
          -camX * 0.14,
          baseGroundY + 8,
          560,
          560,
          520,
          isNight ? 0.62 : 0.88
        );
      }

      // Soft horizon atmospheric bounce glow behind distant landmarks
      const horGlow = ctx.createLinearGradient(0, baseGroundY - 140, 0, baseGroundY + 20);
      horGlow.addColorStop(0, 'rgba(255,255,255,0)');
      horGlow.addColorStop(0.7, theme.mistFar);
      horGlow.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = horGlow;
      ctx.fillRect(0, baseGroundY - 140, vw, 160);

      // 7b. Living Background Objects & Procedural Biome Scenery (All 10 Biomes)
      drawBiomeLivingBackdrop(ctx, biome, time, elapsed, vw, vh, baseGroundY, camX, worldWidth, sunX, sunY, theme);

      drawSoftMistBand(baseGroundY - 12, 110, theme.mistMid);

      // Wind sway multiplier so trees, bushes & flowers breathe gently in every weather
      const windSwayMult =
        weather === 'storm' ? 3.5 : weather === 'windy' ? 2.6 : weather === 'rain' ? 1.65 : weather === 'mist' ? 0.85 : 1.0;
      const windFreq =
        weather === 'storm' ? 3.2 : weather === 'windy' ? 2.4 : weather === 'rain' ? 1.8 : 1.25;
      const propTimeFilter = getPropTimeFilter(time);

      // 8. Far Trees (0.64x depth parallax) with gentle canopy sway & time-of-day harmony
      const farCam = mod(camX * 0.64, worldWidth);
      ctx.save();
      ctx.globalAlpha = isNight ? 0.62 : 0.82;
      for (let i = 0; i < farTrees.length; i++) {
        const t = farTrees[i];
        const dx = wrappedDelta(t.x, farCam, worldWidth);
        const sx = anchorX + dx - t.w * 0.5;
        if (sx + t.w < -40 || sx > vw + 40) continue;
        const slot = resolveBiomePropSlot(t.kind, biome, i);
        let img = null;
        if (slot.custom) {
          img = getCustomPropEntry(slot.custom, time).canvas;
        } else {
          const propMap = biomePropAssets[t.kind];
          const src = propMap && (propMap[biome] || (biome === 'forest' ? propMap.meadow : null));
          img = (propTimeFilter ? getTintedStrip(src, propTimeFilter, 0) : null) || getImage(src);
        }
        if (!img) continue;
        const phase = t.x * 0.017 + i * 0.9;
        const skew = Math.sin(elapsed * (windFreq * 0.82) + phase) * 0.022 * windSwayMult;
        const bottomY = baseGroundY + 4;
        ctx.save();
        ctx.translate(sx + t.w * 0.5, bottomY);
        ctx.transform(1, 0, skew, 1, 0, 0);
        drawSpriteContain(img, -t.w * 0.5, 0, t.w, t.h);
        ctx.restore();
      }
      ctx.restore();

      // 8b. Living Mid-Ground Accents (butterflies, sand wisps, leaf eddy, canopy shafts, bamboo)
      drawBiomeLivingMidground(ctx, biome, time, elapsed, vw, vh, baseGroundY, camX, theme);

      drawSoftMistBand(baseGroundY + 18, 90, theme.mistNear);

      // Subtle atmospheric tint wash behind foreground props for aerial depth
      if (theme.tintAlpha > 0.01) {
        ctx.save();
        ctx.globalAlpha = theme.tintAlpha * 0.5;
        ctx.fillStyle = theme.tintColor;
        ctx.fillRect(0, 0, vw, baseGroundY + 20);
        ctx.restore();
      }

      // 9. Mid-Ground Props (trees, bushes, flowers, lanterns, ruins) with soft ground AO, glow & wind sway
      for (let i = 0; i < midProps.length; i++) {
        const p = midProps[i];
        const dx = wrappedDelta(p.x, camX, worldWidth);
        const sx = anchorX + dx - p.w * 0.5;
        if (sx + p.w < -60 || sx > vw + 60) continue;
        const py = getBlockHeightAt(p.x, biome);
        const bottomY = baseGroundY - py + 3;
        drawShadowEllipse(sx + p.w * 0.5, bottomY - 1, p.w * 0.34, 6, theme.ao, 0.8);

        const slot = resolveBiomePropSlot(p.kind, biome, i);
        let img = null;
        let glowSpec = null;
        let drawW = p.w;
        let drawH = p.h;
        if (slot.custom) {
          const entry = getCustomPropEntry(slot.custom, time);
          img = entry.canvas;
          glowSpec = entry.glow;
          if (p.kind === 'flower') {
            if (glowSpec || slot.custom === 'stoneLantern' || slot.custom === 'snowLantern' || slot.custom === 'desertLantern') {
              drawW = 86;
              drawH = 92;
            } else {
              drawW = 70;
              drawH = 66;
            }
          } else if (slot.custom === 'galeCairn') {
            drawW = Math.min(p.w, 108);
            drawH = Math.min(p.h, 112);
          } else if (slot.custom === 'stormRefugeLantern' || slot.custom === 'ruinsAlcoveLamp' || slot.custom === 'galeWindbreakLantern') {
            drawW = Math.max(p.w, 96);
            drawH = Math.min(p.h, 150);
          }
        } else {
          const propMap = biomePropAssets[p.kind];
          const src = propMap && (propMap[biome] || (biome === 'forest' ? propMap.meadow : null));
          img = (propTimeFilter ? getTintedStrip(src, propTimeFilter, 0) : null) || getImage(src);
        }
        if (!img) continue;

        const isLantern = !!(glowSpec);
        const phase = p.x * 0.021 + i * 1.1;
        const isSoft = p.kind === 'flower' || p.kind === 'bush';
        const amp = isLantern ? 0.004 : isSoft ? 0.055 : 0.032;
        const freq = isSoft ? windFreq * 1.35 : windFreq;
        const sway = (Math.sin(elapsed * freq + phase) + 0.35 * Math.sin(elapsed * freq * 1.9 + phase * 0.7)) * amp * windSwayMult;

        if (glowSpec) {
          const natW = img.width || drawW;
          const natH = img.height || drawH;
          const sc = Math.min(drawW / natW, drawH / natH);
          const dw = natW * sc;
          const dh = natH * sc;
          const gx = sx + p.w * 0.5 + (glowSpec.relX - 0.5) * dw;
          const gy = bottomY - dh + glowSpec.relY * dh;
          const pulse = 0.88 + 0.12 * Math.sin(elapsed * 2.4 + i * 1.3);
          const gr = glowSpec.radius * pulse;
          const lg = ctx.createRadialGradient(gx, gy, 2, gx, gy, gr);
          lg.addColorStop(0, glowSpec.color);
          lg.addColorStop(1, 'rgba(255,212,128,0)');
          ctx.fillStyle = lg;
          ctx.beginPath();
          ctx.arc(gx, gy, gr, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.save();
        ctx.translate(sx + p.w * 0.5, bottomY);
        ctx.transform(1, 0, sway, 1, 0, 0);
        drawSpriteContain(img, -drawW * 0.5, 0, drawW, drawH);
        ctx.restore();
      }

      // 10. Curved Rolling Mountain / Hill Ground (CanvasPattern + Calm Depth Fade + Cap + Living Rim Flora)
      const step = 28;
      const pts = [];
      for (let sx = -step; sx <= vw + step * 2; sx += step) {
        const wx = camX + (sx - anchorX);
        pts.push({ x: sx, y: baseGroundY - getBlockHeightAt(wx, biome) });
      }

      const groundPat = getPattern(biomeGroundAssets[biome] || biomeGroundAssets.meadow);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) {
        ctx.lineTo(pts[i].x, pts[i].y);
      }
      ctx.lineTo(pts[pts.length - 1].x, vh + 10);
      ctx.lineTo(pts[0].x, vh + 10);
      ctx.closePath();

      if (groundPat) {
        const tileShiftX = -mod(camX - anchorX, 96);
        ctx.save();
        ctx.translate(tileShiftX, 0);
        ctx.fillStyle = groundPat;
        ctx.fill();
        ctx.restore();
      } else {
        ctx.fillStyle = '#9d744f';
        ctx.fill();
      }

      if (theme.tintAlpha > 0.01) {
        ctx.fillStyle = theme.tintColor;
        ctx.globalAlpha = theme.tintAlpha * 0.65;
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      // Soft vertical ground depth fade so the lower HUD & controls rest over calm ground
      const depthGrad = ctx.createLinearGradient(0, baseGroundY - 60, 0, vh);
      depthGrad.addColorStop(0, 'rgba(14,20,30,0)');
      depthGrad.addColorStop(0.55, isNight ? 'rgba(8,14,26,0.22)' : 'rgba(20,24,28,0.12)');
      depthGrad.addColorStop(1, isNight ? 'rgba(6,10,20,0.44)' : 'rgba(18,22,26,0.28)');
      ctx.fillStyle = depthGrad;
      ctx.fill();

      // Cap shadow stroke
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y + 11);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y + 11);
      ctx.strokeStyle = theme.capShadow;
      ctx.lineWidth = 22;
      ctx.stroke();

      // Main grass/sand/snow/autumn cap stroke
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y + 6);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y + 6);
      ctx.strokeStyle = theme.cap;
      ctx.lineWidth = 17;
      ctx.stroke();

      // Top rim highlight
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
      ctx.strokeStyle = theme.rim;
      ctx.lineWidth = 3.5;
      ctx.stroke();
      ctx.restore();

      // 10b. Living Swaying Rim Flora, Wildflowers, Petals, Shells & Snowdrifts
      drawGroundRimDetails(ctx, pts, camX, anchorX, biome, time, elapsed, windSwayMult);

      // 11. One-Way Floating Ledges (biome-styled)
      for (let i = 0; i < ledges.length; i++) {
        const l = ledges[i];
        const dx = wrappedDelta(l.x + l.w * 0.5, camX, worldWidth);
        const sx = anchorX + dx - l.w * 0.5;
        if (sx + l.w < -40 || sx > vw + 40) continue;
        const sy = baseGroundY - l.y;
        drawBiomeLedge(ctx, sx, sy, l.w, biome, theme, isNight);
      }

      // 12. Gentle Thorns (biome-matched natural tufts)
      for (let i = 0; i < thorns.length; i++) {
        const th = thorns[i];
        const center = th.x + th.w * 0.5;
        const dx = wrappedDelta(center, camX, worldWidth);
        const sx = anchorX + dx;
        if (sx < -60 || sx > vw + 60) continue;
        const sy = baseGroundY - th.baseY + 4;
        const angle = (getSlopeAngleDeg(center, biome) * Math.PI) / 180;
        drawBiomeThorn(ctx, sx, sy, th.w, angle, biome, isNight);
      }

      // 13. Wooden Signposts (harmonized with time-of-day lighting)
      const signImg = (propTimeFilter ? getTintedStrip(signAsset, propTimeFilter, 0) : null) || getImage(signAsset);
      for (let i = 0; i < signposts.length; i++) {
        const s = signposts[i];
        const dx = wrappedDelta(s.x, camX, worldWidth);
        const sx = anchorX + dx - 39;
        if (sx < -90 || sx > vw + 90) continue;
        const sy = getBlockHeightAt(s.x, biome);
        const bottomY = baseGroundY - sy + 3;
        drawShadowEllipse(sx + 39, bottomY - 1, 22, 5, theme.ao, 0.8);
        if (i === activeSignIdx) {
          const glow = ctx.createRadialGradient(sx + 39, bottomY - 40, 6, sx + 39, bottomY - 40, 52);
          glow.addColorStop(0, 'rgba(255,232,150,0.45)');
          glow.addColorStop(1, 'rgba(255,232,150,0)');
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(sx + 39, bottomY - 40, 52, 0, Math.PI * 2);
          ctx.fill();
        }
        drawSpriteContain(signImg, sx, bottomY, 78, 86);
        // Subtle carved-wood icon on the signpost board
        drawSignIcon(ctx, biome, sx + 39, bottomY - 52, isNight);
      }

      // 14. Companion NPCs
      for (let i = 0; i < npcs.length; i++) {
        const npc = npcs[i];
        const dx = wrappedDelta(npc.x, camX, worldWidth);
        const sx = anchorX + dx;
        if (sx < -90 || sx > vw + 90) continue;
        const bottomY = baseGroundY - npc.baseY + 2;
        drawShadowEllipse(sx, bottomY - 1, 26, 6, theme.ao, 0.85);
        const npcGlow = ctx.createRadialGradient(sx, bottomY - 44, 6, sx, bottomY - 44, 48);
        npcGlow.addColorStop(0, npc.type === 'rest' ? 'rgba(182,226,255,0.34)' : 'rgba(176,240,186,0.34)');
        npcGlow.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = npcGlow;
        ctx.beginPath();
        ctx.arc(sx, bottomY - 44, 48, 0, Math.PI * 2);
        ctx.fill();

        const npcSrc = npc.type === 'rest' ? playerAssets.rest : playerAssets.idle;
        const baseNpcFilter =
          npc.type === 'rest'
            ? 'hue-rotate(56deg) saturate(0.95) brightness(1.04)'
            : npc.type === 'guide'
              ? 'hue-rotate(155deg) saturate(0.85) brightness(1.05)'
              : 'hue-rotate(-32deg) saturate(0.95) brightness(1.05)';
        const todNpcFilter =
          isNight
            ? `${baseNpcFilter} brightness(0.76) saturate(0.84)`
            : time === 'sunset'
              ? `${baseNpcFilter} sepia(0.18) brightness(0.92)`
              : baseNpcFilter;
        const npcImg = getTintedStrip(npcSrc, todNpcFilter, 0) || getImage(npcSrc);
        ctx.save();
        ctx.translate(sx, bottomY);
        ctx.scale(npc.facing || 1, 1);
        if (npcImg) {
          ctx.globalAlpha = isNight ? 0.84 : 0.95;
          drawSpriteContain(npcImg, -46, 0, 92, 138);
        }
        ctx.restore();
      }

      // 15. Peaceful Moving Critters (meadow & autumn)
      if (biome === 'meadow' || biome === 'autumn') {
        for (let i = 0; i < snails.length; i++) {
          const s = snails[i];
          const dx = wrappedDelta(s.x, camX, worldWidth);
          const sx = anchorX + dx;
          if (sx < -50 || sx > vw + 50) continue;
          const by = baseGroundY - getBlockHeightAt(s.x, biome) + 2;
          const ang = (getSlopeAngleDeg(s.x, biome) * Math.PI) / 180;
          ctx.save();
          ctx.translate(sx, by);
          ctx.rotate(ang);
          ctx.scale(s.dir === 1 ? -1 : 1, 1);
          drawSpriteContain(getImage(critterAssets.snail[s.frameIdx || 0]), -s.size * 0.5, 0, s.size, s.size);
          ctx.restore();
        }
        for (let i = 0; i < bees.length; i++) {
          const b = bees[i];
          const dx = wrappedDelta(b.x, camX, worldWidth);
          const sx = anchorX + dx;
          if (sx < -40 || sx > vw + 40) continue;
          const groundY = getBlockHeightAt(b.x, biome);
          const bob = Math.sin(elapsed * 3.1 + b.phase * 1.3) * b.bobAmp;
          const by = baseGroundY - (groundY + b.baseY + bob);
          ctx.save();
          ctx.translate(sx, by);
          ctx.scale(b.dir === 1 ? -1 : 1, 1);
          drawSpriteContain(getImage(critterAssets.bee[b.frameIdx || 0]), -b.size * 0.5, b.size * 0.5, b.size, b.size);
          ctx.restore();
        }
        for (let i = 0; i < frogs.length; i++) {
          const f = frogs[i];
          const dx = wrappedDelta(f.x, camX, worldWidth);
          const sx = anchorX + dx;
          if (sx < -50 || sx > vw + 50) continue;
          const groundY = getBlockHeightAt(f.x, biome);
          const aoScale = Math.max(0.45, 1 - f.y / 90);
          drawShadowEllipse(sx, baseGroundY - groundY + 1, 16 * aoScale, 4 * aoScale, theme.ao, Math.max(0.18, 0.8 - f.y / 65));
          const by = baseGroundY - (groundY + f.y) + 2;
          drawSpriteContain(getImage(critterAssets.frog[f.frameIdx || 0]), sx - f.size * 0.5, by, f.size, f.size);
        }
      }

      // 16. Collectible Floating Stars
      for (let i = 0; i < stars.length; i++) {
        const st = stars[i];
        if (st.collected) continue;
        const dx = wrappedDelta(st.x, camX, worldWidth);
        const sx = anchorX + dx;
        if (sx < -60 || sx > vw + 60) continue;
        const bob = Math.sin(elapsed * 2.4 + st.phase) * 8;
        const groundAtStar = getBlockHeightAt(st.x, biome);
        const sy = baseGroundY - (Math.max(st.y, groundAtStar + 52) + bob);
        const sGlow = ctx.createRadialGradient(sx, sy, 3, sx, sy, 28);
        sGlow.addColorStop(0, 'rgba(255,228,112,0.58)');
        sGlow.addColorStop(1, 'rgba(255,228,112,0)');
        ctx.fillStyle = sGlow;
        ctx.beginPath();
        ctx.arc(sx, sy, 28, 0, Math.PI * 2);
        ctx.fill();
        drawSpriteContain(getImage(starAsset), sx - 20, sy + 20, 40, 40);
      }

      // 17. Playable Character + Dynamic Contact Shadow + Warm Rim Halo
      const shadowBaseY = baseGroundY - player.shadowBaseY;
      const heightAbove = Math.max(0, player.y - player.shadowBaseY);
      const shadowScale = Math.max(0.38, 1 - heightAbove / 180);
      const shadowAlpha = Math.max(0.14, 0.9 - heightAbove / 160);
      ctx.save();
      ctx.translate(anchorX, shadowBaseY + 2);
      ctx.rotate((player.shadowSlopeDeg * Math.PI) / 180);
      drawShadowEllipse(0, 0, 32 * shadowScale, 7.5, theme.ao, shadowAlpha);
      ctx.restore();

      const py = baseGroundY - player.y;
      ctx.save();
      ctx.translate(anchorX, py);
      ctx.rotate((player.slopeDeg * Math.PI) / 180);
      ctx.scale(player.scaleX * player.facing, player.scaleY);

      // Soft warm/moonlight rim halo behind hero (zero drop-shadow texture cost!)
      const pGlow = ctx.createRadialGradient(0, -68, 8, 0, -68, 68);
      pGlow.addColorStop(0, theme.heroGlow);
      pGlow.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = pGlow;
      ctx.beginPath();
      ctx.arc(0, -68, 68, 0, Math.PI * 2);
      ctx.fill();

      const pSrc = playerAssets[player.sprite] || playerAssets.idle;
      const pFilter =
        isNight
          ? 'brightness(0.76) saturate(0.86) hue-rotate(6deg)'
          : time === 'sunset'
            ? 'sepia(0.18) brightness(0.92) saturate(1.04) hue-rotate(-6deg)'
            : '';
      const pImg = (pFilter ? getTintedStrip(pSrc, pFilter, 0) : null) || getImage(pSrc);
      if (pImg) {
        drawSpriteContain(pImg, -52, 2, 104, 156);
      }

      // Restore horizontal flip before upright overlays (z / emotion FX)
      ctx.scale(player.facing, 1);

      // Emotion FX overlay above/around player sprite
      drawEmotionFx(ctx, player.emotion || 'calm', elapsed, isNight);

      // Subtle resting 'z'
      if (player.resting) {
        const zOff = (elapsed * 16) % 24;
        ctx.globalAlpha = Math.max(0, 1 - zOff / 24);
        ctx.fillStyle = isNight ? '#dfeaff' : '#4a6070';
        ctx.font = 'bold 16px system-ui, sans-serif';
        ctx.fillText('z', 22, -108 - zOff);
      }
      ctx.restore();

      // 18. Ambient Motes (pollen / fireflies / snow / autumn leaves / sakura petals / lanterns)
      // Always gently animated so fireflies & particles never freeze as static dots
      // even when OS "Reduce Motion" is enabled.
      ctx.save();
      const isAsiaSakura = biome === 'asia' && !isNight;
      const isAsiaLantern = biome === 'asia' && isNight;
      for (let i = 0; i < motes.length; i++) {
        const m = motes[i];
        const isSnowOrLeaf = biome === 'snow' || biome === 'autumn' || isAsiaSakura;
        if (isSnowOrLeaf) {
          m.y += m.speedY * (isAsiaSakura ? 1.25 : 1.45) * dt;
          m.x += (m.driftX + Math.sin(elapsed * 0.9 + m.phase) * (isAsiaSakura ? 0.024 : 0.014)) * dt;
        } else if (isAsiaLantern) {
          m.y += -m.speedY * 0.55 * dt;
          m.x += Math.sin(elapsed * 0.55 + m.phase) * 0.008 * dt;
        } else {
          // Organic meandering flight for fireflies and pollen
          m.y += (-m.speedY * 0.75 + Math.cos(elapsed * 0.85 + m.phase * 1.3) * 0.016) * dt;
          m.x += (m.driftX * 1.2 + Math.sin(elapsed * 0.95 + m.phase) * 0.02) * dt;
        }
        if (m.y < -0.04) m.y = 1.03;
        if (m.y > 1.04) m.y = -0.03;
        if (m.x < -0.03) m.x = 1.03;
        if (m.x > 1.03) m.x = -0.03;

        const mx = m.x * vw;
        const my = m.y * vh;
        const pulseSpeed = isNight ? 2.6 : 1.9;
        const pulse = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(elapsed * pulseSpeed + m.phase));

        if (isAsiaLantern) {
          // Render every 2nd mote as a calm warm glowing paper lantern
          if (i % 2 !== 0) continue;
          const lw = 8 * m.scale;
          const lh = 11 * m.scale;
          const haloR = lw * 3.2;
          ctx.globalAlpha = 0.42 + 0.28 * pulse;
          const lg = ctx.createRadialGradient(mx, my, 1, mx, my, haloR);
          lg.addColorStop(0, 'rgba(255,212,126,0.72)');
          lg.addColorStop(0.5, 'rgba(255,148,88,0.22)');
          lg.addColorStop(1, 'rgba(255,148,88,0)');
          ctx.fillStyle = lg;
          ctx.beginPath();
          ctx.arc(mx, my, haloR, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 0.88;
          ctx.fillStyle = '#ffbe78';
          ctx.beginPath();
          ctx.roundRect(mx - lw * 0.5, my - lh * 0.5, lw, lh, 3);
          ctx.fill();
          ctx.fillStyle = '#fff3c4';
          ctx.beginPath();
          ctx.arc(mx, my + 1, lw * 0.24, 0, Math.PI * 2);
          ctx.fill();
        } else if (isAsiaSakura) {
          // Gently tumbling pink sakura petal
          ctx.save();
          ctx.translate(mx, my);
          ctx.rotate(elapsed * 1.4 + m.phase * 2);
          ctx.globalAlpha = (m.alpha * 0.9) * (0.7 + 0.3 * pulse);
          ctx.fillStyle = i % 3 === 0 ? '#ffd8e4' : theme.mote;
          ctx.beginPath();
          ctx.ellipse(0, 0, theme.moteSize * m.scale * 1.1, theme.moteSize * m.scale * 0.58, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else {
          const glowRadius = theme.moteSize * m.scale * (isNight ? 2.8 : 2.1);
          ctx.globalAlpha = m.alpha * pulse;
          if (isNight || biome === 'meadow' || biome === 'forest') {
            const mg = ctx.createRadialGradient(mx, my, 0, mx, my, glowRadius);
            mg.addColorStop(0, theme.mote);
            mg.addColorStop(0.42, theme.moteGlow);
            mg.addColorStop(1, 'rgba(255,255,255,0)');
            ctx.fillStyle = mg;
            ctx.beginPath();
            ctx.arc(mx, my, glowRadius, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.fillStyle = theme.mote;
          ctx.beginPath();
          ctx.arc(mx, my, theme.moteSize * m.scale * (0.85 + 0.25 * pulse), 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();

      // 19. Weather Layers (ONLY drawn when active — always alive even under Reduce Motion)
      if (weather === 'rain') {
        ctx.save();
        ctx.strokeStyle = isNight ? 'rgba(186,214,255,0.48)' : 'rgba(220,240,255,0.58)';
        ctx.lineWidth = 1.3;
        ctx.lineCap = 'round';
        for (let i = 0; i < rainDrops.length; i++) {
          const r = rainDrops[i];
          r.y += r.speed * dt;
          r.x -= r.speed * 0.14 * dt;
          if (r.y > 1.04) {
            r.y = -0.06;
            r.x = Math.random();
          }
          if (r.x < -0.04) r.x = 1.04;
          const rx = r.x * vw;
          const ry = r.y * vh;
          ctx.globalAlpha = r.alpha;
          ctx.beginPath();
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx - r.len * 0.16, ry + r.len);
          ctx.stroke();
        }
        // Ground rain ripples
        ctx.strokeStyle = isNight ? 'rgba(186,218,255,0.42)' : 'rgba(255,255,255,0.54)';
        ctx.lineWidth = 1.2;
        for (let i = 0; i < rainRipples.length; i++) {
          const rp = rainRipples[i];
          const p = (elapsed * rp.speed + rp.phase) % 1;
          ctx.globalAlpha = (1 - p) * 0.55;
          ctx.beginPath();
          ctx.ellipse(rp.x * vw, baseGroundY + rp.yOff, 4 + p * 16, 1.5 + p * 4, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      } else if (weather === 'windy') {
        ctx.save();
        ctx.lineCap = 'round';
        for (let i = 0; i < windRibbons.length; i++) {
          const w = windRibbons[i];
          const p = (elapsed * w.speed + w.phase) % 1;
          const wx = -240 + p * (vw + 480);
          const wy = w.y * vh + Math.sin(p * Math.PI * 2) * 12;
          const a = Math.sin(p * Math.PI) * w.alpha;
          const wg = ctx.createLinearGradient(wx, wy, wx + w.w, wy);
          wg.addColorStop(0, 'rgba(255,255,255,0)');
          wg.addColorStop(0.5, isNight ? 'rgba(196,220,255,0.85)' : 'rgba(255,255,255,0.9)');
          wg.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.globalAlpha = a;
          ctx.strokeStyle = wg;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(wx, wy);
          ctx.quadraticCurveTo(wx + w.w * 0.5, wy - 7, wx + w.w, wy);
          ctx.stroke();
        }
        ctx.restore();
      } else if (weather === 'mist') {
        ctx.save();
        for (let i = 0; i < mistWisps.length; i++) {
          const mw = mistWisps[i];
          const cx = ((mw.x + Math.sin(elapsed * mw.speed * 10 + mw.phase) * 0.14) % 1.2) * vw;
          const cy = mw.y * vh;
          const rad = mw.rx * vw;
          const mg = ctx.createRadialGradient(cx, cy, rad * 0.08, cx, cy, rad);
          mg.addColorStop(0, isNight ? 'rgba(164,194,236,0.28)' : 'rgba(242,248,255,0.34)');
          mg.addColorStop(0.5, isNight ? 'rgba(140,174,222,0.12)' : 'rgba(242,248,255,0.14)');
          mg.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = mg;
          ctx.beginPath();
          ctx.ellipse(cx, cy, rad, mw.ry * vh, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      } else if (weather === 'storm') {
        ctx.save();
        ctx.fillStyle = isNight ? 'rgba(8,14,26,0.32)' : 'rgba(20,30,48,0.28)';
        ctx.fillRect(0, 0, vw, vh);

        lightning.cooldown -= dt;
        if (lightning.cooldown <= 0) {
          triggerLightning(vw, baseGroundY, false);
        }

        if (lightning.boltTimer > 0 && lightning.segments.length > 1) {
          const boltAlpha = Math.max(0, lightning.boltTimer / lightning.boltDuration);
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.strokeStyle = `rgba(176,214,255,${(boltAlpha * 0.55).toFixed(3)})`;
          ctx.lineWidth = 7;
          ctx.beginPath();
          ctx.moveTo(lightning.segments[0].x, lightning.segments[0].y);
          for (let i = 1; i < lightning.segments.length; i++) {
            ctx.lineTo(lightning.segments[i].x, lightning.segments[i].y);
          }
          ctx.stroke();
          ctx.strokeStyle = `rgba(244,250,255,${(boltAlpha * 0.96).toFixed(3)})`;
          ctx.lineWidth = 2.2;
          ctx.stroke();
          for (let b = 0; b < lightning.branches.length; b++) {
            const br = lightning.branches[b];
            ctx.strokeStyle = `rgba(216,236,255,${(boltAlpha * 0.72).toFixed(3)})`;
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(br[0].x, br[0].y);
            for (let j = 1; j < br.length; j++) {
              ctx.lineTo(br[j].x, br[j].y);
            }
            ctx.stroke();
          }
          lightning.boltTimer = Math.max(0, lightning.boltTimer - dt);
        }

        ctx.strokeStyle = isNight ? 'rgba(182,212,255,0.56)' : 'rgba(220,236,255,0.68)';
        ctx.lineWidth = 1.5;
        ctx.lineCap = 'round';
        for (let i = 0; i < stormDrops.length; i++) {
          const r = stormDrops[i];
          r.y += r.speed * dt;
          r.x -= r.speed * 0.34 * dt;
          if (r.y > 1.06) {
            r.y = -0.06;
            r.x = Math.random() * 1.18;
          }
          if (r.x < -0.08) r.x = 1.08;
          const rx = r.x * vw;
          const ry = r.y * vh;
          ctx.globalAlpha = r.alpha;
          ctx.beginPath();
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx - r.len * 0.36, ry + r.len);
          ctx.stroke();
        }

        ctx.lineCap = 'round';
        for (let i = 0; i < windRibbons.length; i++) {
          const w = windRibbons[i];
          const p = (elapsed * w.speed * 1.85 + w.phase) % 1;
          const wx = vw + 220 - p * (vw + 460);
          const wy = w.y * vh + Math.sin(p * Math.PI * 2) * 14;
          const a = Math.sin(p * Math.PI) * (w.alpha * 0.85);
          const wg = ctx.createLinearGradient(wx - w.w, wy, wx, wy);
          wg.addColorStop(0, 'rgba(216,232,255,0)');
          wg.addColorStop(0.5, 'rgba(216,232,255,0.65)');
          wg.addColorStop(1, 'rgba(216,232,255,0)');
          ctx.globalAlpha = a;
          ctx.strokeStyle = wg;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(wx - w.w, wy + 8);
          ctx.quadraticCurveTo(wx - w.w * 0.5, wy - 4, wx, wy - 2);
          ctx.stroke();
        }

        ctx.strokeStyle = 'rgba(206,228,255,0.58)';
        ctx.lineWidth = 1.3;
        for (let i = 0; i < stormRipples.length; i++) {
          const rp = stormRipples[i];
          const p = (elapsed * rp.speed + rp.phase) % 1;
          ctx.globalAlpha = (1 - p) * 0.65;
          ctx.beginPath();
          ctx.ellipse(rp.x * vw, baseGroundY + rp.yOff, 5 + p * 20, 1.8 + p * 4.5, 0, 0, Math.PI * 2);
          ctx.stroke();
        }

        if (lightning.flashAlpha > 0.005) {
          ctx.globalAlpha = 1;
          ctx.fillStyle = `rgba(220,238,255,${lightning.flashAlpha.toFixed(3)})`;
          ctx.fillRect(0, 0, vw, vh);
          lightning.flashAlpha = Math.max(0, lightning.flashAlpha - dt * 0.95);
        }
        ctx.restore();
      }

      // 20. Star Burst & Release Light Particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const pt = particles[i];
        pt.life += dt;
        if (pt.life < 0) continue;
        if (pt.life >= pt.maxLife) {
          particles.splice(i, 1);
          continue;
        }
        const t = pt.life / pt.maxLife;
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        if (pt.kind === 'spark') pt.vy += 90 * dt;
        ctx.save();
        ctx.globalAlpha = (1 - t) * (pt.kind === 'release' ? 0.85 : 1);
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.r * (pt.kind === 'release' ? 1 + t * 0.8 : 1 - t * 0.4), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 21. Subtle Cinema Vignette & Top HUD AO
      const vig = ctx.createRadialGradient(
        vw * 0.5,
        vh * 0.46,
        Math.min(vw, vh) * 0.34,
        vw * 0.5,
        vh * 0.5,
        Math.max(vw, vh) * 0.78
      );
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, theme.vignette);
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, vw, vh);

      const topAo = ctx.createLinearGradient(0, 0, 0, 88);
      topAo.addColorStop(0, 'rgba(14,24,36,0.16)');
      topAo.addColorStop(1, 'rgba(14,24,36,0)');
      ctx.fillStyle = topAo;
      ctx.fillRect(0, 0, vw, 88);

      // Warm Eye-Comfort Overlay
      if (softComfort) {
        ctx.fillStyle = 'rgba(255,204,132,0.14)';
        ctx.fillRect(0, 0, vw, vh);
      }

      // Biome Crossfade Mist Veil
      if (veilAlpha > 0.01) {
        ctx.fillStyle = `rgba(240,248,255,${(veilAlpha * 0.7).toFixed(3)})`;
        ctx.fillRect(0, 0, vw, vh);
      }
    }

    return {
      resize,
      render,
      spawnStarBurst,
      spawnReleaseMotes,
      triggerBiomeVeil,
      triggerLightning,
    };
  }

  window.createWorldCanvasRenderer = createWorldCanvasRenderer;
})();

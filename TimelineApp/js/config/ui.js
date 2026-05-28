export const UI = {
  camera: { step: 300, zMin: 0, zMax: 2600, lerp: 0.12 },
  walkway: { laneNear: 0.59, laneFar: 0.035, horizon: 0.22 },
  depth: { zNear: 60, zFar: 2800, textVisibleZ: 1500 },

  card: {
    width: 220,
    height: 340,
    radius: 16,
    sideOffset: 0.45,
    yCurvePower: 1.12,
    yCurveScale: 0.32,
    scalePower: 2.4,
    popGlowZ: 900
  },

  footer: {
    height: 40,
    fontSize: 13,
    paddingX: 14,
    paddingRight: 12,
    bg: 'rgba(15,23,42,0.92)'
  },

  mediaThumb: {
    inset: 14,
    corner: 14,
    minVisibleScale: 0.22,
    overlayTop: 'rgba(255,255,255,0.06)',
    overlayBottom: 'rgba(0,0,0,0.16)',
    placeholderBgTop: '#111827',
    placeholderBgBottom: '#0b1220',
    videoAccent: '#22c55e',
    imageAccent: '#8b5cf6',
    youtubeAccent: '#ff0000'
  },

  like: {
    minVisibleScale: 0.26,
    radius: 13,
    pad: 12,
    hitPad: 8,
    iconScale: 1.45,
    bg: 'rgba(15,23,42,0.82)',
    bgLiked: 'rgba(127,29,29,0.92)',
    border: 'rgba(255,255,255,0.22)',
    borderLiked: 'rgba(248,113,113,0.95)',
    fill: 'rgba(255,255,255,0.78)',
    fillLiked: '#ef4444'
  },

  share: {
    sizeOffset: 2,
    hitPad: 8,
    gap: 8,
    iconScale: 1.26,
    bg: 'rgba(15,23,42,0.82)',
    border: 'rgba(255,255,255,0.22)',
    fill: 'rgba(255,255,255,0.78)',
    activeBg: 'rgba(30,41,59,0.95)',
    activeBorder: 'rgba(140,208,255,0.95)',
    activeFill: '#8cd0ff'
  },

  expanded: {
    maxWidth: 390,
    maxHeight: 580,
    marginX: 16,
    safeTop: 96,
    safeBottom: 140,
    radius: 22,
    inset: 18,
    titleSize: 18,
    titleLineHeight: 22,
    titleMaxLines: 3,
    titleTop: 18,
    mediaTop: 78,
    mediaBottomInset: 18,
    mediaCorner: 18,
    glass: {
      blurPx: 18,
      tint: 'rgba(15,23,42,0.52)',
      highlight: 'rgba(140,208,255,0.14)',
      border: '#8cd0ff',
      borderWidth: 2,
      shadow: 'rgba(140,208,255,0.55)',
      shadowBlur: 26
    },
    anim: { speed: 0.16, ease: 'easeOutCubic' }
  },

  closeBtn: {
    radius: 12,
    inset: 14,
    hitPad: 26,
    stroke: '#ffffff',
    strokeWidth: 2
  },

  overlay: {
    arrowFont: '36px system-ui',
    arrowColor: '#9ca3af',
    arrowPadTop: 42,
    arrowPadBottom: 16,
    hotZone: 80
  }
};

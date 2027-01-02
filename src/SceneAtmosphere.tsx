import { useEffect, useRef, type CSSProperties, type RefObject } from 'react'
import { height, width } from './case/terminal'

export type AtmosphereScene =
  | 'terminal'
  | 'cab'
  | 'counter'
  | 'shelf'
  | 'garage'
  | 'office'
  | 'storefront'
  | 'stockroom'
  | 'teahouse'
  | 'alley'
  | 'annex'
  | 'counting'
  | 'records'
  | 'press'
  | 'kapehan'
  | 'courtyard'
  | 'chambers'
  | 'vault'
  | 'piergate'
  | 'warehouse'
  | 'carenderia'
  | 'dockyard'
  | 'brokerage'
  | 'berth'

type FanSpec = {
  cx: number
  cy: number
  w: number
  h: number
  tilt: number
  hubX: number // 0..1 inside the ellipse
  hubY: number
  hubR: number // normalized radius of stationary center cap
  cage: 'dark' | 'light'
  bladeRgb: [number, number, number]
  speed: number // radians per second
}

// Calibrated 3D ellipses, hub axes, and cage polarity across all 1672x941 photographs.
const fanSpecs: Partial<Record<AtmosphereScene, FanSpec>> = {
  terminal: {
    cx: 1086,
    cy: 422,
    w: 168,
    h: 194,
    tilt: -3,
    hubX: 0.39,
    hubY: 0.53,
    hubR: 0.22,
    cage: 'dark',
    bladeRgb: [28, 66, 84],
    speed: 22,
  },
  counter: {
    cx: 720,
    cy: 110,
    w: 148,
    h: 172,
    tilt: 14,
    hubX: 0.63,
    hubY: 0.56,
    hubR: 0.24,
    cage: 'dark',
    bladeRgb: [24, 26, 28],
    speed: 24,
  },
  shelf: {
    cx: 1290,
    cy: 388,
    w: 206,
    h: 276,
    tilt: -4,
    hubX: 0.36,
    hubY: 0.51,
    hubR: 0.23,
    cage: 'light',
    bladeRgb: [94, 112, 124],
    speed: 21,
  },
  office: {
    cx: 1524,
    cy: 118,
    w: 214,
    h: 222,
    tilt: 4,
    hubX: 0.41,
    hubY: 0.55,
    hubR: 0.19,
    cage: 'dark',
    bladeRgb: [46, 44, 38],
    speed: 20,
  },
  storefront: {
    cx: 1388,
    cy: 458,
    w: 120,
    h: 168,
    tilt: -3,
    hubX: 0.3,
    hubY: 0.51,
    hubR: 0.24,
    cage: 'light',
    bladeRgb: [34, 72, 102],
    speed: 23,
  },
  teahouse: {
    cx: 1128,
    cy: 128,
    w: 168,
    h: 178,
    tilt: 0,
    hubX: 0.44,
    hubY: 0.53,
    hubR: 0.21,
    cage: 'dark',
    bladeRgb: [22, 68, 98],
    speed: 22,
  },
  annex: {
    cx: 1332,
    cy: 330,
    w: 118,
    h: 172,
    tilt: -4,
    hubX: 0.27,
    hubY: 0.51,
    hubR: 0.22,
    cage: 'light',
    bladeRgb: [152, 146, 126],
    speed: 21,
  },
  counting: {
    cx: 1254,
    cy: 106,
    w: 114,
    h: 140,
    tilt: -22,
    hubX: 0.35,
    hubY: 0.61,
    hubR: 0.22,
    cage: 'light',
    bladeRgb: [64, 98, 108],
    speed: 20,
  },
  records: {
    cx: 1510,
    cy: 525,
    w: 192,
    h: 222,
    tilt: -6,
    hubX: 0.36,
    hubY: 0.51,
    hubR: 0.21,
    cage: 'light',
    bladeRgb: [36, 98, 126],
    speed: 22,
  },
  kapehan: {
    cx: 1326,
    cy: 204,
    w: 156,
    h: 174,
    tilt: -14,
    hubX: 0.34,
    hubY: 0.54,
    hubR: 0.21,
    cage: 'dark',
    bladeRgb: [40, 102, 130],
    speed: 23,
  },
  chambers: {
    cx: 1538,
    cy: 356,
    w: 168,
    h: 180,
    tilt: 0,
    hubX: 0.44,
    hubY: 0.51,
    hubR: 0.2,
    cage: 'light',
    bladeRgb: [164, 158, 144],
    speed: 20,
  },
  vault: {
    cx: 1344,
    cy: 166,
    w: 140,
    h: 176,
    tilt: -18,
    hubX: 0.34,
    hubY: 0.56,
    hubR: 0.21,
    cage: 'light',
    bladeRgb: [42, 96, 128],
    speed: 21,
  },
  piergate: {
    cx: 1466,
    cy: 558,
    w: 224,
    h: 256,
    tilt: -6,
    hubX: 0.36,
    hubY: 0.51,
    hubR: 0.21,
    cage: 'light',
    bladeRgb: [30, 92, 128],
    speed: 22,
  },
  warehouse: {
    cx: 1200,
    cy: 434,
    w: 150,
    h: 152,
    tilt: 0,
    hubX: 0.49,
    hubY: 0.5,
    hubR: 0.16,
    cage: 'light',
    bladeRgb: [76, 74, 66],
    speed: 21,
  },
  carenderia: {
    cx: 1248,
    cy: 190,
    w: 134,
    h: 142,
    tilt: -14,
    hubX: 0.36,
    hubY: 0.51,
    hubR: 0.18,
    cage: 'light',
    bladeRgb: [46, 108, 142],
    speed: 23,
  },
  brokerage: {
    cx: 1460,
    cy: 124,
    w: 180,
    h: 184,
    tilt: -10,
    hubX: 0.42,
    hubY: 0.52,
    hubR: 0.18,
    cage: 'dark',
    bladeRgb: [86, 80, 68],
    speed: 20,
  },
  berth: {
    cx: 1362,
    cy: 370,
    w: 164,
    h: 168,
    tilt: 0,
    hubX: 0.51,
    hubY: 0.5,
    hubR: 0.18,
    cage: 'light',
    bladeRgb: [118, 126, 126],
    speed: 22,
  },
}

type RectSpec = { x: number; y: number; w: number; h: number }
type GlowSpec = { cx: number; cy: number; w: number; h: number; color: string }

// Calibrated inner CRT glass rects on 1672x941 photographs.
const crtScreens: Partial<Record<AtmosphereScene, RectSpec>> = {
  shelf: { x: 462, y: 204, w: 288, h: 180 },
  office: { x: 1056, y: 292, w: 282, h: 182 },
  counting: { x: 264, y: 214, w: 124, h: 122 },
  vault: { x: 224, y: 604, w: 186, h: 142 },
  berth: { x: 180, y: 540, w: 144, h: 154 },
}

// Rising steam regions above hot broth trays, bamboo steamer, kapehan thermos, and pier carenderia pots.
const steamSpecs: Partial<Record<AtmosphereScene, RectSpec>> = {
  counter: { x: 800, y: 300, w: 320, h: 215 },
  teahouse: { x: 302, y: 320, w: 150, h: 145 },
  kapehan: { x: 650, y: 360, w: 120, h: 135 },
  carenderia: { x: 740, y: 230, w: 180, h: 180 },
}

// Subtle warm ambient lamp and lantern breathing pools.
const lampGlows: Partial<Record<AtmosphereScene, GlowSpec>> = {
  office: { cx: 1360, cy: 368, w: 270, h: 220, color: 'rgba(255, 218, 134, 0.22)' },
  annex: { cx: 1170, cy: 356, w: 190, h: 165, color: 'rgba(255, 224, 150, 0.16)' },
  teahouse: { cx: 224, cy: 152, w: 175, h: 175, color: 'rgba(255, 118, 66, 0.2)' },
  records: { cx: 612, cy: 486, w: 210, h: 170, color: 'rgba(130, 235, 140, 0.16)' },
  kapehan: { cx: 268, cy: 118, w: 180, h: 180, color: 'rgba(255, 118, 66, 0.22)' },
  chambers: { cx: 662, cy: 448, w: 220, h: 175, color: 'rgba(130, 235, 140, 0.16)' },
  carenderia: { cx: 414, cy: 184, w: 185, h: 185, color: 'rgba(255, 206, 110, 0.24)' },
  dockyard: { cx: 184, cy: 656, w: 170, h: 160, color: 'rgba(255, 192, 92, 0.24)' },
  brokerage: { cx: 812, cy: 422, w: 220, h: 175, color: 'rgba(116, 240, 134, 0.19)' },
}

// Outdoor night scenes receive subtle angled Manila monsoon rain streaks (GPU-only).
const rainZones: Partial<Record<AtmosphereScene, RectSpec>> = {
  terminal: { x: 0, y: 0, w: 940, h: 720 },
  alley: { x: 0, y: 0, w: 1672, h: 860 },
  courtyard: { x: 0, y: 0, w: 1672, h: 860 },
  piergate: { x: 0, y: 0, w: 740, h: 860 },
  dockyard: { x: 0, y: 0, w: 1672, h: 840 },
  berth: { x: 0, y: 0, w: 1672, h: 840 },
}

// Indoor lamp-lit rooms receive slow drifting tungsten dust motes.
const dustScenes = new Set<AtmosphereScene>([
  'office',
  'warehouse',
  'chambers',
  'vault',
  'brokerage',
  'annex',
  'counting',
  'records',
  'storefront',
  'stockroom',
])

const rainDrops = [
  [7, 52, 0.88, 0.0],
  [16, 44, 1.02, 0.3],
  [25, 58, 0.8, 0.62],
  [35, 48, 0.96, 0.18],
  [46, 56, 0.84, 0.48],
  [57, 46, 1.06, 0.1],
  [68, 60, 0.78, 0.42],
  [79, 50, 0.94, 0.72],
  [90, 46, 0.86, 0.24],
] as const

const dustSpecs = [
  [18, 28, 5, 5.4, 0.0],
  [34, 62, 4, 6.2, 1.3],
  [49, 34, 6, 5.8, 0.7],
  [63, 52, 4, 6.6, 2.2],
  [76, 26, 5, 5.2, 1.6],
  [84, 64, 6, 6.8, 0.5],
  [28, 46, 4, 5.6, 2.8],
] as const

function reducedMotion() {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

/**
 * Composites spinning 3-blade rotor motion strictly BEHIND the photograph's real metal wire cage:
 * 1. Samples the loaded photograph around the fan ellipse once on mount.
 * 2. Extracts the real metal wire spokes & stationary center hub using local luminance ridges.
 * 3. Circularly averages the interior gaps to dissolve frozen photographed blades.
 * 4. Animates rotating perspective blades behind the extracted wire grille on a tiny canvas.
 */
function BehindCageFan({
  spec,
  imageRef,
}: {
  spec: FanSpec
  imageRef: RefObject<HTMLImageElement | null>
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const pad = 16
  const sx = Math.max(0, Math.round(spec.cx - spec.w / 2 - pad))
  const sy = Math.max(0, Math.round(spec.cy - spec.h / 2 - pad))
  const sx2 = Math.min(width, Math.round(spec.cx + spec.w / 2 + pad))
  const sy2 = Math.min(height, Math.round(spec.cy + spec.h / 2 + pad))
  const cw = sx2 - sx
  const ch = sy2 - sy

  useEffect(() => {
    if (reducedMotion()) return
    if (typeof navigator !== 'undefined' && /jsdom/i.test(navigator.userAgent)) return
    const canvas = canvasRef.current
    const img = imageRef.current
    if (!canvas || !img || !img.complete || img.naturalWidth === 0) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    canvas.width = cw
    canvas.height = ch

    // Sample the real photograph crop into pixel buffer.
    const sample = document.createElement('canvas')
    sample.width = cw
    sample.height = ch
    const sctx = sample.getContext('2d', { willReadFrequently: true })
    if (!sctx) return

    const scaleX = img.naturalWidth / width
    const scaleY = img.naturalHeight / height
    sctx.drawImage(
      img,
      sx * scaleX,
      sy * scaleY,
      cw * scaleX,
      ch * scaleY,
      0,
      0,
      cw,
      ch,
    )

    let origData: ImageData
    try {
      origData = sctx.getImageData(0, 0, cw, ch)
    } catch {
      return
    }
    const px = origData.data

    // Compute grayscale + fast separable 7px box blur for high-pass wire ridge detection.
    const n = cw * ch
    const gray = new Float32Array(n)
    for (let i = 0; i < n; i++) {
      const o = i * 4
      gray[i] = 0.299 * px[o] + 0.587 * px[o + 1] + 0.114 * px[o + 2]
    }
    const tmp = new Float32Array(n)
    const blur = new Float32Array(n)
    const rBlur = 3
    for (let y = 0; y < ch; y++) {
      const row = y * cw
      for (let x = 0; x < cw; x++) {
        let sum = 0
        let cnt = 0
        for (let k = -rBlur; k <= rBlur; k++) {
          const xx = x + k
          if (xx >= 0 && xx < cw) {
            sum += gray[row + xx]
            cnt++
          }
        }
        tmp[row + x] = sum / cnt
      }
    }
    for (let y = 0; y < ch; y++) {
      for (let x = 0; x < cw; x++) {
        let sum = 0
        let cnt = 0
        for (let k = -rBlur; k <= rBlur; k++) {
          const yy = y + k
          if (yy >= 0 && yy < ch) {
            sum += tmp[yy * cw + x]
            cnt++
          }
        }
        blur[y * cw + x] = sum / cnt
      }
    }

    // Build interior-chamber mask, wire-bar exclusion, and angular-mean background per radial ring.
    const radTilt = (-spec.tilt * Math.PI) / 180
    const ct = Math.cos(radTilt)
    const st = Math.sin(radTilt)
    const lcx = spec.cx - sx
    const lcy = spec.cy - sy
    const rx = spec.w / 2
    const ry = spec.h / 2

    const ringCount = 24
    const binR = new Float32Array(ringCount)
    const binG = new Float32Array(ringCount)
    const binB = new Float32Array(ringCount)
    const binW = new Float32Array(ringCount)

    // Precompute per-pixel polar coords & behind-cage alpha so frame updates only touch active pixels.
    const activeIdx: number[] = []
    const activeMask: number[] = []
    const activeAng: number[] = []
    const activeBin: number[] = []

    for (let y = 0; y < ch; y++) {
      for (let x = 0; x < cw; x++) {
        const dx = x - lcx
        const dy = y - lcy
        const ex = (dx * ct - dy * st) / rx
        const ey = (dx * st + dy * ct) / ry
        const er = Math.hypot(ex, ey)
        if (er >= 0.92) continue

        const hdx = ex - (spec.hubX * 2 - 1)
        const hdy = ey - (spec.hubY * 2 - 1)
        const hrDist = Math.hypot(hdx, hdy)
        if (hrDist <= spec.hubR * 1.05) continue

        const i = y * cw + x
        const diff = gray[i] - blur[i]
        let wire: number
        if (spec.cage === 'dark') {
          wire = Math.max(0, Math.min(1, (-diff - 2.4) / 10))
          if (gray[i] < 28) wire = Math.max(wire, (28 - gray[i]) / 12)
        } else {
          wire = Math.max(0, Math.min(1, (diff - 2.4) / 10))
        }
        wire = Math.max(0, Math.min(1, wire))

        const rimFade = Math.max(0, Math.min(1, (0.92 - er) / 0.14))
        const hubFade = Math.max(0, Math.min(1, (hrDist - spec.hubR * 1.05) / 0.12))
        const mask = rimFade * hubFade * (1 - wire)
        if (mask <= 0.02) continue

        const b = Math.min(ringCount - 1, Math.floor(er * ringCount))
        if (wire < 0.3) {
          const o = i * 4
          const wgt = 1 - wire
          binR[b] += px[o] * wgt
          binG[b] += px[o + 1] * wgt
          binB[b] += px[o + 2] * wgt
          binW[b] += wgt
        }

        activeIdx.push(i)
        activeMask.push(mask)
        activeAng.push(Math.atan2(hdy, hdx) + er * 0.42)
        activeBin.push(b)
      }
    }

    const avgR = new Float32Array(ringCount)
    const avgG = new Float32Array(ringCount)
    const avgB = new Float32Array(ringCount)
    for (let b = 0; b < ringCount; b++) {
      if (binW[b] > 0) {
        avgR[b] = binR[b] / binW[b]
        avgG[b] = binG[b] / binW[b]
        avgB[b] = binB[b] / binW[b]
      } else {
        avgR[b] = spec.bladeRgb[0]
        avgG[b] = spec.bladeRgb[1]
        avgB[b] = spec.bladeRgb[2]
      }
    }

    const outImg = ctx.createImageData(cw, ch)
    const outData = outImg.data
    const [bR, bG, bB] = spec.bladeRgb
    const activeLen = activeIdx.length

    let angle = 0
    let last = performance.now()
    let raf = 0

    const renderFrame = (now: number) => {
      if (now - last < 33) {
        raf = window.requestAnimationFrame(renderFrame)
        return
      }
      const dt = Math.min(0.08, Math.max(0.004, (now - last) / 1000))
      last = now
      if (!document.hidden) {
        angle = (angle + spec.speed * dt) % (Math.PI * 2)
        for (let k = 0; k < activeLen; k++) {
          const i = activeIdx[k]
          const m = activeMask[k]
          const b = activeBin[k]
          const wave = 0.5 + 0.5 * Math.cos((activeAng[k] + angle) * 3)
          const blade = wave * Math.sqrt(wave)
          const baseMix = 0.78 + 0.22 * (1 - blade)
          const tint = blade * 0.44
          const sheen = (1 - blade) * 14

          const tR = avgR[b] * baseMix * (1 - tint) + bR * tint + sheen
          const tG = avgG[b] * baseMix * (1 - tint) + bG * tint + sheen
          const tB = avgB[b] * baseMix * (1 - tint) + bB * tint + sheen

          const o = i * 4
          // Transparent outside the gaps -> real underlying photograph's metal wires & hub stay 100% crisp!
          outData[o] = Math.max(0, Math.min(255, tR))
          outData[o + 1] = Math.max(0, Math.min(255, tG))
          outData[o + 2] = Math.max(0, Math.min(255, tB))
          outData[o + 3] = Math.round(m * 255)
        }
        ctx.putImageData(outImg, 0, 0)
      }
      raf = window.requestAnimationFrame(renderFrame)
    }

    raf = window.requestAnimationFrame(renderFrame)
    return () => window.cancelAnimationFrame(raf)
  }, [spec, imageRef, sx, sy, cw, ch])

  return (
    <canvas
      ref={canvasRef}
      className="fan-canvas"
      aria-hidden="true"
      style={{
        left: `${(sx / width) * 100}%`,
        top: `${(sy / height) * 100}%`,
        width: `${(cw / width) * 100}%`,
        height: `${(ch / height) * 100}%`,
      }}
    />
  )
}

function CrtMonitor({ rect }: { rect: RectSpec }) {
  return (
    <span
      className="crt-screen-fx"
      aria-hidden="true"
      style={{
        left: `${(rect.x / width) * 100}%`,
        top: `${(rect.y / height) * 100}%`,
        width: `${(rect.w / width) * 100}%`,
        height: `${(rect.h / height) * 100}%`,
      }}
    >
      <i className="crt-scanbar" />
    </span>
  )
}

function BrothSteam({ rect }: { rect: RectSpec }) {
  return (
    <span
      className="steam-zone"
      aria-hidden="true"
      style={{
        left: `${(rect.x / width) * 100}%`,
        top: `${(rect.y / height) * 100}%`,
        width: `${(rect.w / width) * 100}%`,
        height: `${(rect.h / height) * 100}%`,
      }}
    >
      <i className="steam-wisp w1" />
      <i className="steam-wisp w2" />
      <i className="steam-wisp w3" />
    </span>
  )
}

function AmbientGlow({ spec }: { spec: GlowSpec }) {
  return (
    <span
      className="scene-lamp-glow"
      aria-hidden="true"
      style={
        {
          left: `${(spec.cx / width) * 100}%`,
          top: `${(spec.cy / height) * 100}%`,
          width: `${(spec.w / width) * 100}%`,
          height: `${(spec.h / height) * 100}%`,
          '--glow': spec.color,
        } as CSSProperties
      }
    />
  )
}

function SceneRain({ rect }: { rect: RectSpec }) {
  return (
    <span
      className="scene-rain-zone"
      aria-hidden="true"
      style={{
        left: `${(rect.x / width) * 100}%`,
        top: `${(rect.y / height) * 100}%`,
        width: `${(rect.w / width) * 100}%`,
        height: `${(rect.h / height) * 100}%`,
      }}
    >
      {rainDrops.map(([left, len, dur, delay], idx) => (
        <i
          key={idx}
          className="scene-rain-drop"
          style={{
            left: `${left}%`,
            height: `${len}px`,
            animationDuration: `${dur}s`,
            animationDelay: `-${delay}s`,
          }}
        />
      ))}
    </span>
  )
}

function DustMotes() {
  return (
    <span className="scene-dust-zone" aria-hidden="true">
      {dustSpecs.map(([left, top, sz, dur, delay], idx) => (
        <i
          key={idx}
          className="scene-dust-mote"
          style={{
            left: `${left}%`,
            top: `${top}%`,
            width: `${sz}px`,
            height: `${sz}px`,
            animationDuration: `${dur}s`,
            animationDelay: `-${delay}s`,
          }}
        />
      ))}
    </span>
  )
}

export function SceneAtmosphere({
  scene,
  active,
  imageRef,
}: {
  scene: AtmosphereScene
  active: boolean
  imageRef: RefObject<HTMLImageElement | null>
}) {
  if (!active) return null
  const fan = fanSpecs[scene]
  const crt = crtScreens[scene]
  const steam = steamSpecs[scene]
  const glow = lampGlows[scene]
  const rain = rainZones[scene]
  const hasDust = dustScenes.has(scene)
  return (
    <>
      {rain && <SceneRain rect={rain} />}
      {hasDust && <DustMotes />}
      {glow && <AmbientGlow spec={glow} />}
      {steam && <BrothSteam rect={steam} />}
      {crt && <CrtMonitor rect={crt} />}
      {fan && <BehindCageFan spec={fan} imageRef={imageRef} />}
    </>
  )
}

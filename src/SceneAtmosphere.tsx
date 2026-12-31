import type { CSSProperties } from 'react'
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

type FanSpec = {
  cx: number
  cy: number
  w: number
  h: number
  tilt: number
  hubX: number // percentage 0..100 inside the ellipse box
  hubY: number
  bladeTint: string
  wireColor: string
}

// Visually calibrated 3D perspective ellipses & hub axes on the 1672x941 photographs.
const fanSpecs: Partial<Record<AtmosphereScene, FanSpec>> = {
  terminal: {
    cx: 1086,
    cy: 422,
    w: 158,
    h: 184,
    tilt: -3,
    hubX: 39,
    hubY: 53,
    bladeTint: 'rgba(30, 66, 84, 0.34)',
    wireColor: '#253033',
  },
  counter: {
    cx: 720,
    cy: 110,
    w: 138,
    h: 162,
    tilt: 14,
    hubX: 64,
    hubY: 56,
    bladeTint: 'rgba(20, 22, 23, 0.36)',
    wireColor: '#1b1e20',
  },
  shelf: {
    cx: 1290,
    cy: 388,
    w: 194,
    h: 262,
    tilt: -4,
    hubX: 36,
    hubY: 51,
    bladeTint: 'rgba(116, 134, 146, 0.28)',
    wireColor: '#cfc9be',
  },
  office: {
    cx: 1524,
    cy: 118,
    w: 210,
    h: 218,
    tilt: 4,
    hubX: 41,
    hubY: 55,
    bladeTint: 'rgba(54, 51, 42, 0.32)',
    wireColor: '#2d2b25',
  },
  storefront: {
    cx: 1392,
    cy: 458,
    w: 114,
    h: 158,
    tilt: -3,
    hubX: 28,
    hubY: 51,
    bladeTint: 'rgba(36, 76, 106, 0.38)',
    wireColor: '#8d948f',
  },
  teahouse: {
    cx: 1128,
    cy: 128,
    w: 164,
    h: 174,
    tilt: 0,
    hubX: 44,
    hubY: 53,
    bladeTint: 'rgba(24, 72, 102, 0.36)',
    wireColor: '#293e49',
  },
  annex: {
    cx: 1332,
    cy: 330,
    w: 116,
    h: 168,
    tilt: -4,
    hubX: 27,
    hubY: 51,
    bladeTint: 'rgba(182, 174, 148, 0.28)',
    wireColor: '#d4ceb9',
  },
  counting: {
    cx: 1254,
    cy: 106,
    w: 112,
    h: 136,
    tilt: -22,
    hubX: 35,
    hubY: 61,
    bladeTint: 'rgba(66, 102, 112, 0.34)',
    wireColor: '#a6afaa',
  },
}

const spokeAngles = Array.from({ length: 24 }, (_, i) => (i * Math.PI * 2) / 24)

type RectSpec = { x: number; y: number; w: number; h: number }
type GlowSpec = { cx: number; cy: number; w: number; h: number; color: string }

// Calibrated inner CRT glass rects on 1672x941 photographs.
const crtScreens: Partial<Record<AtmosphereScene, RectSpec>> = {
  shelf: { x: 462, y: 204, w: 288, h: 180 },
  office: { x: 1056, y: 292, w: 282, h: 182 },
  counting: { x: 264, y: 214, w: 124, h: 122 },
}

// Rising steam regions above hot broth trays and bamboo steamer.
const steamSpecs: Partial<Record<AtmosphereScene, RectSpec>> = {
  counter: { x: 800, y: 300, w: 320, h: 215 },
  teahouse: { x: 302, y: 320, w: 150, h: 145 },
}

// Subtle warm ambient lamp and lantern breathing pools.
const lampGlows: Partial<Record<AtmosphereScene, GlowSpec>> = {
  office: { cx: 1360, cy: 368, w: 270, h: 220, color: 'rgba(255, 218, 134, 0.22)' },
  annex: { cx: 1170, cy: 356, w: 190, h: 165, color: 'rgba(255, 224, 150, 0.16)' },
  teahouse: { cx: 224, cy: 152, w: 175, h: 175, color: 'rgba(255, 118, 66, 0.2)' },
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

function PerspectiveFan({ spec }: { spec: FanSpec }) {
  const style = {
    left: `${(spec.cx / width) * 100}%`,
    top: `${(spec.cy / height) * 100}%`,
    width: `${(spec.w / width) * 100}%`,
    height: `${(spec.h / height) * 100}%`,
    transform: `translate(-50%, -50%) rotate(${spec.tilt}deg)`,
    '--hx': `${spec.hubX}%`,
    '--hy': `${spec.hubY}%`,
    '--blade': spec.bladeTint,
  } as CSSProperties

  return (
    <span className="fan-rig" aria-hidden="true" style={style}>
      <span className="fan-blur" />
      <span className="fan-rotor-wrap">
        <span className="fan-rotor" />
      </span>
      <svg className="fan-grille" viewBox="0 0 100 100" preserveAspectRatio="none">
        {spokeAngles.map((a, idx) => {
          const x2 = 50 + Math.cos(a) * 50
          const y2 = 50 + Math.sin(a) * 50
          return (
            <line
              key={idx}
              x1={spec.hubX}
              y1={spec.hubY}
              x2={x2}
              y2={y2}
              stroke={spec.wireColor}
              strokeWidth="0.85"
              strokeOpacity="0.48"
            />
          )
        })}
        <ellipse
          cx="50"
          cy="50"
          rx="32"
          ry="32"
          fill="none"
          stroke={spec.wireColor}
          strokeWidth="0.9"
          strokeOpacity="0.42"
        />
        <ellipse
          cx="50"
          cy="50"
          rx="46"
          ry="46"
          fill="none"
          stroke={spec.wireColor}
          strokeWidth="1.1"
          strokeOpacity="0.45"
        />
      </svg>
    </span>
  )
}

export function SceneAtmosphere({
  scene,
  active,
}: {
  scene: AtmosphereScene
  active: boolean
}) {
  if (!active) return null
  const fan = fanSpecs[scene]
  const crt = crtScreens[scene]
  const steam = steamSpecs[scene]
  const glow = lampGlows[scene]
  return (
    <>
      {glow && <AmbientGlow spec={glow} />}
      {steam && <BrothSteam rect={steam} />}
      {crt && <CrtMonitor rect={crt} />}
      {fan && <PerspectiveFan spec={fan} />}
    </>
  )
}

import { locationTargets } from './locations'
// Bounds refer to the original photograph. Rendering and hit detection share this frame.
export const width = 1672
export const height = 941
export type Box = readonly [left: number, top: number, right: number, bottom: number]
const terminalTargets = {
  umbrella: ['Umbrella', 'Payong', [539, 425, 663, 878]],
  clock: ['Wall clock', 'Orasan', [1417, 39, 1621, 250]],
  plate: ['License plate', 'Plaka', [146, 532, 264, 577]],
  scissors: ['Scissors', 'Gunting', [1294, 445, 1343, 522]],
  cat: ['Orange cat', 'Pusa', [846, 357, 983, 417]],
  radio: ['Walkie-talkie', 'Radyo', [1394, 406, 1453, 608]],
  slipper: ['Flip-flop', 'Tsinelas', [679, 756, 792, 815]],
  rosary: ['Rosary', 'Rosaryo', [1332, 90, 1366, 293]],
  log: ['Dispatch log', 'Talaan ng biyahe', [993, 588, 1434, 742]],
  fan: ['Electric fan', 'Bentilador', [995, 312, 1189, 581]],
  bucket: ['Yellow pail', 'Balde', [699, 532, 777, 653]],
  ball: ['Basketball', 'Bola', [954, 755, 1102, 908]],
  broom: ['Broom', 'Walis', [1516, 222, 1650, 610]],
  mug: ['Red mug', 'Tasa', [1193, 532, 1291, 612]],
  calendar: ['Calendar', 'Kalendaryo', [1145, 75, 1301, 378]],
  bottle: ['Plastic bottle', 'Bote', [778, 695, 854, 746]],
  paper: ['Newspaper', 'Diyaryo', [1448, 565, 1671, 671]],
  pen: ['Blue pen', 'Bolpen', [1435, 645, 1453, 723]],
} as const satisfies Record<string, readonly [string, string, Box]>

export const targets = { ...terminalTargets, ...locationTargets }
export type Target = keyof typeof targets
export const items = Object.keys(terminalTargets) as Target[]
export const first: readonly Target[] = [
  'umbrella',
  'clock',
  'plate',
  'scissors',
  'cat',
  'radio',
  'slipper',
  'rosary',
  'log',
]
export const plate = 'TVN 642'
export const departures = [
  { time: '11:26 PM', plate: 'TVN 736', day: '17 Jan' },
  { time: '11:52 PM', plate: 'TVN 418', day: '17 Jan' },
  { time: '12:08 AM', plate: 'TVN 642', day: '18 Jan' },
]

export function center(id: Target) {
  const [l, t, r, b] = targets[id][2]
  return { x: (l + r) / 2 / width, y: (t + b) / 2 / height }
}

// Use the displayed image bounds, including translation and zoom.
export function hitTest(
  active: readonly Target[],
  rect: Pick<DOMRect, 'left' | 'top' | 'width' | 'height'>,
  x: number,
  y: number,
) {
  if (rect.width <= 0 || rect.height <= 0) return null
  const u = ((x - rect.left) * width) / rect.width
  const v = ((y - rect.top) * height) / rect.height
  if (u < 0 || v < 0 || u > width || v > height) return null
  let best: Target | null = null
  let distance = Infinity
  for (const id of active) {
    const [l, t, r, b] = targets[id][2]
    const dx = (Math.max(l - u, 0, u - r) * rect.width) / width
    const dy = (Math.max(t - v, 0, v - b) * rect.height) / height
    const error = Math.hypot(dx, dy)
    if (error <= 8 && error < distance) {
      distance = error
      best = id
    }
  }
  return best
}

export const scenes = ['terminal', 'cab', 'counter', 'shelf', 'garage', 'office'] as const
export type Scene = (typeof scenes)[number]
export const sceneNames: Record<Scene, string> = {
  terminal: 'Terminal',
  cab: 'Driver’s cab',
  counter: 'Pares counter',
  shelf: 'Cashier’s shelf',
  garage: 'Repair bay',
  office: 'Garage office',
}
export function sceneItems(scene: Scene): Target[] {
  return scene === 'terminal'
    ? items
    : (Object.keys(locationTargets) as Target[]).filter((id) => id.startsWith(scene))
}
export function sceneFirst(scene: Scene): readonly Target[] {
  return scene === 'terminal' ? first : sceneItems(scene).slice(0, 9)
}
// Literal paths also resolve in the offline HTML bundle.
export const photos: Record<Scene, string> = {
  terminal: './art/terminal.webp',
  cab: './art/cab.webp',
  counter: './art/counter.webp',
  shelf: './art/shelf.webp',
  garage: './art/garage.webp',
  office: './art/office.webp',
}

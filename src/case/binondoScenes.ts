import { height, width, type Box } from './terminal'
import type { BinondoScene } from './binondo'

type Prop = readonly [string, string, Box]

// Visually verified 1672 × 941 pixel coordinates across all six Binondo photographs.
// First nine items per scene are required on the initial visit; remaining nine rotate in on replay.
export const binondoTargets = {
  storeSpike: ['Pink receipt spike', 'Resibo ng J-184', [724, 616, 872, 744]],
  storeLedger: ['Accounting ledger', 'Talaan ng kuwenta', [18, 740, 260, 918]],
  storePadlock: ['Brass padlock', 'Kandado', [598, 725, 689, 804]],
  storeAbacus: ['Wooden abacus', 'Abakus', [258, 580, 424, 675]],
  storeCat: ['Lucky cat', 'Pusa', [1335, 535, 1418, 646]],
  storeMug: ['Red tea mug', 'Tasa', [1214, 575, 1320, 660]],
  storeCalc: ['Calculator', 'Kalkulador', [120, 665, 336, 738]],
  storeTape: ['Tape measure', 'Metro', [686, 720, 756, 788]],
  storeClip: ['Red clipboard', 'Klipbord', [484, 628, 682, 758]],
  storePen: ['Blue pen', 'Bolpen', [272, 748, 326, 848]],
  storeScissors: ['Scissors', 'Gunting', [510, 738, 594, 845]],
  storePaper: ['Rolled newspaper', 'Diyaryo', [836, 630, 916, 748]],
  storeLight: ['Flashlight', 'Ilaw', [920, 628, 1012, 706]],
  storePads: ['Brake pads box', 'Kahon ng preno', [1015, 550, 1164, 706]],
  storeThermos: ['White thermos', 'Termos', [1148, 480, 1205, 630]],
  storePitcher: ['Water pitcher', 'Pitsel', [1225, 478, 1335, 572]],
  storeFan: ['Electric fan', 'Bentilador', [1332, 372, 1510, 528]],
  storeCalendar: ['Wall calendar', 'Kalendaryo', [524, 238, 631, 412]],

  stockStub: ['Pink carbon stub', 'Kopya ng B-409', [356, 748, 606, 862]],
  stockPadlock: ['Brass padlock', 'Kandado', [648, 612, 742, 666]],
  stockPads: ['Brake pads stack', 'Kahon ng preno', [482, 532, 605, 642]],
  stockHelmet: ['Yellow hard hat', 'Helmet', [322, 478, 446, 568]],
  stockGloves: ['Work gloves', 'Guwantes', [720, 574, 874, 640]],
  stockToolbox: ['Red toolbox', 'Kahon ng gamit', [106, 322, 324, 412]],
  stockClock: ['Wall clock', 'Orasan', [1040, 96, 1118, 174]],
  stockFilter: ['Oil filter', 'Salain ng langis', [612, 534, 674, 614]],
  stockWrench: ['Steel wrench', 'Liyabe', [808, 544, 940, 578]],
  stockTin: ['Coffee tin', 'Lata ng kape', [195, 494, 294, 605]],
  stockTape: ['Packing tape', 'Tape', [704, 522, 770, 568]],
  stockLight: ['Flashlight', 'Ilaw', [796, 440, 822, 540]],
  stockClip: ['Clipboard', 'Klipbord', [838, 504, 1014, 542]],
  stockSpray: ['Blue spray bottle', 'Bote ng spray', [936, 388, 988, 500]],
  stockTwine: ['Twine bundle', 'Tali', [1000, 468, 1062, 500]],
  stockBroom: ['Broom', 'Walis', [1096, 374, 1205, 624]],
  stockPail: ['Green pail', 'Balde', [914, 650, 1052, 828]],
  stockStool: ['Blue folding stool', 'Bangko', [1054, 700, 1204, 938]],

  teaPad: ['Pink order pad', 'Talaan ng order', [1246, 636, 1434, 716]],
  teaThermos: ['Thermos flask', 'Termos', [842, 358, 934, 568]],
  teaLantern: ['Red lantern', 'Parol', [160, 84, 290, 224]],
  teaSteamer: ['Bamboo steamer', 'Bapor', [294, 440, 452, 518]],
  teaBowls: ['Blue soup bowls', 'Mangkok', [722, 442, 828, 554]],
  teaClock: ['Wall clock', 'Orasan', [612, 112, 700, 222]],
  teaCup: ['Porcelain teacup', 'Tasa', [966, 552, 1042, 614]],
  teaChili: ['Chili oil jar', 'Siling langis', [1154, 502, 1236, 624]],
  teaCalc: ['Calculator', 'Kalkulador', [1398, 592, 1524, 656]],
  teaStrainer: ['Green strainer', 'Salaan', [450, 418, 656, 492]],
  teaBoard: ['Chopping board', 'Sangkalan', [396, 486, 626, 556]],
  teaLadle: ['Metal ladle', 'Sandok', [626, 482, 712, 560]],
  teaTowel: ['Checked towel', 'Tuwalya', [734, 560, 916, 624]],
  teaFan: ['Blue wall fan', 'Bentilador', [1038, 30, 1222, 248]],
  teaSoy: ['Soy sauce bottle', 'Toyo', [1092, 434, 1142, 602]],
  teaChopsticks: ['Chopsticks', 'Tsapstiks', [1040, 604, 1146, 646]],
  teaNapkin: ['Napkin holder', 'Lalagyan ng tisyu', [1284, 504, 1396, 628]],
  teaStool: ['Yellow stool', 'Bangko', [444, 756, 706, 940]],

  alleyCamera: ['Alley CCTV camera', 'Kamera', [674, 76, 722, 134]],
  alleyKeyTag: ['Brass key hook', 'Sabitan ng susi #3', [988, 368, 1008, 422]],
  alleyPadlock: ['Gate padlock', 'Kandado', [802, 504, 856, 558]],
  alleyDolly: ['Red hand dolly', 'Kariton', [34, 412, 196, 870]],
  alleyCat: ['Orange cat', 'Pusa', [1152, 466, 1244, 514]],
  alleyPail: ['Yellow pail', 'Balde', [1022, 706, 1128, 848]],
  alleyCone: ['Traffic cone', 'Kono', [426, 558, 502, 666]],
  alleyBoots: ['Rubber boots', 'Bota', [352, 668, 452, 788]],
  alleyBox: ['Cardboard box', 'Karton', [1172, 648, 1326, 756]],
  alleyUmbrella: ['Black umbrella', 'Payong', [202, 514, 286, 720]],
  alleyBroom: ['Broom', 'Walis', [292, 420, 368, 744]],
  alleyHose: ['Green hose', 'Hose', [482, 670, 660, 720]],
  alleyCrates: ['Blue crates', 'Kahong asul', [1118, 514, 1178, 706]],
  alleyPaper: ['Newspaper', 'Diyaryo', [1154, 604, 1320, 650]],
  alleyBasin: ['White basin', 'Palanggana', [1120, 788, 1308, 888]],
  alleyTarp: ['Blue tarp', 'Trapal', [1314, 668, 1438, 822]],
  alleyBottle: ['Glass soda bottle', 'Bote', [1498, 732, 1538, 816]],
  alleyStool: ['Red plastic stool', 'Bangko', [1416, 820, 1614, 940]],

  annexLedger: ['Master parts ledger', 'Kambal na talaan', [500, 462, 956, 616]],
  annexDeposit: ['Bank deposit slips', 'Deposit slip', [484, 718, 768, 898]],
  annexStamp: ['Red ink stamp pad', 'Tinta', [624, 628, 804, 728]],
  annexPhone: ['Landline telephone', 'Telepono', [1166, 448, 1396, 610]],
  annexBell: ['Brass desk bell', 'Kampana', [1114, 538, 1200, 610]],
  annexLamp: ['Green desk lamp', 'Lampara', [1116, 240, 1236, 452]],
  annexGlasses: ['Reading glasses', 'Salamin', [994, 488, 1120, 556]],
  annexCalc: ['Calculator', 'Kalkulador', [922, 356, 1084, 464]],
  annexCalendar: ['Wall calendar', 'Kalendaryo', [340, 2, 554, 240]],
  annexEnvelope: ['Manila envelope', 'Sobre', [262, 622, 344, 780]],
  annexRuler: ['Wooden ruler', 'Ruler', [350, 626, 466, 774]],
  annexPen: ['Blue pen', 'Bolpen', [474, 620, 556, 690]],
  annexStapler: ['Black stapler', 'Stapler', [782, 638, 926, 774]],
  annexPunch: ['Hole punch', 'Pambutas', [884, 574, 1028, 712]],
  annexBands: ['Rubber bands', 'Goma', [1000, 612, 1088, 666]],
  annexNotes: ['Yellow sticky pad', 'Notpad', [1066, 580, 1142, 642]],
  annexMug: ['Coffee mug', 'Tasa', [1098, 412, 1166, 494]],
  annexFan: ['White table fan', 'Bentilador', [1268, 228, 1450, 506]],

  countKeys: ['Spare keys envelope', 'Sobre ng susi #3', [824, 736, 942, 838]],
  countMonitor: ['CCTV monitor', 'Monitor', [132, 184, 402, 376]],
  countSafe: ['Steel safe', 'Kaha de yero', [596, 346, 784, 636]],
  countCashbox: ['Steel cashbox', 'Kaha', [354, 600, 594, 714]],
  countLedger: ['Black ledger binder', 'Talaan', [156, 702, 488, 856]],
  countTally: ['Red tally counter', 'Pangbilang', [710, 742, 770, 822]],
  countClock: ['Wall clock', 'Orasan', [918, 128, 982, 194]],
  countCalc: ['Calculator', 'Kalkulador', [718, 650, 842, 738]],
  countRemote: ['Remote control', 'Remote', [1128, 752, 1238, 854]],
  countFan: ['Blue wall fan', 'Bentilador', [1192, 32, 1378, 196]],
  countReceipt: ['Blue receipt book', 'Resibo', [444, 732, 660, 850]],
  countTray: ['Metal coin tray', 'Lalagyan ng barya', [570, 636, 712, 714]],
  countStapler: ['Stapler', 'Stapler', [880, 672, 980, 738]],
  countScissors: ['Scissors', 'Gunting', [978, 744, 1054, 842]],
  countClips: ['Binder clips', 'Sipitan', [994, 694, 1074, 738]],
  countTape: ['Tape dispenser', 'Tape', [1070, 622, 1166, 742]],
  countLight: ['Silver flashlight', 'Ilaw', [1192, 594, 1226, 720]],
  countCup: ['Ceramic teacup', 'Tasa', [1238, 672, 1344, 752]],
} as const satisfies Record<string, Prop>

export type BinondoTarget = keyof typeof binondoTargets

const scenePrefix: Record<BinondoScene, string> = {
  storefront: 'store',
  stockroom: 'stock',
  teahouse: 'tea',
  alley: 'alley',
  annex: 'annex',
  counting: 'count',
}

export function binondoSceneItems(scene: BinondoScene): BinondoTarget[] {
  const prefix = scenePrefix[scene]
  return (Object.keys(binondoTargets) as BinondoTarget[]).filter((id) => id.startsWith(prefix))
}

export function binondoSceneFirst(scene: BinondoScene): BinondoTarget[] {
  return binondoSceneItems(scene).slice(0, 9)
}

export function binondoRoundQueue(scene: BinondoScene, replay: boolean, rng = Math.random) {
  const pool = [...binondoSceneItems(scene)]
  if (!replay) return pool.slice(0, 9)
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[pool[i], pool[j]] = [pool[j], pool[i]]
  }
  return pool.slice(0, 9)
}

export function binondoCenter(id: BinondoTarget) {
  const [l, t, r, b] = binondoTargets[id][2]
  return { x: (l + r) / 2 / width, y: (t + b) / 2 / height }
}

export function binondoHitTest(
  active: readonly string[],
  rect: Pick<DOMRect, 'left' | 'top' | 'width' | 'height'>,
  x: number,
  y: number,
): BinondoTarget | null {
  if (rect.width <= 0 || rect.height <= 0) return null
  const u = ((x - rect.left) * width) / rect.width
  const v = ((y - rect.top) * height) / rect.height
  if (u < 0 || v < 0 || u > width || v > height) return null
  let best: BinondoTarget | null = null
  let distance = Infinity
  for (const rawId of active) {
    if (!(rawId in binondoTargets)) continue
    const id = rawId as BinondoTarget
    const [l, t, r, b] = binondoTargets[id][2]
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

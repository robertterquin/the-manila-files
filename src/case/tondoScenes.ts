import { height, width, type Box } from './terminal'

export const tondoScenes = [
  'piergate',
  'warehouse',
  'carenderia',
  'dockyard',
  'brokerage',
  'berth',
] as const
export type TondoScene = (typeof tondoScenes)[number]

type Prop = readonly [string, string, Box]

// Visually verified 1672 × 941 pixel coordinates across all six Tondo Pier 14 photographs.
// First nine items per scene appear on the initial search; remaining nine rotate in on replay.
export const tondoTargets = {
  pgLogbook: ['Vehicle logbook', 'Talaan ng trak', [752, 650, 1044, 738]],
  pgWaybill: ['Gate waybill W-714', 'Waybill W-714', [1138, 756, 1388, 876]],
  pgStamp: ['Red rubber stamp', 'Tatak ng pinto', [1260, 728, 1438, 846]],
  pgRadio: ['Two-way radio', 'Radyo', [1036, 534, 1084, 690]],
  pgThermos: ['Stainless thermos', 'Termos', [966, 538, 1012, 676]],
  pgPadlock: ['Brass padlock', 'Kandado', [876, 718, 962, 760]],
  pgClipboard: ['Metal clipboard', 'Klipbord', [938, 700, 1164, 804]],
  pgFlashlight: ['Rubber flashlight', 'Ilaw', [1092, 668, 1210, 726]],
  pgLanyard: ['Orange ID lanyard', 'ID ng guwardiya', [1376, 802, 1614, 906]],
  pgKeys: ['Ring of keys', 'Susi', [1150, 744, 1248, 792]],
  pgMug: ['Coffee mug', 'Tasa', [1224, 666, 1310, 752]],
  pgFan: ['Blue desk fan', 'Bentilador', [1348, 424, 1584, 792]],
  pgRaincoat: ['Yellow raincoat', 'Kapote', [1252, 316, 1354, 642]],
  pgCalendar: ['Wall calendar', 'Kalendaryo', [1086, 296, 1152, 434]],
  pgClock: ['Wall clock', 'Orasan', [1128, 0, 1252, 92]],
  pgBarrier: ['Striped boom arm', 'Harang ng pinto', [156, 474, 634, 504]],
  pgCone: ['Traffic cone', 'Kono', [78, 520, 148, 638]],
  pgPost: ['Yellow barrier post', 'Poste ng harang', [586, 468, 642, 608]],

  whBoltCutter: ['Heavy bolt cutter', 'Pamputol ng kandado', [190, 728, 402, 886]],
  whSeals: ['Red container seals', 'Selyo ng kargamento', [370, 682, 522, 738]],
  whClipboard: ['Dispatch clipboard', 'Klipbord', [472, 696, 686, 822]],
  whHardHat: ['Yellow hard hat', 'Helmet', [182, 616, 356, 750]],
  whPliers: ['Brass seal pliers', 'Plais', [366, 748, 470, 842]],
  whScanner: ['Barcode scanner', 'Iskaner', [500, 620, 604, 696]],
  whVest: ['Orange safety vest', 'Tsaleko', [946, 566, 1134, 858]],
  whPalletJack: ['Yellow pallet jack', 'Kariton ng kahon', [1274, 622, 1622, 822]],
  whManifests: ['Cargo waybills', 'Manifesto', [4, 748, 294, 902]],
  whThermos: ['Green thermos', 'Termos', [108, 532, 200, 724]],
  whRope: ['Coiled hemp rope', 'Lubid', [336, 622, 504, 692]],
  whToolbox: ['Metal toolbox', 'Kahon ng gamit', [558, 524, 744, 668]],
  whTape: ['Packing tape roll', 'Tape', [624, 650, 686, 704]],
  whCalc: ['Pocket calculator', 'Kalkulador', [648, 700, 740, 758]],
  whSlips: ['Pink carbon slips', 'Kopyang rosas', [690, 646, 864, 738]],
  whFan: ['Stand electric fan', 'Bentilador', [1124, 358, 1276, 696]],
  whDrums: ['Blue plastic drums', 'Drum', [1514, 480, 1670, 692]],
  whLamp: ['Caged ceiling lamp', 'Ilaw sa kisame', [488, 38, 566, 144]],

  carOrderPad: ['Pink order pad', 'Talaan ng order', [682, 608, 804, 650]],
  carCashbox: ['Wooden cash box', 'Kahon ng benta', [1096, 570, 1274, 684]],
  carLadle: ['Stainless ladle', 'Sandok', [844, 348, 994, 398]],
  carPitcher: ['Blue water pitcher', 'Pitsel', [1052, 506, 1142, 636]],
  carRiceCooker: ['Rice cooker', 'Rice cooker', [1180, 424, 1316, 528]],
  carFan: ['Blue wall fan', 'Bentilador', [1180, 118, 1320, 276]],
  carCalendar: ['Wall calendar', 'Kalendaryo', [1380, 194, 1508, 394]],
  carCrates: ['Soda bottle crate', 'Kahon ng softdrinks', [1302, 700, 1504, 878]],
  carBowls: ['Stack of bowls', 'Mga mangkok', [1458, 444, 1546, 562]],
  carBulb: ['Hanging Edison bulb', 'Bombilya', [394, 146, 434, 212]],
  carSauce: ['Red sauce bottle', 'Bote ng ketsap', [886, 534, 926, 650]],
  carSoy: ['Soy sauce bottle', 'Toyo', [928, 540, 962, 646]],
  carSalt: ['Salt shaker', 'Asin', [960, 594, 992, 654]],
  carNapkin: ['Napkin holder', 'Lalagyan ng tisyu', [994, 550, 1064, 646]],
  carChopping: ['Round chopping block', 'Sangkalan', [1282, 506, 1444, 560]],
  carWok: ['Frying pan', 'Kawali', [1066, 464, 1164, 502]],
  carStool: ['Red plastic stool', 'Bangko', [566, 746, 760, 940]],
  carTrays: ['Glass ulam display', 'Estante ng ulam', [506, 390, 902, 636]],

  dkLifering: ['Pier 14 life ring', 'Salbabida ng Pier 14', [772, 354, 920, 514]],
  dkLantern: ['Brass ship lantern', 'Parol ng barko', [126, 514, 244, 732]],
  dkToolbox: ['Red metal toolbox', 'Kahon ng gamit', [262, 564, 456, 712]],
  dkWrench: ['Heavy pipe wrench', 'Liyabe', [160, 714, 326, 816]],
  dkClipboard: ['Apron clipboard', 'Klipbord', [336, 692, 502, 774]],
  dkForklift: ['Yellow port forklift', 'Forklift', [1186, 416, 1340, 550]],
  dkBoard: ['Berth chalkboard', 'Pisara ng barko', [48, 242, 212, 522]],
  dkFireExt: ['Red fire extinguisher', 'Pamatay-sunog', [830, 586, 876, 720]],
  dkHook: ['Steel pulley hook', 'Kawit ng kreyn', [594, 708, 660, 834]],
  dkOilCan: ['Metal oil can', 'Langis', [448, 574, 548, 694]],
  dkGoggles: ['Welding goggles', 'Salamin ng welder', [498, 694, 584, 738]],
  dkThermos: ['White thermos', 'Termos', [592, 552, 648, 670]],
  dkGrease: ['Steel grease gun', 'Grasahan', [544, 666, 702, 712]],
  dkRope: ['Yellow tow rope', 'Lubid', [712, 528, 868, 842]],
  dkBoots: ['Black rubber boots', 'Bota', [868, 698, 982, 836]],
  dkDrums: ['Rusted oil drums', 'Mga drum', [1402, 514, 1598, 628]],
  dkPatrol: ['Port patrol car', 'Patrol car', [704, 444, 764, 492]],
  dkClamp: ['Iron C-clamp', 'Klam', [52, 744, 192, 800]],

  brkManifest: ['Dual customs manifest', 'Kambal na manifesto', [704, 606, 1102, 732]],
  brkWaxPacket: ['Wax-sealed packet', 'Selyadong pakete', [1170, 706, 1458, 856]],
  brkStamp: ['Brass customs stamp', 'Pampatatak', [976, 508, 1054, 632]],
  brkLamp: ['Green banker’s lamp', 'Lampara', [742, 378, 880, 578]],
  brkPhone: ['Black landline phone', 'Telepono', [824, 522, 994, 602]],
  brkFax: ['Beige fax machine', 'Fax machine', [176, 474, 376, 624]],
  brkBriefcase: ['Leather briefcase', 'Maleta', [294, 686, 480, 898]],
  brkMap: ['Framed harbor map', 'Mapa ng Maynila', [1110, 144, 1348, 372]],
  brkFan: ['Wall electric fan', 'Bentilador', [1370, 36, 1554, 240]],
  brkLedger: ['Bound bill ledger', 'Talaan ng kargamento', [514, 532, 796, 642]],
  brkPen: ['Silver fountain pen', 'Pluma', [1024, 684, 1218, 774]],
  brkGlasses: ['Reading glasses', 'Salamin', [1128, 660, 1232, 702]],
  brkEnvelopes: ['Manila envelopes', 'Mga sobre', [1124, 584, 1378, 682]],
  brkCup: ['Coffee cup', 'Tasa ng kape', [1290, 640, 1384, 712]],
  brkGlobe: ['Desk globe', 'Globo', [1390, 504, 1528, 686]],
  brkWeight: ['Brass paperweight', 'Pabigat sa papel', [1402, 672, 1478, 738]],
  brkTray: ['Document tray', 'Lalagyan ng papel', [1062, 438, 1178, 496]],
  brkCabinet: ['Filing cabinet', 'Kabinet ng file', [0, 344, 192, 920]],

  bthKeycards: ['RFID keycard stack', 'RFID kard P-01', [224, 758, 326, 812]],
  bthMonitors: ['CRT security monitors', 'Monitor ng CCTV', [0, 502, 350, 846]],
  bthLogbook: ['Open berth logbook', 'Talaan ng daungan', [526, 606, 796, 728]],
  bthRadio: ['VHF marine radio', 'Radyo ng barko', [338, 552, 502, 672]],
  bthBinoculars: ['Brass binoculars', 'Largabista', [622, 510, 718, 608]],
  bthFlare: ['Red emergency flare', 'Flare', [1008, 522, 1150, 570]],
  bthSlicker: ['Yellow rain slicker', 'Kapote', [1230, 512, 1464, 938]],
  bthTideChart: ['Harbor tide chart', 'Tsart ng tubig', [346, 668, 568, 782]],
  bthFan: ['Desk electric fan', 'Bentilador', [1278, 286, 1448, 496]],
  bthLamp: ['Control desk lamp', 'Lampara', [440, 364, 642, 622]],
  bthClipboard: ['Berth clipboard', 'Klipbord', [736, 564, 922, 660]],
  bthMug: ['Stainless thermos mug', 'Tasa', [884, 492, 948, 580]],
  bthWhistle: ['Signal whistle cord', 'Pito', [950, 546, 1066, 606]],
  bthWrench: ['Heavy box wrench', 'Liyabe', [1076, 508, 1212, 556]],
  bthFlashlight: ['Pocket flashlight', 'Ilaw', [1148, 496, 1286, 534]],
  bthBreaker: ['Harbor breaker panel', 'Panel ng kuryente', [1386, 162, 1492, 286]],
  bthPaperCup: ['Paper coffee cup', 'Baso ng kape', [240, 452, 290, 502]],
  bthFreighter: ['Moored cargo vessel', 'Barkong MV Lakambini', [600, 120, 1188, 378]],
} as const satisfies Record<string, Prop>

export type TondoTarget = keyof typeof tondoTargets

const scenePrefix: Record<TondoScene, string> = {
  piergate: 'pg',
  warehouse: 'wh',
  carenderia: 'car',
  dockyard: 'dk',
  brokerage: 'brk',
  berth: 'bth',
}

export function tondoSceneItems(scene: TondoScene): TondoTarget[] {
  const prefix = scenePrefix[scene]
  return (Object.keys(tondoTargets) as TondoTarget[]).filter((id) => id.startsWith(prefix))
}

export function tondoSceneFirst(scene: TondoScene): TondoTarget[] {
  return tondoSceneItems(scene).slice(0, 9)
}

export function tondoRoundQueue(scene: TondoScene, replay: boolean, rng = Math.random) {
  const pool = [...tondoSceneItems(scene)]
  if (!replay) return pool.slice(0, 9)
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[pool[i], pool[j]] = [pool[j], pool[i]]
  }
  return pool.slice(0, 9)
}

export function tondoCenter(id: TondoTarget) {
  const [l, t, r, b] = tondoTargets[id][2]
  return { x: (l + r) / 2 / width, y: (t + b) / 2 / height }
}

export function tondoHitTest(
  active: readonly string[],
  rect: Pick<DOMRect, 'left' | 'top' | 'width' | 'height'>,
  x: number,
  y: number,
): TondoTarget | null {
  if (rect.width <= 0 || rect.height <= 0) return null
  const u = ((x - rect.left) * width) / rect.width
  const v = ((y - rect.top) * height) / rect.height
  if (u < 0 || v < 0 || u > width || v > height) return null
  let best: TondoTarget | null = null
  let distance = Infinity
  for (const rawId of active) {
    if (!(rawId in tondoTargets)) continue
    const id = rawId as TondoTarget
    const [l, t, r, b] = tondoTargets[id][2]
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

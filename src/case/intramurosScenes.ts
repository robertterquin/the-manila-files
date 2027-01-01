import { height, width, type Box } from './terminal'

export const intramurosScenes = [
  'records',
  'press',
  'kapehan',
  'courtyard',
  'chambers',
  'vault',
] as const
export type IntramurosScene = (typeof intramurosScenes)[number]

type Prop = readonly [string, string, Box]

// Visually verified 1672 × 941 pixel coordinates across all six Intramuros photographs.
// First nine items per scene appear on the initial search; remaining nine rotate in on replay.
export const intramurosTargets = {
  recSeal: ['Brass dry-seal press', 'Pampatatak ng selyo', [612, 520, 730, 694]],
  recFolders: ['Franchise folders', 'Folder ng prangkisa', [330, 548, 560, 654]],
  recLamp: ['Green banker’s lamp', 'Lampara', [528, 428, 696, 515]],
  recPhone: ['Rotary telephone', 'Telepono', [734, 578, 896, 682]],
  recBell: ['Brass desk bell', 'Kampana', [906, 618, 976, 684]],
  recNotepad: ['Yellow legal pad', 'Notpad', [788, 684, 1046, 798]],
  recStampRack: ['Rubber stamp rack', 'Lalagyan ng selyo', [1070, 572, 1218, 708]],
  recClock: ['Wall clock', 'Orasan', [1034, 120, 1166, 254]],
  recCalendar: ['Wall calendar', 'Kalendaryo', [1166, 266, 1296, 480]],
  recLedger: ['Open registry ledger', 'Talaan', [136, 650, 412, 708]],
  recGreenBook: ['Green docket book', 'Berdeng libro', [22, 600, 224, 650]],
  recKeyRack: ['Brass key rack', 'Sabitan ng susi', [248, 286, 416, 484]],
  recGlasses: ['Reading glasses', 'Salamin', [416, 668, 506, 710]],
  recCalc: ['Calculator', 'Kalkulador', [1018, 718, 1172, 800]],
  recStapler: ['Blue stapler', 'Stapler', [1178, 688, 1292, 754]],
  recScissors: ['Metal scissors', 'Gunting', [1228, 752, 1340, 818]],
  recTape: ['Tape dispenser', 'Tape', [1298, 636, 1412, 738]],
  recMug: ['White coffee mug', 'Tasa', [1380, 694, 1484, 800]],

  pressStrip: ['Torn blue proof strip', 'Kopya ng P-908', [368, 704, 550, 824]],
  pressDie: ['Brass seal die', 'Selyo #09', [560, 672, 620, 736]],
  pressCutter: ['Paper guillotine', 'Pamputol ng papel', [550, 300, 740, 648]],
  pressBooklets: ['Bound permit booklets', 'Libreto ng permit', [744, 574, 862, 666]],
  pressInkTin: ['Red printing ink tin', 'Lata ng tinta', [936, 484, 1034, 582]],
  pressClipboard: ['Black clipboard', 'Klipbord', [1028, 514, 1250, 574]],
  pressRuler: ['Yellow ruler', 'Ruler', [514, 630, 792, 698]],
  pressLoupe: ['Magnifying glass', 'Lente', [640, 706, 740, 836]],
  pressGloves: ['Work gloves', 'Guwantes', [906, 672, 1126, 774]],
  pressWrench: ['Steel wrench', 'Liyabe', [886, 746, 1036, 870]],
  pressLight: ['Silver flashlight', 'Ilaw', [980, 618, 1148, 692]],
  pressTape: ['Packing tape', 'Tape', [1054, 572, 1140, 636]],
  pressClock: ['Wall clock', 'Orasan', [1098, 48, 1192, 148]],
  pressToolbox: ['Green toolbox', 'Kahon ng gamit', [1154, 300, 1320, 382]],
  pressSpray: ['Blue spray bottle', 'Bote ng spray', [1342, 294, 1390, 384]],
  pressBroom: ['Straw broom', 'Walis', [220, 392, 354, 656]],
  pressBucket: ['Red bucket', 'Balde', [30, 616, 174, 762]],
  pressStool: ['Orange stool', 'Bangko', [1380, 606, 1590, 848]],

  kapPad: ['Red clip order pad', 'Talaan ng order', [990, 624, 1162, 696]],
  kapThermos: ['Stainless thermos', 'Termos', [640, 432, 712, 582]],
  kapBasket: ['Pandesal basket', 'Basket ng pandesal', [1076, 528, 1268, 646]],
  kapLantern: ['Red lantern', 'Parol', [200, 44, 336, 200]],
  kapCup: ['Coffee cup', 'Tasa ng kape', [682, 548, 764, 600]],
  kapSugar: ['Brown sugar jar', 'Asukal', [762, 486, 820, 588]],
  kapMilk: ['Condensed milk tin', 'Gatas', [814, 536, 866, 602]],
  kapYellow: ['Yellow squeeze bottle', 'Bote ng sawsawan', [856, 472, 894, 594]],
  kapNapkin: ['Napkin dispenser', 'Lalagyan ng tisyu', [888, 514, 962, 610]],
  kapSyrup: ['Dark glass bottle', 'Bote', [958, 492, 998, 614]],
  kapCalc: ['Calculator', 'Kalkulador', [950, 594, 1068, 648]],
  kapClock: ['Wall clock', 'Orasan', [890, 178, 966, 270]],
  kapFan: ['Blue wall fan', 'Bentilador', [1242, 114, 1422, 310]],
  kapBoard: ['Chopping board', 'Sangkalan', [1206, 626, 1354, 702]],
  kapLadle: ['Metal ladle', 'Sandok', [1360, 636, 1442, 706]],
  kapStrainer: ['Green strainer', 'Salaan', [1458, 612, 1564, 700]],
  kapTowel: ['Checked towel', 'Tuwalya', [1200, 694, 1428, 902]],
  kapStool: ['Red stool', 'Bangko', [484, 722, 724, 940]],

  courtCamera: ['Courtyard CCTV camera', 'Kamera', [444, 62, 548, 134]],
  courtKeyTag: ['Brass vault key tag', 'Sabitan ng susi', [528, 344, 554, 434]],
  courtPadlock: ['Gate padlock', 'Kandado', [1034, 476, 1056, 512]],
  courtDolly: ['Red hand dolly', 'Kariton', [0, 444, 168, 826]],
  courtRaincoat: ['Yellow rain slicker', 'Kapote', [154, 326, 244, 672]],
  courtUmbrella: ['Yellow umbrella', 'Payong', [218, 324, 308, 560]],
  courtCone: ['Traffic cone', 'Kono', [130, 698, 260, 886]],
  courtBoots: ['Rubber boots', 'Bota', [256, 720, 376, 860]],
  courtHose: ['Green garden hose', 'Hose', [360, 782, 526, 836]],
  courtPail: ['Yellow pail', 'Balde', [426, 694, 500, 776]],
  courtBroom: ['Straw broom', 'Walis', [448, 492, 522, 686]],
  courtLight: ['Silver flashlight', 'Ilaw', [554, 504, 578, 576]],
  courtBottle: ['Glass soda bottle', 'Bote', [612, 514, 636, 572]],
  courtPaper: ['Wet newspaper', 'Diyaryo', [686, 594, 788, 640]],
  courtCat: ['Black stray cat', 'Pusa', [1316, 412, 1418, 508]],
  courtStool: ['Red plastic stool', 'Bangko', [1178, 606, 1272, 726]],
  courtBox: ['White archive box', 'Kahon ng dokumento', [1322, 636, 1436, 742]],
  courtCrate: ['Blue delivery crate', 'Kahong asul', [1298, 732, 1460, 902]],

  chamLedgers: ['Twin registry ledgers', 'Kambal na talaan', [652, 576, 1058, 662]],
  chamEnvelope: ['Ribboned manila folder', 'Sobre ng prangkisa', [1038, 620, 1256, 702]],
  chamSealPress: ['Brass seal press', 'Pampatatak ng selyo', [540, 546, 638, 690]],
  chamStampPad: ['Red ink stamp pad', 'Tinta', [344, 608, 480, 696]],
  chamPhone: ['Landline telephone', 'Telepono', [444, 548, 536, 604]],
  chamLamp: ['Green banker’s lamp', 'Lampara', [582, 376, 742, 600]],
  chamCalendar: ['Wall calendar', 'Kalendaryo', [498, 120, 596, 326]],
  chamPlaque: ['Manila seal plaque', 'Selyo ng lungsod', [1050, 82, 1220, 260]],
  chamFan: ['White table fan', 'Bentilador', [1452, 268, 1624, 516]],
  chamTeacup: ['Green teacup', 'Tasa', [1270, 610, 1390, 678]],
  chamBell: ['Brass desk bell', 'Kampana', [1304, 680, 1396, 756]],
  chamPunch: ['Black hole punch', 'Pambutas', [1178, 704, 1318, 814]],
  chamStapler: ['Black stapler', 'Stapler', [1054, 738, 1180, 834]],
  chamCalc: ['Calculator', 'Kalkulador', [968, 690, 1140, 752]],
  chamNotes: ['Yellow sticky pad', 'Notpad', [918, 748, 1024, 798]],
  chamScissors: ['Scissors', 'Gunting', [834, 712, 942, 780]],
  chamRuler: ['Wooden ruler', 'Ruler', [758, 690, 868, 762]],
  chamGlasses: ['Reading glasses', 'Salamin', [654, 666, 754, 706]],

  vaultMonitor: ['CRT CCTV monitor', 'Monitor', [164, 554, 438, 804]],
  vaultKeycard: ['Keycard envelope V-02', 'Sobre ng susi V-02', [330, 810, 452, 884]],
  vaultSeal: ['Brass dry-seal press', 'Pampatatak ng selyo', [714, 604, 844, 784]],
  vaultCashbox: ['Steel cashbox', 'Kaha', [478, 664, 694, 778]],
  vaultLedger: ['Black binder ledger', 'Talaan', [476, 768, 728, 898]],
  vaultFireExt: ['Red fire extinguisher', 'Pamatay-sunog', [678, 286, 766, 514]],
  vaultBoxes: ['Archive boxes stack', 'Kahon ng prangkisa', [844, 466, 958, 700]],
  vaultClock: ['Wall clock', 'Orasan', [966, 230, 1040, 310]],
  vaultFan: ['Blue wall fan', 'Bentilador', [1274, 78, 1478, 270]],
  vaultRemote: ['CCTV remote', 'Remote', [228, 804, 340, 880]],
  vaultReceipt: ['Blue receipt booklet', 'Resibo', [746, 790, 894, 880]],
  vaultClip: ['Metal clipboard', 'Klipbord', [890, 748, 1160, 892]],
  vaultCalc: ['Calculator', 'Kalkulador', [1044, 704, 1164, 776]],
  vaultLight: ['Silver flashlight', 'Ilaw', [1152, 764, 1322, 866]],
  vaultStapler: ['Black stapler', 'Stapler', [1198, 710, 1294, 782]],
  vaultTape: ['Tape dispenser', 'Tape', [1300, 676, 1414, 786]],
  vaultScissors: ['Silver scissors', 'Gunting', [1314, 800, 1446, 874]],
  vaultMug: ['White coffee mug', 'Tasa', [1420, 734, 1532, 840]],
} as const satisfies Record<string, Prop>

export type IntramurosTarget = keyof typeof intramurosTargets

const scenePrefix: Record<IntramurosScene, string> = {
  records: 'rec',
  press: 'press',
  kapehan: 'kap',
  courtyard: 'court',
  chambers: 'cham',
  vault: 'vault',
}

export function intramurosSceneItems(scene: IntramurosScene): IntramurosTarget[] {
  const prefix = scenePrefix[scene]
  return (Object.keys(intramurosTargets) as IntramurosTarget[]).filter((id) =>
    id.startsWith(prefix),
  )
}

export function intramurosSceneFirst(scene: IntramurosScene): IntramurosTarget[] {
  return intramurosSceneItems(scene).slice(0, 9)
}

export function intramurosRoundQueue(scene: IntramurosScene, replay: boolean, rng = Math.random) {
  const pool = [...intramurosSceneItems(scene)]
  if (!replay) return pool.slice(0, 9)
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[pool[i], pool[j]] = [pool[j], pool[i]]
  }
  return pool.slice(0, 9)
}

export function intramurosCenter(id: IntramurosTarget) {
  const [l, t, r, b] = intramurosTargets[id][2]
  return { x: (l + r) / 2 / width, y: (t + b) / 2 / height }
}

export function intramurosHitTest(
  active: readonly string[],
  rect: Pick<DOMRect, 'left' | 'top' | 'width' | 'height'>,
  x: number,
  y: number,
): IntramurosTarget | null {
  if (rect.width <= 0 || rect.height <= 0) return null
  const u = ((x - rect.left) * width) / rect.width
  const v = ((y - rect.top) * height) / rect.height
  if (u < 0 || v < 0 || u > width || v > height) return null
  let best: IntramurosTarget | null = null
  let distance = Infinity
  for (const rawId of active) {
    if (!(rawId in intramurosTargets)) continue
    const id = rawId as IntramurosTarget
    const [l, t, r, b] = intramurosTargets[id][2]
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

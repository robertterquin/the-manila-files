import { useId, useRef, useState } from 'react'
import { ArrowRight, Clock, Lock } from 'lucide-react'
import {
  isSolved,
  rudyDone,
  type ActionId,
  type FileState,
} from './case/investigation'
import { binondoSolved, type BinondoActionId, type BinondoState } from './case/binondo'
import {
  intramurosSolved,
  type IntramurosActionId,
  type IntramurosState,
} from './case/intramuros'
import { tondoSolved, type TondoActionId, type TondoState } from './case/tondo'

type TimelineItem = {
  id: string
  time: string
  title: string
  summary: string
  unlocked: boolean
  canJump: boolean
  jumpLabel: string
  onJump: () => void
}

function TimelineStrip({
  label,
  title,
  items,
}: {
  label: string
  title: string
  items: TimelineItem[]
}) {
  const firstOpen = items.find((i) => i.unlocked)?.id ?? items[0].id
  const [selectedId, setSelectedId] = useState<string>(firstOpen)
  const baseId = useId()
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])
  const active = items.find((i) => i.id === selectedId) ?? items[0]
  const activeIdx = items.findIndex((i) => i.id === active.id)
  const unlockedCount = items.filter((i) => i.unlocked).length
  const panelId = `${baseId}-panel`

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight' && e.key !== 'Home' && e.key !== 'End') {
      return
    }
    e.preventDefault()
    const nextIdx =
      e.key === 'Home'
        ? 0
        : e.key === 'End'
          ? items.length - 1
          : e.key === 'ArrowRight'
            ? (activeIdx + 1) % items.length
            : (activeIdx - 1 + items.length) % items.length
    setSelectedId(items[nextIdx].id)
    tabRefs.current[nextIdx]?.focus()
  }

  return (
    <section className="timeline-card" aria-label={title}>
      <header className="timeline-head">
        <div>
          <div className="label">{label}</div>
          <h3>
            <Clock size={16} /> {title}
          </h3>
        </div>
        <span className="timeline-progress">
          {unlockedCount} / {items.length} verified
        </span>
      </header>
      <div
        className="timeline-track"
        role="tablist"
        aria-label={title + ' events'}
        onKeyDown={onKeyDown}
      >
        {items.map((item, idx) => (
          <button
            ref={(el) => {
              tabRefs.current[idx] = el
            }}
            id={`${baseId}-tab-${item.id}`}
            key={item.id}
            type="button"
            role="tab"
            tabIndex={active.id === item.id ? 0 : -1}
            aria-selected={active.id === item.id}
            aria-controls={panelId}
            className={
              'timeline-node' +
              (item.unlocked ? ' unlocked' : ' locked') +
              (active.id === item.id ? ' active' : '')
            }
            onClick={() => setSelectedId(item.id)}
          >
            <time>{item.time}</time>
            <strong>{item.unlocked ? item.title : 'Unverified'}</strong>
            {!item.unlocked && <Lock size={12} className="timeline-lock" />}
          </button>
        ))}
      </div>
      <div
        id={panelId}
        role="tabpanel"
        aria-labelledby={`${baseId}-tab-${active.id}`}
        className="timeline-detail"
        aria-live="polite"
      >
        <div className="timeline-detail-text">
          <strong>
            {active.time} · {active.unlocked ? active.title : 'Pending verification'}
          </strong>
          <p>
            {active.unlocked
              ? active.summary
              : 'Complete the matching scene search and evidence review to pin this timestamp.'}
          </p>
        </div>
        {active.unlocked && active.canJump && (
          <button type="button" className="timeline-jump" onClick={active.onJump}>
            {active.jumpLabel} <ArrowRight size={14} />
          </button>
        )}
      </div>
    </section>
  )
}

export function QuiapoTimeline({
  file,
  onOpenLead,
  onOpenAction,
}: {
  file: FileState
  onOpenLead: () => void
  onOpenAction: (action: ActionId) => void
}) {
  const paid = file.paid ?? []
  const items: TimelineItem[] = [
    {
      id: 'q-1204',
      time: '12:04 AM',
      title: 'Paresan ni Tess',
      summary:
        'Nestor eats pares and asks for extra broth (slip 013764, ₱80). A younger driver waits near the curb outside.',
      unlocked: isSolved(file, 'receipt') || isSolved(file, 'tess'),
      canJump: paid.includes('tess') || paid.includes('receipt'),
      jumpLabel: paid.includes('tess') ? 'Open Tess interview' : 'Open receipt review',
      onJump: () => onOpenAction(paid.includes('tess') ? 'tess' : 'receipt'),
    },
    {
      id: 'q-1208',
      time: '12:08 AM',
      title: 'TVN 642 departs',
      summary:
        'Dispatch log and street CCTV record TVN 642 leaving Quiapo while Nestor eats—driven by relief driver Migs Rivera.',
      unlocked: rudyDone(file) || isSolved(file, 'street'),
      canJump: paid.includes('street') || file.unlocked,
      jumpLabel: paid.includes('street') ? 'Open street CCTV' : 'Review Rudy & log',
      onJump: () => (paid.includes('street') ? onOpenAction('street') : onOpenLead()),
    },
    {
      id: 'q-1219',
      time: '12:19 AM',
      title: 'Migs returns jeep',
      summary:
        'Migs hands back TVN 642 and leaves on foot. Nestor stays alive beside the jeep expecting someone from the garage.',
      unlocked: isSolved(file, 'street'),
      canJump: paid.includes('street'),
      jumpLabel: 'Inspect 12:19 frame',
      onJump: () => onOpenAction('street'),
    },
    {
      id: 'q-1221',
      time: '12:21 AM',
      title: 'Passage entry',
      summary:
        'After −4 min garage clock correction, Cora Lim enters the side passage with the disputed J-184 repair deduction file (₱2,400 vs ₱1,200).',
      unlocked: isSolved(file, 'sync'),
      canJump: paid.includes('sync'),
      jumpLabel: 'Open synced CCTV',
      onJump: () => onOpenAction('sync'),
    },
    {
      id: 'q-1222',
      time: '12:22 AM',
      title: 'Passage exit',
      summary:
        'Cora Lim exits past the garage gate inside Dr. Soriano’s 12:20–12:24 AM medico-legal trauma window (ML-25-0118), two minutes before Tess calls for help at 12:24 AM.',
      unlocked: isSolved(file, 'sync'),
      canJump: paid.includes('sync'),
      jumpLabel: 'Open synced CCTV',
      onJump: () => onOpenAction('sync'),
    },
  ]
  return (
    <TimelineStrip
      label="18 Jan 2025 · Quiapo reconstruction"
      title="Midnight Timeline"
      items={items}
    />
  )
}

export function BinondoTimeline({
  file,
  onOpenAction,
}: {
  file: BinondoState
  onOpenAction: (action: BinondoActionId) => void
}) {
  const items: TimelineItem[] = [
    {
      id: 'b-1245',
      time: '12:45 AM',
      title: 'Panciteria mami',
      summary:
        'Ernie Tan buys beef mami from Ate Sally and rushes back to the stockroom expecting a fleet accountant.',
      unlocked: binondoSolved(file, 'sally'),
      canJump: file.paid.includes('sally'),
      jumpLabel: 'Open Sally interview',
      onJump: () => onOpenAction('sally'),
    },
    {
      id: 'b-0102',
      time: '1:02 AM',
      title: 'Dock 3 drop-off',
      summary:
        'Courier Jun Bautista unloads brake boxes under carbon stub B-409 (initialed M.C.) while Ernie signs.',
      unlocked: binondoSolved(file, 'delivery') || binondoSolved(file, 'stub'),
      canJump: file.paid.includes('delivery') || file.paid.includes('stub'),
      jumpLabel: file.paid.includes('delivery') ? 'Open alley CCTV' : 'Open stub B-409',
      onJump: () => onOpenAction(file.paid.includes('delivery') ? 'delivery' : 'stub'),
    },
    {
      id: 'b-0108',
      time: '1:08 AM',
      title: 'Courier exits alley',
      summary:
        'Jun Bautista’s delivery van drives out of the estero alley, clearing him seven minutes before the assault.',
      unlocked: binondoSolved(file, 'delivery'),
      canJump: file.paid.includes('delivery'),
      jumpLabel: 'Inspect 1:08 frame',
      onJump: () => onOpenAction('delivery'),
    },
    {
      id: 'b-0115',
      time: '1:15 AM',
      title: 'Spare key #3 entry',
      summary:
        'After −6 min corridor clock alignment, Marco Chua unlocks the rear steel door with counting-room spare key #3.',
      unlocked: binondoSolved(file, 'alleySync'),
      canJump: file.paid.includes('alleySync'),
      jumpLabel: 'Open synced CCTV',
      onJump: () => onOpenAction('alleySync'),
    },
    {
      id: 'b-0121',
      time: '1:21 AM',
      title: 'Ledger removed',
      summary:
        'Marco Chua exits carrying Ernie’s audited J-184 twin ledger inside Dr. Soriano’s 1:10–1:25 AM window (ML-25-0122).',
      unlocked: binondoSolved(file, 'alleySync'),
      canJump: file.paid.includes('alleySync'),
      jumpLabel: 'Open synced CCTV',
      onJump: () => onOpenAction('alleySync'),
    },
  ]
  return (
    <TimelineStrip
      label="22 Jan 2025 · Binondo reconstruction"
      title="Midnight Timeline"
      items={items}
    />
  )
}

export function IntramurosTimeline({
  file,
  onOpenAction,
}: {
  file: IntramurosState
  onOpenAction: (action: IntramurosActionId) => void
}) {
  const items: TimelineItem[] = [
    {
      id: 'i-0110',
      time: '1:10 AM',
      title: 'Barako & pandesal',
      summary:
        'Mang Arturo buys barako coffee from Aling Rosa (ticket K-214) while waiting for a second-floor licensing official.',
      unlocked: intramurosSolved(file, 'rosa'),
      canJump: file.paid.includes('rosa'),
      jumpLabel: 'Open Rosa interview',
      onJump: () => onOpenAction('rosa'),
    },
    {
      id: 'i-0122',
      time: '1:22 AM',
      title: 'Printshop drop-off',
      summary:
        'Tomas Reyes wheels blank permit cartons past the stone archway while proof strip P-908 traces die #09 to initials R.N.',
      unlocked: intramurosSolved(file, 'courtyardCam') || intramurosSolved(file, 'strip'),
      canJump: file.paid.includes('courtyardCam') || file.paid.includes('strip'),
      jumpLabel: file.paid.includes('courtyardCam') ? 'Open courtyard CCTV' : 'Open strip P-908',
      onJump: () => onOpenAction(file.paid.includes('courtyardCam') ? 'courtyardCam' : 'strip'),
    },
    {
      id: 'i-0129',
      time: '1:29 AM',
      title: 'Tomas exits courtyard',
      summary:
        'Tomas Reyes rides his scooter out of the courtyard gate, clearing him nine minutes before keycard V-02 unlocks the vault.',
      unlocked: intramurosSolved(file, 'courtyardCam'),
      canJump: file.paid.includes('courtyardCam'),
      jumpLabel: 'Inspect 1:29 frame',
      onJump: () => onOpenAction('courtyardCam'),
    },
    {
      id: 'i-0138',
      time: '1:38 AM',
      title: 'Keycard V-02 entry',
      summary:
        'After +5 min vault clock alignment, Atty. Rafael Navarro taps executive override keycard V-02 on the basement vault door.',
      unlocked: intramurosSolved(file, 'vaultSync'),
      canJump: file.paid.includes('vaultSync'),
      jumpLabel: 'Open synced CCTV',
      onJump: () => onOpenAction('vaultSync'),
    },
    {
      id: 'i-0146',
      time: '1:46 AM',
      title: 'Ombudsman folder removed',
      summary:
        'Atty. Rafael Navarro exits the vault corridor gripping the Ombudsman audit folder inside Dr. Soriano’s 1:35–1:50 AM window (ML-25-0126).',
      unlocked: intramurosSolved(file, 'vaultSync'),
      canJump: file.paid.includes('vaultSync'),
      jumpLabel: 'Open synced CCTV',
      onJump: () => onOpenAction('vaultSync'),
    },
  ]
  return (
    <TimelineStrip
      label="26 Jan 2025 · Intramuros reconstruction"
      title="Midnight Timeline"
      items={items}
    />
  )
}

export function TondoTimeline({
  file,
  onOpenAction,
}: {
  file: TondoState
  onOpenAction: (action: TondoActionId) => void
}) {
  const items: TimelineItem[] = [
    {
      id: 't-0152',
      time: '1:52 AM',
      title: 'Gate 14 entry',
      summary:
        'Flatbed NCB-814 clears Pier 14 weighbridge using counterfeit Intramuros Die #09 on waybill W-714.',
      unlocked: tondoSolved(file, 'waybill'),
      canJump: file.paid.includes('waybill'),
      jumpLabel: 'Open waybill W-714',
      onJump: () => onOpenAction('waybill'),
    },
    {
      id: 't-0155',
      time: '1:55 AM',
      title: 'Pier carenderia coffee',
      summary:
        'Capt. Danny drinks black coffee at Aling Cecil’s stall clutching red seal tag C-414 and radios Berth 4 to hold MV Lakambini.',
      unlocked: tondoSolved(file, 'cecil') || tondoSolved(file, 'seals'),
      canJump: file.paid.includes('cecil') || file.paid.includes('seals'),
      jumpLabel: file.paid.includes('cecil') ? 'Open Cecil interview' : 'Open seal tag C-414',
      onJump: () => onOpenAction(file.paid.includes('cecil') ? 'cecil' : 'seals'),
    },
    {
      id: 't-0210',
      time: '2:10 AM',
      title: 'Bong clears apron',
      summary:
        'Foreman Bong Pascual parks his forklift back at the Bay 7 shed empty-handed—three minutes before RFID P-01 unlocks Berth 4.',
      unlocked: tondoSolved(file, 'apronCam'),
      canJump: file.paid.includes('apronCam'),
      jumpLabel: 'Inspect 2:10 frame',
      onJump: () => onOpenAction('apronCam'),
    },
    {
      id: 't-0213',
      time: '2:13 AM',
      title: 'RFID P-01 entry',
      summary:
        'After +7 min Berth 4 clock alignment, Atty. Clarissa Del Rosario swipes override badge P-01 on the rear catwalk door.',
      unlocked: tondoSolved(file, 'berthSync'),
      canJump: file.paid.includes('berthSync'),
      jumpLabel: 'Open synced CCTV',
      onJump: () => onOpenAction('berthSync'),
    },
    {
      id: 't-0216',
      time: '2:16 AM',
      title: 'Seal packet exit',
      summary:
        'Atty. Clarissa hurries up the brokerage stairwell gripping red seal packet C-414 inside Dr. Soriano’s 2:12–2:18 AM window (ML-25-0201).',
      unlocked: tondoSolved(file, 'berthSync'),
      canJump: file.paid.includes('berthSync'),
      jumpLabel: 'Open synced CCTV',
      onJump: () => onOpenAction('berthSync'),
    },
  ]
  return (
    <TimelineStrip
      label="1 Feb 2025 · Pier 14 reconstruction"
      title="Midnight Timeline"
      items={items}
    />
  )
}

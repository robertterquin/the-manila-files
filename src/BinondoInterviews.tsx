import { useState } from 'react'
import { Check, ChevronRight, RotateCcw } from 'lucide-react'
import type { BinondoState } from './case/binondo'
import { SpokenLine } from './SpokenLine'
import { PresentShelf, type PresentOption } from './PresentShelf'

const victorExhibits: readonly PresentOption[] = [
  {
    id: 'victor-j184',
    label: 'Duplicate J-184',
    answer:
      'Teka—bakit may Quiapo fleet code sa kopya namin? Hindi ko kailanman pinirmahan ang dobleng resibo!',
    translation:
      'Wait—why is there a Quiapo fleet code on our copy? I never approved a duplicate invoice!',
  },
  {
    id: 'victor-keys',
    label: 'Stockroom Key Roster',
    answer:
      'Ah... tama ka, Detective. May ikatlong susi pala kaming ibinigay dati sa counting room para sa night drop-off.',
    translation:
      'Ah… you’re right, Detective. We did leave a third spare key with the counting room for night drop-offs.',
  },
]

const sallyExhibits: readonly PresentOption[] = [
  {
    id: 'sally-stub',
    label: 'Carbon Stub B-409',
    answer:
      'Tama, diyan sa Dock 3 nagbababa ang van nila, pero parang may ibang pumasok pagkatapos umalis ng van.',
    translation:
      'Right, their van unloads at Dock 3, though it felt like someone else slipped in after the van left.',
  },
  {
    id: 'sally-ticket',
    label: '12:45 AM Mami Ticket',
    answer:
      'Oo, sulat ko ’yan—isang beef mami nang 12:45. Nagmamadali si Mang Ernie pabalik sa bodega.',
    translation:
      'Yes, my handwriting—one beef mami at 12:45. Ernie was hurrying right back to the stockroom.',
  },
]

const junExhibits: readonly PresentOption[] = [
  {
    id: 'jun-frame',
    label: '1:02 AM Alley Frame',
    answer:
      'Kita naman sa oras, Detective—1:02 ako nagbaba at 1:08 lumabas ang van ko. Wala akong hawak na libro.',
    translation:
      'You can see the timestamp, Detective—I unloaded at 1:02 and drove out at 1:08. I never touched any ledger.',
  },
  {
    id: 'jun-stub',
    label: 'Carbon Stub B-409',
    answer: 'May inisyal na M.C. sa ibaba—kay Marco Chua ’yan sa counting room, hindi sa akin.',
    translation:
      'Those M.C. initials at the bottom belong to Marco Chua in the counting room, not me.',
  },
]

const annexExhibits: Record<'dante' | 'gina', readonly PresentOption[]> = {
  dante: [
    {
      id: 'dante-ledger',
      label: 'Twin Ledger (₱28,000)',
      answer:
        '₱28,000?! Walong brake set lang ang inilabas ko—₱9,600 lang lahat! Imposible ’yang dagdag!',
      translation:
        '₱28,000?! I only released eight brake sets—₱9,600 total! That extra balance is impossible!',
    },
    {
      id: 'dante-key3',
      label: 'Spare Key #3',
      answer:
        'Nasa sobre ng counting room ang susi #3. Si Marco lang ang pumapasok doon pagkatapos ng hatinggabi.',
      translation:
        'Key #3 stays in the counting-room envelope. Only Marco goes in there past midnight.',
    },
  ],
  gina: [
    {
      id: 'gina-ledger',
      label: 'Twin Ledger (₱28,000)',
      answer:
        'Ayan mismo ang pinakita ko kay Mang Ernie kagabi—parehong J-184 ang ginamit para lumobo sa ₱28,000.',
      translation:
        'That’s the exact sheet I flagged for Ernie last night—reused J-184 lines inflated it to ₱28,000.',
    },
    {
      id: 'gina-key3',
      label: 'Spare Key #3',
      answer:
        'Kaya pala walang sirang kandado sa likod—gamit ni Marco ang spare key #3 mula sa opisina niya.',
      translation:
        'So that’s why the rear padlock wasn’t forced—Marco used spare key #3 from his own office.',
    },
  ],
}

const victorQuestions = [
  {
    ask: 'Ask about invoice J-184',
    answer:
      'Nagulat din ako, Detective. Sabi ni Ernie, may dalawang kopya raw ng J-184 pero isang brake set lang ang lumabas sa bodega.',
    translation:
      'I was surprised too, Detective. Ernie said there were two copies of J-184 even though only one brake set left the stockroom.',
  },
  {
    ask: 'Ask who holds the rear stockroom key',
    answer:
      'Dalawa lang ang susi niyan—sa akin at kay Ernie. Wala nang iba pang may hawak ng susi sa likod.',
    translation:
      'There are only two keys—mine and Ernie’s. Nobody else holds a key to the back door.',
  },
] as const

export function VictorInterview({
  file,
  write,
  translation,
  still = false,
}: {
  file: BinondoState
  write: (f: BinondoState) => void
  translation: boolean
  still?: boolean
}) {
  const [presented, setPresented] = useState<PresentOption | null>(null)
  const active = file.victorHeard.at(-1)
  const reply = active === undefined ? null : victorQuestions[active]
  return (
    <section className="witness-exhibit" aria-label="Interview with Victor Lim">
      <figure key={presented?.id ?? 'base'} className={presented ? 'is-confronted' : undefined}>
        <img src="./art/victor.webp" alt="Victor Lim behind the auto-supply counter" />
        <figcaption>
          <strong>Victor Lim</strong>
          <span>Auto-supply owner</span>
        </figcaption>
      </figure>
      <div className="witness-replies">
        <SpokenLine
          speaker={presented ? 'Victor Lim · Exhibit reaction' : 'Victor Lim'}
          text={
            presented
              ? presented.answer
              : (reply?.answer ??
                'Detective, matagal na sa akin si Ernie. Hindi ko inakalang mangyayari ito.')
          }
          translation={
            presented
              ? presented.translation
              : (reply?.translation ??
                'Detective, Ernie worked with me for years. I never thought this would happen.')
          }
          showTranslation={translation}
          instant={still}
          reaction={!!presented}
        />
        {victorQuestions.map((q, i) => (
          <button
            type="button"
            className="choice row"
            aria-pressed={!presented && active === i}
            key={q.ask}
            onClick={() => {
              setPresented(null)
              const nextHeard = [...file.victorHeard.filter((x) => x !== i), i]
              write({ ...file, victorHeard: nextHeard })
            }}
          >
            {q.ask}
            {file.victorHeard.includes(i) ? <Check size={18} /> : <ChevronRight size={18} />}
          </button>
        ))}
        <PresentShelf
          items={victorExhibits}
          activeId={presented?.id ?? null}
          onPresent={(item) => setPresented(item)}
        />
      </div>
    </section>
  )
}

const sallyQuestions: readonly {
  route: 'who' | 'stub' | 'when'
  ask: string
  taglishAsk: string
  answer: string
  translation: string
  kind: 'observation' | 'inference'
  note: string
}[] = [
  {
    route: 'who',
    ask: 'Ask who waited by the alley gate',
    taglishAsk: 'May nakita po ba kayong tao sa eskinita?',
    answer:
      'May nakita akong lalaking naka-khaki vest malapit sa gate ng bodega. Parang nagdedeliver ng mga kahon.',
    translation:
      'I saw a man in a khaki vest near the stockroom gate. Looked like he was delivering boxes.',
    kind: 'observation',
    note: 'Matches courier Jun Bautista’s khaki vest; unlocks a follow-up question for Jun.',
  },
  {
    route: 'when',
    ask: 'Ask when Ernie bought mami',
    taglishAsk: 'Anong oras po bumili si Mang Ernie?',
    answer: 'Bandang 12:45 ng madaling-araw. Nagmamadali siya dahil may hinihintay daw siya sa bodega.',
    translation: 'Around 12:45 AM. He was in a hurry because he was waiting for someone at the stockroom.',
    kind: 'inference',
    note: 'Places Ernie alive at 12:45 AM; verify exact arrivals against the alley CCTV.',
  },
  {
    route: 'stub',
    ask: 'Show carbon stub B-409',
    taglishAsk: 'Pamilyar po ba itong kopya ng Dock 3?',
    answer: 'Oo, diyan sa likod nagbababa ang van nila tuwing madaling-araw. Pero sandali lang ang delivery.',
    translation: 'Yes, their van unloads back there before dawn. The delivery never stays long.',
    kind: 'observation',
    note: 'Confirms overnight deliveries use Estero Dock 3 briefly.',
  },
]

const sallyRouteLabels: Record<'who' | 'stub' | 'when', string> = {
  who: 'Opened with alley gate sighting (Jun follow-up unlocked)',
  stub: 'Opened with torn carbon stub B-409 check',
  when: 'Opened with 12:45 AM mami ticket window',
}

export function SallyInterview({
  file,
  write,
  translation,
  still = false,
}: {
  file: BinondoState
  write: (f: BinondoState) => void
  translation: boolean
  still?: boolean
}) {
  const [selected, setSelected] = useState<number | null>(() => file.sallyHeard.at(-1) ?? null)
  const [presented, setPresented] = useState<PresentOption | null>(null)
  const pressed = file.sallyTone === 'pressed'
  const reply = selected === null ? null : sallyQuestions[selected]

  return (
    <section className="witness-exhibit" aria-label="Interview with Ate Sally">
      <figure key={presented?.id ?? 'base'} className={presented ? 'is-confronted' : undefined}>
        <img src="./art/sally.webp" alt="Ate Sally at the Binondo panciteria counter" />
        <figcaption>
          <strong>Ate Sally</strong>
          <span>Panciteria cook</span>
        </figcaption>
      </figure>
      <div className="witness-replies">
        <SpokenLine
          speaker={presented ? 'Ate Sally · Exhibit reaction' : 'Ate Sally'}
          text={
            presented
              ? presented.answer
              : pressed
                ? 'Naku, Detective, nagluluto ako ng sabaw noon—hindi ko na matandaan ang eksaktong minuto.'
                : (reply?.answer ??
                  'Sige po, Detective. Ano ang gusto ninyong itanong tungkol kay Mang Ernie?')
          }
          translation={
            presented
              ? presented.translation
              : pressed
                ? 'I was tending the broth pot then, Detective—I can’t give you an exact minute.'
                : (reply?.translation ?? 'Go ahead, Detective. What do you want to ask about Ernie?')
          }
          showTranslation={translation}
          instant={still}
          reaction={!!presented}
        />
        {file.sallyRoute && (
          <div className="route-chip">
            <span className="label">Interview route</span>
            <span>{sallyRouteLabels[file.sallyRoute]}</span>
          </div>
        )}
        {pressed ? (
          <div className="branch-recovery">
            <p className="fine">
              Pressing for certainty paused direct questions. Check the panciteria order ticket to
              recover the lead for free.
            </p>
            <button
              type="button"
              className="choice row"
              onClick={() => {
                setPresented(null)
                setSelected(0)
                write({
                  ...file,
                  sallyTone: 'respectful',
                  sallyHeard: [...new Set([...file.sallyHeard, 0])],
                })
              }}
            >
              <span>Check 12:45 AM order ticket &amp; follow up respectfully</span>
              <RotateCcw size={16} />
            </button>
          </div>
        ) : (
          <>
            {sallyQuestions.map((q, i) => (
              <button
                type="button"
                className="choice row"
                aria-label={q.ask}
                aria-pressed={!presented && selected === i}
                key={q.ask}
                onClick={() => {
                  setPresented(null)
                  setSelected(i)
                  write({
                    ...file,
                    sallyRoute: file.sallyRoute ?? q.route,
                    sallyHeard: [...new Set([...file.sallyHeard, i])],
                  })
                }}
              >
                <span className="ask-label">
                  <strong>{q.ask}</strong>
                  <small>{q.taglishAsk}</small>
                </span>
                {file.sallyHeard.includes(i) ? <Check size={18} /> : <ChevronRight size={18} />}
              </button>
            ))}
            {selected === 1 && file.sallyTone !== 'respectful' && (
              <div className="tone-row" role="group" aria-label="Follow-up approach">
                <button
                  type="button"
                  className="tone-btn"
                  onClick={() => {
                    setPresented(null)
                    setSelected(0)
                    write({
                      ...file,
                      sallyTone: 'respectful',
                      sallyHeard: [...new Set([...file.sallyHeard, 0])],
                    })
                  }}
                >
                  Respectful: Check the alley CCTV instead
                </button>
                <button
                  type="button"
                  className="tone-btn warn"
                  onClick={() => {
                    setPresented(null)
                    write({ ...file, sallyTone: 'pressed' })
                  }}
                >
                  Press: Insist on an exact timestamp
                </button>
              </div>
            )}
          </>
        )}
        <PresentShelf
          items={sallyExhibits}
          activeId={presented?.id ?? null}
          onPresent={(item) => setPresented(item)}
        />
        <details className="transcript-box" role="region" aria-label="Sally transcript notes">
          <summary className="label">
            Transcript notes ({file.sallyHeard.length + 1}) · Optional
          </summary>
          <ul>
            <li>
              <span className="kind-badge kind-record">record</span>
              Panciteria order ticket: 1 beef mami · 12:45 AM.
            </li>
            {file.sallyHeard.map((idx) => {
              const q = sallyQuestions[idx]
              return (
                <li key={q.route}>
                  <span className={'kind-badge kind-' + q.kind}>{q.kind}</span>
                  {q.note}
                </li>
              )
            })}
          </ul>
        </details>
      </div>
    </section>
  )
}

const junQuestions = [
  {
    id: 0,
    ask: 'Show 1:02 AM delivery frame',
    answer:
      'Ako nga ’yan, Detective. Nagbaba lang ako ng mga kahon ng preno sa Dock 3 tapos pinirmahan ni Mang Ernie.',
    translation:
      'That’s me, Detective. I just dropped brake boxes at Dock 3 and Ernie signed for them.',
  },
  {
    id: 1,
    ask: 'Ask why Ernie stayed in the stockroom',
    answer:
      'Sabi ni Mang Ernie, huwag ko raw ikandado nang tuluyan—may darating daw na accountant mula sa fleet nang 1:15 AM para ayusin ang dobleng libro.',
    translation:
      'Ernie told me not to bolt the latch—a fleet accountant was coming at 1:15 AM to fix the duplicate books.',
  },
  {
    id: 2,
    ask: 'Mention Sally saw your khaki vest',
    answer:
      'Oo, suot ko itong vest habang nagbababa. Pero 1:08 AM pa lang, lumabas na ang van ko sa eskinita.',
    translation:
      'Yes, I wore this vest while unloading. But my van drove out of the alley by 1:08 AM.',
  },
] as const

export function JunInterview({
  file,
  write,
  translation,
  still = false,
}: {
  file: BinondoState
  write: (f: BinondoState) => void
  translation: boolean
  still?: boolean
}) {
  const [presented, setPresented] = useState<PresentOption | null>(null)
  const active = file.junHeard.at(-1)
  const reply = active === undefined ? null : junQuestions[active]
  const visible = file.sallyRoute === 'who' ? junQuestions : junQuestions.slice(0, 2)
  return (
    <section className="witness-exhibit" aria-label="Interview with Jun Bautista">
      <figure key={presented?.id ?? 'base'} className={presented ? 'is-confronted' : undefined}>
        <img src="./art/jun.webp" alt="Jun Bautista in a khaki utility vest in Binondo" />
        <figcaption>
          <strong>Jun Bautista</strong>
          <span>Parts delivery courier</span>
        </figcaption>
      </figure>
      <div className="witness-replies">
        <SpokenLine
          speaker={presented ? 'Jun Bautista · Exhibit reaction' : 'Jun Bautista'}
          text={
            presented
              ? presented.answer
              : (reply?.answer ??
                'Detective, nag-deliver lang ako nang madaling-araw. Buhay pa si Mang Ernie nang umalis ako.')
          }
          translation={
            presented
              ? presented.translation
              : (reply?.translation ??
                'Detective, I only made my early delivery. Ernie was alive when I left.')
          }
          showTranslation={translation}
          instant={still}
          reaction={!!presented}
        />
        {visible.map((q) => (
          <button
            type="button"
            className="choice row"
            aria-pressed={!presented && active === q.id}
            key={q.id}
            onClick={() => {
              setPresented(null)
              write({ ...file, junHeard: [...file.junHeard.filter((x) => x !== q.id), q.id] })
            }}
          >
            {q.ask}
            {file.junHeard.includes(q.id) ? <Check size={18} /> : <ChevronRight size={18} />}
          </button>
        ))}
        <PresentShelf
          items={junExhibits}
          activeId={presented?.id ?? null}
          onPresent={(item) => setPresented(item)}
        />
      </div>
    </section>
  )
}

const annexCast = {
  dante: {
    name: 'Dante Sy',
    role: 'Stockroom clerk',
    photo: './art/dante.webp',
    alt: 'Dante Sy inside the Binondo auto-parts stockroom',
    greeting: 'Tugma po lahat ng receiving log ko sa bodega, Detective.',
    greetingEn: 'All my stockroom receiving logs match the physical stock, Detective.',
    questions: [
      {
        id: 'dante-stock',
        ask: 'Ask Dante about batch J-184 count',
        answer:
          'Walong brake set lang ang totoong naibigay ngayong buwan—₱9,600 lang. Wala akong alam sa ₱18,400 na dagdag.',
        translation:
          'Only eight brake sets actually went out this month—₱9,600 total. I know nothing about an extra ₱18,400.',
      },
      {
        id: 'dante-key',
        ask: 'Ask about spare key #3',
        answer:
          'Matagal nang nasa counting room ng fleet ang spare key #3 para sa mga night drop-off.',
        translation:
          'Spare key #3 has been kept in the fleet counting room for late drop-offs.',
      },
    ],
  },
  gina: {
    name: 'Gina Mercado',
    role: 'Fleet bookkeeper',
    photo: './art/gina.webp',
    alt: 'Gina Mercado inside the Binondo fleet annex office',
    greeting: 'Ako mismo ang nagpaalala kay Mang Ernie tungkol sa dobleng resibo.',
    greetingEn: 'I was the one who warned Ernie about the duplicate receipts.',
    questions: [
      {
        id: 'gina-flag',
        ask: 'Ask Gina about the ₱18,400 discrepancy',
        answer:
          'Napansin kong inuulit ang numerong J-184 sa mga voucher mula Quiapo at Binondo. Pinadala ko kay Mang Ernie ang listahan kagabi.',
        translation:
          'I noticed job number J-184 being reused on vouchers from Quiapo and Binondo. I sent Ernie the list last night.',
      },
      {
        id: 'gina-sign',
        ask: 'Ask who signed disbursement vouchers as M.C.',
        answer:
          'Si Marco Chua ang pumipirma ng lahat ng parts disbursement at siya rin ang may hawak ng susi sa counting room.',
        translation:
          'Marco Chua signs every parts disbursement and holds the counting-room keys.',
      },
    ],
  },
} as const

export function AnnexInterviews({
  file,
  write,
  translation,
  still = false,
}: {
  file: BinondoState
  write: (f: BinondoState) => void
  translation: boolean
  still?: boolean
}) {
  const [speaker, setSpeaker] = useState<'dante' | 'gina'>('dante')
  const [presented, setPresented] = useState<PresentOption | null>(null)
  const person = annexCast[speaker]
  const activeId = file.annexHeard.filter((id) => id.startsWith(speaker)).at(-1)
  const reply = person.questions.find((q) => q.id === activeId)

  return (
    <section className="garage-interviews" aria-label="Binondo annex witness interviews">
      <div className="speaker-tabs" role="tablist" aria-label="Annex witnesses">
        {(['dante', 'gina'] as const).map((key) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={speaker === key}
            className={'tab-btn' + (speaker === key ? ' active' : '')}
            onClick={() => {
              setSpeaker(key)
              setPresented(null)
            }}
          >
            {annexCast[key].name} · {annexCast[key].role}
          </button>
        ))}
      </div>
      <div className="witness-exhibit">
        <figure key={presented?.id ?? speaker} className={presented ? 'is-confronted' : undefined}>
          <img src={person.photo} alt={person.alt} />
          <figcaption>
            <strong>{person.name}</strong>
            <span>{person.role}</span>
          </figcaption>
        </figure>
        <div className="witness-replies">
          <SpokenLine
            speaker={presented ? person.name + ' · Exhibit reaction' : person.name}
            text={presented ? presented.answer : (reply?.answer ?? person.greeting)}
            translation={
              presented ? presented.translation : (reply?.translation ?? person.greetingEn)
            }
            showTranslation={translation}
            instant={still}
            reaction={!!presented}
          />
          {person.questions.map((q) => (
            <button
              type="button"
              className="choice row"
              aria-pressed={!presented && activeId === q.id}
              key={q.id}
              onClick={() => {
                setPresented(null)
                write({
                  ...file,
                  annexHeard: [...file.annexHeard.filter((x) => x !== q.id), q.id],
                })
              }}
            >
              {q.ask}
              {file.annexHeard.includes(q.id) ? <Check size={18} /> : <ChevronRight size={18} />}
            </button>
          ))}
          <PresentShelf
            items={annexExhibits[speaker]}
            activeId={presented?.id ?? null}
            onPresent={(item) => setPresented(item)}
          />
        </div>
      </div>
    </section>
  )
}

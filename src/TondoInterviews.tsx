import { useState } from 'react'
import { Check, ChevronRight, RotateCcw } from 'lucide-react'
import type { TondoState } from './case/tondo'
import { SpokenLine } from './SpokenLine'
import { PresentShelf, type PresentOption } from './PresentShelf'

const cardoExhibits: readonly PresentOption[] = [
  {
    id: 'cardo-w714',
    label: 'Waybill W-714 (Die #09)',
    answer:
      'Diyos ko—peke pala ’yang selyo #09?! Akala ko galing munisipyo kaya binuksan ko ang boom barrier ng 1:52 AM!',
    translation:
      'Good lord—that Die #09 stamp is counterfeit?! I thought it was from City Hall so I raised the boom barrier at 1:52 AM!',
  },
  {
    id: 'cardo-rfid',
    label: 'Berth 4 RFID Roster',
    answer:
      'Wala po akong RFID badge sa Berth 4. Dito lang ako sa Gate 14 weighbridge magdamag—tanungin niyo pa ang radyo ng pier.',
    translation:
      'I don’t have a Berth 4 RFID badge. I stayed at the Gate 14 weighbridge all night—check the pier radio log.',
  },
]

const cecilExhibits: readonly PresentOption[] = [
  {
    id: 'cecil-seal',
    label: 'Red Seal Tag C-414',
    answer:
      'Iyan eksakto! Pulang selyo na may sulat na C-414 ang hawak ni Capt. Danny habang umiinom ng barako rito nang 1:55 AM!',
    translation:
      'That’s the exact one! Capt. Danny was gripping a red tag marked C-414 while drinking black coffee here at 1:55 AM!',
  },
  {
    id: 'cecil-manifest',
    label: 'Intramuros Pier 14 Lead',
    answer:
      'Sabi niya, konektado raw ang kargamentong ito sa mga lumang kaso sa Quiapo at Intramuros—kaya hindi niya paaalisin ang MV Lakambini.',
    translation:
      'He said this shipment tied back to the old cases in Quiapo and Intramuros—that’s why he refused to let MV Lakambini sail.',
  },
]

const bongExhibits: readonly PresentOption[] = [
  {
    id: 'bong-exit',
    label: '2:10 AM Apron Return',
    answer:
      'Malinaw sa camera, Detective—2:04 ko binaba ang crate CH-414 at 2:10 pabalik na ako sa repair shed nang walang bitbit.',
    translation:
      'Clear on camera, Detective—I dropped crate CH-414 at 2:04 and walked back to the repair shed empty-handed by 2:10.',
  },
  {
    id: 'bong-seal',
    label: 'Seal Tag C-414 (C.D.R.)',
    answer:
      'Inisyal na C.D.R.? Kay Atty. Clarissa Del Rosario ’yan sa second-floor brokerage—siya ang tumawag ng rush dispatch para sa CH-414.',
    translation:
      'Initials C.D.R.? That’s Atty. Clarissa Del Rosario in the second-floor brokerage—she ordered the rush dispatch for CH-414.',
  },
]

const brokerageExhibits: Record<'gerry' | 'arturo', readonly PresentOption[]> = {
  gerry: [
    {
      id: 'gerry-manifest',
      label: 'Dual Manifest (₱320,000)',
      answer:
        '₱480,000 ang totoong balwasyon ng apat na chassis sa M-414! Pinalitan ni Atty. Clarissa ng ₱160,000 scrap iron para makalusot sa customs!',
      translation:
        '₱480,000 was the real valuation of the four chassis on M-414! Atty. Clarissa swapped it for ₱160,000 scrap iron to slip past customs!',
    },
    {
      id: 'gerry-p01',
      label: 'Override RFID P-01',
      answer:
        'Nakakabit dito sa console ang card ko na P-03 buong gabi. Ang P-01 override ni Atty. Clarissa lang ang nakakabukas sa likod ng Berth 4 nang walang tanong.',
      translation:
        'My P-03 card stayed logged at this console all night. Only Atty. Clarissa’s P-01 override opens the Berth 4 rear catwalk unchallenged.',
    },
  ],
  arturo: [
    {
      id: 'arturo-manifest',
      label: 'Dual Manifest (₱320,000)',
      answer:
        'Sabi ng brokerage scrap iron lang ang CH-414! Kung alam kong may pekeng chassis at selyo ng sindikato ’yan, hindi ko isasakay sa MV Lakambini!',
      translation:
        'The brokerage told me CH-414 was just scrap iron! Had I known it held forged chassis and syndicate seals, I’d never load it aboard MV Lakambini!',
    },
    {
      id: 'arturo-p01',
      label: 'Override RFID P-01',
      answer:
        'Nasa tulay ako ng barko buong 2:10 hanggang 2:20 AM—kita sa VHF log at nakita ko pang dumaan ang ilaw ng Harbor Star tugboat.',
      translation:
        'I stayed on the vessel bridge from 2:10 through 2:20 AM—proven by our VHF log and I watched the Harbor Star tugboat beam sweep the pier.',
    },
  ],
}

const cardoQuestions = [
  {
    ask: 'Ask about flatbed truck NCB-814 at 1:52 AM',
    answer:
      'Pumasok ang flatbed NCB-814 nang 1:52 AM dala ang crate CH-414. May tatak munisipyo sa waybill W-714 kaya hindi ko na pinatimbang sa weighbridge.',
    translation:
      'Flatbed NCB-814 rolled in at 1:52 AM hauling crate CH-414. Waybill W-714 had a municipal stamp so I waved it past the weighbridge.',
  },
  {
    ask: 'Ask who signed the rush clearance',
    answer:
      'Del Rosario Brokerage ang nasa letterhead, Detective. Sabi ng drayber, apurado raw si Atty. Clarissa bago mag-low tide ng 2:30 AM.',
    translation:
      'Del Rosario Brokerage was on the letterhead, Detective. The driver said Atty. Clarissa was rushing to beat the 2:30 AM ebb tide.',
  },
] as const

export function CardoInterview({
  file,
  write,
  translation,
  still = false,
}: {
  file: TondoState
  write: (f: TondoState) => void
  translation: boolean
  still?: boolean
}) {
  const [presented, setPresented] = useState<PresentOption | null>(null)
  const active = file.cardoHeard.at(-1)
  const reply = active === undefined ? null : cardoQuestions[active]
  return (
    <section className="witness-exhibit" aria-label="Interview with Mang Cardo Magtanggol">
      <figure key={presented?.id ?? 'base'} className={presented ? 'is-confronted' : undefined}>
        <img src="./art/cardo.webp" alt="Mang Cardo Magtanggol at the Pier 14 gatehouse" />
        <figcaption>
          <strong>Mang Cardo Magtanggol</strong>
          <span>Night gate watchman</span>
        </figcaption>
      </figure>
      <div className="witness-replies">
        <SpokenLine
          speaker={
            presented ? 'Mang Cardo · Exhibit reaction' : 'Mang Cardo Magtanggol'
          }
          text={
            presented
              ? presented.answer
              : (reply?.answer ??
                'Detective, maayos na tao si Capt. Danny—hindi nagpapalusot ng kontrabando sa Pier 14.')
          }
          translation={
            presented
              ? presented.translation
              : (reply?.translation ??
                'Detective, Capt. Danny was an honest inspector—he never let contraband slip through Pier 14.')
          }
          showTranslation={translation}
          instant={still}
          reaction={!!presented}
        />
        {cardoQuestions.map((q, i) => (
          <button
            type="button"
            className="choice row"
            aria-pressed={!presented && active === i}
            key={q.ask}
            onClick={() => {
              setPresented(null)
              const nextHeard = [...file.cardoHeard.filter((x) => x !== i), i]
              write({ ...file, cardoHeard: nextHeard })
            }}
          >
            {q.ask}
            {file.cardoHeard.includes(i) ? <Check size={18} /> : <ChevronRight size={18} />}
          </button>
        ))}
        <PresentShelf
          items={cardoExhibits}
          activeId={presented?.id ?? null}
          onPresent={(item) => setPresented(item)}
        />
      </div>
    </section>
  )
}

const cecilQuestions: readonly {
  route: 'seals' | 'coffee' | 'truck'
  ask: string
  taglishAsk: string
  answer: string
  translation: string
  kind: 'observation' | 'inference'
  note: string
}[] = [
  {
    route: 'seals',
    ask: 'Ask what Capt. Danny carried at 1:55 AM',
    taglishAsk: 'Ano pong hawak ni Capt. Danny habang nagkakape?',
    answer:
      'May hawak siyang pulang customs seal tag—C-414 ang nakatatak—at narinig kong sinabi niya sa radyo na pipigilan niya ang MV Lakambini sa Berth 4.',
    translation:
      'He clutched a red customs seal tag stamped C-414, and I overheard him radio Berth 4 to hold MV Lakambini.',
    kind: 'observation',
    note: 'Places Capt. Danny alive at 1:55 AM carrying red seal tag C-414 and intending to stop the Berth 4 sailing.',
  },
  {
    route: 'coffee',
    ask: 'Ask who passed the carenderia after 2:00 AM',
    taglishAsk: 'May dumaan po bang ibang tao papuntang Berth 4?',
    answer:
      'Paglagpas ng alas-dos, may babaeng naka-dark rain slicker na mabilis bumaba mula hagdan ng brokerage office papunta sa likod ng Berth 4.',
    translation:
      'Past two o’clock, a woman in a dark rain slicker hurried down the brokerage stairs toward the rear of Berth 4.',
    kind: 'inference',
    note: 'Connects the second-floor brokerage stairwell directly to the Berth 4 rear catwalk just before 2:13 AM.',
  },
  {
    route: 'truck',
    ask: 'Ask about the Bay 7 forklift run',
    taglishAsk: 'Nakita niyo po bang dumaan ang forklift ni Bong?',
    answer:
      'Oo, Detective—2:04 AM nagdala si Bong ng malaking kahon pa-Berth 4, pero bago mag-2:11 AM nakita ko na siyang naglalakad pabalik sa shed.',
    translation:
      'Yes, Detective—at 2:04 AM Bong hauled a large crate toward Berth 4, but before 2:11 AM I already saw him walking back to the shed.',
    kind: 'observation',
    note: 'Corroborates Bong Pascual’s early exit; unlocks a direct follow-up question for Bong.',
  },
]

const cecilRouteLabels: Record<'seals' | 'coffee' | 'truck', string> = {
  seals: 'Opened with red seal tag C-414 & radio warning',
  coffee: 'Opened with post-2:00 AM rain-slicker sighting',
  truck: 'Opened with Bay 7 forklift run (Bong follow-up unlocked)',
}

export function CecilInterview({
  file,
  write,
  translation,
  still = false,
}: {
  file: TondoState
  write: (f: TondoState) => void
  translation: boolean
  still?: boolean
}) {
  const [selected, setSelected] = useState<number | null>(() => file.cecilHeard.at(-1) ?? null)
  const [presented, setPresented] = useState<PresentOption | null>(null)
  const pressed = file.cecilTone === 'pressed'
  const reply = selected === null ? null : cecilQuestions[selected]

  return (
    <section className="witness-exhibit" aria-label="Interview with Aling Cecil Evangelista">
      <figure key={presented?.id ?? 'base'} className={presented ? 'is-confronted' : undefined}>
        <img src="./art/cecil.webp" alt="Aling Cecil Evangelista at the Pier 14 carenderia" />
        <figcaption>
          <strong>Aling Cecil Evangelista</strong>
          <span>Carenderia owner</span>
        </figcaption>
      </figure>
      <div className="witness-replies">
        <SpokenLine
          speaker={
            presented ? 'Aling Cecil · Exhibit reaction' : 'Aling Cecil Evangelista'
          }
          text={
            presented
              ? presented.answer
              : pressed
                ? 'Huwag mo akong madaliin, Detective—malakas ang ulan sa pier at naghahain ako ng sabaw.'
                : (reply?.answer ??
                  'Halika, Detective—suki ko si Capt. Danny tuwing madaling-araw. Hindi ako makapaniwala sa nangyari.')
          }
          translation={
            presented
              ? presented.translation
              : pressed
                ? 'Don’t rush me, Detective—rain was pouring across the pier and I was ladling hot broth.'
                : (reply?.translation ??
                  'Come in, Detective—Capt. Danny came here every early morning. I still can’t believe what happened.')
          }
          showTranslation={translation}
          instant={still}
          reaction={!!presented}
        />
        {file.cecilRoute && (
          <div className="route-chip">
            <span className="label">Interview route</span>
            <span>{cecilRouteLabels[file.cecilRoute]}</span>
          </div>
        )}
        {pressed ? (
          <div className="branch-recovery">
            <p className="fine">
              Pressing for exact timestamps paused direct questions. Check Aling Cecil’s pink order
              pad (1:55 AM) to recover the lead for free.
            </p>
            <button
              type="button"
              className="choice row"
              onClick={() => {
                setPresented(null)
                setSelected(0)
                write({
                  ...file,
                  cecilTone: 'respectful',
                  cecilHeard: [...new Set([...file.cecilHeard, 0])],
                })
              }}
            >
              <span>Check 1:55 AM order pad &amp; follow up respectfully</span>
              <RotateCcw size={16} />
            </button>
          </div>
        ) : (
          <>
            {cecilQuestions.map((q, i) => (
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
                    cecilRoute: file.cecilRoute ?? q.route,
                    cecilHeard: [...new Set([...file.cecilHeard, i])],
                  })
                }}
              >
                <span className="ask-label">
                  <strong>{q.ask}</strong>
                  <small>{q.taglishAsk}</small>
                </span>
                {file.cecilHeard.includes(i) ? <Check size={18} /> : <ChevronRight size={18} />}
              </button>
            ))}
            {selected === 1 && file.cecilTone !== 'respectful' && (
              <div className="tone-row" role="group" aria-label="Follow-up approach">
                <button
                  type="button"
                  className="tone-btn"
                  onClick={() => {
                    setPresented(null)
                    setSelected(0)
                    write({
                      ...file,
                      cecilTone: 'respectful',
                      cecilHeard: [...new Set([...file.cecilHeard, 0])],
                    })
                  }}
                >
                  Respectful: Cross-check with apron CCTV instead
                </button>
                <button
                  type="button"
                  className="tone-btn warn"
                  onClick={() => {
                    setPresented(null)
                    write({ ...file, cecilTone: 'pressed' })
                  }}
                >
                  Press: Demand the exact minute
                </button>
              </div>
            )}
          </>
        )}
        <PresentShelf
          items={cecilExhibits}
          activeId={presented?.id ?? null}
          onPresent={(item) => setPresented(item)}
        />
        <details className="transcript-box" role="region" aria-label="Cecil transcript notes">
          <summary className="label">
            Transcript notes ({file.cecilHeard.length + 1}) · Optional
          </summary>
          <ul>
            <li>
              <span className="kind-badge kind-record">record</span>
              Pink order pad: Black coffee · Capt. Danny · 1:55 AM.
            </li>
            {file.cecilHeard.map((idx) => {
              const q = cecilQuestions[idx]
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

const bongQuestions = [
  {
    id: 0,
    ask: 'Show 2:04 AM Bay 7 forklift departure frame',
    answer:
      'Ako po ’yan, Detective. Pinadala sa akin ni Atty. Clarissa ang crate CH-414 papuntang Berth 4 dahil may rush clearance daw.',
    translation:
      'That’s me, Detective. Atty. Clarissa ordered me to haul crate CH-414 to Berth 4 on a rush clearance.',
  },
  {
    id: 1,
    ask: 'Ask what Capt. Danny did when crate CH-414 arrived',
    answer:
      'Hinarang agad ni Capt. Danny ang crate at hinugot ang pulang selyo C-414. Pinauwi niya ako sa shed dahil tatawagan daw niya ang brokerage.',
    translation:
      'Capt. Danny immediately halted the crate and pulled red seal tag C-414. He sent me back to the shed while he called the brokerage.',
  },
  {
    id: 2,
    ask: 'Mention Aling Cecil saw you return before 2:11 AM',
    answer:
      'Tama si Aling Cecil! Nakapark na ang forklift ko at 2:10 AM pa lang ay nasa repair shed na ako—hindi na ako bumalik sa Berth 4.',
    translation:
      'Aling Cecil’s right! My forklift was parked and I was back in the repair shed by 2:10 AM—I never went back to Berth 4.',
  },
] as const

export function BongInterview({
  file,
  write,
  translation,
  still = false,
}: {
  file: TondoState
  write: (f: TondoState) => void
  translation: boolean
  still?: boolean
}) {
  const [presented, setPresented] = useState<PresentOption | null>(null)
  const active = file.bongHeard.at(-1)
  const reply = active === undefined ? null : bongQuestions[active]
  const visible = file.cecilRoute === 'truck' ? bongQuestions : bongQuestions.slice(0, 2)

  return (
    <section className="witness-exhibit" aria-label="Interview with Bong Pascual">
      <figure key={presented?.id ?? 'base'} className={presented ? 'is-confronted' : undefined}>
        <img src="./art/bong.webp" alt="Bong Pascual in his orange safety vest in Bay 7" />
        <figcaption>
          <strong>Bong Pascual</strong>
          <span>Bay 7 forklift foreman</span>
        </figcaption>
      </figure>
      <div className="witness-replies">
        <SpokenLine
          speaker={presented ? 'Bong Pascual · Exhibit reaction' : 'Bong Pascual'}
          text={
            presented
              ? presented.answer
              : (reply?.answer ??
                'Detective, taga-buhat lang ako sa Bay 7. Ginawa ko lang ang utos sa dispatch slip.')
          }
          translation={
            presented
              ? presented.translation
              : (reply?.translation ??
                'Detective, I just haul crates in Bay 7. I only followed the rush dispatch slip.')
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
              write({ ...file, bongHeard: [...file.bongHeard.filter((x) => x !== q.id), q.id] })
            }}
          >
            {q.ask}
            {file.bongHeard.includes(q.id) ? <Check size={18} /> : <ChevronRight size={18} />}
          </button>
        ))}
        <PresentShelf
          items={bongExhibits}
          activeId={presented?.id ?? null}
          onPresent={(item) => setPresented(item)}
        />
      </div>
    </section>
  )
}

const brokerageCast = {
  gerry: {
    name: 'Gerry Ocampo',
    role: 'Night dispatch clerk',
    photo: './art/gerry.webp',
    alt: 'Gerry Ocampo inside the Pier 14 Berth 4 control room',
    greeting: 'Ako po ang nag-abot kay Capt. Danny ng orihinal na manifest M-414 kagabi.',
    greetingEn: 'I handed Capt. Danny the original M-414 manifest last night.',
    questions: [
      {
        id: 'gerry-swap',
        ask: 'Ask Gerry about the ₱320,000 manifest swap',
        answer:
          'Apat na nakaw at pekeng-plakang jeepney chassis ang laman ng CH-414—₱480,000 ang halaga. Pinalitan ni Atty. Clarissa ng ₱160,000 scrap iron na may pirmang C.D.R.',
        translation:
          'CH-414 held four forged-plate jeepney chassis valued at ₱480,000. Atty. Clarissa swapped it for ₱160,000 scrap iron signed C.D.R.',
      },
      {
        id: 'gerry-syndicate',
        ask: 'Ask how Pier 14 links to Quiapo, Binondo, and Intramuros',
        answer:
          'Nasa loob mismo ng M-414 ang mga serial ng J-184, B-409, at F-412. Ang brokerage ni Atty. Clarissa ang pinakautak na nagpapalabas ng ebidensya sa dagat.',
        translation:
          'Serial numbers J-184, B-409, and F-412 are listed right inside M-414. Atty. Clarissa’s brokerage was the hub shipping the evidence out by sea.',
      },
    ],
  },
  arturo: {
    name: 'Capt. Arturo Valenzuela',
    role: 'MV Lakambini master',
    photo: './art/arturo.webp',
    alt: 'Capt. Arturo Valenzuela on the bridge of MV Lakambini',
    greeting: 'Hinihintay lang namin ang high-water clearance bago mag-2:30 AM, Detective.',
    greetingEn: 'We were only waiting for sailing clearance before the 2:30 AM tide, Detective.',
    questions: [
      {
        id: 'arturo-tide',
        ask: 'Ask about the 2:12 AM Harbor Star searchlight & VHF call',
        answer:
          'Eksaktong 2:12 AM nang dumaan ang tugboat na Harbor Star at tinutukan ng ilaw ang Berth 4. Nasa radyo ako noon kasama ang control room.',
        translation:
          'At exactly 2:12 AM the tugboat Harbor Star swept Berth 4 with its searchlight. I was on the VHF bridge radio with control at that exact minute.',
      },
      {
        id: 'arturo-gantry',
        ask: 'Ask about the 2:18 AM gantry crane transit',
        answer:
          'Nang 2:18 AM umusad ang overhead gantry trolley sa ibabaw ng Berth 4 dahil itinigil na ang pagkarga matapos matagpuan si Capt. Danny.',
        translation:
          'At 2:18 AM the overhead gantry trolley rolled back across Berth 4 after loading halted once Capt. Danny was found.',
      },
    ],
  },
} as const

export function BrokerageInterviews({
  file,
  write,
  translation,
  still = false,
}: {
  file: TondoState
  write: (f: TondoState) => void
  translation: boolean
  still?: boolean
}) {
  const [speaker, setSpeaker] = useState<'gerry' | 'arturo'>('gerry')
  const [presented, setPresented] = useState<PresentOption | null>(null)
  const person = brokerageCast[speaker]
  const activeId = file.brokerageHeard.filter((id) => id.startsWith(speaker)).at(-1)
  const reply = person.questions.find((q) => q.id === activeId)

  return (
    <section className="garage-interviews" aria-label="Pier 14 brokerage and berth interviews">
      <div className="speaker-tabs" role="tablist" aria-label="Pier 14 witnesses">
        {(['gerry', 'arturo'] as const).map((key) => (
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
            {brokerageCast[key].name} · {brokerageCast[key].role}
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
                  brokerageHeard: [...file.brokerageHeard.filter((x) => x !== q.id), q.id],
                })
              }}
            >
              {q.ask}
              {file.brokerageHeard.includes(q.id) ? (
                <Check size={18} />
              ) : (
                <ChevronRight size={18} />
              )}
            </button>
          ))}
          <PresentShelf
            items={brokerageExhibits[speaker]}
            activeId={presented?.id ?? null}
            onPresent={(item) => setPresented(item)}
          />
        </div>
      </div>
    </section>
  )
}

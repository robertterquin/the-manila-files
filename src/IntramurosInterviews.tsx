import { useState } from 'react'
import { Check, ChevronRight, RotateCcw } from 'lucide-react'
import type { IntramurosState } from './case/intramuros'
import { SpokenLine } from './SpokenLine'
import { PresentShelf, type PresentOption } from './PresentShelf'

const noraExhibits: readonly PresentOption[] = [
  {
    id: 'nora-f412',
    label: 'Permit F-412 (Die #09)',
    answer:
      'Hindi po iyan ang selyo sa counter ko! Die #04 lang ang inisyu sa desk namin—walang die #09 dito!',
    translation:
      'That isn’t my counter’s seal! Our desk was only ever issued die #04—there is no die #09 here!',
  },
  {
    id: 'nora-keys',
    label: 'Vault Keycard Roster',
    answer:
      'Kahit naiwan kong bukas ang cabinet ng 6 PM, wala naman akong keycard sa basement vault. Si Mang Arturo at si Atty. Navarro lang ang may hawak.',
    translation:
      'Even if I left the cabinet unlatched at 6 PM, I have no basement vault keycard. Only Mang Arturo and Atty. Navarro hold those.',
  },
]

const rosaExhibits: readonly PresentOption[] = [
  {
    id: 'rosa-strip',
    label: 'Proof Strip P-908',
    answer:
      'Pamilyar ’yang asul na papel—sa likod na imprenta galing ’yan, pero iba ang sumunod na kotseng huminto nang 1:35.',
    translation:
      'That blue stock looks familiar—from the back printshop, though a completely different car idled outside at 1:35.',
  },
  {
    id: 'rosa-ticket',
    label: '1:10 AM Ticket K-214',
    answer:
      'Opo, ticket K-214—mainit na barako at pandesal para kay Mang Arturo. Sabi niya may hihintayin siyang opisyal bago mag-alas-dos.',
    translation:
      'Yes, ticket K-214—hot barako coffee and pandesal for Mang Arturo. He said he was waiting for an official before two.',
  },
]

const tomasExhibits: readonly PresentOption[] = [
  {
    id: 'tomas-exit',
    label: '1:29 AM Courtyard Exit',
    answer:
      'Kitang-kita sa CCTV, Detective—1:22 ako nagbaba at 1:29 paalis na ang scooter ko. Buhay at maayos si Mang Arturo noon.',
    translation:
      'Clear as day on CCTV, Detective—I unloaded at 1:22 and rode out at 1:29. Mang Arturo was alive and well then.',
  },
  {
    id: 'tomas-strip',
    label: 'Proof Strip P-908',
    answer:
      'Inisyal na R.N. sa ibaba? Kay Atty. Rafael Navarro ’yan sa second floor—siya ang laging nagpapa-rush ng special batch.',
    translation:
      'Those R.N. initials at the bottom? That’s Atty. Rafael Navarro upstairs—he’s the one who always orders rush special batches.',
  },
]

const chambersExhibits: Record<'elena' | 'noel', readonly PresentOption[]> = {
  elena: [
    {
      id: 'elena-registry',
      label: 'Dual Registry (₱163,000)',
      answer:
        '₱163,000 ang kinolekta pero ₱18,000 lang ang pumasok sa Treasury?! Ayan eksakto ang ebidensyang dadalhin namin sa Ombudsman!',
      translation:
        '₱163,000 collected while only ₱18,000 reached Treasury?! That’s the exact proof we were taking to the Ombudsman!',
    },
    {
      id: 'elena-v02',
      label: 'Override Keycard V-02',
      answer:
        'Hindi pwedeng mapilit ang pinto ng vault nang walang alarma—tanging executive keycard V-02 ni Navarro ang nakakapasok nang tahimik.',
      translation:
        'The vault door can’t be forced without tripping an alarm—only Navarro’s executive keycard V-02 enters silently.',
    },
  ],
  noel: [
    {
      id: 'noel-registry',
      label: 'Dual Registry (₱163,000)',
      answer:
        'Kaya pala laging may bitbit na makapal na folder si Atty. Navarro kapag bumababa siya nang hatinggabi.',
      translation:
        'So that’s why Atty. Navarro was always carrying thick folders whenever he came downstairs past midnight.',
    },
    {
      id: 'noel-v02',
      label: 'Override Keycard V-02',
      answer:
        'Tama po, Detective—ang V-02 override card ni Navarro ay diretso sa basement vault at hindi na dumadaan sa logbook ng guardhouse.',
      translation:
        'That’s right, Detective—Navarro’s V-02 override card opens the basement vault directly without logging at the guardhouse.',
    },
  ],
}

const noraQuestions = [
  {
    ask: 'Ask about franchise permit F-412',
    answer:
      'Bago mag-alas-sais, pinahugot ni Mang Arturo ang folders F-412 hanggang F-414. Sabi niya, malalim ang ukit ng selyo at die #09 ang nakalagay imbes na die #04.',
    translation:
      'Before six o’clock, Mang Arturo pulled folders F-412 through F-414. He noticed the emboss cut too deep and carried die #09 instead of die #04.',
  },
  {
    ask: 'Ask about the unlocked dry-seal cabinet',
    answer:
      'Inaamin ko po, Detective—sa sobrang pagod ko kahapon, naiwan kong hindi nakakandado ang dry-seal cabinet. Pero wala ni isa sa counter ang bumalik kagabi.',
    translation:
      'I admit it, Detective—I was exhausted yesterday and left the dry-seal cabinet unlatched. Still, nobody from the counter returned last night.',
  },
] as const

export function NoraInterview({
  file,
  write,
  translation,
  still = false,
}: {
  file: IntramurosState
  write: (f: IntramurosState) => void
  translation: boolean
  still?: boolean
}) {
  const [presented, setPresented] = useState<PresentOption | null>(null)
  const active = file.noraHeard.at(-1)
  const reply = active === undefined ? null : noraQuestions[active]
  return (
    <section className="witness-exhibit" aria-label="Interview with Nora Bautista">
      <figure key={presented?.id ?? 'base'} className={presented ? 'is-confronted' : undefined}>
        <img src="./art/nora.webp" alt="Nora Bautista behind the Intramuros permits counter" />
        <figcaption>
          <strong>Nora Bautista</strong>
          <span>Records clerk</span>
        </figcaption>
      </figure>
      <div className="witness-replies">
        <SpokenLine
          speaker={presented ? 'Nora Bautista · Exhibit reaction' : 'Nora Bautista'}
          text={
            presented
              ? presented.answer
              : (reply?.answer ??
                'Detective, tatlumpung taon na si Mang Arturo sa archives. Hindi siya dapat sinapit ng ganito.')
          }
          translation={
            presented
              ? presented.translation
              : (reply?.translation ??
                'Detective, Mang Arturo served thirty years in archives. He didn’t deserve this.')
          }
          showTranslation={translation}
          instant={still}
          reaction={!!presented}
        />
        {noraQuestions.map((q, i) => (
          <button
            type="button"
            className="choice row"
            aria-pressed={!presented && active === i}
            key={q.ask}
            onClick={() => {
              setPresented(null)
              const nextHeard = [...file.noraHeard.filter((x) => x !== i), i]
              write({ ...file, noraHeard: nextHeard })
            }}
          >
            {q.ask}
            {file.noraHeard.includes(i) ? <Check size={18} /> : <ChevronRight size={18} />}
          </button>
        ))}
        <PresentShelf
          items={noraExhibits}
          activeId={presented?.id ?? null}
          onPresent={(item) => setPresented(item)}
        />
      </div>
    </section>
  )
}

const rosaQuestions: readonly {
  route: 'who' | 'cup' | 'sedan'
  ask: string
  taglishAsk: string
  answer: string
  translation: string
  kind: 'observation' | 'inference'
  note: string
}[] = [
  {
    route: 'who',
    ask: 'Ask who wheeled cartons into the courtyard',
    taglishAsk: 'May nakita po ba kayong nagbaba ng kahon sa courtyard?',
    answer:
      'May lalaking naka-faded denim jacket na nagtulak ng kariton ng mga blankong booklet papasok sa stone gate bandang 1:20 AM.',
    translation:
      'A man in a faded denim jacket pushed a cart of blank booklets inside the stone gate around 1:20 AM.',
    kind: 'observation',
    note: 'Matches printshop operator Tomas Reyes’s denim jacket; unlocks a follow-up question for Tomas.',
  },
  {
    route: 'cup',
    ask: 'Ask when Mang Arturo bought barako coffee',
    taglishAsk: 'Anong oras po bumili ng kape si Mang Arturo?',
    answer:
      'Bandang 1:10 ng madaling-araw, ticket K-214. Nagpabili siya ng barako at pandesal dahil may hihintayin daw siyang opisyal mula second floor.',
    translation:
      'Around 1:10 AM, ticket K-214. He ordered barako coffee and pandesal because he was waiting for an official from the second floor.',
    kind: 'inference',
    note: 'Places Arturo alive at 1:10 AM expecting a licensing official; cross-check against courtyard CCTV.',
  },
  {
    route: 'sedan',
    ask: 'Ask about vehicles near the stone wall',
    taglishAsk: 'May huminto po bang sasakyan sa gilid ng pader?',
    answer:
      'Oo, Detective—bandang 1:35 AM may madilim na municipal sedan na nag-idle sa kanto na patay ang ilaw, tapos mabilis umalis bago mag-alas-dos.',
    translation:
      'Yes, Detective—around 1:35 AM a dark municipal sedan idled at the corner with its headlights off, then sped away before two.',
    kind: 'observation',
    note: 'Places an idling municipal sedan outside the annex right as the 1:35–1:50 AM window opens.',
  },
]

const rosaRouteLabels: Record<'who' | 'cup' | 'sedan', string> = {
  who: 'Opened with courtyard cart sighting (Tomas follow-up unlocked)',
  cup: 'Opened with 1:10 AM barako coffee ticket K-214',
  sedan: 'Opened with dark official sedan sighting',
}

export function RosaInterview({
  file,
  write,
  translation,
  still = false,
}: {
  file: IntramurosState
  write: (f: IntramurosState) => void
  translation: boolean
  still?: boolean
}) {
  const [selected, setSelected] = useState<number | null>(() => file.rosaHeard.at(-1) ?? null)
  const [presented, setPresented] = useState<PresentOption | null>(null)
  const pressed = file.rosaTone === 'pressed'
  const reply = selected === null ? null : rosaQuestions[selected]

  return (
    <section className="witness-exhibit" aria-label="Interview with Aling Rosa">
      <figure key={presented?.id ?? 'base'} className={presented ? 'is-confronted' : undefined}>
        <img src="./art/rosa.webp" alt="Aling Rosa behind the Intramuros wall-side kapehan counter" />
        <figcaption>
          <strong>Aling Rosa</strong>
          <span>Kapehan vendor</span>
        </figcaption>
      </figure>
      <div className="witness-replies">
        <SpokenLine
          speaker={presented ? 'Aling Rosa · Exhibit reaction' : 'Aling Rosa'}
          text={
            presented
              ? presented.answer
              : pressed
                ? 'Pasensya na, Detective—umuulan noon at nag-aayos ako ng termos, hindi ko mabilang ang eksaktong segundo.'
                : (reply?.answer ??
                  'Magandang umaga po, Detective. Suki ko si Mang Arturo tuwing night shift niya.')
          }
          translation={
            presented
              ? presented.translation
              : pressed
                ? 'I’m sorry, Detective—it was raining and I was tending the thermos, I couldn’t count exact seconds.'
                : (reply?.translation ??
                  'Good morning, Detective. Mang Arturo was a regular whenever he worked night shift.')
          }
          showTranslation={translation}
          instant={still}
          reaction={!!presented}
        />
        {file.rosaRoute && (
          <div className="route-chip">
            <span className="label">Interview route</span>
            <span>{rosaRouteLabels[file.rosaRoute]}</span>
          </div>
        )}
        {pressed ? (
          <div className="branch-recovery">
            <p className="fine">
              Pressing for exact seconds paused direct questions. Check kapehan ticket K-214 to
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
                  rosaTone: 'respectful',
                  rosaHeard: [...new Set([...file.rosaHeard, 0])],
                })
              }}
            >
              <span>Check 1:10 AM ticket K-214 &amp; follow up respectfully</span>
              <RotateCcw size={16} />
            </button>
          </div>
        ) : (
          <>
            {rosaQuestions.map((q, i) => (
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
                    rosaRoute: file.rosaRoute ?? q.route,
                    rosaHeard: [...new Set([...file.rosaHeard, i])],
                  })
                }}
              >
                <span className="ask-label">
                  <strong>{q.ask}</strong>
                  <small>{q.taglishAsk}</small>
                </span>
                {file.rosaHeard.includes(i) ? <Check size={18} /> : <ChevronRight size={18} />}
              </button>
            ))}
            {selected === 1 && file.rosaTone !== 'respectful' && (
              <div className="tone-row" role="group" aria-label="Follow-up approach">
                <button
                  type="button"
                  className="tone-btn"
                  onClick={() => {
                    setPresented(null)
                    setSelected(0)
                    write({
                      ...file,
                      rosaTone: 'respectful',
                      rosaHeard: [...new Set([...file.rosaHeard, 0])],
                    })
                  }}
                >
                  Respectful: Cross-check with courtyard CCTV instead
                </button>
                <button
                  type="button"
                  className="tone-btn warn"
                  onClick={() => {
                    setPresented(null)
                    write({ ...file, rosaTone: 'pressed' })
                  }}
                >
                  Press: Insist on exact clock seconds
                </button>
              </div>
            )}
          </>
        )}
        <PresentShelf
          items={rosaExhibits}
          activeId={presented?.id ?? null}
          onPresent={(item) => setPresented(item)}
        />
        <details className="transcript-box" role="region" aria-label="Rosa transcript notes">
          <summary className="label">
            Transcript notes ({file.rosaHeard.length + 1}) · Optional
          </summary>
          <ul>
            <li>
              <span className="kind-badge kind-record">record</span>
              Kapehan ticket K-214: Barako coffee &amp; pandesal · 1:10 AM.
            </li>
            {file.rosaHeard.map((idx) => {
              const q = rosaQuestions[idx]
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

const tomasQuestions = [
  {
    id: 0,
    ask: 'Show 1:22 AM courtyard delivery frame',
    answer:
      'Ako po ’yan, Detective. Nagbaba lang ako ng mga blankong permit booklet sa arko at pinirmahan ni Mang Arturo ang delivery slip.',
    translation:
      'That’s me, Detective. I just dropped off blank permit booklets by the archway and Mang Arturo signed the delivery slip.',
  },
  {
    id: 1,
    ask: 'Ask why Mang Arturo stayed in the courtyard',
    answer:
      'Sabi ni Mang Arturo, umuwi na raw ako dahil may kikitain daw siyang opisyal mula second floor nang 1:35 AM tungkol sa mga folder sa vault.',
    translation:
      'Mang Arturo told me to head home because he was meeting a second-floor official at 1:35 AM about the vault folders.',
  },
  {
    id: 2,
    ask: 'Mention Rosa saw your denim jacket',
    answer:
      'Opo, suot ko itong maong jacket sa ulan. Pero kita naman sa camera—1:29 AM pa lang, lumabas na ang scooter ko sa gate.',
    translation:
      'Yes, I wore this denim jacket in the rain. Still, the camera shows my scooter riding out of the gate by 1:29 AM.',
  },
] as const

export function TomasInterview({
  file,
  write,
  translation,
  still = false,
}: {
  file: IntramurosState
  write: (f: IntramurosState) => void
  translation: boolean
  still?: boolean
}) {
  const [presented, setPresented] = useState<PresentOption | null>(null)
  const active = file.tomasHeard.at(-1)
  const reply = active === undefined ? null : tomasQuestions[active]
  const visible = file.rosaRoute === 'who' ? tomasQuestions : tomasQuestions.slice(0, 2)

  return (
    <section className="witness-exhibit" aria-label="Interview with Tomas Reyes">
      <figure key={presented?.id ?? 'base'} className={presented ? 'is-confronted' : undefined}>
        <img src="./art/tomas.webp" alt="Tomas Reyes in a faded denim jacket at the printshop" />
        <figcaption>
          <strong>Tomas Reyes</strong>
          <span>Printshop operator</span>
        </figcaption>
      </figure>
      <div className="witness-replies">
        <SpokenLine
          speaker={presented ? 'Tomas Reyes · Exhibit reaction' : 'Tomas Reyes'}
          text={
            presented
              ? presented.answer
              : (reply?.answer ??
                'Detective, printshop delivery lang ang ginawa ko. Wala akong kinalaman sa nangyari sa vault.')
          }
          translation={
            presented
              ? presented.translation
              : (reply?.translation ??
                'Detective, I only made a printshop delivery. I had nothing to do with what happened in the vault.')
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
              write({ ...file, tomasHeard: [...file.tomasHeard.filter((x) => x !== q.id), q.id] })
            }}
          >
            {q.ask}
            {file.tomasHeard.includes(q.id) ? <Check size={18} /> : <ChevronRight size={18} />}
          </button>
        ))}
        <PresentShelf
          items={tomasExhibits}
          activeId={presented?.id ?? null}
          onPresent={(item) => setPresented(item)}
        />
      </div>
    </section>
  )
}

const chambersCast = {
  elena: {
    name: 'Elena Villanueva',
    role: 'Internal auditor',
    photo: './art/elena.webp',
    alt: 'Elena Villanueva holding audit ledgers in the licensing chambers',
    greeting: 'Sabay naming binantayan ni Mang Arturo ang mga phantom franchise folder.',
    greetingEn: 'Mang Arturo and I tracked those phantom franchise folders together.',
    questions: [
      {
        id: 'elena-skim',
        ask: 'Ask Elena about the ₱145,000 discrepancy',
        answer:
          'Anim na lehitimong renewal lang ang pumasok sa City Treasury—₱18,000 lahat. Ang ₱145,000 mula F-412 hanggang F-414 ay may pirmang R.N. sa ledger ng chambers.',
        translation:
          'Only six genuine renewals reached City Treasury—₱18,000 total. The ₱145,000 across F-412 through F-414 was signed R.N. in the chambers ledger.',
      },
      {
        id: 'elena-ombudsman',
        ask: 'Ask about the dawn Ombudsman handoff',
        answer:
          'Alas-sais ng umaga sana namin isusumite sa Ombudsman ang kumpletong folder. Natunton na ni Mang Arturo na kay Atty. Navarro ang selyo #09.',
        translation:
          'We were scheduled to submit the full folder to the Ombudsman at six this morning. Mang Arturo had already traced die #09 to Atty. Navarro.',
      },
    ],
  },
  noel: {
    name: 'Noel Dalisay',
    role: 'Night security guard',
    photo: './art/noel.webp',
    alt: 'Noel Dalisay in uniform inside the Intramuros licensing annex',
    greeting: 'Nag-ikot ako sa ulan nang 1:34 AM at nakita ko sa log ang mga gate.',
    greetingEn: 'I walked my rain patrol at 1:34 AM and checked every gate.',
    questions: [
      {
        id: 'noel-patrol',
        ask: 'Ask Noel about his 1:34 AM rain patrol',
        answer:
          'Eksaktong 1:34 AM ako dumaan sa stone courtyard at hagdan ng basement para tingnan ang mga kandado. Maayos pa ang pinto ng vault noon.',
        translation:
          'I passed the stone courtyard and basement stairs at exactly 1:34 AM to check the padlocks. The vault door was still sealed then.',
      },
      {
        id: 'noel-keycard',
        ask: 'Ask who holds override keycard V-02',
        answer:
          'Si Deputy Chief Atty. Rafael Navarro ang may hawak ng executive override keycard V-02. Hindi iyon nagtatala sa guardhouse desk.',
        translation:
          'Deputy Chief Atty. Rafael Navarro holds executive override keycard V-02. It bypasses the guardhouse sign-in log.',
      },
    ],
  },
} as const

export function ChambersInterviews({
  file,
  write,
  translation,
  still = false,
}: {
  file: IntramurosState
  write: (f: IntramurosState) => void
  translation: boolean
  still?: boolean
}) {
  const [speaker, setSpeaker] = useState<'elena' | 'noel'>('elena')
  const [presented, setPresented] = useState<PresentOption | null>(null)
  const person = chambersCast[speaker]
  const activeId = file.chambersHeard.filter((id) => id.startsWith(speaker)).at(-1)
  const reply = person.questions.find((q) => q.id === activeId)

  return (
    <section className="garage-interviews" aria-label="Intramuros chambers witness interviews">
      <div className="speaker-tabs" role="tablist" aria-label="Chambers witnesses">
        {(['elena', 'noel'] as const).map((key) => (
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
            {chambersCast[key].name} · {chambersCast[key].role}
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
                  chambersHeard: [...file.chambersHeard.filter((x) => x !== q.id), q.id],
                })
              }}
            >
              {q.ask}
              {file.chambersHeard.includes(q.id) ? <Check size={18} /> : <ChevronRight size={18} />}
            </button>
          ))}
          <PresentShelf
            items={chambersExhibits[speaker]}
            activeId={presented?.id ?? null}
            onPresent={(item) => setPresented(item)}
          />
        </div>
      </div>
    </section>
  )
}

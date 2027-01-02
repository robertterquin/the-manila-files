import { useState } from 'react'
import { Check, ChevronRight, RotateCcw } from 'lucide-react'
import { setTessInterview, type FileState, type TessRoute } from './case/investigation'
import { SpokenLine } from './SpokenLine'
import { PresentShelf, type PresentOption } from './PresentShelf'

const tessExhibits: readonly PresentOption[] = [
  {
    id: 'tess-slip',
    label: 'Pink Slip 013764',
    answer:
      'Ay, sulat-kamay ko ’yan! Pares at inumin—kay Mang Nestor nga ’yan kagabi, kumuha pa siya ng sabaw.',
    translation:
      'Oh, that’s my handwriting! Pares and a drink—that was Nestor’s slip last night, right before he asked for extra broth.',
  },
  {
    id: 'tess-plate',
    label: 'Plate TVN 642',
    answer:
      'Pamilyar ang jeep na ’yan, pero sa gilid lang siya nakaparada; hindi ko nakita kung sino ang umupo sa manibela.',
    translation:
      'That jeepney is familiar, parked along the curb, though I didn’t see who got behind the wheel.',
  },
]

const questions: readonly {
  route: TessRoute
  ask: string
  taglishAsk: string
  answer: string
  translation: string
  kind: 'observation' | 'inference'
  note: string
}[] = [
  {
    route: 'who',
    ask: 'Ask if Nestor was alone',
    taglishAsk: 'May kasama po ba siya?',
    answer:
      'Mag-isa siyang kumain. Pero may batang driver na nakatayo sa labas malapit sa jeep—hindi ko lang nakita kung sino ang nagmaneho.',
    translation:
      'He ate alone. A younger driver was waiting outside near the jeep—I didn’t see who got behind the wheel.',
    kind: 'observation',
    note: 'Adds a follow-up question for relief driver Migs Rivera.',
  },
  {
    route: 'when',
    ask: 'Ask about the time',
    taglishAsk: 'Anong oras siya umalis?',
    answer: 'Bandang hatinggabi. Hindi ko naorasan.',
    translation: 'Around midnight. I didn’t check the time.',
    kind: 'inference',
    note: 'Broad time window only — verify the exact minute against the counter & street cameras.',
  },
  {
    route: 'slip',
    ask: 'Ask about his order',
    taglishAsk: 'Sa inyo po ba itong resibo?',
    answer: 'Pares at inumin, tapos humingi pa siya ng sabaw.',
    translation: 'Pares and a drink, then he asked for extra broth.',
    kind: 'observation',
    note: 'Matches duplicate sales slip 013764 (₱80) in Tess’s order pad.',
  },
]

const routeLabels: Record<TessRoute, string> = {
  who: 'Opened with companions (Migs follow-up unlocked)',
  slip: 'Opened with pink sales slip comparison',
  when: 'Opened with time window check',
}

export function TessInterview({
  file,
  write,
  translation,
  still = false,
}: {
  file: FileState
  write: (f: FileState) => void
  translation: boolean
  still?: boolean
}) {
  const [selected, setSelected] = useState<number | null>(() => file.tessHeard?.at(-1) ?? null)
  const [presented, setPresented] = useState<PresentOption | null>(null)
  const asked = file.tessHeard ?? []
  const pressed = file.tessTone === 'pressed'
  const reply = selected === null ? null : questions[selected]

  function pickQuestion(i: number) {
    setPresented(null)
    setSelected(i)
    write(setTessInterview(file, { route: questions[i].route, heard: i }))
  }

  return (
    <section className="witness-exhibit" aria-label="Interview with Tess">
      <figure key={presented?.id ?? 'base'} className={presented ? 'is-confronted' : undefined}>
        <img src="./art/tess.webp" alt="Tess, the carinderia owner, at her counter" />
        <figcaption>
          <strong>Aling Tess</strong>
          <span>Carinderia owner</span>
        </figcaption>
      </figure>
      <div className="witness-replies">
        <SpokenLine
          speaker={presented ? 'Aling Tess · Exhibit reaction' : 'Aling Tess'}
          text={
            presented
              ? presented.answer
              : pressed
                ? 'Pasensya na, Detective, abala talaga sa counter kagabi. Hindi ko kayang magbigay ng eksaktong minuto.'
                : (reply?.answer ?? 'Opo, Detective. Sige po, magtanong kayo.')
          }
          translation={
            presented
              ? presented.translation
              : pressed
                ? 'Sorry, Detective, the counter was busy last night. I can’t give you an exact minute.'
                : (reply?.translation ?? 'Yes, Detective. Please ask your questions.')
          }
          showTranslation={translation}
          instant={still}
          reaction={!!presented}
        />
        {file.tessRoute && (
          <div className="route-chip">
            <span className="label">Interview route</span>
            <span>{routeLabels[file.tessRoute]}</span>
          </div>
        )}
        {pressed ? (
          <div className="branch-recovery">
            <p className="fine">
              Pressing for an exact minute closed direct questioning temporarily. Use the till
              record callback to recover the lead for free.
            </p>
            <button
              type="button"
              className="choice row"
              onClick={() => {
                setPresented(null)
                setSelected(2)
                write(setTessInterview(file, { tone: 'respectful', heard: 2 }))
              }}
            >
              <span>Check till record 013764 &amp; follow up respectfully</span>
              <RotateCcw size={16} />
            </button>
          </div>
        ) : (
          <>
            {questions.map((q, i) => (
              <button
                type="button"
                className="choice row"
                aria-label={q.ask}
                aria-pressed={!presented && selected === i}
                key={q.ask}
                onClick={() => pickQuestion(i)}
              >
                <span className="ask-label">
                  <strong>{q.ask}</strong>
                  <small>{q.taglishAsk}</small>
                </span>
                {asked.includes(i) ? <Check size={18} /> : <ChevronRight size={18} />}
              </button>
            ))}
            {selected === 1 && file.tessTone !== 'respectful' && (
              <div className="tone-row" role="group" aria-label="Follow-up approach">
                <button
                  type="button"
                  className="tone-btn"
                  onClick={() => {
                    setPresented(null)
                    setSelected(2)
                    write(setTessInterview(file, { tone: 'respectful', heard: 2 }))
                  }}
                >
                  Respectful: Check the cameras instead
                </button>
                <button
                  type="button"
                  className="tone-btn warn"
                  onClick={() => {
                    setPresented(null)
                    write(setTessInterview(file, { tone: 'pressed' }))
                  }}
                >
                  Press: Insist on an exact minute
                </button>
              </div>
            )}
          </>
        )}
        <PresentShelf
          items={tessExhibits}
          activeId={presented?.id ?? null}
          onPresent={(item) => setPresented(item)}
        />
        <details className="transcript-box" role="region" aria-label="Transcript notes">
          <summary className="label">
            Transcript notes ({asked.length + 1}) · Optional
          </summary>
          <ul>
            <li>
              <span className="kind-badge kind-record">record</span>
              Till 013764: Pares + drink · ₱80. Matches the recovered pink sales slip.
            </li>
            {asked.map((idx) => {
              const q = questions[idx]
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

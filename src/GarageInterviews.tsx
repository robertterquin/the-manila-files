import { useState } from 'react'
import { Check, ChevronRight } from 'lucide-react'
import { askGarage, type FileState } from './case/investigation'
import { SpokenLine } from './SpokenLine'
import { PresentShelf, type PresentOption } from './PresentShelf'

const garageExhibits: Record<'ben' | 'luz', readonly PresentOption[]> = {
  ben: [
    {
      id: 'ben-card',
      label: 'Job Card J-184 (₱1,200)',
      answer:
        'Tingnan mo, Detective—isang linya lang ang may inisyal ko. ₱1,200 lang ang brake job na ’yan.',
      translation:
        'Look right there, Detective—only one line has my initials. That brake job was ₱1,200 flat.',
    },
    {
      id: 'ben-ledger',
      label: 'Deduction Ledger (₱2,400)',
      answer:
        'Hindi ko pirmado ang pangalawang kaltas na ’yan! Dalawang beses ipinasok ang parehong J-184.',
      translation:
        'I never signed off on that second deduction! Someone posted the same J-184 twice.',
    },
  ],
  luz: [
    {
      id: 'luz-recon',
      label: 'Signed Reconciliation (Cora)',
      answer:
        'Pirma ni Cora ’yan sa posting sheet. Hindi niya ipinakita sa akin ang dobleng kaltas ni Nestor.',
      translation:
        'That’s Cora’s signature on the posting sheet. She never brought Nestor’s double deduction to me.',
    },
    {
      id: 'luz-card',
      label: 'Job Card J-184 (₱1,200)',
      answer:
        'Kung ₱1,200 lang ang nasa card ni Ben, malinaw na may mali sa reconciliation ni Cora.',
      translation:
        'If Ben’s card only shows ₱1,200, then Cora’s reconciliation is plainly wrong.',
    },
  ],
}

const garageCast = {
  ben: {
    name: 'Ben Flores',
    role: 'Garage foreman',
    photo: './art/ben.webp',
    alt: 'Ben Flores inside the jeepney repair bay',
    greeting: 'Kung tungkol sa job card ni Nestor, tingnan natin ang pirmado ko.',
    greetingEn: 'If this is about Nestor’s job card, let’s check what I signed.',
    questions: [
      {
        id: 'ben-job',
        ask: 'Ask Ben about job J-184',
        answer:
          'Isang brake service lang ’yan, Detective. ₱1,200 lang ang inaprubahan ko. Inisyal ko lang ang nasa original job card.',
        translation:
          'That was a single brake service, Detective. I only approved ₱1,200. My initials are only on the original job card.',
      },
      {
        id: 'ben-copy',
        ask: 'Ask about Nestor’s blue driver copy',
        answer:
          'Inabot ko mismo kay Nestor ang kopya niya. Kaya siya galit kagabi—hindi ko alam kung bakit naging ₱2,400 sa ledger.',
        translation:
          'I handed Nestor his copy myself. That’s why he was upset last night—I don’t know why it became ₱2,400 in the ledger.',
      },
    ],
  },
  luz: {
    name: 'Luz Ramos',
    role: 'Fleet operator',
    photo: './art/luz.webp',
    alt: 'Luz Ramos seated in the garage office',
    greeting: 'Alam kong may reklamo si Nestor sa kaltas, pero wala akong kinalaman sa nangyari.',
    greetingEn: 'I knew Nestor disputed the deduction, but I had nothing to do with what happened.',
    questions: [
      {
        id: 'luz-dispute',
        ask: 'Ask Luz about Nestor’s dispute',
        answer:
          'Nagbanta si Nestor na ipapakita niya ang notebook niya sa ibang driver ngayong umaga. Isang service lang ang inaprubahan ni Ben.',
        translation:
          'Nestor threatened to show his notebook to the other drivers this morning. Ben only authorized one service.',
      },
      {
        id: 'luz-access',
        ask: 'Ask who signed the payroll posting',
        answer:
          'Si Cora ang cashier na nag-aayos ng deductions at nagpi-pirma ng posting reconciliation. Hindi dumadaan sa akin ang bawat linya.',
        translation:
          'Cora is the cashier who reconciles deductions and signs the posting authorization. Individual lines don’t pass through me.',
      },
    ],
  },
} as const

export function GarageInterviews({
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
  const [speaker, setSpeaker] = useState<'ben' | 'luz'>('ben')
  const [presented, setPresented] = useState<PresentOption | null>(null)
  const heard = file.garageHeard ?? []
  const person = garageCast[speaker]
  const activeId = heard.filter((id) => id.startsWith(speaker)).at(-1)
  const reply = person.questions.find((q) => q.id === activeId)

  return (
    <section className="garage-interviews" aria-label="Garage witness interviews">
      <div className="speaker-tabs" role="tablist" aria-label="Garage witnesses">
        {(['ben', 'luz'] as const).map((key) => (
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
            {garageCast[key].name} · {garageCast[key].role}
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
                write(askGarage(file, q.id))
              }}
            >
              {q.ask}
              {heard.includes(q.id) ? <Check size={18} /> : <ChevronRight size={18} />}
            </button>
          ))}
          <PresentShelf
            items={garageExhibits[speaker]}
            activeId={presented?.id ?? null}
            onPresent={(item) => setPresented(item)}
          />
        </div>
      </div>
    </section>
  )
}

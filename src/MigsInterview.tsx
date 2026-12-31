import { useState } from 'react'
import { Check, ChevronRight } from 'lucide-react'
import { askMigs, type FileState } from './case/investigation'
import { SpokenLine } from './SpokenLine'
import { PresentShelf, type PresentOption } from './PresentShelf'

const migsExhibits: readonly PresentOption[] = [
  {
    id: 'migs-frame',
    label: '12:08 AM Departure Frame',
    answer:
      'Sige na, Detective—ako nga ’yang nasa manibela nang 12:08. Humingi lang ako ng mabilis na biyahe kay Rudy.',
    translation:
      'Alright, Detective—that’s me at the wheel at 12:08. I just asked Rudy to let me take a quick fare.',
  },
  {
    id: 'migs-slip',
    label: 'Pink Slip 013764',
    answer:
      'Habang kumakain si Mang Nestor sa paresan ni Tess, kinuha ko ang susi. Pero buhay siya nang ibalik ko nang 12:19.',
    translation:
      'While Nestor was eating at Tess’s stall, I borrowed the key. He was alive when I returned it at 12:19.',
  },
]

const migsQuestions = [
  {
    id: 0,
    ask: 'Show 12:08 AM departure frame',
    answer:
      'Oo, Detective, ako ang naglabas ng TVN 642. Private fare lang—kinuha ko ang susi kay Rudy habang kumakain si Mang Nestor.',
    translation:
      'Yes, Detective, I drove TVN 642 out. Just a quick private fare—I took the key from Rudy while Nestor was eating.',
  },
  {
    id: 1,
    ask: 'Show 12:19 AM return frame',
    answer:
      'Ibinalik ko agad ang jeep nang 12:19. Nakatayo pa si Mang Nestor doon, buhay na buhay. Iniwan ko ang susi kay Rudy tapos umuwi na ako.',
    translation:
      'I brought the jeep right back at 12:19. Nestor was standing right there, alive. I left the key with Rudy and walked home.',
  },
  {
    id: 2,
    ask: 'Ask why Nestor stayed beside the jeep',
    answer:
      'Sabi niya may hinihintay daw siya galing sa garahe—may ipapakita raw siyang mga resibo ng repair na doble ang kaltas.',
    translation:
      'He said he was waiting for someone from the garage—he had repair receipts showing he was charged twice.',
  },
  {
    id: 3,
    ask: 'Mention Tess saw a driver waiting outside',
    answer:
      'Ako nga ’yon. Naghihintay lang ako ng pasahero sa kanto bago ko kinuha ang susi kay Rudy. Hindi ako bumalik pagkatapos ng 12:19.',
    translation:
      'That was me. I was waiting for my passenger by the curb before getting the key from Rudy. I never came back after 12:19.',
  },
] as const

export function MigsInterview({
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
  const [presented, setPresented] = useState<PresentOption | null>(null)
  const heard = file.migsHeard ?? []
  const current = heard.at(-1)
  const reply = current === undefined ? null : migsQuestions[current]
  const visible = file.tessRoute === 'who' ? migsQuestions : migsQuestions.slice(0, 3)

  return (
    <section className="witness-exhibit" aria-label="Interview with Migs Rivera">
      <figure key={presented?.id ?? 'base'} className={presented ? 'is-confronted' : undefined}>
        <img src="./art/migs.webp" alt="Migs Rivera beside a red jeepney in Quiapo" />
        <figcaption>
          <strong>Migs Rivera</strong>
          <span>Relief driver</span>
        </figcaption>
      </figure>
      <div className="witness-replies">
        <SpokenLine
          speaker={presented ? 'Migs Rivera · Exhibit reaction' : 'Migs Rivera'}
          text={
            presented
              ? presented.answer
              : (reply?.answer ??
                'Detective, kung tungkol sa biyahe kagabi, magpapaliwanag naman ako.')
          }
          translation={
            presented
              ? presented.translation
              : (reply?.translation ??
                'Detective, if this is about last night’s trip, I’ll explain everything.')
          }
          showTranslation={translation}
          instant={still}
          reaction={!!presented}
        />
        {visible.map((q) => (
          <button
            type="button"
            className="choice row"
            aria-pressed={!presented && current === q.id}
            key={q.id}
            onClick={() => {
              setPresented(null)
              write(askMigs(file, q.id))
            }}
          >
            {q.ask}
            {heard.includes(q.id) ? <Check size={18} /> : <ChevronRight size={18} />}
          </button>
        ))}
        <PresentShelf
          items={migsExhibits}
          activeId={presented?.id ?? null}
          onPresent={(item) => setPresented(item)}
        />
        <blockquote>
          <b>Rudy Santos · Follow-up</b>
          “Si Migs ang kumuha ng private fare. Ayokong madamay kami.”
          {translation && <em>Migs took the private fare. I didn’t want us to get in trouble.</em>}
        </blockquote>
      </div>
    </section>
  )
}

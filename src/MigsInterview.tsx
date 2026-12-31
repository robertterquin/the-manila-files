import { Check, ChevronRight } from 'lucide-react'
import { askMigs, type FileState } from './case/investigation'
import { SpokenLine } from './SpokenLine'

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
  const heard = file.migsHeard ?? []
  const current = heard.at(-1)
  const reply = current === undefined ? null : migsQuestions[current]
  const visible = file.tessRoute === 'who' ? migsQuestions : migsQuestions.slice(0, 3)

  return (
    <section className="witness-exhibit" aria-label="Interview with Migs Rivera">
      <figure>
        <img src="./art/migs.webp" alt="Migs Rivera beside a red jeepney in Quiapo" />
        <figcaption>
          <strong>Migs Rivera</strong>
          <span>Relief driver</span>
        </figcaption>
      </figure>
      <div className="witness-replies">
        <SpokenLine
          speaker="Migs Rivera"
          text={
            reply?.answer ?? 'Detective, kung tungkol sa biyahe kagabi, magpapaliwanag naman ako.'
          }
          translation={
            reply?.translation ??
            'Detective, if this is about last night’s trip, I’ll explain everything.'
          }
          showTranslation={translation}
          instant={still}
        />
        {visible.map((q) => (
          <button
            type="button"
            className="choice row"
            aria-pressed={current === q.id}
            key={q.id}
            onClick={() => write(askMigs(file, q.id))}
          >
            {q.ask}
            {heard.includes(q.id) ? <Check size={18} /> : <ChevronRight size={18} />}
          </button>
        ))}
        <blockquote>
          <b>Rudy Santos · Follow-up</b>
          “Si Migs ang kumuha ng private fare. Ayokong madamay kami.”
          {translation && <em>Migs took the private fare. I didn’t want us to get in trouble.</em>}
        </blockquote>
      </div>
    </section>
  )
}

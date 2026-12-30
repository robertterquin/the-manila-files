import { useState } from 'react'
import { Check, ChevronRight } from 'lucide-react'

const questions = [
  {
    ask: 'Ask if Nestor was alone',
    answer: 'Mag-isa siyang kumain.',
    translation: 'He ate alone.',
  },
  {
    ask: 'Ask about the time',
    answer: 'Bandang hatinggabi. Hindi ko naorasan.',
    translation: 'Around midnight. I didn’t check the time.',
  },
  {
    ask: 'Ask about his order',
    answer: 'Pares at inumin, tapos humingi pa siya ng sabaw.',
    translation: 'Pares and a drink, then he asked for extra broth.',
  },
]

export function TessInterview({ translation }: { translation: boolean }) {
  const [selected, setSelected] = useState<number | null>(null)
  const [asked, setAsked] = useState<number[]>([])
  const reply = selected === null ? null : questions[selected]
  return (
    <section className="witness-exhibit" aria-label="Interview with Tess">
      <figure>
        <img src="./art/tess.webp" alt="Tess, the carinderia owner, at her counter" />
        <figcaption>
          <strong>Tess</strong>
          <span>Carinderia owner</span>
        </figcaption>
      </figure>
      <div className="witness-replies">
        <blockquote aria-live="polite">
          <b>Tess</b>“{reply?.answer ?? 'Opo, Detective. Sige po, magtanong kayo.'}”
          {translation && (
            <em>{reply?.translation ?? 'Yes, Detective. Please ask your questions.'}</em>
          )}
        </blockquote>
        {questions.map((q, i) => (
          <button
            className="choice row"
            aria-pressed={selected === i}
            key={q.ask}
            onClick={() => {
              setSelected(i)
              setAsked((old) => (old.includes(i) ? old : [...old, i]))
            }}
          >
            {q.ask}
            {asked.includes(i) ? <Check size={18} /> : <ChevronRight size={18} />}
          </button>
        ))}
        <blockquote>
          <b>Till record 013764</b>Pares + drink · ₱80. The order matches the recovered slip.
        </blockquote>
      </div>
    </section>
  )
}

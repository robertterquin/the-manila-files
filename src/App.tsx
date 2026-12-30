import { useEffect, useRef, useState, type ReactNode } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ChevronRight,
  CircleHelp,
  FileSearch,
  FolderOpen,
  MapPin,
  Maximize,
  Minimize,
  Pause,
  Play,
  RotateCcw,
  Settings,
  Star,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react'
import { Title } from './Title'
import { SearchScene } from './SearchScene'
import { CaseDesk } from './CaseDesk'
import { start, useCase, stars } from './case/investigation'
import { sound } from './audio'

type Panel = 'help' | 'settings' | 'pause' | 'profile' | 'files' | 'reset' | null
const defaults = { sound: true, translation: true, local: false, still: false }
export type SettingsState = typeof defaults
function preferences(): SettingsState {
  try {
    return { ...defaults, ...JSON.parse(window.localStorage.getItem('manila-settings') || '{}') }
  } catch {
    return defaults
  }
}
function Sheet({
  title,
  children,
  close,
}: {
  title: string
  children: ReactNode
  close: () => void
}) {
  const box = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = box.current!
    el.showModal()
    return () => el.close()
  }, [])
  return (
    <dialog
      ref={box}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === box.current) close()
      }}
    >
      <section className="sheet">
        <header className="row">
          <h2>{title}</h2>
          <button className="icon" aria-label="Close" onClick={close}>
            <X />
          </button>
        </header>
        {children}
      </section>
    </dialog>
  )
}

export function App() {
  const { file, write, persistent } = useCase()
  const [home, setHome] = useState(true)
  const [panel, setPanel] = useState<Panel>(null)
  const [prefs, setPrefs] = useState(preferences)
  const [full, setFull] = useState(false)
  const [error, setError] = useState('')
  const inCase = !home && file !== null
  const searching = inCase && file.stage === 'search'
  function toggle(k: keyof SettingsState) {
    const next = { ...prefs, [k]: !prefs[k] }
    setPrefs(next)
    try {
      window.localStorage.setItem('manila-settings', JSON.stringify(next))
    } catch {
      setError('Settings are temporary on this browser.')
    }
  }
  function resume() {
    if (!file) {
      setPanel('profile')
      return
    }
    setHome(false)
    setPanel(null)
  }
  function toHome() {
    setHome(true)
    setPanel(null)
  }
  const dismiss = () =>
    setPanel(inCase && (panel === 'help' || panel === 'settings') ? 'pause' : null)
  useEffect(() => {
    const escape = (e: KeyboardEvent) => {
      if (!panel && inCase && e.key === 'Escape') {
        e.preventDefault()
        setPanel('pause')
      }
    }
    const change = () => setFull(!!document.fullscreenElement)
    const hide = () => {
      if (document.hidden && searching && !panel) setPanel('pause')
    }
    document.addEventListener('fullscreenchange', change)
    document.addEventListener('keydown', escape)
    document.addEventListener('visibilitychange', hide)
    return () => {
      document.removeEventListener('keydown', escape)
      document.removeEventListener('fullscreenchange', change)
      document.removeEventListener('visibilitychange', hide)
    }
  }, [inCase, panel, searching])
  const toggleFull = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {
      setError('Full screen is unavailable in this browser.')
    }
  }
  useEffect(() => {
    if (error) {
      const id = setTimeout(() => setError(''), 4200)
      return () => clearTimeout(id)
    }
  }, [error])
  const controls = (
    <div className="flex gap-2">
      <button
        aria-label={prefs.sound ? 'Mute sounds' : 'Enable sounds'}
        title="Sound effects"
        className="icon"
        onClick={() => toggle('sound')}
      >
        {prefs.sound ? <Volume2 /> : <VolumeX />}
      </button>
      <button
        aria-label="Settings"
        title="Settings"
        className="icon"
        onClick={() => setPanel('settings')}
      >
        <Settings />
      </button>
      {document.fullscreenEnabled && (
        <button
          className="icon full"
          title="Full screen"
          aria-label={full ? 'Exit full screen' : 'Full screen'}
          onClick={toggleFull}
        >
          {full ? <Minimize /> : <Maximize />}
        </button>
      )}
    </div>
  )
  return (
    <main
      className={'game' + (prefs.still ? ' still' : '')}
      onClickCapture={(e) => {
        if ((e.target as Element).closest('button')) sound('click', prefs.sound)
      }}
    >
      {!inCase ? (
        <section className="home">
          <header className="row topbar">
            <div className="season">
              <i className="slashes" />
              <b>Season 01</b>
              <span /> After Dark
            </div>
            {controls}
          </header>
          <div className="menu">
            <Title />
            <button className="primary menu-start" onClick={resume}>
              <Play fill="currentColor" size={19} />
              {file ? 'Continue' : 'Start investigation'}
              <ChevronRight className="ml-auto" size={21} />
            </button>
            <div className="links">
              <button onClick={() => setPanel('files')}>
                <FolderOpen />
                Case files
              </button>
              <i />
              <button onClick={() => setPanel('help')}>
                <CircleHelp />
                How to play
              </button>
            </div>
          </div>
          <footer className="row home-foot">
            <span className="place">
              <MapPin size={16} /> Quiapo, Manila
            </span>
            <span className="guest">
              <i />
              {file ? 'Det. ' + file.name : 'Guest'} · {persistent ? 'Local save' : 'Session only'}
            </span>
          </footer>
        </section>
      ) : (
        <>
          {searching ? (
            <SearchScene
              file={file}
              write={write}
              prefs={prefs}
              paused={!!panel}
              pause={() => setPanel('pause')}
            />
          ) : (
            <section key={file.stage} className="case-view">
              <header className="row bar">
                <button className="quiet" onClick={toHome}>
                  <ArrowLeft /> Main menu
                </button>
                <div className="flex gap-3 items-center">
                  <span className="stars">
                    <Star />
                    {stars(file)}
                  </span>
                  <button className="icon" aria-label="Pause" onClick={() => setPanel('pause')}>
                    <Pause />
                  </button>
                </div>
              </header>
              <CaseDesk file={file} write={write} prefs={prefs} home={toHome} paused={!!panel} />
            </section>
          )}
        </>
      )}
      {panel === 'profile' && (
        <Sheet title="Detective profile" close={dismiss}>
          <p>Detective Lia Dizon will be your partner on this case.</p>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              const name = String(new FormData(e.currentTarget).get('name') || '')
              write(start(name))
              dismiss()
              setHome(false)
            }}
          >
            <label className="label" htmlFor="name">
              Detective’s surname
            </label>
            <input id="name" name="name" autoComplete="off" maxLength={24} placeholder="Cruz" />
            <p className="fine">
              {persistent
                ? 'Your progress saves in this browser.'
                : 'Storage is unavailable. Progress will last until you reload.'}
            </p>
            <button className="primary">
              Open case 01 <ArrowRight />
            </button>
          </form>
        </Sheet>
      )}
      {panel === 'files' && (
        <Sheet title="Case files" close={dismiss}>
          <button className="folder" onClick={resume}>
            <img src="./art/terminal.webp" alt="" />
            <span>
              <small>Case 01 · Quiapo</small>
              <strong>Huling Biyahe</strong>
              <em>
                {file?.closed || file?.stage === 'ending'
                  ? 'Case closed'
                  : file?.stage === 'report'
                    ? 'Interview complete'
                    : file
                      ? 'In progress'
                      : 'Open case'}
              </em>
            </span>
            <ChevronRight />
          </button>
          {file && (
            <button className="quiet" onClick={() => setPanel('reset')}>
              <RotateCcw /> Restart investigation
            </button>
          )}
        </Sheet>
      )}
      {panel === 'reset' && (
        <Sheet title="Restart this case?" close={() => setPanel('files')}>
          <p>
            This will erase the detective profile, scores and case progress saved in this browser.
          </p>
          <button
            className="primary"
            onClick={() => {
              write(null)
              setPanel('profile')
            }}
          >
            Erase and restart
          </button>
          <button className="quiet" onClick={() => setPanel('files')}>
            Keep my save
          </button>
        </Sheet>
      )}
      {panel === 'help' && (
        <Sheet title="How to play" close={dismiss}>
          <h3>
            <FileSearch />
            Search the scene
          </h3>
          <p>
            Find the listed items in the photograph. Drag or use the arrows to explore the whole
            scene. Tap or focus a label for a close-up and both names. This costs no hints.
          </p>
          <h3>
            <Star />
            Earn a star
          </h3>
          <p>
            Find all nine to earn your first star. Quick finds build a 6× streak. A hint reveals a
            target and resets the streak. Hints recharge every 30 seconds.
          </p>
          <h3>
            <BookOpen />
            Follow the evidence
          </h3>
          <p>
            Spend stars to review evidence and question witnesses. Clear each chapter to unlock the
            next. Retries and evidence reviews are free.
          </p>
          <button className="primary" onClick={dismiss}>
            <Check />
            Got it
          </button>
        </Sheet>
      )}
      {panel === 'settings' && (
        <Sheet title="Settings" close={dismiss}>
          {(Object.keys(defaults) as (keyof SettingsState)[]).map((k) => (
            <button
              role="switch"
              aria-checked={prefs[k]}
              key={k}
              className="switch row"
              onClick={() => toggle(k)}
            >
              {
                {
                  sound: 'Sound effects',
                  translation: 'English translations',
                  local: 'Filipino object labels',
                  still: 'Reduce motion',
                }[k]
              }
              <i />
            </button>
          ))}
          <p className="fine">Dialogue stays in Taglish. Translations appear below each line.</p>
          <button className="primary" onClick={dismiss}>
            Done
          </button>
        </Sheet>
      )}
      {panel === 'pause' && (
        <Sheet title="Paused" close={dismiss}>
          <p>Case 01 · Huling Biyahe</p>
          <button className="primary" onClick={dismiss}>
            <Play />
            Resume
          </button>
          <button className="quiet" onClick={() => setPanel('settings')}>
            <Settings />
            Settings
          </button>
          <button className="quiet" onClick={() => setPanel('help')}>
            <CircleHelp />
            How to play
          </button>
          <button className="quiet" onClick={toHome}>
            <ArrowLeft />
            Main menu
          </button>
        </Sheet>
      )}
      {error && (
        <div role="alert" className="notice">
          {error}
        </div>
      )}
    </main>
  )
}

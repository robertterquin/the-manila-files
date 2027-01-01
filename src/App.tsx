import { useEffect, useRef, useState, type ReactNode } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  Check,
  ChevronRight,
  CircleHelp,
  Cloud,
  FileSearch,
  FolderOpen,
  Keyboard,
  MapPin,
  Maximize,
  Minimize,
  NotebookPen,
  Pause,
  Play,
  RotateCcw,
  Settings,
  Shield,
  Star,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react'
import { Title } from './Title'
import { NoirRain } from './NoirRain'
import { SearchScene } from './SearchScene'
import { CaseDesk } from './CaseDesk'
import { BinondoSearch } from './BinondoSearch'
import { BinondoCase } from './BinondoCase'
import { IntramurosSearch } from './IntramurosSearch'
import { IntramurosCase } from './IntramurosCase'
import { TondoSearch } from './TondoSearch'
import { TondoCase } from './TondoCase'
import { ProfileView } from './ProfileView'
import { AccountPanel } from './AccountPanel'
import { FieldNotes } from './FieldNotes'
import { ShortcutSheet } from './ShortcutSheet'
import { DistrictMap } from './DistrictMap'
import { DailyDispatch } from './DailyDispatch'
import { dailyDispatch, loadDailyHistory } from './case/daily'
import { abandonSearch, start, useCase, stars, visit } from './case/investigation'
import {
  abandonBinondoSearch,
  binondoScoreFor,
  binondoStars,
  startBinondo,
  useCase2,
  visitBinondo,
  type BinondoScene,
} from './case/binondo'
import { binondoRoundQueue, binondoSceneFirst } from './case/binondoScenes'
import {
  abandonIntramurosSearch,
  intramurosScoreFor,
  intramurosStars,
  startIntramuros,
  useCase3,
  visitIntramuros,
  type IntramurosScene,
} from './case/intramuros'
import { intramurosRoundQueue, intramurosSceneFirst } from './case/intramurosScenes'
import {
  abandonTondoSearch,
  startTondo,
  tondoScoreFor,
  tondoStars,
  useCase4,
  visitTondo,
  type TondoScene,
} from './case/tondo'
import { tondoRoundQueue, tondoSceneFirst } from './case/tondoScenes'
import { careerRank } from './case/career'
import { seasonMasteryStars, type CaseId } from './case/season'
import type { Scene } from './case/terminal'
import {
  fetchAuthUser,
  loadCloudSession,
  parseAuthCallbackHash,
  saveCloudSession,
  type CloudSession,
} from './case/cloud'
import { detectivePortraits, portraitIds, type PortraitId } from './case/cast'
import { ambienceCues, sceneAmbience, sound, stopAmbience, syncAmbience } from './audio'

type Panel =
  | 'help'
  | 'shortcuts'
  | 'settings'
  | 'pause'
  | 'profile'
  | 'medals'
  | 'notes'
  | 'account'
  | 'files'
  | 'reset'
  | 'abandon'
  | null
const defaults = {
  sound: true,
  translation: true,
  local: false,
  still: false,
  reducedGore: false,
  largeText: false,
  tapControls: false,
  audioCues: false,
  musicVolume: 0.55,
  sfxVolume: 0.8,
}
export type SettingsState = typeof defaults
export type BooleanSetting =
  | 'sound'
  | 'translation'
  | 'local'
  | 'still'
  | 'reducedGore'
  | 'largeText'
  | 'tapControls'
  | 'audioCues'
const booleanSettings: readonly [BooleanSetting, string][] = [
  ['sound', 'Sound effects'],
  ['translation', 'English translations'],
  ['local', 'Filipino object labels'],
  ['still', 'Reduce motion'],
  ['reducedGore', 'Reduced gore'],
  ['largeText', 'Larger text'],
  ['tapControls', 'Tap-focused controls'],
  ['audioCues', 'Audio cue captions'],
]
function preferences(): SettingsState {
  try {
    return { ...defaults, ...JSON.parse(window.localStorage.getItem('manila-settings') || '{}') }
  } catch {
    return defaults
  }
}
function Sheet({
  title,
  wide = false,
  children,
  close,
}: {
  title: string
  wide?: boolean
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
      className={wide ? 'wide-dialog' : undefined}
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

function pushGuard(tag: string) {
  try {
    window.history.pushState({ manila: tag }, '')
  } catch {
    /* Ignore history restrictions on sandboxed file origins. */
  }
}

export function App() {
  const { file, write, persistent } = useCase()
  const { file: case2, write: writeCase2 } = useCase2()
  const { file: case3, write: writeCase3 } = useCase3()
  const { file: case4, write: writeCase4 } = useCase4()
  const [activeCase, setActiveCase] = useState<CaseId>('quiapo')
  const [pendingCase, setPendingCase] = useState<CaseId>('quiapo')
  const [profileInitialTab, setProfileInitialTab] = useState<'quiapo' | 'syndicate'>('quiapo')
  const [home, setHome] = useState(true)
  const [dailyOpen, setDailyOpen] = useState(false)
  const [panel, setPanel] = useState<Panel>(null)
  const [prefs, setPrefs] = useState(preferences)
  const [full, setFull] = useState(false)
  const [error, setError] = useState('')
  const [draftName, setDraftName] = useState('')
  const [draftPortrait, setDraftPortrait] = useState<PortraitId>('det-1')
  const [cloudSession, setCloudSession] = useState<CloudSession | null>(loadCloudSession)
  const homeRef = useRef<HTMLElement>(null)
  const inCase =
    !home &&
    (activeCase === 'tondo'
      ? case4 !== null
      : activeCase === 'intramuros'
        ? case3 !== null
        : activeCase === 'binondo'
          ? case2 !== null
          : file !== null)
  useEffect(() => {
    const callback = parseAuthCallbackHash(window.location.hash)
    if (!callback) return
    void fetchAuthUser(callback.accessToken, callback.expiresIn).then((resolved) => {
      if (!resolved) return
      saveCloudSession(resolved)
      setCloudSession(resolved)
      setPanel('account')
      try {
        window.history.replaceState(null, '', window.location.pathname + window.location.search)
      } catch {
        /* Ignore history restrictions. */
      }
    })
  }, [])
  const searching =
    inCase &&
    (activeCase === 'tondo'
      ? case4?.stage === 'search'
      : activeCase === 'intramuros'
        ? case3?.stage === 'search'
        : activeCase === 'binondo'
          ? case2?.stage === 'search'
          : file?.stage === 'search')
  function openPanel(next: Panel) {
    if (next && !panel) pushGuard('panel:' + next)
    setPanel(next)
  }
  function savePrefs(next: SettingsState) {
    setPrefs(next)
    try {
      window.localStorage.setItem('manila-settings', JSON.stringify(next))
    } catch {
      setError('Settings are temporary on this browser.')
    }
  }
  function toggle(k: BooleanSetting) {
    savePrefs({ ...prefs, [k]: !prefs[k] })
  }
  function setVolume(k: 'musicVolume' | 'sfxVolume', value: number) {
    savePrefs({ ...prefs, [k]: Math.max(0, Math.min(1, value)) })
  }
  function openCase(id: CaseId) {
    setActiveCase(id)
    setPendingCase(id)
    if (id === 'quiapo') {
      if (!file) {
        openPanel('profile')
        return
      }
      pushGuard('case')
      setHome(false)
      setPanel(null)
      return
    }
    if (id === 'binondo') {
      if (!case2) {
        const donor = file ?? case3 ?? case4
        if (donor) {
          writeCase2(startBinondo(donor.name, binondoSceneFirst('storefront'), donor.portrait))
          pushGuard('case')
          setHome(false)
          setPanel(null)
          return
        }
        openPanel('profile')
        return
      }
      pushGuard('case')
      setHome(false)
      setPanel(null)
      return
    }
    if (id === 'intramuros') {
      if (!case3) {
        const donor = file ?? case2 ?? case4
        if (donor) {
          writeCase3(startIntramuros(donor.name, intramurosSceneFirst('records'), donor.portrait))
          pushGuard('case')
          setHome(false)
          setPanel(null)
          return
        }
        openPanel('profile')
        return
      }
      pushGuard('case')
      setHome(false)
      setPanel(null)
      return
    }
    if (!case4) {
      const donor = file ?? case2 ?? case3
      if (donor) {
        writeCase4(startTondo(donor.name, tondoSceneFirst('piergate'), donor.portrait))
        pushGuard('case')
        setHome(false)
        setPanel(null)
        return
      }
      openPanel('profile')
      return
    }
    pushGuard('case')
    setHome(false)
    setPanel(null)
  }
  function updateDetectiveIdentity(rawName: string, portrait: PortraitId) {
    const clean = rawName.trim().slice(0, 24) || 'Cruz'
    setDraftName(clean)
    setDraftPortrait(portrait)
    if (file) write({ ...file, name: clean, portrait })
    if (case2) writeCase2({ ...case2, name: clean, portrait })
    if (case3) writeCase3({ ...case3, name: clean, portrait })
    if (case4) writeCase4({ ...case4, name: clean, portrait })
  }
  function resume() {
    openCase(activeCase)
  }
  function toHome() {
    setHome(true)
    setDailyOpen(false)
    setPanel(null)
  }
  function launchArchiveReplay(caseId: CaseId, scene: string) {
    if (caseId === 'quiapo' && file) {
      const next = visit({ ...file, stage: 'hub' }, scene as Scene)
      if (next.stage === 'search') {
        write(next)
        setActiveCase('quiapo')
        pushGuard('case')
        setHome(false)
        setPanel(null)
      }
      return
    }
    if (caseId === 'binondo' && case2) {
      const s = scene as BinondoScene
      const next = visitBinondo({ ...case2, stage: 'hub' }, s, binondoRoundQueue(s, true))
      if (next.stage === 'search') {
        writeCase2(next)
        setActiveCase('binondo')
        pushGuard('case')
        setHome(false)
        setPanel(null)
      }
      return
    }
    if (caseId === 'intramuros' && case3) {
      const s = scene as IntramurosScene
      const next = visitIntramuros({ ...case3, stage: 'hub' }, s, intramurosRoundQueue(s, true))
      if (next.stage === 'search') {
        writeCase3(next)
        setActiveCase('intramuros')
        pushGuard('case')
        setHome(false)
        setPanel(null)
      }
      return
    }
    if (caseId === 'tondo' && case4) {
      const s = scene as TondoScene
      const next = visitTondo({ ...case4, stage: 'hub' }, s, tondoRoundQueue(s, true))
      if (next.stage === 'search') {
        writeCase4(next)
        setActiveCase('tondo')
        pushGuard('case')
        setHome(false)
        setPanel(null)
      }
    }
  }
  const dismiss = () =>
    setPanel(
      inCase && (panel === 'help' || panel === 'settings' || panel === 'medals') ? 'pause' : null,
    )
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!panel && inCase && e.key === 'Escape') {
        e.preventDefault()
        pushGuard('panel:pause')
        setPanel('pause')
        return
      }
      if (e.key === '?' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const target = e.target as HTMLElement | null
        const tag = target?.tagName
        if (
          tag === 'INPUT' ||
          tag === 'TEXTAREA' ||
          tag === 'SELECT' ||
          target?.isContentEditable
        )
          return
        e.preventDefault()
        if (panel === 'shortcuts') {
          setPanel(null)
        } else if (!panel || panel === 'pause') {
          pushGuard('panel:shortcuts')
          setPanel('shortcuts')
        }
      }
    }
    const back = () => {
      if (panel) {
        setPanel(inCase && (panel === 'help' || panel === 'settings') ? 'pause' : null)
        return
      }
      if (dailyOpen) {
        setDailyOpen(false)
        return
      }
      if (!inCase) return
      if (activeCase === 'tondo' && case4) {
        if (case4.stage === 'search') {
          pushGuard('search-guard')
          setPanel(tondoScoreFor(case4, 'piergate') > 0 ? 'abandon' : 'pause')
          return
        }
        if (['action', 'bonus', 'accuse', 'ending'].includes(case4.stage)) {
          writeCase4({ ...case4, stage: 'hub' })
          return
        }
        setHome(true)
        return
      }
      if (activeCase === 'intramuros' && case3) {
        if (case3.stage === 'search') {
          pushGuard('search-guard')
          setPanel(intramurosScoreFor(case3, 'records') > 0 ? 'abandon' : 'pause')
          return
        }
        if (['action', 'bonus', 'accuse', 'ending'].includes(case3.stage)) {
          writeCase3({ ...case3, stage: 'hub' })
          return
        }
        setHome(true)
        return
      }
      if (activeCase === 'binondo' && case2) {
        if (case2.stage === 'search') {
          pushGuard('search-guard')
          setPanel(binondoScoreFor(case2, 'storefront') > 0 ? 'abandon' : 'pause')
          return
        }
        if (['action', 'bonus', 'accuse', 'ending'].includes(case2.stage)) {
          writeCase2({ ...case2, stage: 'hub' })
          return
        }
        setHome(true)
        return
      }
      if (!file) return
      if (file.stage === 'search') {
        pushGuard('search-guard')
        setPanel(file.score > 0 ? 'abandon' : 'pause')
        return
      }
      if (
        ['action', 'bonus', 'accuse', 'log', 'interview', 'report', 'ending'].includes(file.stage)
      ) {
        write({ ...file, stage: 'hub' })
        return
      }
      setHome(true)
    }
    const change = () => setFull(!!document.fullscreenElement)
    const hide = () => {
      if (document.hidden && searching && !panel) setPanel('pause')
    }
    document.addEventListener('fullscreenchange', change)
    document.addEventListener('keydown', onKeyDown)
    document.addEventListener('visibilitychange', hide)
    window.addEventListener('popstate', back)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('fullscreenchange', change)
      document.removeEventListener('visibilitychange', hide)
      window.removeEventListener('popstate', back)
    }
  }, [activeCase, case2, case3, case4, dailyOpen, file, inCase, panel, searching, write, writeCase2, writeCase3, writeCase4])
  const toggleFull = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {
      setError('Full screen is unavailable in this browser.')
    }
  }
  const todayDispatch = dailyDispatch()
  const dailyHistory = loadDailyHistory()
  const todayDailyRecord = dailyHistory.records[todayDispatch.dateKey]
  const activeAmbience = panel
    ? 'silent'
    : dailyOpen
      ? sceneAmbience('search', todayDispatch.scene.scene)
      : !inCase
        ? 'silent'
        : activeCase === 'tondo' && case4
          ? sceneAmbience(case4.stage, case4.scene, case4.bonusStage)
          : activeCase === 'intramuros' && case3
            ? sceneAmbience(case3.stage, case3.scene, case3.bonusStage)
            : activeCase === 'binondo' && case2
              ? sceneAmbience(case2.stage, case2.scene, case2.bonusStage)
              : file
                ? sceneAmbience(file.stage, file.scene, file.bonusStage)
                : 'silent'
  useEffect(() => {
    syncAmbience(activeAmbience, prefs.sound, prefs.musicVolume)
    return () => stopAmbience()
  }, [activeAmbience, prefs.sound, prefs.musicVolume])
  useEffect(() => {
    if (error) {
      const id = setTimeout(() => setError(''), 4200)
      return () => clearTimeout(id)
    }
  }, [error])
  const controls = (
    <div className="flex gap-2">
      <button
        aria-label="Account and save sync"
        title="Account and save sync"
        className="icon"
        onClick={() => openPanel('account')}
      >
        <Cloud />
      </button>
      {file && (
        <button
          aria-label="Profile and medals"
          title="Profile and medals"
          className="icon"
          onClick={() => openPanel('medals')}
        >
          <Award />
        </button>
      )}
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
        onClick={() => openPanel('settings')}
      >
        <Settings />
      </button>
    </div>
  )
  const gameClass = [
    'game',
    prefs.still && 'still',
    prefs.largeText && 'large-text',
    prefs.reducedGore && 'reduced-gore',
    prefs.tapControls && 'tap-mode',
  ]
    .filter(Boolean)
    .join(' ')
  return (
    <main
      className={gameClass}
      onClickCapture={(e) => {
        if ((e.target as Element).closest('button')) {
          sound('click', prefs.sound, prefs.sfxVolume)
          syncAmbience(activeAmbience, prefs.sound, prefs.musicVolume)
        }
      }}
    >
      {dailyOpen ? (
        <DailyDispatch
          prefs={prefs}
          paused={!!panel}
          onExit={() => setDailyOpen(false)}
        />
      ) : !inCase ? (
        <section
          ref={homeRef}
          className="home"
          onPointerMove={(e) => {
            if (prefs.still || !homeRef.current) return
            const rect = homeRef.current.getBoundingClientRect()
            if (!rect.width || !rect.height) return
            const nx = (e.clientX - rect.left) / rect.width - 0.5
            const ny = (e.clientY - rect.top) / rect.height - 0.5
            homeRef.current.style.setProperty('--px', `${(-nx * 14).toFixed(1)}px`)
            homeRef.current.style.setProperty('--py', `${(-ny * 8).toFixed(1)}px`)
          }}
          onPointerLeave={() => {
            homeRef.current?.style.setProperty('--px', '0px')
            homeRef.current?.style.setProperty('--py', '0px')
          }}
        >
          <NoirRain disabled={prefs.still || !!panel} />
          <div className="noir-glow" aria-hidden="true" />
          <header className="row topbar">
            <div className="season">
              <i className="slashes" />
              <div className="season-copy">
                <b>Season 01</b>
                <span aria-hidden="true" />
                <em className="season-sub">After Dark</em>
              </div>
            </div>
            {controls}
          </header>
          <div className="menu">
            <Title />
            <div className="home-guide" aria-label="How a case works">
              <span>
                <b>1</b> Search scenes
              </span>
              <span>
                <b>2</b> Compare clues &amp; talk
              </span>
              <span>
                <b>3</b> Name the culprit
              </span>
            </div>
            <button className="primary menu-start" onClick={resume}>
              <Play fill="currentColor" size={19} />
              {file ? 'Continue' : 'Start investigation'}
              <ChevronRight className="ml-auto" size={21} />
            </button>
            <div className="links">
              <button onClick={() => openPanel('files')}>
                <FolderOpen />
                Case files
              </button>
              <i />
              <button onClick={() => openPanel('help')}>
                <CircleHelp />
                How to play
              </button>
            </div>
            <button
              type="button"
              className="daily-menu-btn"
              onClick={() => {
                pushGuard('daily')
                setDailyOpen(true)
                setPanel(null)
              }}
            >
              <span className="flex items-center gap-2">
                <Calendar size={16} />
                Daily Dispatch #{todayDispatch.dispatchNumber}
              </span>
              <small>
                {todayDailyRecord
                  ? `${todayDailyRecord.medal.toUpperCase()} · ${dailyHistory.streak}d`
                  : todayDispatch.scene.district}
              </small>
            </button>
          </div>
          <footer className="row home-foot">
            <span className="place">
              <MapPin size={16} /> Quiapo, Manila
            </span>
            <span className="guest">
              <i />
              {file ? (
                <>
                  Det. {file.name} ·{' '}
                  <span className="rank-pill-foot">
                    {careerRank(seasonMasteryStars(file, case2, case3, case4)).title}
                  </span>
                </>
              ) : (
                'Guest'
              )}{' '}
              · {persistent ? 'Local save' : 'Session only'}
            </span>
          </footer>
        </section>
      ) : activeCase === 'tondo' && case4 ? (
        <>
          {searching ? (
            <TondoSearch
              file={case4}
              write={writeCase4}
              prefs={prefs}
              paused={!!panel}
              pause={() => openPanel('pause')}
            />
          ) : (
            <section key={'c4-' + case4.stage} className="case-view case-tondo">
              <img
                className="case-backdrop"
                src={case4.stage === 'ending' ? './art/tondoend.webp' : './art/piergate.webp'}
                alt=""
                aria-hidden="true"
              />
              <header className="row bar">
                <button className="quiet" onClick={toHome}>
                  <ArrowLeft /> Main menu
                </button>
                <div className="flex gap-3 items-center">
                  <button
                    className="icon"
                    aria-label="Field notes"
                    title="Detective’s Field Notes"
                    onClick={() => openPanel('notes')}
                  >
                    <NotebookPen />
                  </button>
                  {file && (
                    <button
                      className="icon"
                      aria-label="Profile and medals"
                      title="Profile and medals"
                      onClick={() => {
                        setProfileInitialTab('quiapo')
                        openPanel('medals')
                      }}
                    >
                      <Award />
                    </button>
                  )}
                  <span className="stars">
                    <Star />
                    {tondoStars(case4)}
                  </span>
                  <button className="icon" aria-label="Pause" onClick={() => openPanel('pause')}>
                    <Pause />
                  </button>
                </div>
              </header>
              <TondoCase
                file={case4}
                write={writeCase4}
                prefs={prefs}
                togglePref={toggle}
                onOpenSyndicate={
                  file
                    ? () => {
                        setProfileInitialTab('syndicate')
                        openPanel('medals')
                      }
                    : undefined
                }
                paused={!!panel}
              />
            </section>
          )}
        </>
      ) : activeCase === 'intramuros' && case3 ? (
        <>
          {searching ? (
            <IntramurosSearch
              file={case3}
              write={writeCase3}
              prefs={prefs}
              paused={!!panel}
              pause={() => openPanel('pause')}
            />
          ) : (
            <section key={'c3-' + case3.stage} className="case-view case-intramuros">
              <img
                className="case-backdrop"
                src={case3.stage === 'ending' ? './art/intramurosend.webp' : './art/records.webp'}
                alt=""
                aria-hidden="true"
              />
              <header className="row bar">
                <button className="quiet" onClick={toHome}>
                  <ArrowLeft /> Main menu
                </button>
                <div className="flex gap-3 items-center">
                  <button
                    className="icon"
                    aria-label="Field notes"
                    title="Detective’s Field Notes"
                    onClick={() => openPanel('notes')}
                  >
                    <NotebookPen />
                  </button>
                  {file && (
                    <button
                      className="icon"
                      aria-label="Profile and medals"
                      title="Profile and medals"
                      onClick={() => openPanel('medals')}
                    >
                      <Award />
                    </button>
                  )}
                  <span className="stars">
                    <Star />
                    {intramurosStars(case3)}
                  </span>
                  <button className="icon" aria-label="Pause" onClick={() => openPanel('pause')}>
                    <Pause />
                  </button>
                </div>
              </header>
              <IntramurosCase
                file={case3}
                write={writeCase3}
                prefs={prefs}
                togglePref={toggle}
                onOpenCase4={() => openCase('tondo')}
                paused={!!panel}
              />
            </section>
          )}
        </>
      ) : activeCase === 'binondo' && case2 ? (
        <>
          {searching ? (
            <BinondoSearch
              file={case2}
              write={writeCase2}
              prefs={prefs}
              paused={!!panel}
              pause={() => openPanel('pause')}
            />
          ) : (
            <section key={'c2-' + case2.stage} className="case-view case-binondo">
              <img
                className="case-backdrop"
                src={case2.stage === 'ending' ? './art/binondoend.webp' : './art/storefront.webp'}
                alt=""
                aria-hidden="true"
              />
              <header className="row bar">
                <button className="quiet" onClick={toHome}>
                  <ArrowLeft /> Main menu
                </button>
                <div className="flex gap-3 items-center">
                  <button
                    className="icon"
                    aria-label="Field notes"
                    title="Detective’s Field Notes"
                    onClick={() => openPanel('notes')}
                  >
                    <NotebookPen />
                  </button>
                  {file && (
                    <button
                      className="icon"
                      aria-label="Profile and medals"
                      title="Profile and medals"
                      onClick={() => openPanel('medals')}
                    >
                      <Award />
                    </button>
                  )}
                  <span className="stars">
                    <Star />
                    {binondoStars(case2)}
                  </span>
                  <button className="icon" aria-label="Pause" onClick={() => openPanel('pause')}>
                    <Pause />
                  </button>
                </div>
              </header>
              <BinondoCase
                file={case2}
                write={writeCase2}
                prefs={prefs}
                togglePref={toggle}
                onOpenCase3={() => openCase('intramuros')}
                paused={!!panel}
              />
            </section>
          )}
        </>
      ) : file ? (
        <>
          {searching ? (
            <SearchScene
              file={file}
              write={write}
              prefs={prefs}
              paused={!!panel}
              pause={() => openPanel('pause')}
            />
          ) : (
            <section key={file.stage} className="case-view">
              <img
                className="case-backdrop"
                src={file.stage === 'ending' ? './art/ending.webp' : './art/quiapo.webp'}
                alt=""
                aria-hidden="true"
              />
              <header className="row bar">
                <button className="quiet" onClick={toHome}>
                  <ArrowLeft /> Main menu
                </button>
                <div className="flex gap-3 items-center">
                  <button
                    className="icon"
                    aria-label="Field notes"
                    title="Detective’s Field Notes"
                    onClick={() => openPanel('notes')}
                  >
                    <NotebookPen />
                  </button>
                  <button
                    className="icon"
                    aria-label="Profile and medals"
                    title="Profile and medals"
                    onClick={() => openPanel('medals')}
                  >
                    <Award />
                  </button>
                  <span className="stars">
                    <Star />
                    {stars(file)}
                  </span>
                  <button className="icon" aria-label="Pause" onClick={() => openPanel('pause')}>
                    <Pause />
                  </button>
                </div>
              </header>
              <CaseDesk
                file={file}
                write={write}
                prefs={prefs}
                togglePref={toggle}
                home={toHome}
                onOpenCase2={() => openCase('binondo')}
                paused={!!panel}
              />
            </section>
          )}
        </>
      ) : null}
      {panel === 'profile' && (
        <Sheet title="Detective profile" close={dismiss}>
          <div className="partner-preview">
            <img src="./art/lia.webp" alt="Detective Lia Dizon in Quiapo" />
            <div>
              <small className="label">Assigned partnership</small>
              <strong>
                Det. {draftName.trim() || 'Cruz'} &amp; Det. Lia Dizon
              </strong>
              <span>
                {detectivePortraits[draftPortrait].division} · Badge{' '}
                {detectivePortraits[draftPortrait].badge}
              </span>
            </div>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              const name = String(new FormData(e.currentTarget).get('name') || '')
              if (pendingCase === 'tondo') {
                writeCase4(startTondo(name, tondoSceneFirst('piergate'), draftPortrait))
                setActiveCase('tondo')
              } else if (pendingCase === 'intramuros') {
                writeCase3(
                  startIntramuros(name, intramurosSceneFirst('records'), draftPortrait),
                )
                setActiveCase('intramuros')
              } else if (pendingCase === 'binondo') {
                writeCase2(startBinondo(name, binondoSceneFirst('storefront'), draftPortrait))
                setActiveCase('binondo')
              } else {
                write(start(name, draftPortrait))
                setActiveCase('quiapo')
              }
              pushGuard('case')
              dismiss()
              setHome(false)
            }}
          >
            <label className="label" htmlFor="name">
              Detective’s surname
            </label>
            <input
              id="name"
              name="name"
              autoComplete="off"
              maxLength={24}
              placeholder="Cruz"
              value={draftName}
              onChange={(e) => setDraftName(e.target.value)}
            />
            <fieldset className="portrait-picker">
              <legend className="label">Detective badge</legend>
              <div className="portrait-grid" role="radiogroup" aria-label="Detective badge">
                {portraitIds.map((id) => {
                  const info = detectivePortraits[id]
                  const active = draftPortrait === id
                  return (
                    <button
                      type="button"
                      role="radio"
                      aria-checked={active}
                      key={id}
                      className={'portrait-option' + (active ? ' active' : '')}
                      onClick={() => setDraftPortrait(id)}
                    >
                      <Shield size={18} />
                      <strong>{info.badge}</strong>
                      <small>{info.label}</small>
                    </button>
                  )
                })}
              </div>
            </fieldset>
            <p className="fine">
              {persistent
                ? 'Your progress saves in this browser.'
                : 'Storage is unavailable. Progress will last until you reload.'}
            </p>
            <button className="primary">
              {pendingCase === 'tondo'
                ? 'Open case 04'
                : pendingCase === 'intramuros'
                  ? 'Open case 03'
                  : pendingCase === 'binondo'
                    ? 'Open case 02'
                    : 'Open case 01'}{' '}
              <ArrowRight />
            </button>
          </form>
        </Sheet>
      )}
      {panel === 'notes' && (
        <Sheet title="Detective’s field notes" close={() => setPanel(null)}>
          <FieldNotes caseId={activeCase} case1={file} case2={case2} case3={case3} case4={case4} />
          <button className="primary mt-4" onClick={() => setPanel(null)}>
            Close notebook
          </button>
        </Sheet>
      )}
      {panel === 'medals' && file && (
        <Sheet
          title="Detective record &amp; medals"
          wide
          close={() => {
            setProfileInitialTab('quiapo')
            setPanel(null)
          }}
        >
          <ProfileView
            file={file}
            case2={case2}
            case3={case3}
            case4={case4}
            initialTab={profileInitialTab}
            persistent={persistent}
            onOpenAccount={() => {
              setProfileInitialTab('quiapo')
              setPanel('account')
            }}
            onLaunchReplay={launchArchiveReplay}
            onUpdateProfile={updateDetectiveIdentity}
          />
          <button
            className="primary mt-4"
            onClick={() => {
              setProfileInitialTab('quiapo')
              setPanel(null)
            }}
          >
            Done
          </button>
        </Sheet>
      )}
      {panel === 'account' && (
        <Sheet title="Account &amp; save sync" wide close={() => setPanel(null)}>
          <AccountPanel session={cloudSession} onSession={setCloudSession} />
          <button className="quiet mt-3" onClick={() => setPanel(null)}>
            Done
          </button>
        </Sheet>
      )}
      {panel === 'files' && (
        <Sheet title="Manila districts &amp; cases" wide close={dismiss}>
          <DistrictMap
            file={file}
            case2={case2}
            case3={case3}
            case4={case4}
            onOpenCase={openCase}
          />
          {(file || case2 || case3 || case4) && (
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
              writeCase2(null)
              writeCase3(null)
              writeCase4(null)
              setActiveCase('quiapo')
              setPendingCase('quiapo')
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
      {panel === 'abandon' && (file || case2 || case3 || case4) && (
        <Sheet title="Leave current search?" close={() => setPanel('pause')}>
          <p>
            Leaving mid-round ends this search attempt and returns to the investigation board
            without scoring this run.
          </p>
          <button
            className="primary"
            onClick={() => {
              if (activeCase === 'tondo' && case4) {
                writeCase4(abandonTondoSearch(case4))
              } else if (activeCase === 'intramuros' && case3) {
                writeCase3(abandonIntramurosSearch(case3))
              } else if (activeCase === 'binondo' && case2) {
                writeCase2(abandonBinondoSearch(case2))
              } else if (file) {
                write(abandonSearch(file))
              }
              setPanel(null)
            }}
          >
            Return to case board
          </button>
          <button className="quiet" onClick={() => setPanel(null)}>
            Continue searching
          </button>
        </Sheet>
      )}
      {panel === 'shortcuts' && (
        <Sheet title="Keyboard shortcuts" wide close={() => setPanel(null)}>
          <ShortcutSheet />
          <button className="primary mt-4" onClick={() => setPanel(null)}>
            <Check />
            Got it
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
          {booleanSettings.map(([k, label]) => (
            <button
              role="switch"
              aria-checked={prefs[k]}
              key={k}
              className="switch row"
              onClick={() => toggle(k)}
            >
              {label}
              <i />
            </button>
          ))}
          <div className="volume-sliders">
            <label className="slider-row">
              <span>
                Music &amp; ambience <b>{Math.round(prefs.musicVolume * 100)}%</b>
              </span>
              <input
                type="range"
                min={0}
                max={100}
                aria-label="Music and ambience volume"
                value={Math.round(prefs.musicVolume * 100)}
                onChange={(e) => setVolume('musicVolume', Number(e.target.value) / 100)}
              />
            </label>
            <label className="slider-row">
              <span>
                Sound effects volume <b>{Math.round(prefs.sfxVolume * 100)}%</b>
              </span>
              <input
                type="range"
                min={0}
                max={100}
                aria-label="Effects volume"
                value={Math.round(prefs.sfxVolume * 100)}
                onChange={(e) => setVolume('sfxVolume', Number(e.target.value) / 100)}
              />
            </label>
          </div>
          <div className="settings-extras">
            <button
              type="button"
              className="choice row"
              onClick={() => setPanel('shortcuts')}
            >
              <span>
                <Keyboard size={16} /> Keyboard shortcuts (?)
              </span>
              <ChevronRight size={16} />
            </button>
            {document.fullscreenEnabled && (
              <button
                type="button"
                className="choice row"
                onClick={toggleFull}
              >
                <span>
                  {full ? <Minimize size={16} /> : <Maximize size={16} />}{' '}
                  {full ? 'Exit full screen' : 'Full screen'}
                </span>
                <ChevronRight size={16} />
              </button>
            )}
          </div>
          <p className="fine">
            Dialogue stays in Taglish. Translations appear below each line. Reduced gore softens
            clinical details while keeping every clue searchable.
          </p>
          <button className="primary" onClick={dismiss}>
            Done
          </button>
        </Sheet>
      )}
      {panel === 'pause' && (
        <Sheet title="Paused" close={dismiss}>
          <p>
            {activeCase === 'tondo'
              ? 'Case 04 · Huling Pantalan'
              : activeCase === 'intramuros'
                ? 'Case 03 · Selyo ng Lungsod'
                : activeCase === 'binondo'
                  ? 'Case 02 · Kambal na Tala'
                  : 'Case 01 · Huling Biyahe'}
          </p>
          <button className="primary" onClick={dismiss}>
            <Play />
            Resume
          </button>
          {searching &&
            ((activeCase === 'quiapo' && file && file.score > 0) ||
              (activeCase === 'binondo' && case2 && binondoScoreFor(case2, 'storefront') > 0) ||
              (activeCase === 'intramuros' &&
                case3 &&
                intramurosScoreFor(case3, 'records') > 0) ||
              (activeCase === 'tondo' && case4 && tondoScoreFor(case4, 'piergate') > 0)) && (
              <button className="quiet" onClick={() => setPanel('abandon')}>
                <FolderOpen />
                Leave to case board
              </button>
            )}
          <button className="quiet" onClick={() => setPanel('settings')}>
            <Settings />
            Settings
          </button>
          <button className="quiet" onClick={() => setPanel('shortcuts')}>
            <Keyboard />
            Keyboard shortcuts (?)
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
      {prefs.audioCues && activeAmbience !== 'silent' && (
        <div className="audio-cue" role="status" aria-live="polite">
          <span>Audio · {ambienceCues[activeAmbience]}</span>
        </div>
      )}
      {error && (
        <div role="alert" className="notice">
          {error}
        </div>
      )}
    </main>
  )
}

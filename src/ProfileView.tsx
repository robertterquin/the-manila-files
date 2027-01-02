import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { Award, Check, Cloud, Lock, Medal, Pencil, Shield, Star } from 'lucide-react'
import {
  bonusMastery,
  bonusMeta,
  commendations,
  maxMasteryStars,
  type BonusId,
} from './case/bonus'
import {
  binondoBonusMeta,
  binondoCommendations,
  binondoMaxMasteryStars,
} from './case/binondoBonus'
import {
  binondoBonusScoreFor,
  binondoEarnedStars,
  binondoSceneNames,
  binondoScoreFor,
  binondoStars,
  type BinondoScene,
  type BinondoState,
} from './case/binondo'
import {
  intramurosBonusMeta,
  intramurosCommendations,
  intramurosMaxMasteryStars,
} from './case/intramurosBonus'
import {
  intramurosBonusScoreFor,
  intramurosEarnedStars,
  intramurosSceneNames,
  intramurosScoreFor,
  intramurosStars,
  type IntramurosScene,
  type IntramurosState,
} from './case/intramuros'
import {
  tondoBonusMeta,
  tondoCommendations,
  tondoMaxMasteryStars,
} from './case/tondoBonus'
import {
  tondoBonusScoreFor,
  tondoEarnedStars,
  tondoSceneNames,
  tondoScoreFor,
  tondoStars,
  type TondoScene,
  type TondoState,
} from './case/tondo'
import { careerRankProgress } from './case/career'
import { detectivePortraits, portraitIds, type PortraitId } from './case/cast'
import { bonusScoreFor, earnedStars, scoreFor, stars, type FileState } from './case/investigation'
import { seasonMasteryStars, seasonMaxStars, type CaseId } from './case/season'
import { mastery } from './case/search'
import { sceneNames, type Scene } from './case/terminal'
import { CaseArchive } from './CaseArchive'
import { SyndicateBoard } from './SyndicateBoard'

const quiapoNineStages: readonly (
  | { kind: 'scene'; num: string; id: Scene }
  | { kind: 'bonus'; num: string; id: BonusId }
)[] = [
  { kind: 'scene', num: '01', id: 'terminal' },
  { kind: 'scene', num: '02', id: 'cab' },
  { kind: 'bonus', num: '03', id: 'differences' },
  { kind: 'scene', num: '04', id: 'counter' },
  { kind: 'scene', num: '05', id: 'shelf' },
  { kind: 'bonus', num: '06', id: 'reconstruction' },
  { kind: 'scene', num: '07', id: 'garage' },
  { kind: 'scene', num: '08', id: 'office' },
  { kind: 'bonus', num: '09', id: 'timeAttack' },
]

const binondoNineStages: readonly (
  | { kind: 'scene'; num: string; id: BinondoScene }
  | { kind: 'bonus'; num: string; id: BonusId }
)[] = [
  { kind: 'scene', num: '01', id: 'storefront' },
  { kind: 'scene', num: '02', id: 'stockroom' },
  { kind: 'bonus', num: '03', id: 'differences' },
  { kind: 'scene', num: '04', id: 'teahouse' },
  { kind: 'scene', num: '05', id: 'alley' },
  { kind: 'bonus', num: '06', id: 'reconstruction' },
  { kind: 'scene', num: '07', id: 'annex' },
  { kind: 'scene', num: '08', id: 'counting' },
  { kind: 'bonus', num: '09', id: 'timeAttack' },
]

const intramurosNineStages: readonly (
  | { kind: 'scene'; num: string; id: IntramurosScene }
  | { kind: 'bonus'; num: string; id: BonusId }
)[] = [
  { kind: 'scene', num: '01', id: 'records' },
  { kind: 'scene', num: '02', id: 'press' },
  { kind: 'bonus', num: '03', id: 'differences' },
  { kind: 'scene', num: '04', id: 'kapehan' },
  { kind: 'scene', num: '05', id: 'courtyard' },
  { kind: 'bonus', num: '06', id: 'reconstruction' },
  { kind: 'scene', num: '07', id: 'chambers' },
  { kind: 'scene', num: '08', id: 'vault' },
  { kind: 'bonus', num: '09', id: 'timeAttack' },
]

const tondoNineStages: readonly (
  | { kind: 'scene'; num: string; id: TondoScene }
  | { kind: 'bonus'; num: string; id: BonusId }
)[] = [
  { kind: 'scene', num: '01', id: 'piergate' },
  { kind: 'scene', num: '02', id: 'warehouse' },
  { kind: 'bonus', num: '03', id: 'differences' },
  { kind: 'scene', num: '04', id: 'carenderia' },
  { kind: 'scene', num: '05', id: 'dockyard' },
  { kind: 'bonus', num: '06', id: 'reconstruction' },
  { kind: 'scene', num: '07', id: 'brokerage' },
  { kind: 'scene', num: '08', id: 'berth' },
  { kind: 'bonus', num: '09', id: 'timeAttack' },
]

type ProfileTab = 'quiapo' | 'binondo' | 'intramuros' | 'tondo' | 'syndicate' | 'archive'

export function ProfileView({
  file,
  case2 = null,
  case3 = null,
  case4 = null,
  initialTab = 'quiapo',
  persistent,
  onOpenAccount,
  onLaunchReplay,
  onUpdateProfile,
}: {
  file: FileState | null
  case2?: BinondoState | null
  case3?: IntramurosState | null
  case4?: TondoState | null
  initialTab?: ProfileTab
  persistent: boolean
  onOpenAccount?: () => void
  onLaunchReplay?: (caseId: CaseId, scene: string) => void
  onUpdateProfile?: (name: string, portrait: PortraitId) => void
}) {
  const donor = file ?? case2 ?? case3 ?? case4
  const detectiveName = donor?.name ?? 'Cruz'
  const detectivePortrait: PortraitId = donor?.portrait ?? 'det-1'
  const [tab, setTab] = useState<ProfileTab>(initialTab)
  const profileTabRefs = useRef<(HTMLButtonElement | null)[]>([])
  const [editing, setEditing] = useState(false)
  const [savedNotice, setSavedNotice] = useState(false)
  const [editName, setEditName] = useState(detectiveName)
  const [editPortrait, setEditPortrait] = useState<PortraitId>(detectivePortrait)
  useEffect(() => {
    if (!savedNotice) return
    const t = window.setTimeout(() => setSavedNotice(false), 2400)
    return () => window.clearTimeout(t)
  }, [savedNotice])
  const badge = detectivePortraits[detectivePortrait]
  const totalMastery = file ? earnedStars(file) : 0
  const case2Mastery = case2 ? binondoEarnedStars(case2) : 0
  const case3Mastery = case3 ? intramurosEarnedStars(case3) : 0
  const case4Mastery = case4 ? tondoEarnedStars(case4) : 0
  const unspent = file ? stars(file) : 0
  const careerStars = seasonMasteryStars(file, case2, case3, case4)
  const rank = careerRankProgress(careerStars)
  const headerStats =
    tab === 'binondo'
      ? {
          label: 'Case 02 Mastery',
          earned: case2Mastery,
          max: binondoMaxMasteryStars,
          avail: case2 ? binondoStars(case2) : 0,
        }
      : tab === 'intramuros'
        ? {
            label: 'Case 03 Mastery',
            earned: case3Mastery,
            max: intramurosMaxMasteryStars,
            avail: case3 ? intramurosStars(case3) : 0,
          }
        : tab === 'tondo'
          ? {
              label: 'Case 04 Mastery',
              earned: case4Mastery,
              max: tondoMaxMasteryStars,
              avail: case4 ? tondoStars(case4) : 0,
            }
          : tab === 'syndicate' || tab === 'archive'
            ? {
                label: 'Season Mastery',
                earned: careerStars,
                max: seasonMaxStars,
                avail:
                  unspent +
                  (case2 ? binondoStars(case2) : 0) +
                  (case3 ? intramurosStars(case3) : 0) +
                  (case4 ? tondoStars(case4) : 0),
              }
            : {
                label: 'Case 01 Mastery',
                earned: totalMastery,
                max: maxMasteryStars,
                avail: unspent,
              }

  return (
    <section className="profile-view" aria-label="Detective profile and commendations">
      <div className="profile-hero">
        <div className="profile-id">
          <span className="profile-badge">
            <Shield size={22} />
            <b>{badge.badge}</b>
          </span>
          <div>
            <div className="label">{badge.division}</div>
            <div className="profile-name-row">
              <h3>Det. {detectiveName}</h3>
              {onUpdateProfile && (
                <button
                  type="button"
                  className="profile-edit-btn"
                  aria-expanded={editing}
                  onClick={() => {
                    setEditName(detectiveName)
                    setEditPortrait(detectivePortrait)
                    setEditing((v) => !v)
                  }}
                >
                  <Pencil size={12} /> {editing ? 'Cancel' : 'Edit badge'}
                </button>
              )}
              {savedNotice && !editing && (
                <span className="profile-saved-pill" role="status">
                  <Check size={12} /> Saved
                </span>
              )}
            </div>
            <span>
              Partner: Det. Lia Dizon · {persistent ? 'Local guest save' : 'Session save'}
            </span>
          </div>
        </div>
        <div className="profile-totals">
          <div>
            <small className="label">{headerStats.label}</small>
            <strong>
              {headerStats.earned} / {headerStats.max} <Star size={16} />
            </strong>
          </div>
          <div>
            <small className="label">Available</small>
            <strong>
              {headerStats.avail} <Star size={16} />
            </strong>
          </div>
        </div>
      </div>

      {editing && onUpdateProfile && (
        <form
          className="profile-edit-panel"
          aria-label="Edit detective surname and badge"
          onSubmit={(e) => {
            e.preventDefault()
            onUpdateProfile(editName.trim().slice(0, 24) || 'Cruz', editPortrait)
            setEditing(false)
            setSavedNotice(true)
          }}
        >
          <div className="profile-edit-row">
            <label className="label" htmlFor="profile-surname">
              Detective’s surname
            </label>
            <input
              id="profile-surname"
              maxLength={24}
              placeholder="Cruz"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
            />
          </div>
          <fieldset className="portrait-picker">
            <legend className="label">Detective badge</legend>
            <div className="portrait-grid" role="radiogroup" aria-label="Detective badge">
              {portraitIds.map((id) => {
                const info = detectivePortraits[id]
                const active = editPortrait === id
                return (
                  <button
                    type="button"
                    role="radio"
                    aria-checked={active}
                    key={id}
                    className={'portrait-option' + (active ? ' active' : '')}
                    onClick={() => setEditPortrait(id)}
                  >
                    <Shield size={16} />
                    <strong>{info.badge}</strong>
                    <small>{info.label}</small>
                  </button>
                )
              })}
            </div>
          </fieldset>
          <div className="profile-edit-actions">
            <button type="submit" className="primary">
              Save detective badge
            </button>
          </div>
        </form>
      )}

      <section className="career-rank-card" aria-label="Detective Career Rank">
        <div className="career-rank-head">
          <span className="rank-emblem">
            <Medal size={18} />
            <b>{rank.current.code}</b>
          </span>
          <div>
            <div className="label">Detective Career Rank</div>
            <h4>{rank.current.title}</h4>
            <p>{rank.current.citation}</p>
          </div>
          <span className="rank-next">
            {rank.next
              ? `${rank.remaining} ★ to ${rank.next.title}`
              : 'Top Season 01 rank'}
          </span>
        </div>
        <div className="mastery-bar" aria-hidden="true">
          <i style={{ width: `${rank.pct}%` }} />
        </div>
      </section>

      <div className="route-chip">
        <span className="label">Season 01 career total</span>
        <span>
          {careerStars} / {seasonMaxStars} ★ (Case 01: {totalMastery}/45 · Case 02: {case2Mastery}
          /45 · Case 03: {case3Mastery}/45 · Case 04: {case4Mastery}/45)
        </span>
      </div>

      <div
        className="profile-tabs"
        role="tablist"
        aria-label="Detective record sections"
        onKeyDown={(e: KeyboardEvent<HTMLDivElement>) => {
          if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight' && e.key !== 'Home' && e.key !== 'End') {
            return
          }
          e.preventDefault()
          const ids = ['quiapo', 'binondo', 'intramuros', 'tondo', 'syndicate', 'archive'] as const
          const cur = ids.indexOf(tab)
          const nextIdx =
            e.key === 'Home'
              ? 0
              : e.key === 'End'
                ? ids.length - 1
                : e.key === 'ArrowRight'
                  ? (cur + 1) % ids.length
                  : (cur - 1 + ids.length) % ids.length
          setTab(ids[nextIdx])
          profileTabRefs.current[nextIdx]?.focus()
        }}
      >
        {(
          [
            ['quiapo', 'Case 01 · Quiapo'],
            ['binondo', 'Case 02 · Binondo'],
            ['intramuros', 'Case 03 · Intramuros'],
            ['tondo', 'Case 04 · Tondo'],
            ['syndicate', 'Syndicate Web'],
            ['archive', 'Case Archive'],
          ] as const
        ).map(([id, label], idx) => (
          <button
            ref={(el) => {
              profileTabRefs.current[idx] = el
            }}
            id={`profile-tab-${id}`}
            key={id}
            type="button"
            role="tab"
            tabIndex={tab === id ? 0 : -1}
            aria-selected={tab === id}
            aria-controls="profile-tabpanel"
            className={'profile-tab' + (tab === id ? ' active' : '')}
            onClick={() => setTab(id)}
          >
            {label}
          </button>
        ))}
      </div>

      <div
        id="profile-tabpanel"
        role="tabpanel"
        className="profile-view"
        aria-labelledby={`profile-tab-${tab}`}
      >

      {tab === 'quiapo' && (
        <>
          <section className="commendations" aria-label="Mastery commendations">
            <div className="label">Case 01 · Profile commendations</div>
            <div className="commend-grid">
              {commendations.map((c) => {
                const unlocked = totalMastery >= c.stars
                return (
                  <article key={c.stars} className={'commend-card' + (unlocked ? ' unlocked' : '')}>
                    <header className="row">
                      <Award size={18} />
                      <strong>{c.subtitle}</strong>
                      {unlocked ? <Check size={16} /> : <Lock size={15} />}
                    </header>
                    <h4>{c.title}</h4>
                    <p>{c.citation}</p>
                    {!unlocked && (
                      <small className="fine">
                        {c.stars - totalMastery} more mastery{' '}
                        {c.stars - totalMastery === 1 ? 'star' : 'stars'} needed
                      </small>
                    )}
                  </article>
                )
              })}
            </div>
          </section>

          <section className="stage-scores" aria-label="Best scores across nine stages">
            <div className="label">Case 01 · Nine-stage record</div>
            <ul className="score-list">
              {quiapoNineStages.map((entry) => {
                const title =
                  entry.kind === 'scene' ? sceneNames[entry.id] : bonusMeta[entry.id].title
                const total = file
                  ? entry.kind === 'scene'
                    ? scoreFor(file, entry.id)
                    : bonusScoreFor(file, entry.id)
                  : 0
                const best = file
                  ? entry.kind === 'scene'
                    ? entry.id === 'terminal'
                      ? file.best
                      : (file.sceneBest?.[entry.id] ?? 0)
                    : (file.bonusBest?.[entry.id] ?? 0)
                  : 0
                const earned = entry.kind === 'scene' ? mastery(total) : bonusMastery(total)
                return (
                  <li key={entry.num}>
                    <span className="score-num">{entry.num}</span>
                    <span className="score-name">
                      <strong>{title}</strong>
                      <small>
                        Best {best.toLocaleString('en-US')} · Total {total.toLocaleString('en-US')}
                      </small>
                    </span>
                    <span className="mini-stars" aria-label={earned + ' of 5 stars'}>
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star key={n} size={13} className={earned >= n ? 'lit' : ''} />
                      ))}
                    </span>
                  </li>
                )
              })}
            </ul>
          </section>
        </>
      )}

      {tab === 'binondo' && (
        <>
          <section className="commendations" aria-label="Case 02 mastery commendations">
            <div className="label">
              Case 02 · Binondo commendations ({case2Mastery} / {binondoMaxMasteryStars} ★)
            </div>
            <div className="commend-grid">
              {binondoCommendations.map((c) => {
                const unlocked = case2Mastery >= c.stars
                return (
                  <article key={c.stars} className={'commend-card' + (unlocked ? ' unlocked' : '')}>
                    <header className="row">
                      <Award size={18} />
                      <strong>{c.subtitle}</strong>
                      {unlocked ? <Check size={16} /> : <Lock size={15} />}
                    </header>
                    <h4>{c.title}</h4>
                    <p>{c.citation}</p>
                    {!unlocked && (
                      <small className="fine">
                        {c.stars - case2Mastery} more mastery{' '}
                        {c.stars - case2Mastery === 1 ? 'star' : 'stars'} needed
                      </small>
                    )}
                  </article>
                )
              })}
            </div>
          </section>

          <section className="stage-scores" aria-label="Case 02 best scores across nine stages">
            <div className="label">Case 02 · Nine-stage record</div>
            <ul className="score-list">
              {binondoNineStages.map((entry) => {
                const title =
                  entry.kind === 'scene'
                    ? binondoSceneNames[entry.id]
                    : binondoBonusMeta[entry.id].title
                const total = !case2
                  ? 0
                  : entry.kind === 'scene'
                    ? binondoScoreFor(case2, entry.id)
                    : binondoBonusScoreFor(case2, entry.id)
                const best = !case2
                  ? 0
                  : entry.kind === 'scene'
                    ? (case2.sceneBest[entry.id] ?? 0)
                    : (case2.bonusBest?.[entry.id] ?? 0)
                const earned = entry.kind === 'scene' ? mastery(total) : bonusMastery(total)
                return (
                  <li key={entry.num}>
                    <span className="score-num">{entry.num}</span>
                    <span className="score-name">
                      <strong>{title}</strong>
                      <small>
                        Best {best.toLocaleString('en-US')} · Total {total.toLocaleString('en-US')}
                      </small>
                    </span>
                    <span className="mini-stars" aria-label={earned + ' of 5 stars'}>
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star key={n} size={13} className={earned >= n ? 'lit' : ''} />
                      ))}
                    </span>
                  </li>
                )
              })}
            </ul>
          </section>
        </>
      )}

      {tab === 'intramuros' && (
        <>
          <section className="commendations" aria-label="Case 03 mastery commendations">
            <div className="label">
              Case 03 · Intramuros commendations ({case3Mastery} / {intramurosMaxMasteryStars} ★)
            </div>
            <div className="commend-grid">
              {intramurosCommendations.map((c) => {
                const unlocked = case3Mastery >= c.stars
                return (
                  <article key={c.stars} className={'commend-card' + (unlocked ? ' unlocked' : '')}>
                    <header className="row">
                      <Award size={18} />
                      <strong>{c.subtitle}</strong>
                      {unlocked ? <Check size={16} /> : <Lock size={15} />}
                    </header>
                    <h4>{c.title}</h4>
                    <p>{c.citation}</p>
                    {!unlocked && (
                      <small className="fine">
                        {c.stars - case3Mastery} more mastery{' '}
                        {c.stars - case3Mastery === 1 ? 'star' : 'stars'} needed
                      </small>
                    )}
                  </article>
                )
              })}
            </div>
          </section>

          <section className="stage-scores" aria-label="Case 03 best scores across nine stages">
            <div className="label">Case 03 · Nine-stage record</div>
            <ul className="score-list">
              {intramurosNineStages.map((entry) => {
                const title =
                  entry.kind === 'scene'
                    ? intramurosSceneNames[entry.id]
                    : intramurosBonusMeta[entry.id].title
                const total = !case3
                  ? 0
                  : entry.kind === 'scene'
                    ? intramurosScoreFor(case3, entry.id)
                    : intramurosBonusScoreFor(case3, entry.id)
                const best = !case3
                  ? 0
                  : entry.kind === 'scene'
                    ? (case3.sceneBest[entry.id] ?? 0)
                    : (case3.bonusBest?.[entry.id] ?? 0)
                const earned = entry.kind === 'scene' ? mastery(total) : bonusMastery(total)
                return (
                  <li key={entry.num}>
                    <span className="score-num">{entry.num}</span>
                    <span className="score-name">
                      <strong>{title}</strong>
                      <small>
                        Best {best.toLocaleString('en-US')} · Total {total.toLocaleString('en-US')}
                      </small>
                    </span>
                    <span className="mini-stars" aria-label={earned + ' of 5 stars'}>
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star key={n} size={13} className={earned >= n ? 'lit' : ''} />
                      ))}
                    </span>
                  </li>
                )
              })}
            </ul>
          </section>
        </>
      )}

      {tab === 'tondo' && (
        <>
          <section className="commendations" aria-label="Case 04 mastery commendations">
            <div className="label">
              Case 04 · Tondo commendations ({case4Mastery} / {tondoMaxMasteryStars} ★)
            </div>
            <div className="commend-grid">
              {tondoCommendations.map((c) => {
                const unlocked = case4Mastery >= c.stars
                return (
                  <article key={c.stars} className={'commend-card' + (unlocked ? ' unlocked' : '')}>
                    <header className="row">
                      <Award size={18} />
                      <strong>{c.subtitle}</strong>
                      {unlocked ? <Check size={16} /> : <Lock size={15} />}
                    </header>
                    <h4>{c.title}</h4>
                    <p>{c.citation}</p>
                    {!unlocked && (
                      <small className="fine">
                        {c.stars - case4Mastery} more mastery{' '}
                        {c.stars - case4Mastery === 1 ? 'star' : 'stars'} needed
                      </small>
                    )}
                  </article>
                )
              })}
            </div>
          </section>

          <section className="stage-scores" aria-label="Case 04 best scores across nine stages">
            <div className="label">Case 04 · Nine-stage record</div>
            <ul className="score-list">
              {tondoNineStages.map((entry) => {
                const title =
                  entry.kind === 'scene'
                    ? tondoSceneNames[entry.id]
                    : tondoBonusMeta[entry.id].title
                const total = !case4
                  ? 0
                  : entry.kind === 'scene'
                    ? tondoScoreFor(case4, entry.id)
                    : tondoBonusScoreFor(case4, entry.id)
                const best = !case4
                  ? 0
                  : entry.kind === 'scene'
                    ? (case4.sceneBest[entry.id] ?? 0)
                    : (case4.bonusBest?.[entry.id] ?? 0)
                const earned = entry.kind === 'scene' ? mastery(total) : bonusMastery(total)
                return (
                  <li key={entry.num}>
                    <span className="score-num">{entry.num}</span>
                    <span className="score-name">
                      <strong>{title}</strong>
                      <small>
                        Best {best.toLocaleString('en-US')} · Total {total.toLocaleString('en-US')}
                      </small>
                    </span>
                    <span className="mini-stars" aria-label={earned + ' of 5 stars'}>
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star key={n} size={13} className={earned >= n ? 'lit' : ''} />
                      ))}
                    </span>
                  </li>
                )
              })}
            </ul>
          </section>
        </>
      )}

      {tab === 'syndicate' && (
        <SyndicateBoard file={file} case2={case2} case3={case3} case4={case4} />
      )}

      {tab === 'archive' && (
        <CaseArchive
          file={file}
          case2={case2}
          case3={case3}
          case4={case4}
          onLaunchReplay={onLaunchReplay}
        />
      )}
      </div>

      {onOpenAccount && (
        <button type="button" className="choice row" onClick={onOpenAccount}>
          <span>Manage save backups &amp; optional cloud sync</span>
          <Cloud size={16} />
        </button>
      )}
    </section>
  )
}

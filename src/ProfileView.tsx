import { Award, Check, Cloud, Lock, Shield, Star } from 'lucide-react'
import {
  bonusMastery,
  bonusMeta,
  commendations,
  maxMasteryStars,
  type BonusId,
} from './case/bonus'
import { detectivePortraits } from './case/cast'
import { bonusScoreFor, earnedStars, scoreFor, stars, type FileState } from './case/investigation'
import { binondoEarnedStars, type BinondoState } from './case/binondo'
import { seasonMasteryStars, seasonMaxStars } from './case/season'
import { mastery } from './case/search'
import { sceneNames, type Scene } from './case/terminal'

const nineStages: readonly (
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

export function ProfileView({
  file,
  case2 = null,
  persistent,
  onOpenAccount,
}: {
  file: FileState
  case2?: BinondoState | null
  persistent: boolean
  onOpenAccount?: () => void
}) {
  const badge = detectivePortraits[file.portrait ?? 'det-1']
  const totalMastery = earnedStars(file)
  const unspent = stars(file)
  const careerStars = seasonMasteryStars(file, case2)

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
            <h3>Det. {file.name}</h3>
            <span>
              Partner: Det. Lia Dizon · {persistent ? 'Local guest save' : 'Session save'}
            </span>
          </div>
        </div>
        <div className="profile-totals">
          <div>
            <small className="label">Mastery</small>
            <strong>
              {totalMastery} / {maxMasteryStars} <Star size={16} />
            </strong>
          </div>
          <div>
            <small className="label">Available</small>
            <strong>
              {unspent} <Star size={16} />
            </strong>
          </div>
        </div>
      </div>

      <div className="mastery-bar" aria-hidden="true">
        <i style={{ width: `${Math.min(100, (totalMastery / maxMasteryStars) * 100)}%` }} />
      </div>

      <div className="route-chip">
        <span className="label">Season 01 career total</span>
        <span>
          {careerStars} / {seasonMaxStars} ★ (Case 01: {totalMastery}/45 · Case 02:{' '}
          {case2 ? binondoEarnedStars(case2) : 0}/45)
        </span>
      </div>

      <section className="commendations" aria-label="Mastery commendations">
        <div className="label">Profile commendations</div>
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
                    {c.stars - totalMastery} more mastery {c.stars - totalMastery === 1 ? 'star' : 'stars'} needed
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
          {nineStages.map((entry) => {
            const title =
              entry.kind === 'scene' ? sceneNames[entry.id] : bonusMeta[entry.id].title
            const total =
              entry.kind === 'scene' ? scoreFor(file, entry.id) : bonusScoreFor(file, entry.id)
            const best =
              entry.kind === 'scene'
                ? entry.id === 'terminal'
                  ? file.best
                  : (file.sceneBest?.[entry.id] ?? 0)
                : (file.bonusBest?.[entry.id] ?? 0)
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

      {onOpenAccount && (
        <button type="button" className="choice row" onClick={onOpenAccount}>
          <span>Manage save backups &amp; optional cloud sync</span>
          <Cloud size={16} />
        </button>
      )}
    </section>
  )
}

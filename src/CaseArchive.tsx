import { useState } from 'react'
import { Award, Check, Lock, RefreshCw } from 'lucide-react'
import {
  binondoPhotos,
  binondoSceneNames,
  binondoScenes,
  binondoScoreFor,
  type BinondoScene,
  type BinondoState,
} from './case/binondo'
import {
  intramurosPhotos,
  intramurosSceneNames,
  intramurosScenes,
  intramurosScoreFor,
  type IntramurosScene,
  type IntramurosState,
} from './case/intramuros'
import {
  tondoPhotos,
  tondoSceneNames,
  tondoScenes,
  tondoScoreFor,
  type TondoScene,
  type TondoState,
} from './case/tondo'
import {
  challengeIds,
  challengeKey,
  challengeMeta,
  countChallengeRibbons,
  loadChallenges,
} from './case/career'
import { scoreFor, type FileState } from './case/investigation'
import type { CaseId } from './case/season'
import { photos, sceneNames, scenes, type Scene } from './case/terminal'

type ArchiveFilter = 'all' | 'quiapo' | 'binondo' | 'intramuros' | 'tondo'

type SceneEntry = {
  caseId: CaseId
  caseLabel: string
  scene: Scene | BinondoScene | IntramurosScene | TondoScene
  name: string
  photo: string
  cleared: boolean
}

export function CaseArchive({
  file,
  case2,
  case3,
  case4,
  onLaunchReplay,
}: {
  file: FileState | null
  case2?: BinondoState | null
  case3?: IntramurosState | null
  case4?: TondoState | null
  onLaunchReplay?: (caseId: CaseId, scene: string) => void
}) {
  const [filter, setFilter] = useState<ArchiveFilter>('all')
  const challenges = loadChallenges()
  const totals = countChallengeRibbons(challenges)

  const entries: SceneEntry[] = [
    ...scenes.map((scene) => ({
      caseId: 'quiapo' as const,
      caseLabel: 'Case 01 · Quiapo',
      scene,
      name: sceneNames[scene],
      photo: photos[scene],
      cleared: file ? scoreFor(file, scene) > 0 : false,
    })),
    ...binondoScenes.map((scene) => ({
      caseId: 'binondo' as const,
      caseLabel: 'Case 02 · Binondo',
      scene,
      name: binondoSceneNames[scene],
      photo: binondoPhotos[scene],
      cleared: case2 ? binondoScoreFor(case2, scene) > 0 : false,
    })),
    ...intramurosScenes.map((scene) => ({
      caseId: 'intramuros' as const,
      caseLabel: 'Case 03 · Intramuros',
      scene,
      name: intramurosSceneNames[scene],
      photo: intramurosPhotos[scene],
      cleared: case3 ? intramurosScoreFor(case3, scene) > 0 : false,
    })),
    ...tondoScenes.map((scene) => ({
      caseId: 'tondo' as const,
      caseLabel: 'Case 04 · Tondo',
      scene,
      name: tondoSceneNames[scene],
      photo: tondoPhotos[scene],
      cleared: case4 ? tondoScoreFor(case4, scene) > 0 : false,
    })),
  ]

  const shown = filter === 'all' ? entries : entries.filter((e) => e.caseId === filter)

  return (
    <section className="archive-view" aria-label="Manila Case Archive and Replay Challenges">
      <div className="archive-head">
        <div>
          <div className="label">Manila Case Archive · Replay Challenges</div>
          <h4>
            <Award size={16} /> {totals.earned} / {totals.total} ribbons earned
          </h4>
        </div>
        <div className="filter-bar" role="group" aria-label="Filter archive by case">
          {(
            [
              ['all', 'All (24)'],
              ['quiapo', 'Case 01'],
              ['binondo', 'Case 02'],
              ['intramuros', 'Case 03'],
              ['tondo', 'Case 04'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={'filter-chip' + (filter === id ? ' active' : '')}
              aria-pressed={filter === id}
              onClick={() => setFilter(id)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <ul className="archive-legend" aria-label="Challenge ribbon rules">
        {challengeIds.map((id) => (
          <li key={id}>
            <strong>{challengeMeta[id].label}</strong>
            <span>{challengeMeta[id].rule}</span>
          </li>
        ))}
      </ul>

      <ul className="archive-list">
        {shown.map((entry) => {
          const key = challengeKey(entry.caseId, entry.scene)
          const earned = challenges[key] ?? []
          return (
            <li key={key} className={'archive-row' + (entry.cleared ? '' : ' is-locked')}>
              <img src={entry.photo} alt="" loading="lazy" />
              <div className="archive-info">
                <small className="label">{entry.caseLabel}</small>
                <strong>{entry.name}</strong>
                <div className="archive-ribbons">
                  {challengeIds.map((cid) => {
                    const ok = earned.includes(cid)
                    return (
                      <span
                        key={cid}
                        className={'ribbon-chip' + (ok ? ' earned' : '')}
                        title={challengeMeta[cid].rule}
                      >
                        {ok ? <Check size={11} /> : null}
                        {challengeMeta[cid].label}
                      </span>
                    )
                  })}
                </div>
              </div>
              {onLaunchReplay && (
                <button
                  type="button"
                  className="archive-launch"
                  disabled={!entry.cleared}
                  aria-label={
                    entry.cleared
                      ? 'Replay challenge ' + entry.name
                      : entry.name + ' locked until cleared'
                  }
                  onClick={() => onLaunchReplay(entry.caseId, entry.scene)}
                >
                  {entry.cleared ? (
                    <>
                      <RefreshCw size={13} /> Replay
                    </>
                  ) : (
                    <>
                      <Lock size={13} /> Locked
                    </>
                  )}
                </button>
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}

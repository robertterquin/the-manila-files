import { useState } from 'react'
import { Check, ChevronRight, Lock, MapPin, Star } from 'lucide-react'
import { binondoEarnedStars, type BinondoState } from './case/binondo'
import { districts } from './case/cast'
import { intramurosEarnedStars, type IntramurosState } from './case/intramuros'
import { earnedStars, type FileState } from './case/investigation'
import type { CaseId } from './case/season'
import { tondoEarnedStars, type TondoState } from './case/tondo'

type DistrictId = (typeof districts)[number]['id']
type PinCoord = { x: number; y: number; tag: string }

const districtCoords: Record<DistrictId, PinCoord> = {
  tondo: { x: 21, y: 20, tag: 'Pier 14' },
  binondo: { x: 49, y: 44, tag: 'Estero' },
  quiapo: { x: 77, y: 44, tag: 'Plaza Miranda' },
  intramuros: { x: 48, y: 76, tag: 'Walled City' },
}

const casePhotos: Record<CaseId, string> = {
  quiapo: './art/terminal.webp',
  binondo: './art/storefront.webp',
  intramuros: './art/records.webp',
  tondo: './art/piergate.webp',
}

const caseHeadings: Record<CaseId, string> = {
  quiapo: 'Quiapo · Huling Biyahe',
  binondo: 'Binondo · Kambal na Tala',
  intramuros: 'Intramuros · Selyo ng Lungsod',
  tondo: 'Tondo · Huling Pantalan',
}

export function DistrictMap({
  file,
  case2,
  case3,
  case4 = null,
  onOpenCase,
}: {
  file: FileState | null
  case2: BinondoState | null
  case3: IntramurosState | null
  case4?: TondoState | null
  onOpenCase: (id: CaseId) => void
}) {
  const [focused, setFocused] = useState<DistrictId>('quiapo')

  const starsByCase: Record<CaseId, number> = {
    quiapo: file ? earnedStars(file) : 0,
    binondo: case2 ? binondoEarnedStars(case2) : 0,
    intramuros: case3 ? intramurosEarnedStars(case3) : 0,
    tondo: case4 ? tondoEarnedStars(case4) : 0,
  }

  const closedByCase: Record<CaseId, boolean> = {
    quiapo: !!(file?.closed || file?.stage === 'ending'),
    binondo: !!(case2?.closed || case2?.stage === 'ending'),
    intramuros: !!(case3?.closed || case3?.stage === 'ending'),
    tondo: !!(case4?.closed || case4?.stage === 'ending'),
  }

  const recommendedCase: CaseId | null = !closedByCase.quiapo
    ? 'quiapo'
    : !closedByCase.binondo
      ? 'binondo'
      : !closedByCase.intramuros
        ? 'intramuros'
        : !closedByCase.tondo
          ? 'tondo'
          : null

  function statusLine(id: CaseId) {
    if (id === 'tondo') {
      return closedByCase.tondo ? 'Season 01 closed' : case4 ? 'In progress' : 'Open case 04'
    }
    if (id === 'intramuros') {
      return closedByCase.intramuros ? 'Case closed' : case3 ? 'In progress' : 'Open case 03'
    }
    if (id === 'binondo') {
      return closedByCase.binondo ? 'Case closed' : case2 ? 'In progress' : 'Open case 02'
    }
    return closedByCase.quiapo
      ? 'Case closed'
      : file?.stage === 'report'
        ? 'Interview complete'
        : file
          ? 'In progress'
          : 'Open case'
  }

  return (
    <div className="district-map-wrap">
      <div className="manila-cartography" aria-label="Interactive Manila district map">
        <svg viewBox="0 0 420 220" className="manila-svg" aria-hidden="true">
          <defs>
            <linearGradient id="bayWater" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#0f1d24" />
              <stop offset="100%" stopColor="#172c36" />
            </linearGradient>
            <linearGradient id="pasigGlow" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#28505f" />
              <stop offset="100%" stopColor="#1f4353" />
            </linearGradient>
          </defs>

          {/* Manila Bay shoreline with North Harbor pier slips */}
          <path
            d="M 0 0 L 128 0 L 122 20 L 110 23 L 121 29 L 114 37 L 124 42 L 106 58 Q 98 90 96 122 Q 112 172 132 220 L 0 220 Z"
            fill="url(#bayWater)"
          />
          <path
            d="M 128 0 L 122 20 L 110 23 L 121 29 L 114 37 L 124 42 L 106 58 Q 98 90 96 122 Q 112 172 132 220"
            fill="none"
            stroke="#6aa5b8"
            strokeWidth="1.4"
            strokeDasharray="4 3"
            opacity="0.65"
          />
          {/* Bathymetry depth contours */}
          <path
            d="M 0 10 Q 66 26 92 86 T 102 220"
            fill="none"
            stroke="#4f8394"
            strokeOpacity="0.22"
            strokeWidth="1"
            strokeDasharray="3 4"
          />
          <path
            d="M 0 64 Q 48 80 70 130 T 74 220"
            fill="none"
            stroke="#4f8394"
            strokeOpacity="0.16"
            strokeWidth="1"
            strokeDasharray="2 5"
          />

          {/* Subtle Manila street grid */}
          <g stroke="#d4c39c" strokeOpacity="0.1" strokeWidth="1">
            <line x1="150" y1="15" x2="405" y2="15" />
            <line x1="140" y1="55" x2="405" y2="55" />
            <line x1="130" y1="95" x2="405" y2="95" />
            <line x1="135" y1="175" x2="405" y2="175" />
            <line x1="185" y1="0" x2="185" y2="220" />
            <line x1="255" y1="0" x2="255" y2="220" />
            <line x1="330" y1="0" x2="330" y2="220" />
          </g>

          {/* Intramuros historic walled polygon */}
          <polygon
            points="162,140 236,136 254,166 228,194 168,188 152,162"
            fill="#c99324"
            fillOpacity="0.13"
            stroke="#d4a030"
            strokeOpacity="0.65"
            strokeWidth="1.5"
          />

          {/* Arterial roads */}
          <g stroke="#b89f72" strokeOpacity="0.2" strokeWidth="1.2" fill="none">
            <path d="M 214 0 L 221 66 L 212 126" />
            <path d="M 312 0 L 301 62 L 324 120" />
            <path d="M 134 34 L 420 28" />
          </g>

          {/* Pasig River curve */}
          <path
            d="M 88 122 Q 154 114 212 126 T 346 116 Q 385 110 420 124"
            fill="none"
            stroke="url(#pasigGlow)"
            strokeWidth="16"
            strokeLinecap="round"
          />
          <path
            d="M 88 122 Q 154 114 212 126 T 346 116 Q 385 110 420 124"
            fill="none"
            stroke="#7fb7c9"
            strokeWidth="1.2"
            strokeDasharray="5 4"
            strokeOpacity="0.75"
          />
          {/* Historic Pasig bridges */}
          <g stroke="#c9b07e" strokeOpacity="0.55" strokeWidth="2.4">
            <line x1="218" y1="117" x2="220" y2="135" />
            <line x1="300" y1="114" x2="303" y2="130" />
          </g>
          {/* Compass rose */}
          <g transform="translate(388 32)" stroke="#cbb588" strokeOpacity="0.55" fill="none">
            <circle r="11" strokeWidth="1" />
            <path d="M0 -15 L0 15 M-15 0 L15 0" strokeWidth="1" />
            <polygon points="0,-11 2.4,-2 -2.4,-2" fill="#e6b949" stroke="none" />
            <text x="-2.5" y="-18" className="map-compass-n">
              N
            </text>
          </g>

          {/* Syndicate evidence trail links across Manila */}
          <path
            d="M 315 96 L 197 88"
            className={'trail-link' + (closedByCase.quiapo ? ' is-lit' : '')}
          />
          <path
            d="M 197 88 L 202 162"
            className={'trail-link' + (closedByCase.binondo ? ' is-lit' : '')}
          />
          <path
            d="M 202 162 L 105 53"
            className={'trail-link' + (closedByCase.intramuros ? ' is-lit' : '')}
          />

          <text x="16" y="196" className="map-water-label">
            MANILA BAY
          </text>
          <text x="16" y="208" className="map-water-label is-sub">
            NORTH HARBOR · PIER 14
          </text>
          <text x="278" y="136" className="map-river-label">
            PASIG RIVER
          </text>
        </svg>

        {districts.map((d) => {
          const pos = districtCoords[d.id]
          const active = d.status === 'active'
          const caseId = active ? (d.id as CaseId) : null
          const closed = caseId ? closedByCase[caseId] : false
          const isFocused = focused === d.id
          return (
            <button
              key={d.id}
              type="button"
              className={
                'map-pin' +
                (active ? ' is-active' : ' is-locked') +
                (closed ? ' is-closed' : '') +
                (isFocused ? ' is-focused' : '')
              }
              style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
              aria-label={
                active
                  ? `Map pin ${d.name} (${d.caseCode})`
                  : `${d.name} (${d.caseCode} coming soon)`
              }
              onMouseEnter={() => setFocused(d.id)}
              onFocus={() => setFocused(d.id)}
              onClick={() => {
                setFocused(d.id)
                if (caseId) onOpenCase(caseId)
              }}
            >
              <span className="map-pin-dot">
                {closed ? <Check size={11} /> : active ? <MapPin size={11} /> : <Lock size={10} />}
              </span>
              <span className="map-pin-label">
                <b>{d.name}</b>
                <small>{caseId ? `${starsByCase[caseId]}/45 ★` : pos.tag}</small>
              </span>
            </button>
          )
        })}
      </div>

      <p className="story-order-note">
        <strong>Story order:</strong> Play <b>Case 01 → 02 → 03 → 04</b> in order to follow the
        syndicate trail from Quiapo to Pier 14 (or jump into any district anytime).
      </p>

      <div className="district-list" aria-label="Manila city map">
        {districts.map((d) =>
          d.status === 'active' ? (
            <button
              key={d.id}
              className={'folder' + (focused === d.id ? ' is-highlighted' : '')}
              onMouseEnter={() => setFocused(d.id)}
              onFocus={() => setFocused(d.id)}
              onClick={() => onOpenCase(d.id as CaseId)}
            >
              <img src={casePhotos[d.id as CaseId]} alt="" />
              <span>
                <small>
                  {d.caseCode.split(' · ')[0]}
                  {recommendedCase === d.id && (
                    <b className="folder-rec-badge">
                      {d.id === 'quiapo' && !file ? 'Start here' : 'Play next'}
                    </b>
                  )}
                </small>
                <strong>{caseHeadings[d.id as CaseId]}</strong>
                <em className="folder-meta">
                  <span>{statusLine(d.id as CaseId)}</span>
                  <span className="folder-stars">
                    <Star size={11} /> {starsByCase[d.id as CaseId]}/45
                  </span>
                </em>
              </span>
              <ChevronRight />
            </button>
          ) : (
            <div
              key={d.id}
              className={'district-locked' + (focused === d.id ? ' is-highlighted' : '')}
              aria-disabled="true"
            >
              <div>
                <small className="label">{d.caseCode}</small>
                <strong>{d.name}</strong>
                <p>{d.summary}</p>
              </div>
              <Lock size={16} />
            </div>
          ),
        )}
      </div>
    </div>
  )
}

import { Fingerprint } from 'lucide-react'

// Hand-drawn condensed letterforms with a worn ink mask.
export function Title() {
  return (
    <h1 aria-label="The Manila Files" className="wordmark">
      <svg viewBox="0 0 350 250" fill="currentColor" aria-hidden="true">
        <defs>
          <filter id="ink" x="0%" y="0%" width="100%" height="100%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency=".44 .74"
              numOctaves="3"
              stitchTiles="stitch"
              seed="23"
            />
            <feColorMatrix type="saturate" values="0" />
            <feComponentTransfer>
              <feFuncR type="linear" slope="6" intercept="-1.48" />
              <feFuncG type="linear" slope="6" intercept="-1.48" />
              <feFuncB type="linear" slope="6" intercept="-1.48" />
              <feFuncA type="linear" slope="0" intercept="1" />
            </feComponentTransfer>
          </filter>
          <mask id="grain">
            <path fill="white" d="M0 0H350V250H0Z" filter="url(#ink)" />
          </mask>
          <path
            id="letter-a"
            fillRule="evenodd"
            d="M0 103L13 0H49L62 103H39L37 84H24L22 103ZM26 65H35L31 19H30Z"
          />
        </defs>
        <g fill="#fac63c">
          <path
            className="wm-the"
            d="M1 1H21V6H14V26H8V6H1ZM29 1H35V10H43V1H49V26H43V16H35V26H29ZM59 1H76V6H65V11H75V16H65V21H76V26H59Z"
          />
          <path className="wm-rule" d="M91 12H349V15H91Z" />
        </g>
        <g mask="url(#grain)" className="wm-title">
          <g transform="translate(0 37)">
            <path d="M1 103V0H32L39 55L46 0H77V103H56V44L48 103H30L22 44V103Z" />
            <use href="#letter-a" x="82" />
            <path d="M149 103V0H172L187 49V0H209V103H187L171 54V103ZM216 0H240V103H216ZM247 0H271V83H285V103H247Z" />
            <use href="#letter-a" x="288" />
          </g>
          <g transform="translate(1 148)">
            <path d="M0 0H48V20H24V41H45V61H24V101H0ZM54 0H78V101H54ZM85 0H109V81H129V101H85ZM135 0H182V20H158V39H179V59H158V81H182V101H135Z" />
            <path d="M213 0H225Q244 0 244 19V34H221V23Q221 18 216 18Q211 18 211 23V29Q211 34 218 39L234 51Q245 59 245 70V82Q245 101 225 101H208Q188 101 188 82V66H211V78Q211 83 216 83Q222 83 222 78V73Q222 67 216 63L199 50Q188 42 188 30V18Q188 0 206 0Z" />
          </g>
        </g>
        <g transform="translate(249 146) rotate(13 52 52)" color="#fac63c">
          <g className="wm-print">
            <Fingerprint width={104} height={104} strokeWidth={1.1} />
          </g>
        </g>
      </svg>
    </h1>
  )
}

// The four pictures on the landing page, one per feature. Drawn rather than
// loaded as images, so they stay sharp at any size. The text beside each one
// says what it shows, so screen readers skip them.
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'

const NAVY = 'var(--brand-navy)'
const CARD_LINE = '#d3deed'
const BLOCK = '#dee6f1'

// How much of a picture has to be on screen for it to appear.
const VISIBLE = 0.35

// Drawn at its design size, or smaller to fit; LandingPage.css shrinks it on phones.
// Its pieces settle into place when it's scrolled into view, and leave when it
// drops off the bottom again. Scrolled past, off the top, they stay.
function Art({ width, height, children }: { width: number; height: number; children: ReactNode }) {
  const svg = useRef<SVGSVGElement>(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      const { intersectionRatio, boundingClientRect } = entries[entries.length - 1]
      setSeen(intersectionRatio >= VISIBLE || boundingClientRect.top < 0)
    }, { threshold: VISIBLE })
    observer.observe(svg.current!)
    return () => observer.disconnect()
  }, [])

  return (
    <svg ref={svg} className={seen ? 'feature-art feature-art--seen' : 'feature-art'} viewBox={`0 0 ${width} ${height}`} style={{ '--art-width': `${width}px` } as CSSProperties} aria-hidden="true">
      {children}
    </svg>
  )
}

// A tilted piece: x and y are its middle; what's inside starts at its top left.
// order: which one arrives first, second, third.
function Piece({ x, y, width, height, tilt, order = 0, children }: { x: number; y: number; width: number; height: number; tilt: number; order?: number; children: ReactNode }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt}) translate(${-width / 2} ${-height / 2})`}>
      <g className="feature-art__piece" style={{ '--order': order } as CSSProperties}>{children}</g>
    </g>
  )
}

const DAY = { width: 42.9, height: 37.4 }
const FIRST_DAY_COLUMN = 4 // 1 January 2027 is a Friday; weeks start on Monday
const TUESDAY = 1

export function CalendarArt() {
  return (
    <Art width={321} height={263}>
      <Piece x={160.5} y={131.5} width={312} height={252} tilt={2}>
        <rect width={312} height={252} rx={6} fill="#ffc93c" />
        <g fill={NAVY}>
          <text x={18} y={33.5} fontSize={24} fontWeight={800} letterSpacing={-1}>January</text>
          <text x={294} y={33.5} fontSize={18.5} fontWeight={700} letterSpacing={-0.4} textAnchor="end">Tuesdays, 6 PM</text>
          <rect x={51} y={89} width={38.6} height={151} rx={3.5} />
        </g>
        <g fontSize={21} letterSpacing={-0.3} textAnchor="middle">
          {Array.from({ length: 31 }, (_, i) => {
            const cell = FIRST_DAY_COLUMN + i
            const isClass = cell % 7 === TUESDAY
            return (
              <text key={i} x={26.9 + (cell % 7) * DAY.width} y={77.2 + Math.floor(cell / 7) * DAY.height}
                fill={isClass ? '#fff' : NAVY} fontWeight={isClass ? 800 : 600}>{i + 1}</text>
            )
          })}
        </g>
      </Piece>
    </Art>
  )
}

export function TicketArt() {
  return (
    <Art width={248} height={192}>
      <Piece x={124} y={96} width={240} height={181} tilt={-3}>
        {/* A rounded card with a bite out of each side, where it tears. */}
        <path fill="#246bb0" d="M16 0H224a16 16 0 0 1 16 16V72.4a9 9 0 0 0 0 18V165a16 16 0 0 1-16 16H16a16 16 0 0 1-16-16V90.4a9 9 0 0 0 0-18V16A16 16 0 0 1 16 0Z" />
        <path d="M17 81.4H222" stroke="#fff" strokeOpacity={0.65} strokeWidth={2} strokeLinecap="round" strokeDasharray="2 7.1" />
        <g fill="#fff">
          <text x={18} y={34.5} fontSize={18} fontWeight={800} letterSpacing={-0.5}>Product Design</text>
          <text x={18} y={57} fontSize={18} fontWeight={800} letterSpacing={-0.5}>Fundamentals</text>
          <text x={18} y={139.5} fontSize={52} fontWeight={800} letterSpacing={-2.8}>$49</text>
          <text x={18} y={162} fontSize={14.2} fontWeight={700} textDecoration="underline">cohortly.app/invite/abc123</text>
        </g>
      </Piece>
    </Art>
  )
}

// A chat bubble's outline, with one sharper bottom corner on the speaker's side.
function bubble(width: number, height: number, from: 'left' | 'right') {
  const [right, left] = from === 'left' ? [18, 5] : [5, 18]
  return `M18 0H${width - 18}a18 18 0 0 1 18 18V${height - right}a${right} ${right} 0 0 1-${right} ${right}` +
    `H${left}a${left} ${left} 0 0 1-${left}-${left}V18A18 18 0 0 1 18 0Z`
}

export function ChatArt() {
  return (
    <Art width={282} height={209}>
      <g fill={NAVY} fontSize={17} fontWeight={600}>
        <Piece x={107.4} y={40.6} width={212} height={68} tilt={-2}>
          <path fill="#baa6f3" d={bubble(212, 68, 'left')} />
          <text x={16} y={28.3}>Is the homework</text>
          <text x={16} y={50.8}>due Friday?</text>
        </Piece>
        <Piece x={174.7} y={121.9} width={212} height={68} tilt={1.5} order={1}>
          <path fill="var(--mint)" d={bubble(212, 68, 'right')} />
          <text x={16} y={28.3}>Sunday. Take</text>
          <text x={16} y={50.8}>your time.</text>
        </Piece>
      </g>
      <Piece x={33.9} y={187.4} width={65} height={38} tilt={-1.5} order={2}>
        <path fill="#2a3f6e" d={bubble(65, 38, 'left')} />
        {[-13.3, 0, 13.3].map((x) => <circle key={x} cx={32.5 + x} cy={19} r={3.7} fill="#fff" />)}
      </Piece>
    </Art>
  )
}

const ORG = { width: 228, height: 67.5 }

// Someone else's workspace: locked, with only its outlines to see.
function OtherOrg({ y, tilt, order, children }: { y: number; tilt: number; order: number; children: ReactNode }) {
  return (
    <Piece x={115} y={y} {...ORG} tilt={tilt} order={order}>
      <rect {...ORG} rx={14} fill="#f5f8fd" />
      <g clipPath="url(#feature-art-org)" fill={BLOCK}>{children}</g>
      <rect x={0.6} y={0.6} width={ORG.width - 1.2} height={ORG.height - 1.2} rx={13.4} fill="none" stroke={CARD_LINE} strokeWidth={1.2} />
      <path d="M21.6 21v-2.6a3.4 3.4 0 0 1 6.8 0V21" fill="none" stroke="#5c6b88" strokeWidth={1.7} />
      <rect x={19} y={20.6} width={12} height={8.6} rx={2} fill="#5c6b88" />
      <text x={40} y={28.4} fontSize={15} fontWeight={700} letterSpacing={-0.2} fill="#56657f">Another instructor</text>
    </Piece>
  )
}

function Dots({ x, bar }: { x: number; bar: number }) {
  return [0, 1, 2, 3, 4].map((column) => {
    const middle = x + column * 13
    return column === bar
      ? <rect key={column} x={middle - 5.2} y={39.4} width={10.4} height={40} rx={5.2} fill="#c7d4e5" />
      : <g key={column}><circle cx={middle} cy={45.4} r={3.2} /><circle cx={middle} cy={58.4} r={3.2} /></g>
  })
}

const Stub = ({ x }: { x: number }) => (
  <path d={`M${x + 5} 41.5h40.6a5 5 0 0 1 5 5V58.6a4.4 4.4 0 0 0 0 8.8V80H${x}V67.4a4.4 4.4 0 0 0 0-8.8V46.5a5 5 0 0 1 5-5Z`} />
)

const Pill = ({ x }: { x: number }) => <rect x={x} y={41} width={45.4} height={20.4} rx={10.2} />

export function OrgsArt() {
  return (
    <Art width={230} height={210}>
      <clipPath id="feature-art-org"><rect {...ORG} rx={14} /></clipPath>
      <Piece x={115} y={28.9} width={228} height={44} tilt={-2}>
        <rect width={228} height={44} rx={14} fill={NAVY} />
        <path d="M23.8 14.4 31 17v5.6c0 4-2.9 6.7-7.2 8.2-4.3-1.5-7.2-4.2-7.2-8.2V17Z" fill="var(--mint)" stroke="var(--mint)" strokeLinejoin="round" />
        <path d="m20.7 22.6 2.3 2.3 4.2-4.4" fill="none" stroke={NAVY} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" />
        <text x={39.5} y={28.4} fontSize={15} fontWeight={700} letterSpacing={-0.2} fill="#fff">Your org</text>
      </Piece>
      <OtherOrg y={94.8} tilt={1.5} order={1}><Dots x={20} bar={3} /><Stub x={88} /><Pill x={154} /></OtherOrg>
      <OtherOrg y={173} tilt={-1} order={2}><Pill x={15.5} /><Dots x={92} bar={1} /><Stub x={161.5} /></OtherOrg>
    </Art>
  )
}

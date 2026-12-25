import type { ReactNode } from 'react'
import './mythic-scene.css'

// Animate a whole layer so the browser can reuse its rasterized SVG between frames.
function Layer({ name, children }: { name: string; children: ReactNode }) {
  return (
    <span className={name}>
      <svg viewBox="0 0 160 32" preserveAspectRatio="none">
        {children}
      </svg>
    </span>
  )
}

export function MythicScene({ id }: { id: string }) {
  switch (id) {
    case 'jack_frost':
      return <>
        <Layer name="mythic-winter-wind">
          <path stroke="#a1faff" fill="none" strokeWidth="1.3" d="M-80 22Q-53 5-34 10T5 4M-32 18Q-18 10 1 13M-67 25Q-39 15-23 19"/>
          <path fill="white" d="M-32 5l2 5 5 1-5 1-2 5-1-5-5-1 5-1ZM-62 15l1 4 4 1-4 1-1 4-1-4-4-1 4-1Z"/>
        </Layer>
        <Layer name="mythic-frost">
          <path stroke="white" strokeWidth="1.8" strokeLinecap="round" d="M23 0h1M42 14h2M72 2h1m24 9h1m14-14h2m20 14h2m16-7h1M86-10h1"/>
        </Layer>
      </>
    case 'santa_claus':
      return <>
        <Layer name="mythic-ribbon">
          <path fill="#ffda8d" d="M-16 14Q40-9 87 1T171-5V1Q120 13 78 3T-16 17ZM-16 28Q52 37 80 32T176 16V20Q126 20 93 31T-16 32Z"/>
        </Layer>
        <Layer name="mythic-garland">
          <path fill="#fff7ba" d="M32 16l2 6 6 2-6 1-2 6-2-6-6-1 6-2ZM117 0l1 4 4 1-4 2-1 4-1-4-4-2 4-1ZM142 16l2 6 6 2-6 2-2 6-2-6-6-2 6-2Z"/>
        </Layer>
      </>
    case 'christmas_spirit':
      return <>
        <Layer name="mythic-frost">
          <path d="M10 3h2m17 17h2M45 6h2m20 23h2M77 8h2m22 13h2m15-16h2m20 18h2m16-14h2M8-14h2m46 2h2m35 3h2m32-6h2" stroke="white" strokeWidth="2" strokeLinecap="round"/>
        </Layer>
        <Layer name="mythic-garland">
          <path fill="#ffde87" d="m30 3 1 4 4 1-4 1-1 4-1-4-4-1 4-1zm89 17 1 4 5 1-5 1-1 4-1-4-4-1 4-1zM143 1l1 5 5 1-5 1-1 5-1-5-5-1 5-1z"/>
        </Layer>
      </>
    case 'singularity':
      return (
        <>
          <Layer name="mythic-orbit">
            <ellipse cx="83" cy="16" rx="54" ry="10" stroke="#ff4168" fill="none" strokeWidth="2" transform="rotate(-11 83 16)" />
            <ellipse cx="83" cy="16" rx="31" ry="6" stroke="#ffe2bf" fill="none" strokeWidth=".9" transform="rotate(20 83 16)" />
          </Layer>
          <Layer name="mythic-ion">
            <path d="M5 6h22l6 6h13m73 12h15l5-5h27" stroke="#ff886d" strokeWidth="1.6" fill="none"/>
            <path d="M27 4v4m18 2v4m75 8v4m20-9v4" stroke="#fff" strokeWidth="4"/>
          </Layer>
        </>
      )
    case 'leviatan':
      return (
        <>
          {[0, 1].map(layer => (
            <Layer key={layer} name="mythic-tide">
              <path fill="#11dfc8" fillOpacity=".39" stroke="#92fff4" strokeWidth="1.2"
                d="M-80 25Q-60 15 -40 25T0 25T40 25T80 25T120 25T160 25T200 25T240 25V40H-80Z" />
              <path fill="none" stroke="#acfff0" strokeWidth=".85"
                d="M-71 15a2 2 0 1 0 .1 0M-60 10a1 1 0 1 0 .1 0M9 15a2 2 0 1 0 .1 0M20 10a1 1 0 1 0 .1 0M89 15a2 2 0 1 0 .1 0M100 10a1 1 0 1 0 .1 0M169 15a2 2 0 1 0 .1 0M180 10a1 1 0 1 0 .1 0" />
            </Layer>
          ))}
        </>
      )
    case 'kraken':
      return (
        <>
          <Layer name="mythic-tentacle">
            <path d="M169 39C158 -6 119 2 131 17Q135 21 138 15Q131 17 133 12C151 6 146 36 144 39Z"
              fill="#693ac3" stroke="#dec3ff" strokeWidth="1.1" />
            <path d="M136 10Q150 8 151 35" fill="none" stroke="#f3cbff" strokeWidth="3" strokeLinecap="round" strokeDasharray=".25 5" />
          </Layer>
          <Layer name="mythic-coil">
            <path fill="#8e54e4" stroke="#e1caff" strokeWidth="1"
              d="M12 40C17 5 56 12 47 26Q43 30 40 24C46 26 46 18 39 20Q28 22 28 40Z" />
          </Layer>
        </>
      )
    case 'abyss_king':
      return (
        <>
          <Layer name="mythic-current">
            <path fill="none" stroke="#65eeff" strokeWidth="2"
              d="M25 36 43 20 37 20 64 -3M40 20 57 22 67 30M39 18 32 12 28 11M153 35 139 23 150 16 127 -4" />
          </Layer>
          <Layer name="mythic-bolt">
            <path fill="#dcffff"
              d="M126 -2 97 15H108L86 35 119 11H107L135 -2ZM104 19 122 22 133 34 120 24 99 22ZM106 12 89 7 83 -2 86 8 102 15Z" />
          </Layer>
        </>
      )
    case 'jack_o_lantern':
      return (
        <>
          <Layer name="mythic-fire">
            <path fill="#ff8712" stroke="#ffcf5b" strokeWidth=".9"
              d="M0 36 0 21Q24 29 28 14Q34 18 33 26Q42 22 42 9Q56 22 48 28Q65 27 64 18Q70 22 71 29Q93 30 99 22L105 28Q118 26 114 13Q127 16 125 25Q136 21 133 7Q149 12 145 25Q157 20 158 13L161 36Z" />
          </Layer>
          <Layer name="mythic-embers">
            <path fill="#fff19c"
              d="m27 18 2 4-3 1zm20 8 3 4-4 1zm19 -12 2 3-3 1zm21 9 2 4-4 -1zm24 -7 2 4-4 -1zm22 11 3 4-5 -1zm17 -9 2 4-4 -1z" />
          </Layer>
        </>
      )
    case 'monarch':
      return (
        <>
          <Layer name="mythic-honey">
            <path fill="#ffd242" fillOpacity=".35" stroke="#ffe39b" strokeWidth="1"
              d="m27 0 6 3.5v7L27 14l-6-3.5v-7Zm6 10.5 6 3.5v7L33 24.5 27 21v-7Zm6 10.5 6 3.5v7L39 35l-6-3.5v-7ZM127 -4l6 3.5v7L127 10l-6-3.5v-7Zm6 10.5 6 3.5v7l-6 3.5-6-3.5v-7Zm-6 10.5 6 3.5v7l-6 3.5-6-3.5v-7Z" />
          </Layer>
          <Layer name="mythic-bee">
            <path d="M0 0Q-8 -7 -8 -2T0 1Q7 4 6 -1T0 0" fill="#fffff0" />
            <ellipse cy="1" rx="2.6" ry="4.2" fill="#ffc32c" stroke="#583308" />
            <path d="M-2 0H2M-2 3H2" stroke="#522606" strokeWidth="1.4" />
          </Layer>
        </>
      )
    case 'unstoppable':
      return (
        <>
          <Layer name="mythic-rush">
            <path fill="#ff8835" d="M-26 5 55 2 42 6 66 6 12 9 22 6ZM-8 24 43 21 37 25 80 24 2 31 14 26Z" />
          </Layer>
          <Layer name="mythic-sparks">
            <path fill="#ffed9b" d="M0 3 30 2 25 4ZM28 9 55 7 48 9ZM3 28 47 25 42 28ZM59 22 70 19 67 22Z" />
          </Layer>
        </>
      )
    case 'flawless':
      return (
        <>
          <Layer name="mythic-facets">
            <path fill="#e4aaff" fillOpacity=".5" stroke="#ffe6ff" strokeWidth=".7"
              d="M12 5 29 -3 42 4 33 26ZM29 -3 33 26 42 4ZM103 37 125 16 136 35ZM125 16 119 35 103 37ZM134 -4 151 9 160 -4Z" />
          </Layer>
          <Layer name="mythic-scintillation">
            <path fill="#fffbff"
              d="M34 16 36 24 43 25 36 26 34 32 32 26 25 25 32 24ZM126 -4 128 6 137 8 128 10 126 19 124 10 114 8 124 6ZM99 23l1 4 5 1-5 1-1 4-1-4-5-1 5-1Z" />
          </Layer>
        </>
      )
    case 'pioneer':
      return (
        <>
          <Layer name="mythic-comet">
            <path d="M0 0 62 -15 7 1Z" fill="#98d6ff" />
            <path d="M0 -5 1 -1 6 0 1 1 0 5-1 1-6 0-1 -1Z" fill="white" />
          </Layer>
          <Layer name="mythic-constellation">
            <path stroke="#a1cfff" strokeWidth=".8" fill="none"
              d="M24 18 43 4 63 8 82 3M98 27 119 21 130 27 153 10" />
          </Layer>
        </>
      )
    default:
      return null
  }
}

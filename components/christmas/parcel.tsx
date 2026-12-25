import { useLayoutEffect, useRef, useState } from 'react'
import { delta, directions, size, tip, type Direction, type Parcel } from '@/lib/christmas/puzzles'

type Point = [number, number, number]
type Face = [Point, Point, Point]
type Frame = { from: Parcel, direction: Direction, angle: number }

function project(p: Point, from: Parcel, direction: Direction, angle: number) {
  const [w, d] = size(from)
  const [dx, dy] = delta[direction]
  // The axis of rotation is the lower leading edge touching the roof.
  const x = p[0] - (dx > 0 ? w : 0)
  const y = p[1] - (dy > 0 ? d : 0)
  const along = x * dx + y * dy
  const shift = along * (Math.cos(angle)-1) + p[2] * Math.sin(angle)
  const z = p[2] * Math.cos(angle) - along * Math.sin(angle)
  return [from.x + p[0] + dx*shift + z*.17, from.y + p[1] + dy*shift - z*.48]
}

export function ParcelBox({ piece, won }: { piece: Parcel, won: boolean }) {
  const prev = useRef(piece)
  const [frame, setFrame] = useState<Frame>()
  useLayoutEffect(() => {
    const start = prev.current
    prev.current = piece
    const dir = directions.find(dir => {
      const next = tip(start, dir)
      return next.x === piece.x && next.y === piece.y && next.pose === piece.pose
    })
    if (!dir || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setFrame(undefined)
      return
    }
    const time = performance.now()
    let id: number
    function roll() {
      const k = Math.min(1, (performance.now() - time) / 175)
      setFrame(k === 1 ? undefined : { from: start, direction: dir!, angle: k*k*(3-2*k)*Math.PI/2 })
      if (k < 1) id = requestAnimationFrame(roll)
    }
    roll()
    return () => cancelAnimationFrame(id)
  }, [piece])
  const { from, direction, angle } = frame ?? { from: piece, direction: 'right', angle: 0 }
  const [w,d,h] = size(from)
  const X: Point = [w,0,0], Y: Point = [0,d,0], Z: Point = [0,0,h], O: Point = [0,0,0]
  const faces: Face[] = [[Z,X,Y],[O,Y,X],[Y,Z,X],[O,X,Z],[O,Z,Y],[X,Y,Z]]
  return <g className={won ? 'parcel-drop' : undefined} data-pose={piece.pose}>
    {faces.map(([origin, u, v],i) => {
      const point = (vector: Point) => project([origin[0]+vector[0],origin[1]+vector[1],origin[2]+vector[2]],from,direction,angle)
      const [x,y] = point(O), [ux,uy] = point(u), [vx,vy] = point(v)
      const a = ux-x, b = uy-y, c = vx-x, d = vy-y
      const area = a*d-b*c
      if (area <= .0001) return null
      const width = Math.hypot(...u), height = Math.hypot(...v)
      const light = area / (width * height)
      return <g key={i} transform={`matrix(${a/width} ${b/width} ${c/height} ${d/height} ${x} ${y})`}>
        <rect width={width} height={height} fill={light>.68?'#ff5044':light>.28?'#ca2933':'#941c30'}
          stroke="#761f2d" strokeWidth=".036" strokeLinejoin="round"/>
        <rect x=".045" y=".045" width={width-.09} height={height-.09} fill="none" stroke="#ffc0a1" strokeOpacity=".6" strokeWidth=".025"/>
        <path d={`M${width/2} 0V${height}M0 ${height/2}H${width}`} stroke={light>.68?'#ffdc6d':'#f4ac36'} strokeWidth=".19"/>
        {width===height && <g fill="#ffce49" stroke="#b66817" strokeWidth=".025">
          <path d="M.5.5Q.18.52.19.28Q.36.14.5.5Q.82.48.81.72Q.63.86.5.5Z"/>
          <path d="M.5.5Q.16.53.25.76Q.4.83.5.5Q.84.47.75.24Q.6.17.5.5" fill="#ffec8a"/>
          <circle cx=".5" cy=".5" r=".1"/>
        </g>}
      </g>
    })}
  </g>
}

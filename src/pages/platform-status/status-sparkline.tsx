import React from 'react'
import type { HistoryPoint } from '../../modules/platform-status/hooks/platform-status.hooks'

const STATUS_LINE_COLOR: Record<string, string> = {
  online: '#6366f1',
  degraded: '#d97706',
  offline: '#dc2626',
}

const STATUS_DOT_COLOR: Record<string, string> = {
  online: '#059669',
  degraded: '#d97706',
  offline: '#dc2626',
}

interface StatusLineChartProps {
  points: HistoryPoint[]
  width?: number
  height?: number
}

function formatTime(ts: number): string {
  return new Date(ts).toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
}

function niceTicks(min: number, max: number, count: number): number[] {
  if (max === min) {
    max = min + 1
  }
  const step = (max - min) / (count - 1)
  return Array.from({ length: count }, (_, i) => Math.round(min + step * i))
}

export function StatusLineChart({ points, width = 320, height = 150 }: StatusLineChartProps) {
  const margin = { top: 10, right: 10, bottom: 24, left: 36 }
  const innerW = width - margin.left - margin.right
  const innerH = height - margin.top - margin.bottom

  if (points.length < 2) {
    return (
      <div
        style={{
          height,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'var(--neutral-300)',
          fontSize: '0.7rem',
          background: '#fafafa',
          border: '1px solid var(--neutral-100)',
          borderRadius: '0.5rem',
        }}
      >
        Coletando dados...
      </div>
    )
  }

  const latencies = points.map((p) => p.latency ?? 0)
  const rawMax = Math.max(...latencies)
  const rawMin = Math.min(...latencies)
  const max = rawMax === rawMin ? rawMax + 10 : rawMax + (rawMax - rawMin) * 0.15
  const min = Math.max(0, rawMin - (rawMax - rawMin) * 0.15)
  const range = max - min || 1

  const stepX = innerW / (points.length - 1)

  const coords = points.map((p, i) => {
    const x = margin.left + i * stepX
    const y = margin.top + innerH - ((p.latency ?? 0) - min) / range * innerH
    return { x, y }
  })

  const linePath = coords
    .map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(' ')

  const lastCoord = coords[coords.length - 1]
  const areaPath = `${linePath} L ${lastCoord.x.toFixed(1)} ${margin.top + innerH} L ${margin.left} ${margin.top + innerH} Z`

  const lastStatus = points[points.length - 1].status
  const lineColor = STATUS_LINE_COLOR[lastStatus] || '#6366f1'

  const yTickValues = niceTicks(min, max, 4)
  const xTickCount = Math.min(3, points.length)
  const xTickIndices = Array.from({ length: xTickCount }, (_, i) =>
    Math.round((i * (points.length - 1)) / (xTickCount - 1))
  )

  return (
    <svg
      width="100%"
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      style={{ display: 'block', background: '#fafafa', borderRadius: '0.5rem', border: '1px solid var(--neutral-100)' }}
    >
      {/* grid + eixo Y */}
      {yTickValues.map((val, i) => {
        const y = margin.top + innerH - ((val - min) / range) * innerH
        return (
          <g key={i}>
            <line
              x1={margin.left}
              x2={width - margin.right}
              y1={y}
              y2={y}
              stroke="var(--neutral-100)"
              strokeWidth={1}
            />
            <text x={margin.left - 6} y={y + 3} fontSize="9" textAnchor="end" fill="var(--neutral-300)">
              {val}ms
            </text>
          </g>
        )
      })}

      {/* eixo X */}
      {xTickIndices.map((idx, i) => {
        const c = coords[idx]
        const isFirst = i === 0
        const isLast = i === xTickIndices.length - 1
        return (
          <text
            key={i}
            x={isFirst ? margin.left : isLast ? width - margin.right : c.x}
            y={height - 6}
            fontSize="9"
            textAnchor={isFirst ? 'start' : isLast ? 'end' : 'middle'}
            fill="var(--neutral-300)"
          >
            {formatTime(points[idx].timestamp)}
          </text>
        )
      })}

      <path d={areaPath} fill={lineColor} opacity={0.08} />
      <path d={linePath} fill="none" stroke={lineColor} strokeWidth={1.75} strokeLinejoin="round" strokeLinecap="round" />

      {coords.map((c, i) => {
        const status = points[i].status
        if (status === 'online') return null
        return <circle key={i} cx={c.x} cy={c.y} r={2.4} fill={STATUS_DOT_COLOR[status]} />
      })}
      <circle cx={lastCoord.x} cy={lastCoord.y} r={2.6} fill={lineColor} />
    </svg>
  )
}

export default StatusLineChart

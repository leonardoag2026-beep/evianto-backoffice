import React from 'react'

const DEFAULT_COLORS = ['#6366f1', '#059669', '#d97706', '#dc2626', '#0891b2', '#7c3aed']

const chartBoxStyle: React.CSSProperties = {
  display: 'block',
  background: '#fafafa',
  borderRadius: '0.5rem',
  border: '1px solid var(--neutral-100)',
}

const emptyBoxStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  color: 'var(--neutral-300)',
  fontSize: '0.75rem',
  background: '#fafafa',
  border: '1px solid var(--neutral-100)',
  borderRadius: '0.5rem',
}

function niceTicks(min: number, max: number, count: number): number[] {
  if (max === min) max = min + 1
  const step = (max - min) / (count - 1)
  return Array.from({ length: count }, (_, i) => Math.round((min + step * i) * 10) / 10)
}

// Reduz a quantidade de labels do eixo X pra não sobrepor texto quando há muitos pontos.
function pickLabelIndices(total: number, maxLabels: number): number[] {
  if (total <= maxLabels) return Array.from({ length: total }, (_, i) => i)
  return Array.from({ length: maxLabels }, (_, i) => Math.round((i * (total - 1)) / (maxLabels - 1)))
}

interface Point {
  label: string
  value: number
}

interface MiniLineChartProps {
  data: Point[]
  color?: string
  width?: number
  height?: number
  valueSuffix?: string
}

export function MiniLineChart({ data, color = DEFAULT_COLORS[0], width = 560, height = 170, valueSuffix = '' }: MiniLineChartProps) {
  if (!data || data.length < 2) {
    return <div style={{ ...emptyBoxStyle, height }}>Sem dados suficientes no período</div>
  }

  const margin = { top: 12, right: 14, bottom: 26, left: 44 }
  const innerW = width - margin.left - margin.right
  const innerH = height - margin.top - margin.bottom

  const values = data.map((d) => d.value)
  const rawMax = Math.max(...values)
  const rawMin = Math.min(...values)
  const max = rawMax === rawMin ? rawMax + 1 : rawMax + (rawMax - rawMin) * 0.15
  const min = Math.max(0, rawMin - (rawMax - rawMin) * 0.15)
  const range = max - min || 1

  const stepX = innerW / (data.length - 1)
  const coords = data.map((d, i) => ({
    x: margin.left + i * stepX,
    y: margin.top + innerH - ((d.value - min) / range) * innerH,
  }))

  const linePath = coords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(' ')
  const last = coords[coords.length - 1]
  const areaPath = `${linePath} L ${last.x.toFixed(1)} ${margin.top + innerH} L ${margin.left} ${margin.top + innerH} Z`

  const yTicks = niceTicks(min, max, 4)
  const xLabelIdx = pickLabelIndices(data.length, 6)

  return (
    <svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`} style={chartBoxStyle}>
      {yTicks.map((val, i) => {
        const y = margin.top + innerH - ((val - min) / range) * innerH
        return (
          <g key={i}>
            <line x1={margin.left} x2={width - margin.right} y1={y} y2={y} stroke="var(--neutral-100)" strokeWidth={1} />
            <text x={margin.left - 6} y={y + 3} fontSize="9" textAnchor="end" fill="var(--neutral-300)">
              {val}{valueSuffix}
            </text>
          </g>
        )
      })}
      {xLabelIdx.map((idx) => (
        <text key={idx} x={coords[idx].x} y={height - 6} fontSize="9" textAnchor="middle" fill="var(--neutral-300)">
          {data[idx].label}
        </text>
      ))}
      <path d={areaPath} fill={color} opacity={0.08} />
      <path d={linePath} fill="none" stroke={color} strokeWidth={1.75} strokeLinejoin="round" strokeLinecap="round" />
      {coords.map((c, i) => (
        <circle key={i} cx={c.x} cy={c.y} r={1.8} fill={color} />
      ))}
    </svg>
  )
}

interface MiniMultiLineChartProps {
  series: { name: string; color?: string; data: Point[] }[]
  width?: number
  height?: number
}

export function MiniMultiLineChart({ series, width = 560, height = 190 }: MiniMultiLineChartProps) {
  const first = series[0]?.data || []
  if (first.length < 2) {
    return <div style={{ ...emptyBoxStyle, height }}>Sem dados suficientes no período</div>
  }

  const margin = { top: 12, right: 14, bottom: 40, left: 44 }
  const innerW = width - margin.left - margin.right
  const innerH = height - margin.top - margin.bottom

  const allValues = series.flatMap((s) => s.data.map((d) => d.value))
  const rawMax = Math.max(...allValues, 0)
  const max = rawMax === 0 ? 1 : rawMax * 1.15
  const min = 0
  const range = max - min || 1

  const stepX = innerW / (first.length - 1)
  const yTicks = niceTicks(min, max, 4)
  const xLabelIdx = pickLabelIndices(first.length, 6)

  return (
    <svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`} style={chartBoxStyle}>
      {yTicks.map((val, i) => {
        const y = margin.top + innerH - ((val - min) / range) * innerH
        return (
          <g key={i}>
            <line x1={margin.left} x2={width - margin.right} y1={y} y2={y} stroke="var(--neutral-100)" strokeWidth={1} />
            <text x={margin.left - 6} y={y + 3} fontSize="9" textAnchor="end" fill="var(--neutral-300)">
              {val}
            </text>
          </g>
        )
      })}
      {xLabelIdx.map((idx) => (
        <text key={idx} x={margin.left + idx * stepX} y={height - 22} fontSize="9" textAnchor="middle" fill="var(--neutral-300)">
          {first[idx]?.label}
        </text>
      ))}

      {series.map((s, si) => {
        const color = s.color || DEFAULT_COLORS[si % DEFAULT_COLORS.length]
        const coords = s.data.map((d, i) => ({
          x: margin.left + i * stepX,
          y: margin.top + innerH - ((d.value - min) / range) * innerH,
        }))
        const linePath = coords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(' ')
        return (
          <g key={s.name}>
            <path d={linePath} fill="none" stroke={color} strokeWidth={1.75} strokeLinejoin="round" strokeLinecap="round" />
            {coords.map((c, i) => (
              <circle key={i} cx={c.x} cy={c.y} r={1.6} fill={color} />
            ))}
          </g>
        )
      })}

      {series.map((s, si) => {
        const color = s.color || DEFAULT_COLORS[si % DEFAULT_COLORS.length]
        const x = margin.left + si * 90
        return (
          <g key={s.name}>
            <rect x={x} y={height - 12} width={8} height={8} rx={2} fill={color} />
            <text x={x + 12} y={height - 5} fontSize="9" fill="var(--neutral-400)">{s.name}</text>
          </g>
        )
      })}
    </svg>
  )
}

interface MiniBarChartProps {
  data: Point[]
  color?: string
  width?: number
  height?: number
  valueSuffix?: string
  maxBars?: number
}

export function MiniBarChart({ data, color = DEFAULT_COLORS[0], width = 560, height = 190, valueSuffix = '', maxBars = 8 }: MiniBarChartProps) {
  const trimmed = (data || []).slice(0, maxBars)
  if (trimmed.length === 0) {
    return <div style={{ ...emptyBoxStyle, height }}>Sem dados no período</div>
  }

  const margin = { top: 12, right: 14, bottom: 34, left: 44 }
  const innerW = width - margin.left - margin.right
  const innerH = height - margin.top - margin.bottom

  const max = Math.max(...trimmed.map((d) => d.value), 1)
  const yTicks = niceTicks(0, max * 1.1, 4)

  const barSlot = innerW / trimmed.length
  const barWidth = Math.min(48, barSlot * 0.55)

  return (
    <svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`} style={chartBoxStyle}>
      {yTicks.map((val, i) => {
        const y = margin.top + innerH - (val / (max * 1.1 || 1)) * innerH
        return (
          <g key={i}>
            <line x1={margin.left} x2={width - margin.right} y1={y} y2={y} stroke="var(--neutral-100)" strokeWidth={1} />
            <text x={margin.left - 6} y={y + 3} fontSize="9" textAnchor="end" fill="var(--neutral-300)">
              {val}{valueSuffix}
            </text>
          </g>
        )
      })}
      {trimmed.map((d, i) => {
        const barH = (d.value / (max * 1.1 || 1)) * innerH
        const x = margin.left + i * barSlot + (barSlot - barWidth) / 2
        const y = margin.top + innerH - barH
        const label = d.label.length > 14 ? `${d.label.slice(0, 13)}…` : d.label
        return (
          <g key={i}>
            <rect x={x} y={y} width={barWidth} height={Math.max(barH, 1)} rx={3} fill={color} opacity={0.85} />
            <text x={x + barWidth / 2} y={height - 20} fontSize="9" textAnchor="middle" fill="var(--neutral-400)">
              {label}
            </text>
            <text x={x + barWidth / 2} y={y - 4} fontSize="9" textAnchor="middle" fill="var(--neutral-500)">
              {d.value}{valueSuffix}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

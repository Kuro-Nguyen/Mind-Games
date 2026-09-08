'use client'

import React from 'react'
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Tooltip,
} from 'recharts'
import { useTheme } from 'next-themes'
import { useLanguage } from '@/components/language-provider'

interface SkillRadarChartProps {
  stats?: {
    logicXP: number
    mathXP: number
    spatialXP: number
    observationXP: number
    speedXP: number
    memoryXP: number
  }
}

export function SkillRadarChart({ stats }: SkillRadarChartProps) {
  const { resolvedTheme } = useTheme()
  const { t } = useLanguage()

  const logicXP = stats?.logicXP || 0
  const mathXP = stats?.mathXP || 0
  const spatialXP = stats?.spatialXP || 0
  const observationXP = stats?.observationXP || 0
  const speedXP = stats?.speedXP || 0
  const memoryXP = stats?.memoryXP || 0

  const chartData = [
    { subject: t('profile.radar.logic'), rawXP: logicXP, visualXP: Math.round(logicXP * 0.45) },
    { subject: t('profile.radar.calculation'), rawXP: mathXP, visualXP: Math.round(mathXP * 1.2) },
    { subject: t('profile.radar.spatial'), rawXP: spatialXP, visualXP: Math.round(spatialXP * 0.6) },
    { subject: t('profile.radar.observation'), rawXP: observationXP, visualXP: Math.round(observationXP * 1.0) },
    { subject: t('profile.radar.speed'), rawXP: speedXP, visualXP: Math.round(speedXP * 0.6) },
    { subject: t('profile.radar.memory'), rawXP: memoryXP, visualXP: Math.round(memoryXP * 4.0) },
  ]

  const maxVisualXP = Math.max(...chartData.map(d => d.visualXP))
  const scaleBrackets = [50, 100, 200, 350, 500, 750, 1000, 1500, 2500, 3500, 5000, 7500, 10000]
  const currentMaxScale = scaleBrackets.find(bracket => bracket > maxVisualXP) || 10000

  // Recharts sometimes struggles with CSS variables in SVG paths, so we use safe solid hex colors
  const strokeColor = '#a1a1aa'
  const fillColor = '#a1a1aa'
  const gridColor = '#71717a'
  const textColor = '#71717a'

  return (
    <div className="flex h-full w-full flex-col items-center justify-center rounded-xl border border-border bg-card p-4 shadow-sm">
      <h3 className="mb-2 text-sm font-semibold tracking-tight text-muted-foreground w-full text-left">
        {t('profile.cognitiveProfile')}
      </h3>
      <div className="h-[250px] w-full sm:h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart cx="50%" cy="50%" outerRadius="70%" data={chartData}>
            <PolarGrid stroke={gridColor} />
            <PolarAngleAxis
              dataKey="subject"
              tick={{ fill: textColor, fontSize: 12, fontWeight: 500 }}
            />
            <PolarRadiusAxis
              angle={30}
              domain={[0, currentMaxScale]}
              tick={false}
              axisLine={false}
            />
            <Tooltip
              formatter={(value, name, props) => [props.payload.rawXP, t('profile.xp') || 'XP']}
              contentStyle={{ borderRadius: '8px', backgroundColor: 'var(--background)' }}
            />
            <Radar
              name="Skills"
              dataKey="visualXP"
              stroke={strokeColor}
              fill={fillColor}
              fillOpacity={0.5}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

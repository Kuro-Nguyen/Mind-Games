'use client'

import React from 'react'
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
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
  
  // Calculate 0-100 score based on highest Tier 3 requirement (15,000 XP)
  const calcScore = (xp: number = 0) => Math.min(100, Math.floor((xp / 15000) * 100))

  const chartData = [
    { subject: t('profile.radar.logic'), A: calcScore(stats?.logicXP), fullMark: 100 },
    { subject: t('profile.radar.calculation'), A: calcScore(stats?.mathXP), fullMark: 100 },
    { subject: t('profile.radar.spatial'), A: calcScore(stats?.spatialXP), fullMark: 100 },
    { subject: t('profile.radar.observation'), A: calcScore(stats?.observationXP), fullMark: 100 },
    { subject: t('profile.radar.speed'), A: calcScore(stats?.speedXP), fullMark: 100 },
    { subject: t('profile.radar.memory'), A: calcScore(stats?.memoryXP), fullMark: 100 },
  ]
  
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
              domain={[0, 100]} 
              tick={false} 
              axisLine={false} 
            />
            <Radar
              name="Skills"
              dataKey="A"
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

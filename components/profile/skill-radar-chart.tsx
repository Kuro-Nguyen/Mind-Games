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
import { dictionaries, Locale } from '@/lib/locales'

interface SkillRadarChartProps {
  language?: Locale
  stats?: {
    logicXP: number
    mathXP: number
    spatialXP: number
    observationXP: number
    speedXP: number
  }
}

export function SkillRadarChart({ stats, language = 'en' }: SkillRadarChartProps) {
  const { resolvedTheme } = useTheme()
  const dict = dictionaries[language].radar
  
  // Calculate 0-100 score based on XP (e.g. 500 XP = 100 score)
  const calcScore = (xp: number = 0) => Math.min(100, Math.floor(Math.sqrt(xp) * 10))

  const chartData = [
    { subject: dict.logic, A: calcScore(stats?.logicXP), fullMark: 100 },
    { subject: dict.math, A: calcScore(stats?.mathXP), fullMark: 100 },
    { subject: dict.spatial, A: calcScore(stats?.spatialXP), fullMark: 100 },
    { subject: dict.observation, A: calcScore(stats?.observationXP), fullMark: 100 },
    { subject: dict.speed, A: calcScore(stats?.speedXP), fullMark: 100 },
  ]
  
  // Use a primary color adapted to the theme. You can also use CSS variables if Recharts supports it easily,
  // but for Recharts SVG fills, it's often easier to use hex codes or specific hsl strings.
  const strokeColor = 'hsl(var(--primary))'
  const fillColor = 'hsl(var(--primary))'
  const gridColor = resolvedTheme === 'dark' ? '#333' : '#ccc'
  const textColor = resolvedTheme === 'dark' ? '#aaa' : '#555'

  return (
    <div className="flex h-full w-full flex-col items-center justify-center rounded-xl border border-border bg-card p-4 shadow-sm">
      <h3 className="mb-2 text-sm font-semibold tracking-tight text-muted-foreground w-full text-left">
        {dict.cognitiveProfile}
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
              fillOpacity={0.6}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

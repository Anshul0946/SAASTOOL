import React from 'react'

type CQIGaugeProps = {
  grade: number
  label: string
}

export default function CQIGauge({ grade, label }: CQIGaugeProps) {
  // Determine color matching 03_DESIGN_SYSTEM.md thresholds
  const getColorVar = (score: number) => {
    if (score >= 85) return 'var(--color-grade-a)'
    if (score >= 70) return 'var(--color-grade-b)'
    if (score >= 55) return 'var(--color-grade-c)'
    if (score >= 40) return 'var(--color-grade-d)'
    return 'var(--color-grade-f)'
  }

  const color = getColorVar(grade)
  const radius = 50
  const strokeWidth = 8
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (grade / 100) * circumference

  return (
    <div className="flex flex-col items-center justify-center space-y-4">
      <div className="relative flex items-center justify-center w-36 h-36">
        {/* SVG Circle Gauge */}
        <svg className="w-full h-full transform -rotate-95">
          {/* Background circle track */}
          <circle
            cx="72"
            cy="72"
            r={radius}
            fill="transparent"
            stroke="var(--color-border)"
            strokeWidth={strokeWidth}
          />
          {/* Foreground grade track */}
          <circle
            cx="72"
            cy="72"
            r={radius}
            fill="transparent"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 1s ease-out' }}
          />
        </svg>

        {/* Center Text */}
        <div className="absolute text-center flex flex-col justify-center items-center">
          <span className="font-display text-4xl font-bold tracking-tight text-cqi-text">
            {grade}
          </span>
          <span className="text-[9px] uppercase tracking-[0.2em] font-semibold text-cqi-muted mt-1 font-mono">
            Score
          </span>
        </div>
      </div>

      <div className="text-center">
        <h4
          className="text-xs uppercase tracking-[0.16em] font-bold"
          style={{ color }}
        >
          {label}
        </h4>
      </div>
    </div>
  )
}

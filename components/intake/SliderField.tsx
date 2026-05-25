import React from 'react'

type SliderFieldProps = {
  label: string
  min: number
  max: number
  step: number
  value: number
  onChange: (value: number) => void
  formatValue?: (val: number) => string
}

export default function SliderField({
  label,
  min,
  max,
  step,
  value,
  onChange,
  formatValue,
}: SliderFieldProps) {
  const formatted = formatValue ? formatValue(value) : value.toString()

  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center text-sm">
        <span className="text-cqi-muted font-medium uppercase tracking-wider text-xs">{label}</span>
        <span className="font-mono text-cqi-text font-semibold">{formatted}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full h-1 bg-cqi-surface-3 rounded-lg appearance-none cursor-pointer accent-cqi-accent focus:outline-none focus:ring-1 focus:ring-cqi-accent"
      />
    </div>
  )
}

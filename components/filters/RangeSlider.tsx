'use client';

import { useState, useEffect } from 'react';

interface RangeSliderProps {
  min: number;
  max: number;
  step?: number;
  value: number;
  onChange: (value: number) => void;
  formatValue?: (value: number) => string;
  label?: string;
  minLabel?: string;
  maxLabel?: string;
}

export default function RangeSlider({
  min,
  max,
  step = 1,
  value,
  onChange,
  formatValue = (v) => v.toString(),
  label,
  minLabel,
  maxLabel,
}: RangeSliderProps) {
  const [localValue, setLocalValue] = useState(value);

  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  const commit = () => onChange(localValue);
  const percentage = ((localValue - min) / (max - min)) * 100;

  return (
    <div>
      {label && (
        <div className="mb-4 flex items-baseline justify-between gap-4">
          <p className="text-sm font-semibold text-ink">{label}</p>
          <p className="text-sm font-medium text-ink-muted tabular-nums">{formatValue(localValue)}</p>
        </div>
      )}

      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={localValue}
        onChange={(e) => setLocalValue(Number(e.target.value))}
        onMouseUp={commit}
        onTouchEnd={commit}
        onKeyUp={commit}
        onBlur={commit}
        aria-label={label}
        className="range"
        style={{
          background: `linear-gradient(to right, #111418 0%, #111418 ${percentage}%, #E6E8EB ${percentage}%, #E6E8EB 100%)`,
        }}
      />

      {(minLabel || maxLabel) && (
        <div className="mt-3 flex items-center justify-between text-xs text-ink-subtle">
          <span>{minLabel || min}</span>
          <span>{maxLabel || `${max}+`}</span>
        </div>
      )}
    </div>
  );
}

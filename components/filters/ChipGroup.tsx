'use client';

interface ChipOption {
  value: string;
  label: string;
  icon?: React.ReactNode;
  hint?: string;
}

interface ChipGroupProps {
  options: ChipOption[];
  selected: string[];
  onChange: (selected: string[]) => void;
  multiSelect?: boolean;
  label?: string;
  required?: boolean;
}

export default function ChipGroup({
  options,
  selected,
  onChange,
  multiSelect = true,
  label,
  required = false,
}: ChipGroupProps) {
  const handleToggle = (value: string) => {
    if (multiSelect) {
      onChange(selected.includes(value) ? selected.filter((v) => v !== value) : [...selected, value]);
    } else {
      onChange([value]);
    }
  };

  // Support legacy "Label *" syntax
  const cleanLabel = label?.replace(/\s*\*\s*$/, '');
  const isRequired = required || !!label?.trim().endsWith('*');

  return (
    <div>
      {cleanLabel && (
        <p className="label">
          {cleanLabel}
          {isRequired && <span className="text-red-600"> *</span>}
        </p>
      )}
      <div className="flex flex-wrap gap-2" role={multiSelect ? 'group' : 'radiogroup'} aria-label={cleanLabel}>
        {options.map((option) => {
          const isSelected = selected.includes(option.value);
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => handleToggle(option.value)}
              className={`chip ${isSelected ? 'chip-active' : ''} ${option.hint ? 'h-auto flex-col items-start gap-0 rounded-2xl py-2' : ''}`}
              aria-pressed={multiSelect ? isSelected : undefined}
              role={multiSelect ? undefined : 'radio'}
              aria-checked={multiSelect ? undefined : isSelected}
            >
              <span className="flex items-center gap-2">
                {option.icon && <span className="flex">{option.icon}</span>}
                {option.label}
              </span>
              {option.hint && (
                <span className={`text-[11px] font-normal ${isSelected ? 'text-white/70' : 'text-ink-faint'}`}>
                  {option.hint}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

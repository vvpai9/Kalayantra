import React, { useRef } from 'react';
import { Calendar } from 'lucide-react';
import { formatDateFull } from '../engine/astronomy';

interface DatePickerFieldProps {
  date: Date;
  onChange: (yyyyMmDd: string) => void;
  title?: string;
  className?: string;
  showIcon?: boolean;
  iconClassName?: string;
}

/**
 * Full-date picker displaying e.g. "4 December 2026" instead of the browser's
 * locale-dependent MM/DD/YYYY native <input type="date"> text.
 */
export const DatePickerField: React.FC<DatePickerFieldProps> = ({
  date,
  onChange,
  title = 'Select Date',
  className = '',
  showIcon = true,
  iconClassName = 'w-4 h-4 text-amber-400',
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  const isoVal = `${y}-${m}-${d}`;

  const handleOpenPicker = () => {
    const el = inputRef.current;
    if (!el) return;
    if (typeof (el as HTMLInputElement & { showPicker?: () => void }).showPicker === 'function') {
      try {
        (el as HTMLInputElement & { showPicker: () => void }).showPicker();
        return;
      } catch {
        // Fallback to focus/click below
      }
    }
    el.focus();
    el.click();
  };

  return (
    <div
      onClick={handleOpenPicker}
      title={title}
      className={`relative inline-flex items-center gap-2 cursor-pointer select-none ${className}`}
    >
      {showIcon && <Calendar className={iconClassName} />}
      <span className="text-slate-100 font-semibold text-xs whitespace-nowrap">
        {formatDateFull(date)}
      </span>
      <input
        ref={inputRef}
        type="date"
        value={isoVal}
        onChange={(e) => {
          if (e.target.value) onChange(e.target.value);
        }}
        aria-label={title}
        className="absolute inset-0 opacity-0 w-full h-full cursor-pointer"
      />
    </div>
  );
};


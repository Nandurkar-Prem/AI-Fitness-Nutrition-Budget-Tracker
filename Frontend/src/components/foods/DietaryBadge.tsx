import type React from 'react';
import type { DietaryType } from '../../components/types/food.types';

type DietaryConfig = {
  label: string;
  dot: string;
  border: string;
  text: string;
};

const CONFIG: Record<string, DietaryConfig> = {
  VEG: {
    label: 'Veg',
    dot: 'bg-emerald-500',
    border: 'border-emerald-500/70',
    text: 'text-emerald-700 dark:text-emerald-400',
  },
  VEGETARIAN: {
    label: 'Veg',
    dot: 'bg-emerald-500',
    border: 'border-emerald-500/70',
    text: 'text-emerald-700 dark:text-emerald-400',
  },
  VEGAN: {
    label: 'Vegan',
    dot: 'bg-teal-500',
    border: 'border-teal-500/70',
    text: 'text-teal-700 dark:text-teal-400',
  },
  EGGETARIAN: {
    label: 'Egg',
    dot: 'bg-amber-500',
    border: 'border-amber-500/70',
    text: 'text-amber-700 dark:text-amber-400',
  },
  NON_VEG: {
    label: 'Non-Veg',
    dot: 'bg-rose-500',
    border: 'border-rose-500/70',
    text: 'text-rose-700 dark:text-rose-400',
  },
  NON_VEGETARIAN: {
    label: 'Non-Veg',
    dot: 'bg-rose-500',
    border: 'border-rose-500/70',
    text: 'text-rose-700 dark:text-rose-400',
  },
};

const FALLBACK_CONFIG: DietaryConfig = {
  label: 'Unknown',
  dot: 'bg-slate-400',
  border: 'border-slate-400/70',
  text: 'text-slate-600 dark:text-slate-400',
};

interface DietaryBadgeProps {
  type?: DietaryType | string | null;
  compact?: boolean;
}

export const DietaryBadge: React.FC<DietaryBadgeProps> = ({
  type,
  compact = false,
}) => {
  const normalizedKey = type?.toUpperCase() ?? '';
  const cfg = CONFIG[normalizedKey] ?? {
    ...FALLBACK_CONFIG,
    label: type || FALLBACK_CONFIG.label,
  };

  return (
    <span
      className="inline-flex items-center gap-1.5 text-xs font-medium"
      title={cfg.label}
    >
      <span
        className={`flex h-3.5 w-3.5 items-center justify-center rounded-[3px] border ${cfg.border}`}
      >
        <span className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`} />
      </span>
      {!compact && <span className={cfg.text}>{cfg.label}</span>}
    </span>
  );
};
import type { ReactNode } from 'react';

export type BadgeVariant = 'blue' | 'green' | 'red' | 'amber' | 'neutral';

const BADGE_STYLES: Record<BadgeVariant, string> = {
  blue: 'bg-[#EBF5FF] text-[#0068D6] border-[#CCE6FF]',
  green: 'bg-[#ECFDF3] text-[#067A46] border-[#B8F0D2]',
  red: 'bg-[#FFF0F1] text-[#CB2129] border-[#FFD0D3]',
  amber: 'bg-[#FFF8EB] text-[#A35200] border-[#FFE4B3]',
  neutral: 'bg-[#F5F5F5] text-[#525252] border-[#E5E5E5]',
};

export function Badge({
  children,
  variant = 'neutral',
  className = '',
}: {
  children: ReactNode;
  variant?: BadgeVariant;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium leading-4 tracking-[-0.01em] ${BADGE_STYLES[variant]} ${className}`}
    >
      {children}
    </span>
  );
}

export function Card({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-xl border border-[#EAEAEA] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)] ${className}`}
    >
      {children}
    </div>
  );
}

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
  badge?: string;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  className = '',
}: {
  options: readonly SegmentedOption<T>[];
  value: T;
  onChange: (next: T) => void;
  ariaLabel: string;
  className?: string;
}) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`inline-flex items-center gap-0.5 rounded-lg border border-[#EAEAEA] bg-[#F5F5F5] p-0.5 ${className}`}
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.value)}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#171717] ${
              active
                ? 'bg-white text-[#171717] shadow-[0_1px_2px_rgba(0,0,0,0.08)]'
                : 'text-[#666666] hover:text-[#171717]'
            }`}
          >
            <span>{opt.label}</span>
            {opt.badge && (
              <span
                className={`font-mono text-[10px] tabular-nums ${
                  active ? 'text-[#171717]' : 'text-[#888888]'
                }`}
              >
                {opt.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export function Button({
  children,
  onClick,
  variant = 'primary',
  size = 'md',
  type = 'button',
  className = '',
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary';
  size?: 'sm' | 'md';
  type?: 'button' | 'submit';
  className?: string;
}) {
  const variantStyles =
    variant === 'primary'
      ? 'bg-[#171717] text-white border border-[#171717] hover:bg-[#333333]'
      : 'bg-white text-[#171717] border border-[#EAEAEA] hover:bg-[#F5F5F5] hover:border-[#D4D4D4]';

  const sizeStyles =
    size === 'sm' ? 'h-8 px-3 text-xs rounded-md' : 'h-9 px-3.5 text-[13px] rounded-lg';

  return (
    <button
      type={type}
      onClick={onClick}
      className={`inline-flex cursor-pointer items-center justify-center gap-1.5 font-medium tracking-[-0.01em] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#171717] active:scale-[0.99] ${variantStyles} ${sizeStyles} ${className}`}
    >
      {children}
    </button>
  );
}

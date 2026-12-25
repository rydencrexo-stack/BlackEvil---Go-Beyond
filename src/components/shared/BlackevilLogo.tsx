import { cn } from '../../utils/cn';

interface BlackevilLogoProps {
  compact?: boolean;
  className?: string;
}

export function BlackevilLogo({ compact = false, className }: BlackevilLogoProps) {
  return (
    <div className={cn('flex items-center gap-3 select-none', className)}>
      <svg
        width="34"
        height="34"
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
        aria-hidden="true"
      >
        <path
          d="M20 3L35 9.5V20.5C35 28.8 28.6 34.9 20 37.5C11.4 34.9 5 28.8 5 20.5V9.5L20 3Z"
          fill="#15161D"
          stroke="#E11D48"
          strokeWidth="1.6"
        />
        <path
          d="M20 7.2L30.8 11.9V20.2C30.8 26.2 26.3 30.8 20 32.9C13.7 30.8 9.2 26.2 9.2 20.2V11.9L20 7.2Z"
          fill="#0B0C11"
          stroke="#D946EF"
          strokeOpacity="0.45"
          strokeWidth="1"
        />
        <path
          d="M11.5 20C14.1 15.8 16.9 14 20 14C23.1 14 25.9 15.8 28.5 20C25.9 24.2 23.1 26 20 26C16.9 26 14.1 24.2 11.5 20Z"
          stroke="#F8FAFC"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <path
          d="M20 16.2L23.2 20L20 23.8L16.8 20L20 16.2Z"
          fill="#E11D48"
        />
        <circle cx="20" cy="20" r="1.4" fill="#F8FAFC" />
      </svg>
      {!compact && (
        <div className="min-w-0">
          <div className="font-display text-[17px] font-bold tracking-[0.12em] leading-none text-[var(--text-primary)] whitespace-nowrap">
            BLACKEVIL
          </div>
          <div className="mt-1 text-[10px] font-medium tracking-[0.2em] text-[var(--text-muted)] whitespace-nowrap">
            GO BEYOND THIS.
          </div>
        </div>
      )}
    </div>
  );
}

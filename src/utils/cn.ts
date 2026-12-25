import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function severityTextClass(severity: string): string {
  switch (severity) {
    case 'Critical':
      return 'text-[#FF3355]';
    case 'High':
      return 'text-[#E11D48]';
    case 'Medium':
      return 'text-[#F59E0B]';
    case 'Low':
      return 'text-[#22C55E]';
    default:
      return 'text-[var(--text-muted)]';
  }
}

export function formatNumber(n: number): string {
  return new Intl.NumberFormat('en-US').format(n);
}
